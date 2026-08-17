import type { BlogPost, Tag } from "../../generated/prisma/client.js";

type BlogWithTags = BlogPost & {
    tags: {
        tag: Tag;
    }[];
};

export function formatBlog(blog: BlogWithTags) {
    return {
        id: blog.id,
        title: blog.title,
        slug: blog.slug,
        content: blog.content,
        published: blog.published,
        coverImage: blog.coverImage,
        createdAt: blog.createdAt,
        updatedAt: blog.updatedAt,
        tags: blog.tags.map(({ tag }) => tag.name),
    };
}