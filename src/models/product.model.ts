export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  category: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  category?: string;
  is_active?: boolean;
  search?: string;
  sort_by?: "name" | "price" | "created_at" | "stock";
  sort_order?: "ASC" | "DESC";
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}
