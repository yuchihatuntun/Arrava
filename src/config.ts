import type {
    LicenseConfig,
    NavBarConfig,
    ProfileConfig,
    SiteConfig,
} from "./types/config";
import { LinkPreset } from "./types/config";

export const siteConfig: SiteConfig = {
    title: "Arrava",
    subtitle: "记录思考、技术与生活",
    lang: "zh_CN",
    themeColor: {
        hue: 8, // 主题色相（0~360）
        fixed: false, // 设为 true 可隐藏访客的配色切换按钮
    },
    banner: {
        enable: true, // 开启或关闭顶部图片
        src: "/images/demo-banner.png",
        position: "center",
        credit: {
            enable: false,
            text: "",
            url: "",
        },
    },
    toc: {
        enable: true, // 文章页右侧显示目录
        depth: 2, // 目录抓取的标题层级（1~3）
    },
    favicon: [],
};

export const navBarConfig: NavBarConfig = {
    links: [
        LinkPreset.Home,
        LinkPreset.Archive,
        {
            name: "数据",
            url: "/stats/",
        },
        {
            name: "计划",
            url: "/planner/",
        },
        {
            name: "笔记",
            url: "/notes/",
        },
        {
            name: "记账",
            url: "/ledger/",
        },
        LinkPreset.About,
        {
            name: "GitHub",
            url: "https://github.com/yuchihatuntun/Arrava",
            external: true, // 外部链接会新标签页打开并带小图标
        },
    ],
};

export const profileConfig: ProfileConfig = {
    // 头像图片
    avatar: "/images/avatar.jpg",
    name: "Tuntun Yuchiha",
    bio: "I am gay.",
    links: [
        {
            name: "GitHub",
            icon: "fa6-brands:github",
            url: "https://github.com/yuchihatuntun",
        },
        {
            name: "Email",
            icon: "fa6-solid:envelope",
            url: "xurlin7@mail2.sysu.edu.cn",
        },
    ],
};

export const licenseConfig: LicenseConfig = {
    enable: true,
    name: "CC BY-NC-SA 4.0",
    url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
};