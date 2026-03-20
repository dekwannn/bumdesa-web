"use client";
// components/Sidebar.tsx
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSidebar } from "./SidebarProvider";
import {
  FileText,
  FolderOpen,
  PiggyBank,
  Wallet,
  BarChart2,
  Archive,
  BookOpen,
  LayoutDashboard,
  ChevronDown,
  PanelLeftClose,
} from "lucide-react";

const menuGroups = [
  {
    label: "Input Data",
    items: [
      { label: "Piutang Penyertaan", href: "/piutang-penyertaan", icon: FileText },
      { label: "Piutang GSM", href: "/piutang-gsm", icon: FolderOpen },
      { label: "Tabungan", href: "/tabungan", icon: PiggyBank },
      { label: "Transaksi Kas", href: "/transaksi-kas", icon: Wallet },
    ],
  },
  {
    label: "Rekap & Neraca",
    items: [
      { label: "Neraca Lajur", href: "/mutasi", icon: BarChart2 },
    //   { label: "Saldo Awal (NL 2024)", href: "/saldo-awal", icon: Archive },
    ],
  },
  {
    label: "Laporan",
    items: [
      { label: "Laporan Keuangan", href: "/laporan", icon: BookOpen },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { collapsed, setCollapsed } = useSidebar();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(
    Object.fromEntries(menuGroups.map((g) => [g.label, true]))
  );

  const toggleGroup = (label: string) => {
    if (collapsed) return;
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        .sidebar {
          font-family: 'Plus Jakarta Sans', sans-serif;
          position: fixed; top: 0; left: 0; height: 100vh;
          background: #0f1117; display: flex; flex-direction: column;
          border-right: 1px solid rgba(255,255,255,0.06);
          transition: width 0.25s cubic-bezier(0.4,0,0.2,1);
          z-index: 40; overflow: hidden;
        }
        .sb-header {
          display: flex; align-items: center; padding: 14px 12px 12px;
          flex-shrink: 0; gap: 10px; border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .sb-logo {
          width: 36px; height: 36px; min-width: 36px;
          background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
          border-radius: 10px; display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 15px; color: #fff;
          box-shadow: 0 2px 8px rgba(34,197,94,0.35); flex-shrink: 0; border: none;
          transition: box-shadow 0.15s, transform 0.15s;
        }
        .sb-logo-btn { cursor: pointer; }
        .sb-logo-btn:hover { box-shadow: 0 4px 16px rgba(34,197,94,0.55); transform: scale(1.07); }
        .sb-brand {
          flex: 1; overflow: hidden; white-space: nowrap;
          transition: opacity 0.15s, max-width 0.25s cubic-bezier(0.4,0,0.2,1);
        }
        .sb-brand-name { font-weight: 700; font-size: 13px; color: #f1f5f9; letter-spacing: -0.01em; line-height: 1.2; }
        .sb-brand-sub { font-size: 10.5px; color: #64748b; line-height: 1.3; margin-top: 1px; }
        .sb-close-btn {
          width: 28px; height: 28px; min-width: 28px;
          display: flex; align-items: center; justify-content: center;
          border-radius: 7px; background: transparent;
          border: 1px solid rgba(255,255,255,0.07); color: #475569; cursor: pointer; flex-shrink: 0;
          transition: background 0.15s, color 0.15s, opacity 0.2s, max-width 0.25s; overflow: hidden;
        }
        .sb-close-btn:hover { background: rgba(255,255,255,0.07); color: #94a3b8; }
        .sb-location { overflow: hidden; transition: max-height 0.2s, opacity 0.15s; }
        .sb-loc-inner { padding: 10px 14px 2px; }
        .sb-loc-badge {
          display: inline-flex; align-items: center; gap: 5px;
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 6px; padding: 3px 8px; font-size: 10.5px; color: #64748b; white-space: nowrap;
        }
        .sb-loc-dot { width: 5px; height: 5px; min-width: 5px; background: #22c55e; border-radius: 50%; }
        .sb-nav { flex: 1; padding: 8px; overflow-y: auto; overflow-x: hidden; display: flex; flex-direction: column; gap: 1px; }
        .sb-nav::-webkit-scrollbar { width: 3px; }
        .sb-nav::-webkit-scrollbar-track { background: transparent; }
        .sb-nav::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 99px; }
        .sb-item {
          display: flex; align-items: center; gap: 10px; padding: 8px 15px; border-radius: 8px;
          font-size: 13px; font-weight: 500; text-decoration: none; color: #64748b;
          transition: background 0.15s, color 0.15s; white-space: nowrap; overflow: hidden; min-height: 36px;
        }
        .sb-item:hover { background: rgba(255,255,255,0.05); color: #cbd5e1; }
        .sb-item:hover .sb-icon { color: #94a3b8; }
        .sb-item.active { background: rgba(34,197,94,0.12); color: #22c55e; }
        .sb-item.active .sb-icon { color: #22c55e; }
        .sb-icon { width: 15px; height: 15px; min-width: 15px; color: #475569; transition: color 0.15s; flex-shrink: 0; }
        .sb-item-label { flex: 1; overflow: hidden; transition: opacity 0.12s; }
        .sb-active-dot { width: 4px; min-width: 4px; height: 4px; background: #22c55e; border-radius: 50%; }
        .sb-wrap { position: relative; }
        .sb-tip {
          position: absolute; left: 52px; top: 50%;
          transform: translateY(-50%) translateX(-4px);
          background: #1e293b; color: #e2e8f0; font-size: 12px; font-weight: 500;
          padding: 5px 10px; border-radius: 7px; white-space: nowrap; pointer-events: none; opacity: 0;
          transition: opacity 0.15s, transform 0.15s; z-index: 100;
          border: 1px solid rgba(255,255,255,0.08); box-shadow: 0 4px 12px rgba(0,0,0,0.4);
        }
        .sb-wrap:hover .sb-tip { opacity: 1; transform: translateY(-50%) translateX(0); }
        .sb-sep { height: 1px; background: rgba(255,255,255,0.05); margin: 5px 2px; flex-shrink: 0; }
        .sb-group { margin-top: 4px; }
        .sb-group-btn {
          display: flex; align-items: center; gap: 6px; padding: 5px 10px 3px;
          background: none; border: none; cursor: pointer; width: 100%; overflow: hidden;
        }
        .sb-group-label {
          font-size: 10.5px; font-weight: 600; color: #334155;
          text-transform: uppercase; letter-spacing: 0.08em; white-space: nowrap; flex: 1; transition: opacity 0.12s;
        }
        .sb-chevron { color: #334155; flex-shrink: 0; transition: transform 0.2s, opacity 0.12s; }
        .sb-chevron.open { transform: rotate(0deg); }
        .sb-chevron.closed { transform: rotate(-90deg); }
        .sb-group-items { display: flex; flex-direction: column; gap: 1px; overflow: hidden; transition: max-height 0.22s cubic-bezier(0.4,0,0.2,1); }
        .sb-footer { padding: 12px 14px; border-top: 1px solid rgba(255,255,255,0.06); flex-shrink: 0; overflow: hidden; transition: opacity 0.15s; }
        .sb-footer-text { font-size: 10.5px; color: #334155; line-height: 1.6; white-space: nowrap; }
        .sb-footer-ver {
          display: inline-block; margin-top: 4px; background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07); border-radius: 4px; padding: 2px 6px;
          font-size: 10px; color: #475569; font-weight: 500; white-space: nowrap;
        }
      `}</style>

      <aside className="sidebar" style={{ width: collapsed ? 64 : 256 }}>
        <div className="sb-header">
          {collapsed ? (
            <button className="sb-logo sb-logo-btn" onClick={() => setCollapsed(false)} title="Buka sidebar">B</button>
          ) : (
            <div className="sb-logo">B</div>
          )}
          <div className="sb-brand" style={{ maxWidth: collapsed ? 0 : 160, opacity: collapsed ? 0 : 1 }}>
            <p className="sb-brand-name">BUMDesa</p>
            <p className="sb-brand-sub">Sari Guna Amertha</p>
          </div>
          <button
            className="sb-close-btn"
            onClick={() => setCollapsed(true)}
            title="Tutup sidebar"
            style={{ maxWidth: collapsed ? 0 : 28, opacity: collapsed ? 0 : 1, padding: collapsed ? 0 : undefined, border: collapsed ? "none" : undefined }}
          >
            <PanelLeftClose size={14} />
          </button>
        </div>

        <div className="sb-location" style={{ maxHeight: collapsed ? 0 : 48, opacity: collapsed ? 0 : 1 }}>
          <div className="sb-loc-inner">
            <span className="sb-loc-badge"><span className="sb-loc-dot" />Desa Sinabun, Kec. Sawan</span>
          </div>
        </div>

        <nav className="sb-nav">
          <div className="sb-wrap">
            <Link href="/" className={`sb-item${pathname === "/" ? " active" : ""}`}>
              <LayoutDashboard className="sb-icon" />
              <span className="sb-item-label" style={{ opacity: collapsed ? 0 : 1 }}>Dashboard</span>
              {pathname === "/" && !collapsed && <span className="sb-active-dot" />}
            </Link>
            {collapsed && <span className="sb-tip">Dashboard</span>}
          </div>
          <div className="sb-sep" />
          {menuGroups.map((group) => {
            const isOpen = openGroups[group.label];
            const itemsVisible = collapsed ? true : isOpen;
            return (
              <div key={group.label} className="sb-group">
                <button className="sb-group-btn" onClick={() => toggleGroup(group.label)}>
                  <span className="sb-group-label" style={{ opacity: collapsed ? 0 : 1 }}>{group.label}</span>
                  <ChevronDown size={12} className={`sb-chevron ${isOpen ? "open" : "closed"}`} style={{ opacity: collapsed ? 0 : 1 }} />
                </button>
                <div className="sb-group-items" style={{ maxHeight: itemsVisible ? group.items.length * 44 : 0 }}>
                  {group.items.map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;
                    return (
                      <div key={item.href} className="sb-wrap">
                        <Link href={item.href} className={`sb-item${isActive ? " active" : ""}`}>
                          <Icon className="sb-icon" />
                          <span className="sb-item-label" style={{ opacity: collapsed ? 0 : 1 }}>{item.label}</span>
                          {isActive && !collapsed && <span className="sb-active-dot" />}
                        </Link>
                        {collapsed && <span className="sb-tip">{item.label}</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="sb-footer" style={{ opacity: collapsed ? 0 : 1 }}>
          <p className="sb-footer-text">© 2025 BUMDesa SGA</p>
          <span className="sb-footer-ver">Admin Panel v1.0</span>
        </div>
      </aside>
    </>
  );
}