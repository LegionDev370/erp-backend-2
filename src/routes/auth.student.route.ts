import { Router } from "express";
import authStudentController from "../controllers/auth.student.controller.ts";

const authStudentRouter = Router();

authStudentRouter.post(
  "/auth/students/login",
  authStudentController.login.bind(authStudentController),
);
authStudentRouter.post(
  "/auth/students/logout",
  authStudentController.logout.bind(authStudentController),
);

export default authStudentRouter;
