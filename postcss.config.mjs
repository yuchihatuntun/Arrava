import postcssImport from "postcss-import";
import tailwindcss from "tailwindcss";
import postcssNesting from "tailwindcss/nesting/index.js";

export default {
    plugins: {
        "postcss-import": postcssImport, // 合并多个 CSS 文件
        "tailwindcss/nesting": postcssNesting, // 支持 CSS 嵌套语法
        tailwindcss: tailwindcss,
    },
};