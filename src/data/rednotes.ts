import rawNotes from "./rednotes.json";

export interface RedNoteTextCover {
    // 没图片时使用的纯文字封面卡片
    text: string;
    bg: string;
    color?: string;
    accent?: string;
}

export interface RedNoteComment {
    id?: string;
    identity?: "author" | "friend" | "reader" | "guest" | string; // 评论发布人身份
    content: string;
}

export interface RedNoteItem {
    id: string;
    title: string;
    content: string; // 支持换行，正文中 #标签 会自动高亮
    category: string;
    tags?: string[];
    date: string; // YYYY-MM-DD
    location?: string;
    likes: number; // 初始点赞数（前端点击可本地切换 +1）
    images?: string[]; // 图片路径（统一放在 public/images/rednotes/，多张时弹窗支持左右切换）
    coverIndex?: number; // images 中作为封面的下标，缺省按 0 处理
    draft?: boolean; // 草稿：仅本地预览，确认后再取消草稿
    pinned?: boolean; // 置顶
    authorName?: string; // 发布人昵称
    authorAvatar?: string; // 发布人头像（/images/... 或外链）
    comments?: RedNoteComment[]; // 预置评论（含发布人身份）
    textCover?: RedNoteTextCover;
}

// 兼容旧类型名
export type NoteItem = RedNoteItem;

export const noteCategories = ["全部", "学习", "开发", "日常", "工具", "随想"];

// 唯一数据源：src/data/rednotes.json
export const rednotesData = rawNotes as unknown as RedNoteItem[];

// 兼容旧的导出名，现有页面与搜索索引无需修改调用方式
export const notesData: RedNoteItem[] = rednotesData;
