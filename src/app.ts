import express, { Application, Request, Response } from "express";
import { pool } from "./config/database.config";
import { redisClient } from "./config/redis.config";
import { envConfig } from "./config/env.config";
import { ProductRepository } from "./repositories/product.repository";
import { ProductService } from "./services/product.service";
import { ProductController } from "./controllers/product.controller";
import { createProductRouter } from "./routes/product.routes";
import { errorHandler } from "./middlewares/error.middleware";

export const createApp = (): Application => {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  const productRepository = new ProductRepository(pool);
  const productService = new ProductService(
    productRepository,
    redisClient,
    envConfig.redis.ttl,
  );
  const productController = new ProductController(productService);

  app.use("/api/products", createProductRouter(productController));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      message: "Server is running",
      timestamp: new Date().toISOString(),
    });
  });

  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: "Route not found",
    });
  });

  app.use(errorHandler);

  return app;
};
