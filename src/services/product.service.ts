import Redis from "ioredis";
import { IProductRepository } from "../repositories/product.repository.interface";
import { IProductService } from "./product.service.interface";
import {
  Product,
  ProductQueryParams,
  PaginatedResponse,
} from "../models/product.model";
import { AppError } from "../middlewares/error.middleware";

const CACHE_PREFIX = "products";

export class ProductService implements IProductService {
  constructor(
    private readonly repository: IProductRepository,
    private readonly redis: Redis,
    private readonly cacheTtl: number,
  ) {}

  async getAll(
    params: ProductQueryParams,
  ): Promise<PaginatedResponse<Product>> {
    const cacheKey = this.buildListCacheKey(params);
    const cached =
      await this.getFromCache<PaginatedResponse<Product>>(cacheKey);

    if (cached) {
      return cached;
    }

    const [products, total] = await this.repository.findAll(params);
    const page = params.page || 1;
    const limit = params.limit || 10;

    const response: PaginatedResponse<Product> = {
      data: products,
      pagination: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit),
      },
    };

    await this.setCache(cacheKey, response);
    return response;
  }

  async getById(id: string): Promise<Product> {
    const cacheKey = `${CACHE_PREFIX}:${id}`;
    const cached = await this.getFromCache<Product>(cacheKey);

    if (cached) {
      return cached;
    }

    const product = await this.repository.findById(id);

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    await this.setCache(cacheKey, product);
    return product;
  }

  private async getFromCache<T>(key: string): Promise<T | null> {
    try {
      const cached = await this.redis.get(key);
      return cached ? (JSON.parse(cached) as T) : null;
    } catch {
      return null;
    }
  }

  private async setCache<T>(key: string, value: T): Promise<void> {
    try {
      await this.redis.setex(key, this.cacheTtl, JSON.stringify(value));
    } catch {
      return;
    }
  }

  private buildListCacheKey(params: ProductQueryParams): string {
    const {
      page = 1,
      limit = 10,
      category = "",
      is_active,
      search = "",
      sort_by = "created_at",
      sort_order = "DESC",
    } = params;

    const activeStr = is_active !== undefined ? String(is_active) : "all";
    return `${CACHE_PREFIX}:list:p${page}:l${limit}:c${category}:a${activeStr}:s${search}:sb${sort_by}:so${sort_order}`;
  }
}
