import express from "express";
import {
  handleRegister,
  handleLogin,
  handleLogout,
} from "../controllers/authController.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { loginSchema, registerSchema } from "../validators/authValidators.js";

const router = express.Router();

router.post("/register", validateRequest(registerSchema), handleRegister);

router.post("/login", validateRequest(loginSchema), handleLogin);

router.post("/logout", handleLogout);

export default router;
