"use client";

import { useState, useEffect, useCallback } from "react";
import {
  AlertCircle,
  RefreshCw,
  Search,
  TrendingUp,
  TrendingDown,
  Wallet,
  ChevronLeft,
  ChevronRight,
  Activity,
  Heart,
  BarChart2,
  BookOpen,
  Landmark,
  Droplets,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────
type NLRow = { no: string; noRek: string; namaAkun: string; neracaAwalD: number; neracaAwalK: number; mutasiD: number; mutasiK: number; saldoD: number; saldoK: number; labaRugiD: number; labaRugiK: number; neracaAkhirD: number; neracaAkhirK: number; };
type RLRow = { no: string; uraian: string; jumlah2024: number; jumlah2025: number; };
type ArusRow = { noAkun: string; namaAkun: string; awal: number; pemasukanKas: number; pengeluaranKas: number; sisaKas: number; };
type RazioItem = { no: number; nama: string; pembilang: string; penyebut: string; nilaiP: number; nilaiQ: number; hasil: number; keterangan: string; };
type KesehatanData = { totalSkor: number; rekomendasi: string; indikators: { nama: string; nilai: number; skor: number }[]; };

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];
const DEFAULT_PAGE_SIZE = 25;

function fmt(num: number) {
  if (!num) return "-";
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num);
}
function fmtPct(num: number) { return `${(num * 100).toFixed(2)}%`; }
function fmtRatio(num: number) { return num.toFixed(2) + "x"; }

function ScoreBadge({ skor }: { skor: number }) {
  const color = skor >= 3
    ? "bg-green-50 text-green-700 border border-green-200"
    : skor === 2
      ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
      : "bg-red-50 text-red-600 border border-red-200";
  return <span className={`px-2.5 py-0.5 rounded-lg text-xs font-bold ${color}`}>{skor}</span>;
}

function StatusBadge({ label }: { label: string }) {
  const upper = label.toUpperCase();
  const style = upper.includes("SEHAT")
    ? "bg-green-50 text-green-700 border-green-200"
    : upper.includes("BERKEMBANG")
      ? "bg-yellow-50 text-yellow-700 border-yellow-200"
      : "bg-red-50 text-red-600 border-red-200";
  return <span className={`px-5 py-1.5 rounded-xl border font-bold text-sm ${style}`}>{label}</span>;
}

