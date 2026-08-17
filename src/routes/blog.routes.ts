import { Router } from "express";

import {
    getAllBlogs,
    getBlogBySlug,
    getBlogsByTags,
    getRelatedBlogs,
    createBlog,
    deleteBlog,
    updateBlog,
} from "../controllers/blog.controller.js";

const router = Router();

router.get("/", getAllBlogs);
router.get("/filter", getBlogsByTags);
router.get("/:slug/related", getRelatedBlogs);
router.get("/:slug", getBlogBySlug);

router.post("/", createBlog);

router.put("/:id", updateBlog);
router.delete("/:id", deleteBlog);

export default router;