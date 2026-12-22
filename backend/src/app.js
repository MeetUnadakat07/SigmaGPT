import express from "express";
import cors from "cors";
import healthCheckRouter from "./routes/healthCheck.routes.js";
import threadRouter from "./routes/thread.routes.js";
import chatRouter from "./routes/chat.routes.js";

const app = express();

app.use(
    cors({
        origin: process.env.CORS_ORIGIN,
        credentials: true,
    })
);
app.use(express.json({ limit: "16kb" }));
app.use(
    express.urlencoded({
        extended: true,
        limit: "16kb",
    })
);

app.use("/api/v1/healthcheck", healthCheckRouter);
app.use("/api/v1/thread", threadRouter);
app.use("/api/v1/chat", chatRouter);

export default app;
