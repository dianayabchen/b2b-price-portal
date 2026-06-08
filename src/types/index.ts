export interface PriceGroup {
  id: string;
  name: string;
  discount_percent: number;
  description?: string;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string;
  company_name?: string;
  contact_name?: string;
  phone?: string;
  is_admin: boolean;
  price_group_id?: string;
  approved: boolean;
  created_at: string;
  price_groups?: PriceGroup;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  category?: string;
  base_price: number;
  unit: string;
  in_stock: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductWithPrice extends Product {
  client_price: number;
  discount_percent: number;
}
