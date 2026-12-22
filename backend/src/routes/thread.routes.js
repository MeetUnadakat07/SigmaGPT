import { Router } from "express";
import {
    deleteThread,
    getAllThreads,
    getThreadMessages,
} from "../controllers/thread.controller.js";

const router = Router();

router.route("/").get(getAllThreads);
router.route("/:threadId").get(getThreadMessages).delete(deleteThread);

export default router;
