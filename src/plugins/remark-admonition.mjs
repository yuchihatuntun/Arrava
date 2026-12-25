import { visit } from "unist-util-visit";

const TITLES = {
    note: "笔记",
    tip: "提示",
    important: "重要",
    warning: "警告",
    caution: "注意",
};

export function remarkAdmonition() {
    return (tree) => {
        visit(tree, (node) => {
            if (node.type !== "containerDirective") return;
            const type = node.name?.toLowerCase();
            if (!TITLES[type]) return;

            const data = node.data || (node.data = {});
            const firstChild = node.children?.[0];
            const hasCustomTitle =
                firstChild?.type === "paragraph" && firstChild?.data?.directiveLabel;

            let titleText = TITLES[type];
            if (hasCustomTitle) {
                titleText = firstChild.children.map((c) => c.value || "").join("");
                node.children.shift();
            }

            data.hName = "blockquote";
            data.hProperties = {
                class: `admonition bdm-${type}`,
                "data-title": titleText,
            };
        });
    };
}