function PaginationFooter({ page, pageSize, total, onPageChange, onPageSizeChange }: {
  page: number; pageSize: number; total: number;
  onPageChange: (p: number) => void; onPageSizeChange: (s: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function getPageNumbers() {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push("...");
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  }

  if (total === 0) return null;

  return (
    <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-4 flex-wrap">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Tampilkan</span>
          <select value={pageSize} onChange={e => { onPageSizeChange(Number(e.target.value)); onPageChange(1); }}
            className="border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
            {PAGE_SIZE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <span className="text-xs text-slate-400">baris</span>
        </div>
        <span className="text-xs text-slate-400">
          {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} dari{" "}
          <span className="font-semibold text-slate-600">{total}</span> baris
        </span>
      </div>
      <div className="flex items-center gap-1">
        <button onClick={() => onPageChange(Math.max(1, page - 1))} disabled={page === 1}
          className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
          <ChevronLeft size={14} />
        </button>
        {getPageNumbers().map((p, i) =>
          p === "..." ? (
            <span key={`e-${i}`} className="px-2 text-slate-300 text-xs">•••</span>
          ) : (
            <button key={p} onClick={() => onPageChange(p as number)}
              className={`min-w-[32px] h-8 rounded-lg text-xs font-medium transition border ${page === p ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
              {p}
            </button>
          )
        )}
        <button onClick={() => onPageChange(Math.min(totalPages, page + 1))} disabled={page === totalPages}
          className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function LaporanPage() {
  const [activeTab, setActiveTab] = useState<"nl" | "rl" | "arus" | "razio" | "kesehatan">("rl");
  const [nlData, setNlData] = useState<NLRow[]>([]);
  const [rlData, setRlData] = useState<RLRow[]>([]);
  const [arusData, setArusData] = useState<ArusRow[]>([]);
  const [razioData, setRazioData] = useState<RazioItem[]>([]);
  const [kesehatanData, setKesehatanData] = useState<KesehatanData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [searchNL, setSearchNL] = useState("");
  const [pageNL, setPageNL] = useState(1);
  const [pageSizeNL, setPageSizeNL] = useState(DEFAULT_PAGE_SIZE);

  const [searchArus, setSearchArus] = useState("");
  const [pageArus, setPageArus] = useState(1);
  const [pageSizeArus, setPageSizeArus] = useState(DEFAULT_PAGE_SIZE);

  const [loadedTabs, setLoadedTabs] = useState<Set<string>>(new Set());

  const fetchTab = useCallback(async (tab: string) => {
    if (loadedTabs.has(tab)) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/laporan?sheet=${tab}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      if (tab === "nl") setNlData(json.data);
      else if (tab === "rl") setRlData(json.data);
      else if (tab === "arus") setArusData(json.data);
      else if (tab === "razio") setRazioData(json.data);
      else if (tab === "kesehatan") setKesehatanData(json.data);
      setLoadedTabs(prev => new Set([...prev, tab]));
    } catch { setError("Gagal memuat data laporan."); }
    finally { setLoading(false); }
  }, [loadedTabs]);

  useEffect(() => { fetchTab(activeTab); }, [activeTab, fetchTab]);

  function handleTabChange(tab: typeof activeTab) {
    setActiveTab(tab);
    setPageNL(1); setPageArus(1);
  }

  const tabs = [
    { key: "rl" as const, label: "Rugi Laba", icon: <TrendingUp size={14} /> },
    { key: "nl" as const, label: "Neraca", icon: <Landmark size={14} /> },
    { key: "arus" as const, label: "Arus Kas", icon: <Droplets size={14} /> },
    { key: "razio" as const, label: "Rasio", icon: <BarChart2 size={14} /> },
    { key: "kesehatan" as const, label: "Kesehatan", icon: <Heart size={14} /> },
  ];

  // Filtered + paginated
  const filteredNL = nlData.filter(r =>
    r.namaAkun.toLowerCase().includes(searchNL.toLowerCase()) || r.noRek.includes(searchNL)
  );
  const displayedNL = filteredNL.slice((pageNL - 1) * pageSizeNL, pageNL * pageSizeNL);

  const filteredArus = arusData.filter(r =>
    r.namaAkun.toLowerCase().includes(searchArus.toLowerCase()) || r.noAkun.includes(searchArus)
  );
  const displayedArus = filteredArus.slice((pageArus - 1) * pageSizeArus, pageArus * pageSizeArus);

  // RL sections
  const rlPendapatan = rlData.filter(r => r.no.startsWith("1") && !r.uraian.toLowerCase().includes("jumlah") && r.jumlah2025 > 0);
  const rlBiaya = rlData.filter(r => r.no.startsWith("2") && !r.uraian.toLowerCase().includes("jumlah") && r.jumlah2025 > 0);
  const rlHasil = rlData.filter(r => r.no.startsWith("3") && !r.uraian.toLowerCase().includes("jumlah") && r.jumlah2025 > 0);
  const rlTotal = rlData.find(r => r.uraian.toLowerCase().includes("setelah pajak"));
  const rlTotalPendapatan = rlData.find(r => r.uraian.toLowerCase().includes("jumlah pendapatan"));
  const rlTotalBiaya = rlData.find(r => r.uraian.toLowerCase().includes("jumlah biaya"));

  const thClass = "px-3 py-3 text-left text-slate-400 text-xs font-semibold uppercase tracking-wide";
  const thRight = "px-3 py-3 text-right text-slate-400 text-xs font-semibold uppercase tracking-wide";
  const tdBase = "px-3 py-2.5 text-xs";

  return (
    <main className="flex-1 p-6 bg-[#f4f6f9] min-h-screen space-y-5">
      {/* ── Page Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Laporan Keuangan</h1>
          <p className="text-slate-400 text-sm mt-0.5">Per 31 Desember 2025 · Read-only dari Google Sheets</p>
        </div>
      </div>

      {/* ── Alert ── */}
      {error && (
        <div className="flex items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          <div className="flex items-center gap-2"><AlertCircle size={15} className="shrink-0" />{error}</div>
          <button onClick={() => setError("")} className="text-red-400 hover:text-red-600">✕</button>
        </div>
      )}

      {/* ── Card ── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">

        {/* ── Tab bar ── */}
        <div className="flex border-b border-slate-100 overflow-x-auto">
          {tabs.map(tab => (
            <button key={tab.key} onClick={() => handleTabChange(tab.key)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold whitespace-nowrap transition border-b-2 -mb-px ${
                activeTab === tab.key
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}>
              {tab.icon}{tab.label}
            </button>
          ))}
          <div className="ml-auto flex items-center px-4">
            <button onClick={() => { setLoadedTabs(new Set()); fetchTab(activeTab); }}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-500 hover:bg-slate-50 transition">
              <RefreshCw size={12} /> Refresh
            </button>
          </div>
        </div>

        {/* ── Loading ── */}
        {loading ? (
          <div className="py-20 text-center text-slate-400 space-y-2">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm">Memuat data dari Google Sheets...</p>
          </div>
        ) : (
          <>
            {/* ════════ RUGI LABA ════════ */}
            {activeTab === "rl" && (
              <div className="p-6 space-y-6">
                {/* Title */}
                <div className="text-center pb-4 border-b border-slate-100">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">Laporan Keuangan</p>
                  <h2 className="text-lg font-bold text-slate-800">Rugi / Laba</h2>
                  <p className="text-slate-400 text-sm mt-0.5">BUMDesa Sari Guna Amertha · Per 31 Desember 2025</p>
                </div>

                {/* Summary cards */}
                {rlTotalPendapatan && rlTotalBiaya && rlTotal && (
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Pendapatan 2025</p>
                        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                          <TrendingUp size={14} className="text-blue-500" />
                        </div>
                      </div>
                      <p className="text-lg font-bold text-blue-600">{fmt(rlTotalPendapatan.jumlah2025)}</p>
                      <p className="text-xs text-slate-400 mt-1">2024: {fmt(rlTotalPendapatan.jumlah2024)}</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Total Biaya 2025</p>
                        <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center">
                          <TrendingDown size={14} className="text-red-500" />
                        </div>
                      </div>
                      <p className="text-lg font-bold text-red-500">{fmt(rlTotalBiaya.jumlah2025)}</p>
                      <p className="text-xs text-slate-400 mt-1">2024: {fmt(rlTotalBiaya.jumlah2024)}</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Hasil Usaha Bersih</p>
                        <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
                          <Wallet size={14} className="text-green-500" />
                        </div>
                      </div>
                      <p className="text-lg font-bold text-green-600">{fmt(rlTotal.jumlah2025)}</p>
                      <p className="text-xs text-slate-400 mt-1">2024: {fmt(rlTotal.jumlah2024)}</p>
                    </div>
                  </div>
                )}

                {/* Detail table */}
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50">
                        <th className="px-4 py-3 text-left text-slate-400 text-xs font-semibold uppercase tracking-wide w-16">No.</th>
                        <th className="px-4 py-3 text-left text-slate-400 text-xs font-semibold uppercase tracking-wide">Uraian</th>
                        <th className="px-4 py-3 text-right text-slate-400 text-xs font-semibold uppercase tracking-wide">Tahun 2024</th>
                        <th className="px-4 py-3 text-right text-slate-400 text-xs font-semibold uppercase tracking-wide">Tahun 2025</th>
                        <th className="px-4 py-3 text-right text-slate-400 text-xs font-semibold uppercase tracking-wide">Δ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {/* Pendapatan section */}
                      <tr className="bg-blue-50/60">
                        <td colSpan={5} className="px-4 py-2 font-bold text-blue-700 text-xs uppercase tracking-wide">1. Pendapatan</td>
                      </tr>
                      {rlPendapatan.map((r, i) => (
                        <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-4 py-2.5 text-slate-400 text-xs">{r.no}</td>
                          <td className="px-4 py-2.5 text-slate-700 text-xs">{r.uraian}</td>
                          <td className="px-4 py-2.5 text-right text-slate-500 text-xs tabular-nums">{fmt(r.jumlah2024)}</td>
                          <td className="px-4 py-2.5 text-right text-blue-600 font-medium text-xs tabular-nums">{fmt(r.jumlah2025)}</td>
                          <td className="px-4 py-2.5 text-right text-xs tabular-nums">
                            {r.jumlah2024 > 0 && (
                              <span className={`font-medium ${r.jumlah2025 >= r.jumlah2024 ? "text-green-600" : "text-red-500"}`}>
                                {r.jumlah2025 >= r.jumlah2024 ? "▲" : "▼"} {Math.abs(((r.jumlah2025 - r.jumlah2024) / r.jumlah2024) * 100).toFixed(1)}%
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {rlTotalPendapatan && (
                        <tr className="bg-blue-50/60 border-t border-blue-100">
                          <td className="px-4 py-2.5" />
                          <td className="px-4 py-2.5 text-xs font-bold text-blue-700">{rlTotalPendapatan.uraian}</td>
                          <td className="px-4 py-2.5 text-right text-xs font-bold text-blue-700 tabular-nums">{fmt(rlTotalPendapatan.jumlah2024)}</td>
                          <td className="px-4 py-2.5 text-right text-xs font-bold text-blue-700 tabular-nums">{fmt(rlTotalPendapatan.jumlah2025)}</td>
                          <td />
                        </tr>
                      )}

                      {/* Biaya section */}
                      <tr className="bg-red-50/60">
                        <td colSpan={5} className="px-4 py-2 font-bold text-red-600 text-xs uppercase tracking-wide">2. Biaya Usaha</td>
                      </tr>
                      {rlBiaya.map((r, i) => (
                        <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-4 py-2.5 text-slate-400 text-xs">{r.no}</td>
                          <td className="px-4 py-2.5 text-slate-700 text-xs">{r.uraian}</td>
                          <td className="px-4 py-2.5 text-right text-slate-500 text-xs tabular-nums">{fmt(r.jumlah2024)}</td>
                          <td className="px-4 py-2.5 text-right text-red-500 font-medium text-xs tabular-nums">{fmt(r.jumlah2025)}</td>
                          <td className="px-4 py-2.5 text-right text-xs tabular-nums">
                            {r.jumlah2024 > 0 && (
                              <span className={`font-medium ${r.jumlah2025 <= r.jumlah2024 ? "text-green-600" : "text-red-500"}`}>
                                {r.jumlah2025 <= r.jumlah2024 ? "▼" : "▲"} {Math.abs(((r.jumlah2025 - r.jumlah2024) / r.jumlah2024) * 100).toFixed(1)}%
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {rlTotalBiaya && (
                        <tr className="bg-red-50/60 border-t border-red-100">
                          <td className="px-4 py-2.5" />
                          <td className="px-4 py-2.5 text-xs font-bold text-red-600">{rlTotalBiaya.uraian}</td>
                          <td className="px-4 py-2.5 text-right text-xs font-bold text-red-600 tabular-nums">{fmt(rlTotalBiaya.jumlah2024)}</td>
                          <td className="px-4 py-2.5 text-right text-xs font-bold text-red-600 tabular-nums">{fmt(rlTotalBiaya.jumlah2025)}</td>
                          <td />
                        </tr>
                      )}

                      {/* Hasil Usaha section */}
                      <tr className="bg-green-50/60">
                        <td colSpan={5} className="px-4 py-2 font-bold text-green-700 text-xs uppercase tracking-wide">3. Hasil Usaha Per Unit</td>
                      </tr>
                      {rlHasil.map((r, i) => (
                        <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-4 py-2.5 text-slate-400 text-xs">{r.no}</td>
                          <td className="px-4 py-2.5 text-slate-700 text-xs">{r.uraian}</td>
                          <td className="px-4 py-2.5 text-right text-slate-500 text-xs tabular-nums">{fmt(r.jumlah2024)}</td>
                          <td className="px-4 py-2.5 text-right text-green-600 font-medium text-xs tabular-nums">{fmt(r.jumlah2025)}</td>
                          <td className="px-4 py-2.5 text-right text-xs tabular-nums">
                            {r.jumlah2024 > 0 && (
                              <span className={`font-medium ${r.jumlah2025 >= r.jumlah2024 ? "text-green-600" : "text-red-500"}`}>
                                {r.jumlah2025 >= r.jumlah2024 ? "▲" : "▼"} {Math.abs(((r.jumlah2025 - r.jumlah2024) / r.jumlah2024) * 100).toFixed(1)}%
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {rlData.filter(r =>
                        ["Hasil Usaha Sampai Hari Ini Sebelum Pajak", "Pajak Tahun Hasil Usaha", "Hasil Usaha Total Setelah Pajak"]
                          .some(k => r.uraian.includes(k.split("(")[0].trim()))
                      ).map((r, i) => (
                        <tr key={i} className={`${r.uraian.includes("Setelah Pajak") ? "bg-green-50/80 border-t-2 border-green-200" : "bg-slate-50"}`}>
                          <td className="px-4 py-2.5" />
                          <td className="px-4 py-2.5 text-xs font-bold text-slate-700">{r.uraian}</td>
                          <td className="px-4 py-2.5 text-right text-xs font-bold text-slate-500 tabular-nums">{fmt(r.jumlah2024)}</td>
                          <td className={`px-4 py-2.5 text-right text-xs font-bold tabular-nums ${r.uraian.includes("Setelah Pajak") ? "text-green-700" : "text-slate-700"}`}>{fmt(r.jumlah2025)}</td>
                          <td />
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ════════ NERACA ════════ */}
            {activeTab === "nl" && (
              <div>
                <div className="px-4 py-3 border-b border-slate-100">
                  <div className="relative max-w-sm">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                    <input type="text" placeholder="Cari nama akun atau No. Rekening..."
                      value={searchNL} onChange={e => { setSearchNL(e.target.value); setPageNL(1); }}
                      className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-slate-50 placeholder:text-slate-300" />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50">
                        <th className={thClass}>No.</th>
                        <th className={thClass}>No. Rek</th>
                        <th className={thClass}>Nama Akun</th>
                        <th className={thRight}>Neraca Awal (D)</th>
                        <th className={thRight}>Neraca Awal (K)</th>
                        <th className={thRight}>Saldo (D)</th>
                        <th className={thRight}>Saldo (K)</th>
                        <th className={thRight}>Laba/Rugi (D)</th>
                        <th className={thRight}>Laba/Rugi (K)</th>
                        <th className="px-3 py-3 text-right text-indigo-500 text-xs font-semibold uppercase tracking-wide bg-indigo-50/60">Neraca Akhir (D)</th>
                        <th className="px-3 py-3 text-right text-indigo-500 text-xs font-semibold uppercase tracking-wide bg-indigo-50/60">Neraca Akhir (K)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {displayedNL.map((r, i) => (
                        <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                          <td className={`${tdBase} text-slate-400`}>{r.no}</td>
                          <td className={`${tdBase} font-mono font-semibold text-indigo-600`}>{r.noRek}</td>
                          <td className={`${tdBase} font-semibold text-slate-700`}>{r.namaAkun}</td>
                          <td className={`${tdBase} text-right text-blue-600 tabular-nums`}>{fmt(r.neracaAwalD)}</td>
                          <td className={`${tdBase} text-right text-red-500 tabular-nums`}>{fmt(r.neracaAwalK)}</td>
                          <td className={`${tdBase} text-right text-blue-600 font-medium tabular-nums`}>{fmt(r.saldoD)}</td>
                          <td className={`${tdBase} text-right text-red-500 font-medium tabular-nums`}>{fmt(r.saldoK)}</td>
                          <td className={`${tdBase} text-right text-red-600 tabular-nums`}>{fmt(r.labaRugiD)}</td>
                          <td className={`${tdBase} text-right text-green-600 tabular-nums`}>{fmt(r.labaRugiK)}</td>
                          <td className={`${tdBase} text-right text-indigo-600 font-bold tabular-nums bg-indigo-50/40`}>{fmt(r.neracaAkhirD)}</td>
                          <td className={`${tdBase} text-right text-indigo-500 font-bold tabular-nums bg-indigo-50/40`}>{fmt(r.neracaAkhirK)}</td>
                        </tr>
                      ))}
                      <tr className="bg-slate-50 border-t-2 border-slate-200">
                        <td colSpan={3} className="px-3 py-3 text-xs font-bold text-slate-600 uppercase tracking-wide">Total</td>
                        <td className="px-3 py-3 text-right text-xs font-bold text-blue-600 tabular-nums">{fmt(filteredNL.reduce((s,r)=>s+r.neracaAwalD,0))}</td>
                        <td className="px-3 py-3 text-right text-xs font-bold text-red-500 tabular-nums">{fmt(filteredNL.reduce((s,r)=>s+r.neracaAwalK,0))}</td>
                        <td className="px-3 py-3 text-right text-xs font-bold text-blue-600 tabular-nums">{fmt(filteredNL.reduce((s,r)=>s+r.saldoD,0))}</td>
                        <td className="px-3 py-3 text-right text-xs font-bold text-red-500 tabular-nums">{fmt(filteredNL.reduce((s,r)=>s+r.saldoK,0))}</td>
                        <td className="px-3 py-3 text-right text-xs font-bold text-red-600 tabular-nums">{fmt(filteredNL.reduce((s,r)=>s+r.labaRugiD,0))}</td>
                        <td className="px-3 py-3 text-right text-xs font-bold text-green-600 tabular-nums">{fmt(filteredNL.reduce((s,r)=>s+r.labaRugiK,0))}</td>
                        <td className="px-3 py-3 text-right text-xs font-bold text-indigo-600 tabular-nums bg-indigo-50/60">{fmt(filteredNL.reduce((s,r)=>s+r.neracaAkhirD,0))}</td>
                        <td className="px-3 py-3 text-right text-xs font-bold text-indigo-500 tabular-nums bg-indigo-50/60">{fmt(filteredNL.reduce((s,r)=>s+r.neracaAkhirK,0))}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <PaginationFooter page={pageNL} pageSize={pageSizeNL} total={filteredNL.length}
                  onPageChange={setPageNL} onPageSizeChange={setPageSizeNL} />
              </div>
            )}

            {/* ════════ ARUS KAS ════════ */}
            {activeTab === "arus" && (
              <div>
                {/* Summary mini-cards */}
                {arusData.length > 0 && (
                  <div className="p-4 border-b border-slate-100 grid grid-cols-3 gap-3">
                    <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Pemasukan Kas</p>
                        <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center">
                          <TrendingUp size={12} className="text-blue-500" />
                        </div>
                      </div>
                      <p className="text-base font-bold text-blue-600">{fmt(arusData.reduce((s,r)=>s+r.pemasukanKas,0))}</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Pengeluaran Kas</p>
                        <div className="w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center">
                          <TrendingDown size={12} className="text-red-500" />
                        </div>
                      </div>
                      <p className="text-base font-bold text-red-500">{fmt(arusData.reduce((s,r)=>s+r.pengeluaranKas,0))}</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Sisa Kas Akhir</p>
                        <div className="w-7 h-7 rounded-lg bg-green-50 flex items-center justify-center">
                          <Wallet size={12} className="text-green-500" />
                        </div>
                      </div>
                      <p className="text-base font-bold text-green-600">{fmt(arusData[0]?.sisaKas || 0)}</p>
                    </div>
                  </div>
                )}
                <div className="px-4 py-3 border-b border-slate-100">
                  <div className="relative max-w-sm">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                    <input type="text" placeholder="Cari nama akun atau No. Akun..."
                      value={searchArus} onChange={e => { setSearchArus(e.target.value); setPageArus(1); }}
                      className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-slate-50 placeholder:text-slate-300" />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50">
                        <th className={thClass}>No. Akun</th>
                        <th className={thClass}>Nama Akun</th>
                        <th className={thRight}>Saldo Awal</th>
                        <th className={thRight}>Pemasukan Kas</th>
                        <th className={thRight}>Pengeluaran Kas</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {displayedArus.map((r, i) => (
                        <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                          <td className={`${tdBase} font-mono font-semibold text-indigo-600`}>{r.noAkun}</td>
                          <td className={`${tdBase} text-slate-700`}>{r.namaAkun}</td>
                          <td className={`${tdBase} text-right text-slate-500 tabular-nums`}>{fmt(r.awal)}</td>
                          <td className={`${tdBase} text-right text-blue-600 font-medium tabular-nums`}>{fmt(r.pemasukanKas)}</td>
                          <td className={`${tdBase} text-right text-red-500 font-medium tabular-nums`}>{fmt(r.pengeluaranKas)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <PaginationFooter page={pageArus} pageSize={pageSizeArus} total={filteredArus.length}
                  onPageChange={setPageArus} onPageSizeChange={setPageSizeArus} />
              </div>
            )}

            {/* ════════ RASIO ════════ */}
            {activeTab === "razio" && (
              <div className="p-6 space-y-6">
                <div className="text-center pb-4 border-b border-slate-100">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">Laporan Keuangan</p>
                  <h2 className="text-lg font-bold text-slate-800">Analisa Rasio Keuangan</h2>
                  <p className="text-slate-400 text-sm mt-0.5">Per 31 Desember 2025</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {razioData.map((r) => (
                    <div key={r.no} className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-sm transition">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <span className="inline-block bg-indigo-50 text-indigo-700 text-xs font-semibold px-2 py-0.5 rounded-md border border-indigo-100 mb-1.5">Rasio {r.no}</span>
                          <h3 className="font-bold text-slate-800 text-sm">{r.nama}</h3>
                        </div>
                        <p className="text-2xl font-bold text-indigo-600 tabular-nums">
                          {r.hasil > 10 ? fmtRatio(r.hasil) : fmtPct(r.hasil / 100)}
                        </p>
                      </div>
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">{r.pembilang}</span>
                          <span className="font-semibold text-slate-700 tabular-nums">{fmt(r.nilaiP)}</span>
                        </div>
                        <div className="border-t border-slate-200 pt-2 flex justify-between items-center">
                          <span className="text-slate-400">{r.penyebut}</span>
                          <span className="font-semibold text-slate-700 tabular-nums">{fmt(r.nilaiQ)}</span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-400 mt-3 italic leading-relaxed">{r.keterangan}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ════════ KESEHATAN ════════ */}
            {activeTab === "kesehatan" && kesehatanData && (
              <div className="p-6 space-y-6">
                <div className="text-center pb-4 border-b border-slate-100">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">Laporan Keuangan</p>
                  <h2 className="text-lg font-bold text-slate-800">Kategori Kesehatan BUMDesa</h2>
                  <p className="text-slate-400 text-sm mt-0.5">Per 31 Desember 2025</p>
                </div>

                {/* Skor & Status */}
                <div className="flex flex-col items-center gap-4 py-4">
                  <div className="relative w-28 h-28">
                    <div className="w-28 h-28 rounded-full border-4 border-yellow-300 bg-yellow-50 flex items-center justify-center shadow-sm">
                      <div className="text-center">
                        <p className="text-4xl font-bold text-slate-800 leading-none">{kesehatanData.totalSkor}</p>
                        <p className="text-xs text-slate-400 mt-1">/ 15</p>
                      </div>
                    </div>
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Total Skor Kesehatan</p>
                    <StatusBadge label={kesehatanData.rekomendasi} />
                  </div>
                </div>

                {/* Indikator detail */}
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Detail Indikator Penilaian</p>
                  <div className="space-y-2">
                    {kesehatanData.indikators.map((ind, i) => (
                      <div key={i} className="flex items-center justify-between px-4 py-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50/70 transition">
                        <div>
                          <p className="font-semibold text-slate-700 text-sm">{ind.nama}</p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Nilai:{" "}
                            <span className="font-semibold text-indigo-600">
                              {ind.nilai > 1 ? fmtRatio(ind.nilai) : fmtPct(ind.nilai)}
                            </span>
                          </p>
                        </div>
                        <div className="text-right">
                          <ScoreBadge skor={ind.skor} />
                          <p className="text-xs text-slate-400 mt-1">skor</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Info BUMDesa */}
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen size={14} className="text-slate-400" />
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Informasi Pelaporan</p>
                  </div>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
                    {[
                      ["Nama BUMDesa", "Sari Guna Amertha"],
                      ["Periode", "Semester II / Tahun 2025"],
                      ["Pengisi Form", "I Ketut Naban (Sekretaris)"],
                      ["Tanggal Lapor", "30 Desember 2025"],
                    ].map(([label, val]) => (
                      <div key={label} className="flex flex-col gap-0.5">
                        <span className="text-slate-400">{label}</span>
                        <span className="text-slate-700 font-semibold">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <Activity size={15} className="text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700 leading-relaxed">
                    Skor kesehatan dihitung otomatis dari data keuangan di Google Sheets. Untuk meningkatkan skor, lihat tab <strong>Rasio</strong> untuk detail analisa.
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}