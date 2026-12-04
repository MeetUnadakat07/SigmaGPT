import express from "express";
import "dotenv/config";
import cors from "cors";

import testRoutes from "./routes/test.routes.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";

const app = express();

app.use(express.json());
app.use(cors());

app.use("/api", testRoutes);

app.use(errorMiddleware);

const port = process.env.PORT || 3000;

app.listen(port, (req, res) => {
    console.log(`Server is running on port ${port}`);
});
