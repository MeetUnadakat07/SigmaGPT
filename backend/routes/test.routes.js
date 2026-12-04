import { Router } from "express";
import { testController } from "../controllers/test.controller.js";

const router = Router();

router.post("/test", testController);

export default router;
