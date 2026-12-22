import { Router } from "express";
import { sendMessage } from "../controllers/chat.controllers.js";

const router = Router();

router.route("/").post(sendMessage);

export default router;
