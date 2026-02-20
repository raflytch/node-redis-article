import { Product, ProductQueryParams } from "../models/product.model";

export interface IProductRepository {
  findAll(params: ProductQueryParams): Promise<[Product[], number]>;
  findById(id: string): Promise<Product | null>;
}
