# ZenType

A minimalist typing practice app built with Tauri 2.0, React, and Rust.

## Prerequisites

- Node.js
- Rust (latest stable)
- VS Code (recommended)

## Setup

1. Install Frontend Dependencies:
   ```bash
   npm install
   ```

2. Run in Development Mode:
   ```bash
   npm run tauri dev
   ```

## Project Structure

- **src/**: React Frontend
  - **components/**: UI Components (TypingArea, StatsBar, etc.)
  - **hooks/**: Custom logic (useTyping)
- **src-tauri/**: Rust Backend
  - **src/main.rs**: Command handlers & Database logic
  - **tauri.conf.json**: App configuration

## Features implemented

- **Real-time WPM/Accuracy**: Calculates performance as you type.
- **SQLite Integration**: Saves records to `app_data/zentype.db` via Rust.
- **Custom Word Lists**: Backend command `get_word_list` handles content.
- **Immersive UI**: Custom title bar and minimal styling.
