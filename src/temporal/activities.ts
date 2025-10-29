import axios from 'axios';
import { RedisClientType, createClient } from 'redis';
import { HotelOffer } from '../mocks/mockSuppliers';

const REDIS_URL = 'redis://redis:6379';
// const API_URL = 'http://localhost:3000';
const API_URL = 'http://api-server:3000';
const redisClient: RedisClientType = createClient({ url: REDIS_URL });

let connectionPromise: Promise<RedisClientType> | undefined; 

// Connect to Redis only once when the worker starts
async function getRedisClient() {
  if (!redisClient.isReady) {
    if (!connectionPromise) {
      connectionPromise = redisClient.connect(); 
    }
    await connectionPromise;
  }
  return redisClient;
}

// Connect to Redis only once when the worker starts
// async function getRedisClient() {
//   if (!redisClient.isReady) {
//     await redisClient.connect();
//   }
//   return redisClient;
// }

export async function fetchHotels(supplier: 'A' | 'B', city: string): Promise<HotelOffer[]> {
  const url = `${API_URL}/supplier${supplier}/hotels?city=${city}`;
  console.log(`Fetching from ${url}`);
  try {
    const response = await axios.get<HotelOffer[]>(url, { timeout: 5000 });
    return response.data.map(h => ({ ...h, supplier: `Supplier ${supplier}` as const }));
  } catch (error) {
    let errorMessage = `Unknown error contacting Supplier ${supplier}.`;

    if (axios.isAxiosError(error)) {
        errorMessage = `Supplier ${supplier} failed: ${error.message}`;
    } else if (error instanceof Error) {
        errorMessage = error.message;
    } 

    console.error(`Error fetching from Supplier ${supplier}:`, errorMessage);
    
    throw new Error(`Supplier ${supplier} failed to respond.`); 
  }
}

export async function saveHotelsToRedis(hotels: HotelOffer[], city: string): Promise<void> {
  const client = await getRedisClient();
  const key = `hotels:${city.toLowerCase()}`;
  
  await client.set(key, JSON.stringify(hotels));
  console.log(`Saved ${hotels.length} hotels to Redis with key: ${key}`);
}