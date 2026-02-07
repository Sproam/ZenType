**Role:** 你是一位精通 Rust 和 React 的全栈工程师，擅长使用 Tauri 2.0 构建高性能桌面应用。

**Project:** ZenType (简约打字程序)

**Tech Stack:**
- **Frontend:** React, TypeScript, Tailwind CSS, Lucide-react (图标), Framer Motion (动画).
- **Backend:** Tauri (Rust), SQLite (用于存储练习记录).

**Project Structure & Requirements:**

#### 1. 后端需求 (Rust - `src-tauri/src/main.rs`)
请为我实现以下 Rust 命令（Commands）：
- `get_word_list(category: String) -> Vec<String>`: 根据分类（如常用词、代码片段、英语单词）读取本地资源文件并返回单词列表。
- `save_record(wpm: f32, accuracy: f32, duration: i32)`: 将打字成绩保存至本地 SQLite 数据库或 JSON 文件中。
- `get_statistics() -> Summary`: 从本地获取历史最高 WPM、平均准确率等数据。

#### 2. 前端状态管理 (React Hooks)
请设计一个 `useTyping` 自定义 Hook，逻辑如下：
- **状态:** `userInput` (当前输入), `targetText` (目标文本), `startTime`, `wpm`, `accuracy`, `isFinished`.
- **逻辑:** 监听键盘事件，比对输入字符，计算实时 WPM（字数/分钟）和错误率。

#### 3. 核心 UI 组件清单
请按以下顺序为我生成代码：
- **`Layout.tsx`**: 一个极简的沉浸式布局，支持 macOS 信号灯样式和自定义标题栏。
- **`TypingArea.tsx`**: 核心打字区。未输入的字符显示灰色，输入正确显示白色，输入错误显示红色并带有轻微抖动动画。
- **`StatsBar.tsx`**: 顶部实时显示 WPM 和进度的状态条。
- **`ResultModal.tsx`**: 打字结束后的成绩结算弹窗，包含简单的 Recharts 图表展示速度波动。

#### 4. 样式规范 (Tailwind)
- 字体：使用 Monospace 字体（如 JetBrains Mono 或 Fira Code）。