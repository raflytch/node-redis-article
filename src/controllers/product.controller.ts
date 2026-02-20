import { Request, Response, NextFunction } from "express";
import { IProductService } from "../services/product.service.interface";
import { ProductQueryParams } from "../models/product.model";

export class ProductController {
  constructor(private readonly service: IProductService) {}

  getAll = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const params: ProductQueryParams = {
        page: req.query.page
          ? parseInt(req.query.page as string, 10)
          : undefined,
        limit: req.query.limit
          ? parseInt(req.query.limit as string, 10)
          : undefined,
        category: req.query.category as string | undefined,
        is_active:
          req.query.is_active !== undefined
            ? req.query.is_active === "true"
            : undefined,
        search: req.query.search as string | undefined,
        sort_by: req.query.sort_by as ProductQueryParams["sort_by"],
        sort_order: req.query.sort_order as ProductQueryParams["sort_order"],
      };

      const result = await this.service.getAll(params);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  getById = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const product = await this.service.getById(req.params.id as string);

      res.status(200).json({
        success: true,
        data: product,
      });
    } catch (error) {
      next(error);
    }
  };
}
