import "./config/env.ts";
import express from "express";
import type { Request, Response, NextFunction } from "express";
import { Routes } from "./routes/index.ts";
import compression from "compression";
import cors from "cors";
import type { IERROR } from "./types/error.type.ts";
import { seedSuperAdmin } from "./seeds/employee.seeds.ts";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { swaggerDocument } from "./docs/swagger.ts";
const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
app.use(compression({ filter: shouldCompress }));
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:4000",
    credentials: true,
  }),
);
app.use(express.json());
app.get("/api-docs.json", (req, res) => {
  res.json(swaggerDocument);
});
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, { customSiteTitle: "ZARBA ERP API" }),
);
app.use("/api/v1", Routes());
app.use((err: IERROR, req: Request, res: Response, next: NextFunction) => {
  if (err.status_code >= 500) {
    res.statusCode = err.status_code;
    return res.json({
      message: "INTERVAL SERVER ERROR",
    });
  }
  res.statusCode = err.status_code;
  //@ts-ignore
  delete err.status_code;
  res.json(err);
});

function shouldCompress(req: Request, res: Response) {
  if (req.headers["x-no-compression"]) {
    // don't compress responses with this request header
    return false;
  }

  // fallback to standard filter function
  return compression.filter(req, res);
}

async function bootstrap() {
  await seedSuperAdmin();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}: http://localhost:${PORT}`);
    console.log(`Swagger: http://localhost:${PORT}/api-docs`);
  });
}

bootstrap().catch((error) => {
  console.error("Server ishga tushirishda xatolik:", error);
  process.exit(1);
});
