import svelte from "@astrojs/svelte";
import tailwind from "@astrojs/tailwind";
import icon from "astro-icon";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
    // 以后部署到 Vercel 或绑定自定义域名时，把这里换成你的真实网址
    site: "https://example.com/",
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
        svelte(),
    ],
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