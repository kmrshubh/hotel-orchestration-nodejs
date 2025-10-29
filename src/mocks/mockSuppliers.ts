
export interface HotelOffer {
  hotelId: string;
  name: string;
  price: number;
  city: string;
  commissionPct: number
  supplier?: 'Supplier A' | 'Supplier B';
}

const supplierAHotels: HotelOffer[] = [
  { hotelId: 'a1', name: 'Holtin', price: 6000, city: 'delhi', commissionPct: 10 },
  { hotelId: 'a2', name: 'Marriot', price: 7500, city: 'delhi', commissionPct: 15 },
  { hotelId: 'a3', name: 'Radison', price: 5900, city: 'delhi', commissionPct: 13 },
  { hotelId: 'a4', name: 'ITC Grand', price: 9000, city: 'mumbai', commissionPct: 10 },
  { hotelId: 'a5', name: 'Lemon Tree', price: 3000, city: 'delhi', commissionPct: 10 },
];

const supplierBHotels: HotelOffer[] = [
  { hotelId: 'b1', name: 'Holtin', price: 5340, city: 'delhi', commissionPct: 20 }, // Cheaper Holtin
  { hotelId: 'b2', name: 'Hyatt', price: 8200, city: 'delhi', commissionPct: 18 },
  { hotelId: 'b3', name: 'Radison', price: 6500, city: 'delhi', commissionPct: 10 }, // More expensive Radison
  { hotelId: 'b4', name: 'Lemon Tree', price: 3500, city: 'delhi', commissionPct: 15 }, // More expensive Lemon Tree
  { hotelId: 'b5', name: 'Taj Mahal', price: 12000, city: 'delhi', commissionPct: 5 },
];

export const mockSupplierData = {
  supplierA: supplierAHotels,
  supplierB: supplierBHotels,
};