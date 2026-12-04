import express from "express";
import "dotenv/config";
import cors from "cors";

import { APIResponse } from "./utils/ApiResponse.js";
import { APIError } from "./utils/APIError.js";
import {asyncHandler} from "./utils/asyncHandler.js"

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());

app.post("/test", async (req, res) => {
    try {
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
            return res.status(response.status).json(data);
        }

        // console.log(data);

        // console.log(data.output[1].content[0].text)

        const message = data.output
                        .find(item => item.type === "message")
                        ?.content
                        .find(item => item.type === "output_text")
                        ?.text

        res.json({
            output: message,
        });
    } catch (error) {
        console.error("OpenAI error: ", error);

        res.status(500).json({
            error: "Something went wrong",
        });
    }
});

app.listen(port, () => {
    console.log(`Server listening to port ${port}`);
});
