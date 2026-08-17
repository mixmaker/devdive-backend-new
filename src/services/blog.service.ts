import { prisma } from "../config/prisma.js";
import { CreateBlogInput, UpdateBlogInput } from "../types/blog.js";
import { slugify } from "../utils/slug.js";
import type { Prisma } from "../../generated/prisma/client.js";
import { formatBlog } from "../utils/blog.js";

export const getAllBlogs = async () => {
    const blogs = await prisma.blogPost.findMany({
        where: {
            published: true,
        },
        orderBy: {
            createdAt: "desc",
        },
        include: {
            tags: {
                include: {
                    tag: true,
                },
            },
        },
    });

    return blogs.map(formatBlog);
};

export const getBlogBySlug = async (slug: string) => {
    const blog = await prisma.blogPost.findUnique({
        where: {
            slug,
        },
        include: {
            tags: {
                include: {
                    tag: true,
                },
            },
        },
    });

    return blog ? formatBlog(blog) : null;
};

export const createBlog = async (input: CreateBlogInput) => {
    const slug = await generateUniqueSlug(input.title);

    return prisma.$transaction(async (tx) => {
        const blog = await tx.blogPost.create({
            data: {
                title: input.title,
                slug,
                content: input.content as Prisma.InputJsonValue,
                published: input.published ?? false,
                coverImage: input.coverImage,

                tags: {
                    create: (input.tags ?? []).map((tagName) => ({
                        tag: {
                            connectOrCreate: {
                                where: {
                                    name: tagName,
                                },
                                create: {
                                    name: tagName,
                                },
                            },
                        },
                    })),
                },
            },

            include: {
                tags: {
                    include: {
                        tag: true,
                    },
                },
            },
        });

        return blog;
    });
};

export const getBlogsByTags = async (tagNames: string[]) => {
    const blogs = await prisma.blogPost.findMany({
        where: {
            published: true,
            tags: {
                some: {
                    tag: {
                        name: {
                            in: tagNames,
                        },
                    },
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
        include: {
            tags: {
                include: {
                    tag: true,
                },
            },
        },
    });

    return blogs.map(formatBlog);
};

export const getRelatedBlogs = async (
    slug: string,
    limit = 4,
) => {
    const currentBlog = await prisma.blogPost.findUnique({
        where: { slug },
        select: {
            id: true,
            tags: {
                select: {
                    tag: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
    });

    if (!currentBlog) {
        return null;
    }

    const tagNames = currentBlog.tags.map(
        ({ tag }) => tag.name,
    );

    if (tagNames.length === 0) {
        return [];
    }

    const candidates = await prisma.blogPost.findMany({
        where: {
            published: true,
            id: {
                not: currentBlog.id,
            },
            tags: {
                some: {
                    tag: {
                        name: {
                            in: tagNames,
                        },
                    },
                },
            },
        },
        include: {
            tags: {
                include: {
                    tag: true,
                },
            },
        },
    });

    const relatedBlogs = candidates
        .map((blog) => {
            const matchingTags = blog.tags.filter(({ tag }) =>
                tagNames.includes(tag.name),
            ).length;

            return {
                blog,
                matchingTags,
            };
        })
        .sort((a, b) => {
            if (b.matchingTags !== a.matchingTags) {
                return b.matchingTags - a.matchingTags;
            }

            return (
                b.blog.createdAt.getTime() -
                a.blog.createdAt.getTime()
            );
        })
        .slice(0, limit)
        .map(({ blog }) => formatBlog(blog));

    return relatedBlogs;
};


export const updateBlog = async (
    id: string,
    input: UpdateBlogInput,
) => {
    const slug = await generateUniqueSlug(input.title, id);

    return prisma.$transaction(async (tx) => {
        const blog = await tx.blogPost.update({
            where: { id },
            data: {
                title: input.title,
                slug,
                content: input.content as Prisma.InputJsonValue,
                published: input.published ?? false,
                coverImage: input.coverImage,

                tags: {
                    deleteMany: {},
                    create: input.tags.map((tagName) => ({
                        tag: {
                            connectOrCreate: {
                                where: { name: tagName },
                                create: { name: tagName },
                            },
                        },
                    })),
                },
            },

            include: {
                tags: {
                    include: {
                        tag: true,
                    },
                },
            },
        });

        return formatBlog(blog);
    });
};

export const deleteBlog = async (id: string) => {
    return prisma.blogPost.delete({
        where: { id },
    });
};

async function generateUniqueSlug(
    title: string,
    excludeId?: string,
): Promise<string> {
    const baseSlug = slugify(title);

    let slug = baseSlug;
    let counter = 2;

    while (true) {
        const existing = await prisma.blogPost.findUnique({
            where: { slug },
            select: { id: true },
        });

        if (!existing || existing.id === excludeId) {
            return slug;
        }

        slug = `${baseSlug}-${counter}`;
        counter++;
    }
}