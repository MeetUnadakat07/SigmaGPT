import express from "express";
import cors from "cors";
import healthCheckRouter from "./routes/healthCheck.routes.js";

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

// TODO: Add the routes to healthcheck, chatRouter, threadRouter

app.use("/api/v1/healthcheck", healthCheckRouter);

export default app;
