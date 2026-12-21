import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/generate.token.ts";
const AuthMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies.access_token;
    if (!token) {
      res.statusCode = 401;
      return res.json({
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
    req.user_role = payload.role;
    next();
  } catch {
    // Token buzilgan yoki muddati tugagan
    res.statusCode = 401;
    return res.json({
      status: false,
      data: {
        message: "Token invalid",
      },
    });
  }
};

export default AuthMiddleware;
