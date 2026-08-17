export interface TiptapDocument {
    [key: string]: unknown;
    type: "doc";
    content?: TiptapNode[];
}

export interface TiptapNode {
    [key: string]: unknown;
    type: string;
    attrs?: Record<string, unknown>;
    content?: TiptapNode[];
    marks?: TiptapMark[];
    text?: string;
}

export interface TiptapMark {
    [key: string]: unknown;
    type: string;
    attrs?: Record<string, unknown>;
}

export interface CreateBlogInput {
    title: string;
    content: TiptapDocument;
    published?: boolean;
    coverImage?: string;
    tags: string[];
}

export interface UpdateBlogInput {
    title: string;
    content: TiptapDocument;
    published?: boolean;
    coverImage?: string;
    tags: string[];
}