export interface StockMovement {
  id: string;
  type: 'IN' | 'OUT' | 'RETURN';
  quantity: number;
  date: string;
  notes?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  productType: string;
  category: string;
  subcategory: string;
  fitType: string;
  otherSpec: string;
  color: string;
  designNumber: string;
  size: string;
  price: number;
  vendor: string;
  notes: string;
  description: string;
  stock: {
    current: number;
    lowStockThreshold: number;
  };
  stockHistory: StockMovement[];
}