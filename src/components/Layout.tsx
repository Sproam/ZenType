import React from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { X, Minus, Square } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const appWindow = getCurrentWindow();

  const handleMinimize = () => appWindow.minimize();
  const handleToggleMaximize = async () => {
    if (await appWindow.isMaximized()) {
        appWindow.unmaximize();
    } else {
        appWindow.maximize();
    }
  };
  const handleClose = () => appWindow.close();

  return (
    <div className="min-h-screen bg-background text-subtext font-mono flex flex-col">
      {/* Title Bar */}
      <div
        data-tauri-drag-region
        className="h-10 flex items-center justify-between px-3 fixed top-0 w-full z-50 bg-background/90 backdrop-blur-sm"
      >
        <div className="w-24"></div>
        <div className="text-sm font-bold opacity-50 select-none pointer-events-none">ZenType</div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            data-tauri-drag-region="false"
            className="h-8 w-10 flex items-center justify-center rounded hover:bg-surface/60 transition"
            onClick={handleMinimize}
            aria-label="Minimize"
          >
            <Minus size={14} />
          </button>
          <button
            type="button"
            data-tauri-drag-region="false"
            className="h-8 w-10 flex items-center justify-center rounded hover:bg-surface/60 transition"
            onClick={handleToggleMaximize}
            aria-label="Maximize"
          >
            <Square size={12} />
          </button>
          <button
            type="button"
            data-tauri-drag-region="false"
            className="h-8 w-10 flex items-center justify-center rounded hover:bg-red-500/80 transition"
            onClick={handleClose}
            aria-label="Close"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 flex flex-col items-center justify-center pt-10 p-6">
        {children}
      </main>
    </div>
  );
};

export default Layout;
