import express from "express";
import {Router} from "express";
import * as authController from"../controllers/auth.controller.js";

const authRouter = Router();

authRouter.post("/register",authController.register);
 
/** 
 * POST/api/auth/get-me
 * 
 */
authRouter.get("/get-me",authController.getMe);
/** GET/api/auth/refresh-token */
authRouter.get("/refresh-token",authController.getRefreshToken);
export default authRouter;