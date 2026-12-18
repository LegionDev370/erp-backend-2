import { Router } from "express";
import AuthEmployeesController from "../controllers/auth.employees.controller.ts";
import AuthMiddleware from "../middlewares/auth.middleware.ts";
import { RoleMiddleware } from "../middlewares/role.middleware.ts";
import { allowedCreateEmployeRoles } from "../config/roles.ts";

const authEmployeesRouter = Router();

const authEmployessController = new AuthEmployeesController();

authEmployeesRouter.post(
  "/auth/employees/register",
  AuthMiddleware,
  RoleMiddleware(allowedCreateEmployeRoles),
  authEmployessController.register.bind(authEmployessController),
);
authEmployeesRouter.post(
  "/auth/employees/login",
  authEmployessController.login.bind(authEmployessController),
);
authEmployeesRouter.post(
  "/auth/employees/logout",
  authEmployessController.logout.bind(authEmployessController),
);

export default authEmployeesRouter;
