import { Router } from "express";
import EmployeerController from "../controllers/employeer.controller.ts";
import AuthMiddleware from "../middlewares/auth.middleware.ts";
import { RoleMiddleware } from "../middlewares/role.middleware.ts";
import {
  allowedDeleteEmployeRoles,
  allowedViewAllEmployeRoles,
} from "../config/roles.ts";

const employeerRouter = Router();

const employeerController = new EmployeerController();

employeerRouter.get(
  "/employees",
  AuthMiddleware,
  RoleMiddleware(allowedViewAllEmployeRoles),
  employeerController.getAll.bind(employeerController),
);
employeerRouter.get(
  "/employees/me",
  employeerController.getMe.bind(employeerController),
);
employeerRouter.get(
  "/employees/:id",
  employeerController.getById.bind(employeerController),
);
employeerRouter.put(
  "/employees/:id",
  employeerController.update.bind(employeerController),
);
employeerRouter.delete(
  "/employees/:id",
  AuthMiddleware,
  RoleMiddleware(allowedDeleteEmployeRoles),
  employeerController.delete.bind(employeerController),
);
export default employeerRouter;
