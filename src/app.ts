import express from "express";
import cors from "cors";
import blogRoutes from "./routes/blog.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
    res.json({
        status: "ok",
        message: "DevDive API is running",
    });
});

app.use("/api/blogs", blogRoutes);

export default app;