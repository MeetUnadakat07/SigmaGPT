import { GROQ_MODEL, GROQ_URL } from "../constants.js";
import { APIError } from "./apiError.js";

const getOpenAIResponse = async (messages) => {
    const response = await fetch(GROQ_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
            model: GROQ_MODEL,
            messages,
        }),
    });

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content;

    if (!response.ok || !reply) {
        console.error("Groq error: ", data?.error || data);
        throw new APIError(502, "Failed to get a reply from Groq");
    }

    return reply;
};

export { getOpenAIResponse };
