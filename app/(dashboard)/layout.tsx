// app/(dashboard)/layout.tsx
import Sidebar from "@/components/Sidebar";
import UserMenu from "@/components/UserMenu";
import { SidebarProvider } from "@/components/SidebarProvider";
import MainWrapper from "@/components/MainWrapper";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div style={{ display: "flex", minHeight: "100vh", background: "#f4f6f9" }}>
        <Sidebar />
        <MainWrapper>
          {/* Header */}
          <header style={{
            position: "sticky",
            top: 0,
            zIndex: 30,
            background: "#ffffff",
            borderBottom: "1px solid #e2e8f0",
            padding: "0 24px",
            height: 52,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
            boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          }}>
            <p style={{
              fontSize: 12,
              color: "#94a3b8",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 500,
              letterSpacing: "0.01em",
              margin: 0,
            }}>
              Sistem Informasi Keuangan BUMDesa
            </p>
            <UserMenu />
          </header>

          {/* Page content */}
          {children}
        </MainWrapper>
      </div>
    </SidebarProvider>
  );
}