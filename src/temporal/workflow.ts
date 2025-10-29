import { proxyActivities, sleep } from '@temporalio/workflow';
import { HotelOffer } from '../mocks/mockSuppliers';
import * as activities from './activities';

const { fetchHotels, saveHotelsToRedis } = proxyActivities<typeof activities>({
  startToCloseTimeout: '1 minute',
  retry: {
    initialInterval: '1 second',
    maximumAttempts: 3,
  },
});

export interface HotelOfferResult extends HotelOffer {
  supplier: 'Supplier A' | 'Supplier B';
}

/**
 * Deduplicates and selects the best offer for hotels from two suppliers.
 */
export async function hotelOfferWorkflow(city: string): Promise<HotelOfferResult[]> {
  console.log(`Starting Hotel Offer Workflow for city: ${city}`);
  
  // Call Supplier A and Supplier B in parallel
  const [hotelsA, hotelsB] = await Promise.all([
    fetchHotels('A', city),
    fetchHotels('B', city),
  ]).catch(err => {
    throw new Error(`Failed to fetch one or more supplier lists: ${err.message}`);
  });

  // Combine and process results
  const allHotels = [...hotelsA, ...hotelsB];
  const bestOffers: Map<string, HotelOfferResult> = new Map();

  for (const hotel of allHotels as HotelOfferResult[]) {
    const name = hotel.name.toLowerCase();
    
    const existingOffer = bestOffers.get(name);
    
    if (!existingOffer || hotel.price < existingOffer.price) {
      bestOffers.set(name, hotel);
    } else {
      if (hotel.price === existingOffer.price && hotel.commissionPct > existingOffer.commissionPct) {
         bestOffers.set(name, hotel);
      }
    }
  }

  const finalHotels = Array.from(bestOffers.values());
  
  await saveHotelsToRedis(finalHotels, city); 
  
  return finalHotels;
}