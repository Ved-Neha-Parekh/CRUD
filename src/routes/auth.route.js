import express from "express";
import authController from "../controllers/auth.controller.js";

const authRouter = express.Router();

authRouter.get("/",authController.test)
authRouter.post("/signup", authController.signUp);
authRouter.post("/login", authController.login);

export default authRouter;