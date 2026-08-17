import type { Request, Response } from "express";
import * as blogService from "../services/blog.service.js";
import { CreateBlogInput, UpdateBlogInput } from "../types/blog.js";

export const getAllBlogs = async (
    _req: Request,
    res: Response,
) => {
    try {
        const blogs = await blogService.getAllBlogs();

        res.json(blogs);
    } catch (error) {
        console.error("Error fetching blogs:", error);

        res.status(500).json({
            error: "Failed to fetch blogs",
        });
    }
};

export const getBlogBySlug = async (
    req: Request,
    res: Response,
) => {
    try {
        const { slug } = req.params;

        if (typeof slug !== "string" || !slug.trim()) {
            res.status(400).json({
                error: "Invalid blog slug",
            });

            return;
        }

        const blog = await blogService.getBlogBySlug(slug);

        if (!blog) {
            res.status(404).json({
                error: "Blog not found",
            });

            return;
        }

        res.json(blog);
    } catch (error) {
        console.error("Error fetching blog:", error);

        res.status(500).json({
            error: "Failed to fetch blog",
        });
    }
};

export const createBlog = async (
    req: Request,
    res: Response,
) => {
    try {
        const { title, content, tags, published, coverImage } =
            req.body as CreateBlogInput;

        if (!title?.trim()) {
            res.status(400).json({
                error: "Title is required",
            });

            return;
        }

        if (!content || content.type !== "doc") {
            res.status(400).json({
                error: "Valid Tiptap content is required",
            });

            return;
        }

        if (!Array.isArray(tags) || tags.length === 0) {
            res.status(400).json({
                error: "At least one tag is required",
            });

            return;
        }

        const cleanedTags = tags
            .map((tag) => tag.trim().toLowerCase())
            .filter(Boolean);

        if (cleanedTags.length === 0) {
            res.status(400).json({
                error: "At least one valid tag is required",
            });

            return;
        }

        const blog = await blogService.createBlog({
            title: title.trim(),
            content,
            tags: cleanedTags,
            published,
            coverImage,
        });

        res.status(201).json(blog);
    } catch (error) {
        console.error("Error creating blog:", error);

        res.status(500).json({
            error: "Failed to create blog",
        });
    }
};

export const getBlogsByTags = async (
    req: Request,
    res: Response,
) => {
    try {
        const { tags } = req.query;

        if (typeof tags !== "string") {
            res.status(400).json({
                error: "At least one tag is required",
            });

            return;
        }

        const tagNames = [
            ...new Set(
                tags
                    .split(",")
                    .map((name) => name.trim().toLowerCase())
                    .filter(Boolean),
            ),
        ];

        if (tagNames.length === 0) {
            res.status(400).json({
                error: "At least one valid tag is required",
            });

            return;
        }

        const blogs = await blogService.getBlogsByTags(tagNames);

        res.json({
            tags: tagNames,
            count: blogs.length,
            blogs,
        });
    } catch (error) {
        console.error("Error fetching blogs by tags:", error);

        res.status(500).json({
            error: "Failed to fetch blogs",
        });
    }
};

export const getRelatedBlogs = async (
    req: Request,
    res: Response,
) => {
    try {
        const { slug } = req.params;

        if (typeof slug !== "string" || !slug.trim()) {
            res.status(400).json({
                error: "Invalid blog slug",
            });

            return;
        }

        const relatedBlogs = await blogService.getRelatedBlogs(slug);

        if (relatedBlogs === null) {
            res.status(404).json({
                error: "Blog not found",
            });

            return;
        }

        res.json(relatedBlogs);
    } catch (error) {
        console.error("Error fetching related blogs:", error);

        res.status(500).json({
            error: "Failed to fetch related blogs",
        });
    }
};

export const updateBlog = async (
    req: Request,
    res: Response,
) => {
    try {
        const { id } = req.params;

        if (typeof id !== "string") {
            res.status(400).json({
                error: "Invalid blog ID",
            });

            return;
        }

        const { title, content, tags, published, coverImage } =
            req.body as UpdateBlogInput;

        if (!title?.trim()) {
            res.status(400).json({
                error: "Title is required",
            });

            return;
        }

        if (
            !content ||
            content.type !== "doc" ||
            !Array.isArray(content.content) ||
            content.content.length === 0
        ) {
            res.status(400).json({
                error: "Blog content cannot be empty",
            });

            return;
        }

        if (!Array.isArray(tags) || tags.length === 0) {
            res.status(400).json({
                error: "At least one tag is required",
            });

            return;
        }

        const cleanedTags = [
            ...new Set(
                tags
                    .map((tag) => tag.trim().toLowerCase())
                    .filter(Boolean),
            ),
        ];

        if (cleanedTags.length === 0) {
            res.status(400).json({
                error: "At least one valid tag is required",
            });

            return;
        }

        const blog = await blogService.updateBlog(id, {
            title: title.trim(),
            content,
            tags: cleanedTags,
            published,
            coverImage,
        });

        res.json(blog);
    } catch (error) {
        console.error("Error updating blog:", error);

        res.status(500).json({
            error: "Failed to update blog",
        });
    }
};

export const deleteBlog = async (
    req: Request,
    res: Response,
) => {
    try {
        const { id } = req.params;

        if (typeof id !== "string") {
            res.status(400).json({
                error: "Invalid blog ID",
            });

            return;
        }

        await blogService.deleteBlog(id);

        res.status(204).send();
    } catch (error) {
        console.error("Error deleting blog:", error);

        res.status(500).json({
            error: "Failed to delete blog",
        });
    }
};