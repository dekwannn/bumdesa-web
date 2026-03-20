"use client";
import Link from "next/link";
import {
  FileText,
  Wallet,
  BarChart2,
  BookOpen,
  FolderOpen,
  PiggyBank,
  ChevronRight,
  Building2,
  Lightbulb,
} from "lucide-react";

const modules = [
  {
    href: "/piutang-penyertaan",
    icon: FileText,
    title: "Piutang Penyertaan",
    desc: "Daftar piutang dana penyertaan anggota BUMDesa.",
    colorClass: "card-green",
  },
  {
    href: "/piutang-gsm",
    icon: FolderOpen,
    title: "Piutang GSM",
    desc: "Pengelolaan piutang unit usaha Ganesha Sari Mandiri.",
    colorClass: "card-blue",
  },
  {
    href: "/tabungan",
    icon: PiggyBank,
    title: "Tabungan",
    desc: "Data tabungan anggota dan saldo simpanan berjalan.",
    colorClass: "card-amber",
  },
  {
    href: "/transaksi-kas",
    icon: Wallet,
    title: "Transaksi Kas",
    desc: "Kas harian masuk & keluar seluruh unit usaha 2025.",
    colorClass: "card-emerald",
  },
  {
    href: "/mutasi",
    icon: BarChart2,
    title: "Neraca Lajur",
    desc: "Mutasi, saldo, laba/rugi, dan neraca akhir semua akun.",
    colorClass: "card-purple",
  },
  {
    href: "/laporan",
    icon: BookOpen,
    title: "Laporan Keuangan",
    desc: "Rugi Laba, Neraca, Arus Kas, Rasio & Kesehatan BUMDesa.",
    colorClass: "card-indigo",
  },
];

