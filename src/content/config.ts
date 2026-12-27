import { defineCollection, z } from "astro:content";

const postsCollection = defineCollection({
    type: "content",
    schema: ({ image }) =>
        z.object({
            title: z.string(),
            published: z.date(),
            updated: z.date().optional(),
            draft: z.boolean().optional().default(false),
            description: z.string().optional().default(""),
            // 支持相对路径（../../assets/...），也可以兼容字符串外链或 /images/...
            cover: image().optional(),
            tags: z.array(z.string()).optional().default([]),
            category: z.string().optional().nullable().default(""),
            lang: z.string().optional().default(""),
        }),
});

const specCollection = defineCollection({
    schema: z.object({}),
});

export const collections = {
    posts: postsCollection,
    spec: specCollection,
};