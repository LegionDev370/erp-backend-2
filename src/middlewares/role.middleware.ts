import type { Request, Response, NextFunction } from "express";
import { allowedCreateEmployeRoles } from "../config/roles";
export const RoleMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    //@ts-ignore
    const role = req.userRole;
    if (!allowedCreateEmployeRoles.includes(role)) {
      res.statusCode = 403;
      return res.json({
        status: false,
        data: {
          message: "Forbidden Resource",
        },
      });
    }
    next();
  } catch (error) {
    next(error);
  }
};