export default function DashboardPage() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

        .dash {
          font-family: 'Plus Jakarta Sans', sans-serif;
          flex: 1;
          min-height: 100vh;
          background: #f4f6f9;
          color: #1e293b;
          padding: 36px 40px 60px;
          overflow-y: auto;
        }

        /* ── Greeting ── */
        .dash-greeting { margin-bottom: 24px; }
        .dash-greeting h1 {
          font-size: 22px; font-weight: 700; color: #0f172a;
          letter-spacing: -0.02em; line-height: 1.2; margin: 0 0 4px;
        }
        .dash-greeting p { font-size: 13px; color: #94a3b8; margin: 0; }

        /* ── Info card ── */
        .dash-info {
          display: flex; align-items: flex-start; gap: 16px;
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 14px; padding: 20px 22px;
          margin-bottom: 32px;
          box-shadow: 0 1px 4px rgba(0,0,0,0.04);
        }
        .dash-info-icon {
          width: 48px; height: 48px; min-width: 48px;
          background: rgba(22,163,74,0.08);
          border: 1px solid rgba(22,163,74,0.18);
          border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          color: #16a34a; flex-shrink: 0;
        }
        .dash-info-name {
          font-weight: 700; font-size: 15px; color: #0f172a;
          margin: 0 0 3px; letter-spacing: -0.01em;
        }
        .dash-info-meta { font-size: 12px; color: #64748b; line-height: 1.7; margin: 0; }
        .dash-badge {
          display: inline-block; margin-top: 8px; padding: 3px 10px;
          background: rgba(22,163,74,0.08); border: 1px solid rgba(22,163,74,0.2);
          border-radius: 99px; font-size: 11px; color: #16a34a; font-weight: 600;
        }

        /* ── Section label ── */
        .dash-section-label {
          font-size: 10.5px; font-weight: 600; color: #94a3b8;
          text-transform: uppercase; letter-spacing: 0.09em; margin-bottom: 12px;
        }

        /* ── Module grid — 3 kolom fixed, pas 6 kartu ── */
        .dash-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 32px;
        }

        /* ── Card base ── */
        .dash-card {
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 14px; padding: 18px 16px;
          text-decoration: none;
          display: flex; flex-direction: column;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
          transition: background 0.18s, border-color 0.18s, box-shadow 0.18s, transform 0.15s;
        }
        .dash-card:hover {
          box-shadow: 0 4px 16px rgba(0,0,0,0.08);
          transform: translateY(-1px);
        }
        .dash-card-icon {
          width: 38px; height: 38px; border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 12px; flex-shrink: 0;
        }
        .dash-card-title {
          font-size: 13px; font-weight: 700; color: #0f172a;
          margin: 0 0 5px; letter-spacing: -0.01em; line-height: 1.3;
        }
        .dash-card-desc {
          font-size: 11.5px; color: #64748b; line-height: 1.55; margin: 0; flex: 1;
        }
        .dash-card-link {
          display: flex; align-items: center; gap: 2px;
          margin-top: 12px; font-size: 11.5px; font-weight: 600;
        }

        /* ── Color variants ── */
        .card-green .dash-card-icon  { background: rgba(22,163,74,0.08);   border: 1px solid rgba(22,163,74,0.18);   color: #16a34a; }
        .card-green .dash-card-link  { color: #16a34a; }
        .card-green:hover            { border-color: rgba(22,163,74,0.3); }

        .card-blue .dash-card-icon   { background: rgba(37,99,235,0.08);   border: 1px solid rgba(37,99,235,0.18);   color: #2563eb; }
        .card-blue .dash-card-link   { color: #2563eb; }
        .card-blue:hover             { border-color: rgba(37,99,235,0.3); }

        .card-amber .dash-card-icon  { background: rgba(217,119,6,0.08);   border: 1px solid rgba(217,119,6,0.18);   color: #d97706; }
        .card-amber .dash-card-link  { color: #d97706; }
        .card-amber:hover            { border-color: rgba(217,119,6,0.3); }

        .card-emerald .dash-card-icon{ background: rgba(5,150,105,0.08);   border: 1px solid rgba(5,150,105,0.18);   color: #059669; }
        .card-emerald .dash-card-link{ color: #059669; }
        .card-emerald:hover          { border-color: rgba(5,150,105,0.3); }

        .card-purple .dash-card-icon { background: rgba(124,58,237,0.08);  border: 1px solid rgba(124,58,237,0.18);  color: #7c3aed; }
        .card-purple .dash-card-link { color: #7c3aed; }
        .card-purple:hover           { border-color: rgba(124,58,237,0.3); }

        .card-indigo .dash-card-icon { background: rgba(79,70,229,0.08);   border: 1px solid rgba(79,70,229,0.18);   color: #4f46e5; }
        .card-indigo .dash-card-link { color: #4f46e5; }
        .card-indigo:hover           { border-color: rgba(79,70,229,0.3); }

        /* ── Tips banner ── */
        .dash-tips {
          display: flex; align-items: flex-start; gap: 12px;
          background: #fffbeb;
          border: 1px solid #fde68a;
          border-radius: 12px; padding: 14px 16px;
          font-size: 12.5px; color: #92400e; line-height: 1.6;
        }
        .dash-tips-icon { color: #f59e0b; flex-shrink: 0; margin-top: 1px; }
        .dash-tips strong { color: #b45309; font-weight: 600; }

        /* ── Responsive ── */
        @media (max-width: 640px) {
          .dash { padding: 24px 20px 48px; }
          .dash-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 400px) {
          .dash-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <main className="dash">
        {/* Greeting */}
        <div className="dash-greeting">
          <h1>Selamat Datang</h1>
          <p>Sistem Informasi Keuangan BUMDesa Sari Guna Amertha</p>
        </div>

        {/* Info card */}
        <div className="dash-info">
          <div className="dash-info-icon">
            <Building2 size={22} />
          </div>
          <div>
            <p className="dash-info-name">BUMDesa Sari Guna Amertha</p>
            <p className="dash-info-meta">
              Badan Hukum No. AHU-03829.AH.01.33.TAHUN 2022<br />
              Desa Sinabun, Kecamatan Sawan, Kabupaten Buleleng
            </p>
            <span className="dash-badge">Tahun Laporan: 2025</span>
          </div>
        </div>

        {/* Module grid */}
        <p className="dash-section-label">Modul Tersedia</p>
        <div className="dash-grid">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <Link key={m.href} href={m.href} className={`dash-card ${m.colorClass}`}>
                <div className="dash-card-icon">
                  <Icon size={17} />
                </div>
                <p className="dash-card-title">{m.title}</p>
                <p className="dash-card-desc">{m.desc}</p>
                <span className="dash-card-link">
                  Buka <ChevronRight size={12} />
                </span>
              </Link>
            );
          })}
        </div>

        {/* Tips */}
        <div className="dash-tips">
          <Lightbulb size={15} className="dash-tips-icon" />
          <span>
            <strong>Tips:</strong> Gunakan menu di sidebar kiri untuk berpindah antar modul.
            Data tersinkronisasi langsung dengan Google Sheets.
          </span>
        </div>
      </main>
    </>
  );
}