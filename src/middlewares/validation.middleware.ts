import { Request, Response, NextFunction } from "express";
import { AppError } from "./error.middleware";

export const validateUUID = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  try {
    const id = req.params.id as string;
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
      throw new AppError("Invalid product ID format", 400);
    }

    next();
  } catch (error) {
    next(error);
  }
};
