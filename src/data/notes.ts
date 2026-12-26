export interface NoteItem {
    id: string;
    title: string;
    content: string; // 支持换行，正文中 #标签 会自动高亮
    category: string;
    tags?: string[];
    date: string; // YYYY-MM-DD
    location?: string;
    likes: number; // 初始点赞数（前端点击可本地切换 +1）
    images?: string[]; // 图片路径（多张时弹窗支持左右切换）
    textCover?: {
        // 没图片时使用的纯文字封面卡片
        text: string;
        bg: string;
        color?: string;
        accent?: string;
    };
}

export const noteCategories = ["全部", "学习", "开发", "日常", "工具", "随想"];

export const notesData: NoteItem[] = [
    {
        id: "n1",
        title: "Arrava 的液态玻璃导航栏终于调顺了",
        content:
            "去掉外层残留的 card-base 白底后，整个导航栏终于稳稳浮在 Banner 上了。\n明暗切换按钮也改成了带漂浮云朵和星光的玻璃水滴，悬停还有一道斜向流光扫过。\n#Astro #TailwindCSS #前端折腾",
        category: "开发",
        tags: ["Astro", "TailwindCSS", "建站"],
        date: "2026-12-26",
        location: "本地开发",
        likes: 28,
        textCover: {
            text: "把导航栏改成\n液态玻璃透镜\n真的太耐看了",
            bg: "linear-gradient(145deg, #e0f2fe 0%, #bae6fd 100%)",
            color: "#0c4a6e",
            accent: "#0284c7",
        },
    },
    {
        id: "n2",
        title: "纯静态博客放 PDF 笔记，其实不费构建时间",
        content:
            "只要把编译好的 LaTeX PDF 放到 public/pdfs/ 里，Astro 构建时只会原样复制，几乎不增加 Vercel 的编译耗时。\n配合 remark-directive 封装了一个 ::pdf 指令，文章里一行就能内嵌阅读器。\n#LaTeX #效率工具",
        category: "工具",
        tags: ["LaTeX", "PDF"],
        date: "2026-12-24",
        likes: 41,
        textCover: {
            text: "public/pdfs/\n零编译负担\n直接内嵌 PDF 笔记",
            bg: "linear-gradient(145deg, #dcfce7 0%, #bbf7d0 100%)",
            color: "#14532d",
            accent: "#16a34a",
        },
    },
    {
        id: "n3",
        title: "零数据库也能做年度车票回顾页",
        content:
            "构建时顺手跑一遍 git log 和内容集合统计，就能把全年提交热力图、写作字数、标签分布和 planner 计划完成度全部聚合出来。\n点一下「检票撕票」，副券还会带着红色印章掉下来。\n#年终回顾 #Arrava",
        category: "开发",
        tags: ["数据可视化", "Git"],
        date: "2026-12-22",
        likes: 63,
        // 有真实图片时直接放 public/images/notes/ 下，取消下面注释即可
        // images: ["/images/notes/ticket-1.jpg", "/images/notes/ticket-2.jpg"],
        textCover: {
            text: "2026\n年度旅行票根\n点击即可检票撕票",
            bg: "linear-gradient(145deg, #fef3c7 0%, #fde68a 100%)",
            color: "#78350f",
            accent: "#d97706",
        },
    },
    {
        id: "n4",
        title: "推导公式的时候，还是手写最踏实",
        content:
            "有些结论背起来很快，但遇到边界条件和反例就容易露馅。\n还是老老实实从定义一步步推一遍，再整理成简短的卡片记下来。\n#学习日常 #笔记",
        category: "学习",
        tags: ["学习", "数学"],
        date: "2026-12-19",
        likes: 19,
        textCover: {
            text: "从第一性原理出发\n把每一个边缘情况\n都亲手推一遍",
            bg: "linear-gradient(145deg, #f3e8ff 0%, #e9d5ff 100%)",
            color: "#581c87",
            accent: "#9333ea",
        },
    },
    {
        id: "n5",
        title: "关于极简工作流的一点想法",
        content:
            "能用原生 CSS 解决的就不装重型 JS 库，能用本地 TS 文件管的数据就不搭数据库。\n维护成本低了，才更愿意长期写下去。\n#随想 #极简",
        category: "随想",
        tags: ["随想", "极简"],
        date: "2026-12-15",
        likes: 35,
        textCover: {
            text: "少一点依赖\n多一点留白\n慢慢维护一个小站",
            bg: "linear-gradient(145deg, #ffe4e6 0%, #fecdd3 100%)",
            color: "#881337",
            accent: "#e11d48",
        },
    },
    {
        id: "n6",
        title: "今天也在图书馆待了一整天",
        content:
            "换了个靠窗的位置，光线很好。\n整理完手头的待办清单，顺便把看板时间轴的跨度切换也写好了。\n#日常 #专注",
        category: "日常",
        tags: ["日常", "图书馆"],
        date: "2026-12-12",
        likes: 22,
        textCover: {
            text: "图书馆窗边\n安静待上一整天\n效率拉满",
            bg: "linear-gradient(145deg, #e2e8f0 0%, #cbd5e1 100%)",
            color: "#1e293b",
            accent: "#475569",
        },
    },
];