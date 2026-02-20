import {
  Product,
  ProductQueryParams,
  PaginatedResponse,
} from "../models/product.model";

export interface IProductService {
  getAll(params: ProductQueryParams): Promise<PaginatedResponse<Product>>;
  getById(id: string): Promise<Product>;
}
