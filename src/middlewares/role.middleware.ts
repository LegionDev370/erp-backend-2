import type { NextFunction, Request, Response } from "express";
export const RoleMiddleware = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const role = req.user_role;
      if (!roles.includes(role)) {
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
};
