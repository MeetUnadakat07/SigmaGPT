import { Thread } from "../models/thread.models.js";
import { APIError } from "../utils/apiError.js";
import { APIResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getOpenAIResponse } from "../utils/openai.js";

const sendMessage = asyncHandler(async (req, res) => {
    const controller = new AbortController();
    res.on("close", () => {
        if (!res.writableFinished) controller.abort();
    });

    const { threadId, message } = req.body || {};

    if (!threadId || !message) {
        throw new APIError(400, "ThreadId and message are required");
    }

    let thread = await Thread.findOne({ threadId });

    if (!thread) {
        thread = new Thread({ threadId, title: message, messages: [] });
    }

    thread.messages.push({ role: "user", content: message });

    const history = thread.messages.map(({ role, content }) => ({
        role,
        content,
    }));

    let reply;
    try {
        reply = await getOpenAIResponse(history, controller.signal);
    } catch (err) {
        if (controller.signal.aborted) return; // user pressed stop
        throw err;
    }

    thread.messages.push({ role: "assistant", content: reply });
    await thread.save();

    return res
        .status(200)
        .json(new APIResponse(200, { reply }, "Reply generated successfully"));
});

export { sendMessage };
