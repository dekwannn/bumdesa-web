"use client";
// components/MainWrapper.tsx
import { useSidebar } from "./SidebarProvider";

export default function MainWrapper({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar();
  const sidebarWidth = collapsed ? 64 : 256;

  return (
    <div
      style={{
        marginLeft: sidebarWidth,
        width: `calc(100vw - ${sidebarWidth}px)`,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        transition: "margin-left 0.25s cubic-bezier(0.4,0,0.2,1), width 0.25s cubic-bezier(0.4,0,0.2,1)",
      }}
    >
      {children}
    </div>
  );
}