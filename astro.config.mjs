import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import icon from "astro-icon";
import expressiveCode from "astro-expressive-code";
import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers";
import { pluginCollapsibleSections } from "@expressive-code/plugin-collapsible-sections";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import remarkEmoji from "remark-emoji";
import remarkDirective from "remark-directive";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeExternalLinks from "rehype-external-links";
import { remarkAdmonition } from "./src/plugins/remark-admonition.mjs";
import svelte from "@astrojs/svelte";

// https://astro.build/config
export default defineConfig({
    // 以后部署到 Vercel 或绑定自定义域名时，把这里换成你的真实网址
    site: "https://arrava.vercel.com/",
    base: "/",
    trailingSlash: "always",
    integrations: [
        tailwind({
            nesting: true,
        }),
        icon({
            include: {
                "fa6-brands": ["*"],
                "fa6-regular": ["*"],
                "fa6-solid": ["*"],
                "material-symbols": ["*"],
            },
        }),
        expressiveCode({
            themes: ["github-light", "github-dark"],
            plugins: [pluginLineNumbers(), pluginCollapsibleSections()],
            defaultProps: {
                showLineNumbers: true,
            },
            styleOverrides: {
                borderRadius: "0.75rem",
            },
        }),
        svelte(),
    ],
    markdown: {
        remarkPlugins: [
            remarkGfm,
            remarkMath,
            remarkBreaks,
            remarkEmoji,
            remarkDirective,
            remarkAdmonition,
        ],
        rehypePlugins: [
            rehypeKatex,
            rehypeSlug,
            [
                rehypeAutolinkHeadings,
                {
                    behavior: "append",
                    properties: {
                        className: ["anchor"],
                    },
                    content: {
                        type: "text",
                        value: " #",
                    },
                },
            ],
            [
                rehypeExternalLinks,
                {
                    target: "_blank",
                    rel: ["noopener", "noreferrer"],
                },
            ],
        ],
    },
    vite: {
        build: {
            rollupOptions: {
                onwarn(warning, warn) {
                    // 忽略部分动态/静态混用引入的常规构建警告
                    if (
                        warning.message.includes("is dynamically imported by") &&
                        warning.message.includes("but also statically imported by")
                    ) {
                        return;
                    }
                    warn(warning);
                },
            },
        },
    },
});