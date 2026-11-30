import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/generate.token";
const AuthMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies.access_token;
    if (!token) {
      res.statusCode = 401;
      res.json({
        status: false,
        data: {
          message: "Token invalid",
        },
      });
    }
    const payload: any = verifyToken(
      token,
      process.env.JWT_ACCESS_SECRET as string,
    );
    //@ts-ignore
    req.userRole = payload.role;
    next();
  } catch (error) {
    next(error);
  }
};

export default AuthMiddleware;
