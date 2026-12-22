import { Thread } from "../models/thread.models.js";
import { APIError } from "../utils/apiError.js";
import { APIResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getAllThreads = asyncHandler(async (req, res) => {
    const threads = await Thread.find({}).sort({ updatedAt: -1 });

    return res
        .status(200)
        .json(new APIResponse(200, threads, "Threads fetched successfully"));
});

const getThreadMessages = asyncHandler(async (req, res) => {
    const thread = await Thread.findOne({ threadId: req.params.threadId });

    if (!thread) {
        throw new APIError(404, "Thread not found");
    }

    return res
        .status(200)
        .json(
            new APIResponse(200, thread.messages, "Chat fetched successfully")
        );
});

const deleteThread = asyncHandler(async (req, res) => {
    const thread = await Thread.findOneAndDelete({
        threadId: req.params.threadId,
    });

    if (!thread) {
        throw new APIError(404, "Thread not found");
    }

    return res
        .status(200)
        .json(new APIResponse(200, {}, "Thread deleted successfully"));
});

export { getAllThreads, getThreadMessages, deleteThread };
