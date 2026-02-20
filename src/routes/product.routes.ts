import { Router } from "express";
import { ProductController } from "../controllers/product.controller";
import { validateUUID } from "../middlewares/validation.middleware";

export const createProductRouter = (controller: ProductController): Router => {
  const router = Router();

  router.get("/", controller.getAll);
  router.get("/:id", validateUUID, controller.getById);

  return router;
};
