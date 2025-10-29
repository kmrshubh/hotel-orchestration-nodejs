import { Router, Request, Response } from 'express';
import { Connection, WorkflowClient } from '@temporalio/client';
import { HotelOfferResult, hotelOfferWorkflow } from '../temporal/workflow';
import { mockSupplierData, HotelOffer } from '../mocks/mockSuppliers';
import { RedisClientType, createClient } from 'redis';
import axios from 'axios';

const router = Router();
const TEMPORAL_TASK_QUEUE = 'hotel-orchestrator';

// Initialize Redis Client
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const redisClient: RedisClientType = createClient({ url: REDIS_URL });

// Connect to Redis
async function connectRedis() {
  if (!redisClient.isReady) {
    await redisClient.connect();
    console.log('Redis client connected.');
  }
}
connectRedis();

// Helper to get Temporal Client
async function getTemporalClient(): Promise<WorkflowClient> {
  const temporalAddress = process.env.TEMPORAL_GRPC_ENDPOINT || 'localhost:7233';

  const conn = await Connection.connect({ address: temporalAddress });

  return new WorkflowClient({ connection: conn });
}

// --- Mock Supplier Endpoints ---
router.get('/supplierA/hotels', (req: Request, res: Response) => {
  const { city } = req.query;
  const data = mockSupplierData.supplierA.filter(h => h.city.toLowerCase() === (city as string)?.toLowerCase());
  res.json(data);
});

router.get('/supplierB/hotels', (req: Request, res: Response) => {
  const { city } = req.query;
  const data = mockSupplierData.supplierB.filter(h => h.city.toLowerCase() === (city as string)?.toLowerCase());
  res.json(data);
});

// --- Main Hotel Orchestration Endpoint (GET /api/hotels) ---
router.get('/api/hotels', async (req: Request, res: Response) => {
  const { city, minPrice, maxPrice } = req.query;

  if (!city) {
    return res.status(400).json({ error: 'City parameter is required.' });
  }

  const cityKey = (city as string).toLowerCase();

  // Check for minPrice/maxPrice filter
  if (minPrice || maxPrice) {
    if (!redisClient.isReady) {
      return res.status(503).json({ error: 'Redis is not available for filtering.' });
    }
    
    const hotelsJson = await redisClient.get(`hotels:${cityKey}`);
    
    if (!hotelsJson) {
      return res.status(404).json({ error: `No cached hotel data for ${city}. Please try without filters first.` });
    }
    
    try {
      const hotels: HotelOfferResult[] = JSON.parse(hotelsJson);
      
      const min = minPrice ? parseInt(minPrice as string, 10) : 0;
      const max = maxPrice ? parseInt(maxPrice as string, 10) : Infinity;

      const filtered = hotels.filter(h => h.price >= min && h.price <= max);
      
      return res.json(filtered);
    } catch (e) {
      return res.status(500).json({ error: 'Error parsing cached hotel data.' });
    }
  }

  // Temporal Orchestration (No Price Filter)
  try {
    const client = await getTemporalClient();
    
    const workflowId = `hotel-aggregator-wf-${cityKey}-${Date.now()}`;

    // Start and wait for the workflow to complete
    const hotels = await client.execute(hotelOfferWorkflow, {
      args: [city as string],
      workflowId,
      taskQueue: TEMPORAL_TASK_QUEUE,
    });

    res.json(hotels);
  } catch (error) {
    console.error('Temporal Workflow failed:', error);
    res.status(500).json({ error: 'Failed to process hotel offers via Temporal Workflow.' });
  }
});

// --- Health Check Endpoint (Optional Bonus Point) ---
router.get('/health', async (req: Request, res: Response) => {
  const healthStatus: any = {};
  
  // Check Redis
  healthStatus.redis = redisClient.isReady ? 'UP' : 'DOWN';
  
  // Check Mock Suppliers (can be simplified to checking the API service itself)
  try {
    const resA = await axios.get('http://localhost:3000/supplierA/hotels?city=delhi');
    healthStatus.supplierA = resA.status === 200 ? 'UP' : 'DOWN';
  } catch (e) {
    healthStatus.supplierA = 'DOWN';
  }
  
  try {
    const resB = await axios.get('http://localhost:3000/supplierB/hotels?city=delhi');
    healthStatus.supplierB = resB.status === 200 ? 'UP' : 'DOWN';
  } catch (e) {
    healthStatus.supplierB = 'DOWN';
  }
  
  const overallStatus = healthStatus.redis === 'UP' && healthStatus.supplierA === 'UP' && healthStatus.supplierB === 'UP' 
    ? 200 : 503;
    
  res.status(overallStatus).json({
    status: overallStatus === 200 ? 'OK' : 'DEGRADED',
    ...healthStatus
  });
});

export default router;