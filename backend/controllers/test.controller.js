import { APIResponse } from "../utils/ApiResponse.js";
import { APIError } from "../utils/APIError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const testController = asyncHandler(async (req, res) => {
    const { message } = req.body;

    if (!message) {
        throw new APIError(400, "Message is required");
    }

    const response = await fetch("https://api.groq.com/openai/v1/responses", {
        method: "POST",
        headers: {
            "Content-type": "application/json",
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
            model: "openai/gpt-oss-20b",
            input: req.body.message,
            max_output_tokens: 500,
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new APIError(
            response.status,
            data.error?.message || "Groq API request failed",
            [data],
        );
    }

    const output = data.output
        ?.find((item) => item.type === "message")
        ?.content?.find((item) => item.type === "output_text")?.text;

    if (!output) {
        throw new APIError(502, "No output is received from Groq API");
    }

    return res
        .status(200)
        .json(
            new APIResponse(
                200,
                { output },
                "Response generated successfully.",
            ),
        );
});

export { testController };
