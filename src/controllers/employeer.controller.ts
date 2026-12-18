import type { NextFunction, Request, Response } from "express";
import { EmployeerService } from "../services/employeer.service.ts";

export class EmployeerController {
  private readonly employeerService = new EmployeerService();
  constructor() {}

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Math.max(1, Math.trunc(Number(req.query.page)) || 1);
      const limit = Math.min(
        100,
        Math.max(1, Math.trunc(Number(req.query.limit)) || 10),
      );
      const response = await this.employeerService.getAllService({
        page,
        limit,
      });
      res
        .status(200)
        .json({ status: true, message: "success", data: response });
    } catch (error) {
      next(error);
    }
  }

  async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req.cookies["access_token"];
      const response = await this.employeerService.getMeService(token);
      res
        .status(200)
        .json({ status: true, message: "success", data: response });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = String(req.params.id);
      const response = await this.employeerService.getByIdService(id);
      res
        .status(200)
        .json({ status: true, message: "success", data: response });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = String(req.params.id);
      const body = req.body;
      const response = await this.employeerService.updateService(id, body);
      res
        .status(200)
        .json({ status: true, message: "success", data: response });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const id = String(req.params.id);
      const response = await this.employeerService.deleteService(id);
      res
        .status(200)
        .json({ status: true, message: "success", data: response });
    } catch (error) {
      next(error);
    }
  }
}

export default EmployeerController;
