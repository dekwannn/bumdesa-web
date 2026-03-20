"use client";

import { useState, useEffect, useCallback } from "react";
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Search,
  Pencil,
  X,
  TrendingDown,
  TrendingUp,
  ArrowLeftRight,
  Scale,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react";

type MutasiRow = {
  noUrut: string; noAkun: string; perkiraan: string;
  bulanLaluM: number; bulanLaluK: number;
  awalM: number; awalK: number;
  mutasiM: number; mutasiK: number;
  hariIniM: number; hariIniK: number;
  saldoM: number; saldoK: number;
  labaRugiM: number; labaRugiK: number;
  neracaAkhirM: number; neracaAkhirK: number;
};

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];
const DEFAULT_PAGE_SIZE = 25;

function formatRupiah(num: number) {
  if (!num) return "-";
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num);
}

function formatShort(num: number) {
  if (!num) return "-";
  if (Math.abs(num) >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}M`;
  if (Math.abs(num) >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}jt`;
  if (Math.abs(num) >= 1_000) return `${(num / 1_000).toFixed(0)}rb`;
  return String(num);
}

const tabs = [
  { key: "ringkasan", label: "Ringkasan" },
  { key: "mutasi", label: "Mutasi" },
  { key: "saldo", label: "Saldo" },
  { key: "labarugi", label: "Laba/Rugi" },
  { key: "neraca", label: "Neraca Akhir" },
] as const;

export default function MutasiPage() {
  const [data, setData] = useState<MutasiRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [activeTab, setActiveTab] = useState<"ringkasan" | "mutasi" | "saldo" | "labarugi" | "neraca">("ringkasan");
  const [saving, setSaving] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<MutasiRow | null>(null);

  const [tanggalAktif, setTanggalAktif] = useState("");
  const [tanggalInput, setTanggalInput] = useState("");
  const [loadingTgl, setLoadingTgl] = useState(false);
  const [showTglForm, setShowTglForm] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/mutasi");
      const json = await res.json();
      if (json.success) setData(json.data);
      else setError(json.error || "Gagal memuat data");
    } catch { setError("Koneksi gagal."); }
    finally { setLoading(false); }
  }, []);

  const fetchTanggal = useCallback(async () => {
    try {
      const res = await fetch("/api/tgl");
      const json = await res.json();
      if (json.success) {
        setTanggalAktif(json.tanggal);
        const d = new Date(json.tanggal);
        if (!isNaN(d.getTime())) setTanggalInput(d.toISOString().split("T")[0]);
      }
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    fetchData();
    fetchTanggal();
  }, [fetchData, fetchTanggal]);

  async function handleTanggalSimpan() {
    if (!tanggalInput) return;
    setLoadingTgl(true);
    setError(""); setSuccess("");
    try {
      const d = new Date(tanggalInput);
      const formatted = `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
      const res = await fetch("/api/tgl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tanggal: formatted }),
      });
      const json = await res.json();
      if (json.success) {
        setSuccess(`Tanggal diubah ke ${tanggalInput} — kolom "Hari Ini" akan diperbarui otomatis oleh Google Sheets`);
        setTanggalAktif(formatted);
        setShowTglForm(false);
        setTimeout(() => fetchData(), 1500);
      } else {
        setError(json.error || "Gagal mengubah tanggal");
      }
    } catch { setError("Gagal mengubah tanggal"); }
    finally { setLoadingTgl(false); }
  }

  const filtered = data.filter((row) =>
    row.perkiraan.toLowerCase().includes(search.toLowerCase()) ||
    row.noAkun.includes(search)
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const displayed = filtered.slice((page - 1) * pageSize, page * pageSize);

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

  const totalMutasiM = data.reduce((s, r) => s + r.mutasiM, 0);
  const totalMutasiK = data.reduce((s, r) => s + r.mutasiK, 0);
  const totalSaldoM = data.reduce((s, r) => s + r.saldoM, 0);
  const totalNeracaM = data.reduce((s, r) => s + r.neracaAkhirM, 0);
  const totalNeracaK = data.reduce((s, r) => s + r.neracaAkhirK, 0);
  const totalHariIniM = data.reduce((s, r) => s + r.hariIniM, 0);
  const totalHariIniK = data.reduce((s, r) => s + r.hariIniK, 0);
  const labaRugi = data.reduce((s, r) => s + r.labaRugiK - r.labaRugiM, 0);

  function openEdit(idx: number) {
    const row = displayed[idx];
    const actualIndex = data.findIndex((d) => d.noAkun === row.noAkun);
    setEditForm({ ...row });
    setEditIndex(actualIndex);
  }

  async function handleSave() {
    if (editIndex === null || !editForm) return;
    setSaving(true);
    setError(""); setSuccess("");
    try {
      const res = await fetch(`/api/mutasi/${editIndex}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const json = await res.json();
      if (json.success) { setSuccess(json.message); setEditIndex(null); setEditForm(null); fetchData(); }
      else setError(json.error || "Gagal menyimpan");
    } catch { setError("Gagal menyimpan data"); }
    finally { setSaving(false); }
  }

  const thClass = "px-4 py-3 text-left text-slate-400 text-xs font-semibold uppercase tracking-wide";
  const thRight = "px-4 py-3 text-right text-slate-400 text-xs font-semibold uppercase tracking-wide";
  const tdBase = "px-4 py-3 text-xs";
  const inputClass = "w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent";
  const labelClass = "block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide";

  return (
    <main className="flex-1 p-6 bg-[#f4f6f9] min-h-screen space-y-5">
      {/* ── Page Header ── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Neraca Lajur (Mutasi)</h1>
          <p className="text-slate-400 text-sm mt-0.5">{data.length} akun · Data per 31 Desember 2025</p>
        </div>

        {/* ── Tanggal Hari Ini Control ── */}
        <div className="flex items-center gap-0 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="w-1 self-stretch bg-purple-500" />
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center shrink-0">
              <CalendarDays size={15} className="text-purple-500" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide leading-none mb-1">Tanggal Aktif</p>
              <p className="text-sm font-bold text-slate-800 leading-none">
                {tanggalAktif
                  ? new Date(tanggalAktif).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
                  : "Memuat..."}
              </p>
            </div>
            <button
              onClick={() => setShowTglForm(true)}
              className="ml-3 flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-lg transition shadow-sm"
            >
              <Pencil size={11} /> Ubah
            </button>
          </div>
        </div>
      </div>

      {/* ── Alerts ── */}
      {error && (
        <div className="flex items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          <div className="flex items-center gap-2"><AlertCircle size={15} className="shrink-0" />{error}</div>
          <button onClick={() => setError("")}><X size={15} /></button>
        </div>
      )}
      {success && (
        <div className="flex items-center justify-between gap-3 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm">
          <div className="flex items-center gap-2"><CheckCircle2 size={15} className="shrink-0" />{success}</div>
          <button onClick={() => setSuccess("")}><X size={15} /></button>
        </div>
      )}

      {/* ── Summary Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Mutasi Masuk</p>
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <TrendingUp size={14} className="text-blue-500" />
            </div>
          </div>
          <p className="text-lg font-bold text-blue-600">{formatShort(totalMutasiM)}</p>
          <p className="text-xs text-slate-400 mt-0.5">{formatRupiah(totalMutasiM)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Mutasi Keluar</p>
            <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center">
              <TrendingDown size={14} className="text-red-500" />
            </div>
          </div>
          <p className="text-lg font-bold text-red-500">{formatShort(totalMutasiK)}</p>
          <p className="text-xs text-slate-400 mt-0.5">{formatRupiah(totalMutasiK)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Hari Ini Masuk</p>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
              <ArrowLeftRight size={14} className="text-emerald-500" />
            </div>
          </div>
          <p className="text-lg font-bold text-emerald-600">{formatShort(totalHariIniM)}</p>
          <p className="text-xs text-slate-400 mt-0.5">{formatRupiah(totalHariIniM)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Laba / (Rugi)</p>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${labaRugi >= 0 ? "bg-green-50" : "bg-red-50"}`}>
              <Scale size={14} className={labaRugi >= 0 ? "text-green-500" : "text-red-500"} />
            </div>
          </div>
          <p className={`text-lg font-bold ${labaRugi >= 0 ? "text-green-600" : "text-red-600"}`}>{formatShort(Math.abs(labaRugi))}</p>
          <p className="text-xs text-slate-400 mt-0.5">{labaRugi >= 0 ? "Laba" : "Rugi"}</p>
        </div>
      </div>

      {/* ── Tabs + Table ── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* ── Tab bar ── */}
        <div className="flex border-b border-slate-100 overflow-x-auto">
          {tabs.map((tab) => (
            <button key={tab.key} onClick={() => { setActiveTab(tab.key); setPage(1); }}
              className={`px-5 py-3 text-sm font-semibold whitespace-nowrap transition border-b-2 -mb-px ${
                activeTab === tab.key
                  ? "border-purple-600 text-purple-600"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}>
              {tab.label}
            </button>
          ))}
          <div className="ml-auto flex items-center px-4">
            <button onClick={fetchData} className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-500 hover:bg-slate-50 transition">
              <RefreshCw size={12} /> Refresh
            </button>
          </div>
        </div>

        {/* ── Search ── */}
        <div className="px-4 py-3 border-b border-slate-100">
          <div className="relative max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
            <input type="text" placeholder="Cari nama akun atau No. Akun..."
              value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-slate-50 placeholder:text-slate-300" />
          </div>
        </div>

        {/* ── Table body ── */}
        {loading ? (
          <div className="py-20 text-center text-slate-400 space-y-2">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm">Memuat data dari Google Sheets...</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">

              {/* ── Ringkasan ── */}
              {activeTab === "ringkasan" && (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className={thClass}>No. Urut</th>
                      <th className={thClass}>No. Akun</th>
                      <th className={thClass}>Perkiraan</th>
                      <th className={thRight}>Bln Lalu (D)</th>
                      <th className={thRight}>Bln Lalu (K)</th>
                      <th className={thRight}>Saldo (D)</th>
                      <th className={thRight}>Saldo (K)</th>
                      <th className="px-4 py-3 text-center text-slate-400 text-xs font-semibold uppercase tracking-wide">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayed.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                        <td className={`${tdBase} text-slate-400`}>{row.noUrut}</td>
                        <td className={`${tdBase} font-mono font-semibold text-purple-600`}>{row.noAkun}</td>
                        <td className={`${tdBase} font-semibold text-slate-700`}>{row.perkiraan}</td>
                        <td className={`${tdBase} text-right text-blue-600 tabular-nums`}>{formatRupiah(row.bulanLaluM)}</td>
                        <td className={`${tdBase} text-right text-red-500 tabular-nums`}>{formatRupiah(row.bulanLaluK)}</td>
                        <td className={`${tdBase} text-right text-blue-600 font-semibold tabular-nums`}>{formatRupiah(row.saldoM)}</td>
                        <td className={`${tdBase} text-right text-red-500 font-semibold tabular-nums`}>{formatRupiah(row.saldoK)}</td>
                        <td className="px-4 py-3 text-center">
                          <button onClick={() => openEdit(idx)} className="p-1.5 rounded-lg text-slate-400 hover:text-purple-600 hover:bg-purple-50 transition" title="Edit">
                            <Pencil size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* ── Mutasi ── */}
              {activeTab === "mutasi" && (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className={thClass}>No. Akun</th>
                      <th className={thClass}>Perkiraan</th>
                      <th className={thRight}>Awal (D)</th>
                      <th className={thRight}>Awal (K)</th>
                      <th className={thRight}>Mutasi (D)</th>
                      <th className={thRight}>Mutasi (K)</th>
                      <th className="px-4 py-3 text-right text-purple-500 text-xs font-semibold uppercase tracking-wide bg-purple-50/60">Hari Ini (D)</th>
                      <th className="px-4 py-3 text-right text-purple-500 text-xs font-semibold uppercase tracking-wide bg-purple-50/60">Hari Ini (K)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayed.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                        <td className={`${tdBase} font-mono font-semibold text-purple-600`}>{row.noAkun}</td>
                        <td className={`${tdBase} text-slate-700`}>{row.perkiraan}</td>
                        <td className={`${tdBase} text-right text-blue-600 tabular-nums`}>{formatRupiah(row.awalM)}</td>
                        <td className={`${tdBase} text-right text-red-500 tabular-nums`}>{formatRupiah(row.awalK)}</td>
                        <td className={`${tdBase} text-right text-blue-600 font-semibold tabular-nums`}>{formatRupiah(row.mutasiM)}</td>
                        <td className={`${tdBase} text-right text-red-500 font-semibold tabular-nums`}>{formatRupiah(row.mutasiK)}</td>
                        <td className={`${tdBase} text-right text-emerald-600 font-semibold tabular-nums bg-purple-50/40`}>{formatRupiah(row.hariIniM)}</td>
                        <td className={`${tdBase} text-right text-orange-500 font-semibold tabular-nums bg-purple-50/40`}>{formatRupiah(row.hariIniK)}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 border-t-2 border-slate-200">
                      <td colSpan={2} className="px-4 py-3 text-xs font-bold text-slate-600 uppercase tracking-wide">Total</td>
                      <td className="px-4 py-3 text-right text-xs font-bold text-blue-600 tabular-nums">{formatRupiah(data.reduce((s,r)=>s+r.awalM,0))}</td>
                      <td className="px-4 py-3 text-right text-xs font-bold text-red-500 tabular-nums">{formatRupiah(data.reduce((s,r)=>s+r.awalK,0))}</td>
                      <td className="px-4 py-3 text-right text-xs font-bold text-blue-600 tabular-nums">{formatRupiah(totalMutasiM)}</td>
                      <td className="px-4 py-3 text-right text-xs font-bold text-red-500 tabular-nums">{formatRupiah(totalMutasiK)}</td>
                      <td className="px-4 py-3 text-right text-xs font-bold text-emerald-600 tabular-nums bg-purple-50/40">{formatRupiah(totalHariIniM)}</td>
                      <td className="px-4 py-3 text-right text-xs font-bold text-orange-500 tabular-nums bg-purple-50/40">{formatRupiah(totalHariIniK)}</td>
                    </tr>
                  </tbody>
                </table>
              )}

              {/* ── Saldo ── */}
              {activeTab === "saldo" && (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className={thClass}>No. Akun</th>
                      <th className={thClass}>Perkiraan</th>
                      <th className={thRight}>Saldo Debet</th>
                      <th className={thRight}>Saldo Kredit</th>
                      <th className={thRight}>Posisi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayed.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                        <td className={`${tdBase} font-mono font-semibold text-purple-600`}>{row.noAkun}</td>
                        <td className={`${tdBase} text-slate-700`}>{row.perkiraan}</td>
                        <td className={`${tdBase} text-right text-blue-600 font-semibold tabular-nums`}>{formatRupiah(row.saldoM)}</td>
                        <td className={`${tdBase} text-right text-red-500 font-semibold tabular-nums`}>{formatRupiah(row.saldoK)}</td>
                        <td className="px-4 py-3 text-right">
                          {row.saldoM > 0 && <span className="inline-block bg-blue-50 text-blue-700 font-semibold text-xs px-2 py-0.5 rounded-md border border-blue-100">Debet</span>}
                          {row.saldoK > 0 && <span className="inline-block bg-red-50 text-red-600 font-semibold text-xs px-2 py-0.5 rounded-md border border-red-100">Kredit</span>}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 border-t-2 border-slate-200">
                      <td colSpan={2} className="px-4 py-3 text-xs font-bold text-slate-600 uppercase tracking-wide">Total</td>
                      <td className="px-4 py-3 text-right text-xs font-bold text-blue-600 tabular-nums">{formatRupiah(totalSaldoM)}</td>
                      <td className="px-4 py-3 text-right text-xs font-bold text-red-500 tabular-nums">{formatRupiah(data.reduce((s,r)=>s+r.saldoK,0))}</td>
                      <td />
                    </tr>
                  </tbody>
                </table>
              )}

              {/* ── Laba/Rugi ── */}
              {activeTab === "labarugi" && (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className={thClass}>No. Akun</th>
                      <th className={thClass}>Perkiraan</th>
                      <th className={thRight}>Laba/Rugi Debet</th>
                      <th className={thRight}>Laba/Rugi Kredit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayed.filter(r => r.labaRugiM > 0 || r.labaRugiK > 0).map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                        <td className={`${tdBase} font-mono font-semibold text-purple-600`}>{row.noAkun}</td>
                        <td className={`${tdBase} text-slate-700`}>{row.perkiraan}</td>
                        <td className={`${tdBase} text-right text-red-600 font-semibold tabular-nums`}>{formatRupiah(row.labaRugiM)}</td>
                        <td className={`${tdBase} text-right text-green-600 font-semibold tabular-nums`}>{formatRupiah(row.labaRugiK)}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 border-t-2 border-slate-200">
                      <td colSpan={2} className="px-4 py-3 text-xs font-bold text-slate-600 uppercase tracking-wide">Total</td>
                      <td className="px-4 py-3 text-right text-xs font-bold text-red-600 tabular-nums">{formatRupiah(data.reduce((s,r)=>s+r.labaRugiM,0))}</td>
                      <td className="px-4 py-3 text-right text-xs font-bold text-green-600 tabular-nums">{formatRupiah(data.reduce((s,r)=>s+r.labaRugiK,0))}</td>
                    </tr>
                  </tbody>
                </table>
              )}

              {/* ── Neraca Akhir ── */}
              {activeTab === "neraca" && (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className={thClass}>No. Akun</th>
                      <th className={thClass}>Perkiraan</th>
                      <th className={thRight}>Neraca Akhir (D)</th>
                      <th className={thRight}>Neraca Akhir (K)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayed.filter(r => r.neracaAkhirM > 0 || r.neracaAkhirK > 0).map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                        <td className={`${tdBase} font-mono font-semibold text-purple-600`}>{row.noAkun}</td>
                        <td className={`${tdBase} text-slate-700`}>{row.perkiraan}</td>
                        <td className={`${tdBase} text-right text-blue-600 font-semibold tabular-nums`}>{formatRupiah(row.neracaAkhirM)}</td>
                        <td className={`${tdBase} text-right text-red-500 font-semibold tabular-nums`}>{formatRupiah(row.neracaAkhirK)}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 border-t-2 border-slate-200">
                      <td colSpan={2} className="px-4 py-3 text-xs font-bold text-slate-600 uppercase tracking-wide">Total</td>
                      <td className="px-4 py-3 text-right text-xs font-bold text-blue-600 tabular-nums">{formatRupiah(totalNeracaM)}</td>
                      <td className="px-4 py-3 text-right text-xs font-bold text-red-500 tabular-nums">{formatRupiah(totalNeracaK)}</td>
                    </tr>
                  </tbody>
                </table>
              )}

            </div>

            {/* ── Pagination footer ── */}
            <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Tampilkan</span>
                  <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
                    className="border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500">
                    {PAGE_SIZE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span className="text-xs text-slate-400">baris</span>
                </div>
                <span className="text-xs text-slate-400">
                  {filtered.length === 0 ? "0" : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} dari{" "}
                  <span className="font-semibold text-slate-600">{filtered.length}</span> akun
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
                  <ChevronLeft size={14} />
                </button>
                {getPageNumbers().map((p, i) =>
                  p === "..." ? (
                    <span key={`e-${i}`} className="px-2 text-slate-300 text-xs">•••</span>
                  ) : (
                    <button key={p} onClick={() => setPage(p as number)}
                      className={`min-w-[32px] h-8 rounded-lg text-xs font-medium transition border ${page === p ? "bg-purple-600 text-white border-purple-600 shadow-sm" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                      {p}
                    </button>
                  )
                )}
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ── Modal Ubah Tanggal ── */}
      {showTglForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm border border-slate-200">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center">
                  <CalendarDays size={16} className="text-purple-500" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-800">Ubah Tanggal Aktif</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Perbarui kolom "Hari Ini" di neraca lajur</p>
                </div>
              </div>
              <button onClick={() => setShowTglForm(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition">
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Info box */}
              <div className="bg-purple-50 border border-purple-100 rounded-xl px-4 py-3 text-xs text-purple-700 leading-relaxed">
                Mengubah tanggal ini akan memperbarui kolom{" "}
                <span className="font-bold">"Hari Ini"</span> di seluruh baris neraca lajur secara otomatis via Google Sheets.
              </div>

              {/* Quick year shortcuts */}
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Pilih Cepat — Akhir Tahun</p>
                <div className="grid grid-cols-3 gap-2">
                  {[2024, 2025, 2026].map(yr => {
                    const val = `${yr}-12-31`;
                    const isActive = tanggalInput === val;
                    return (
                      <button key={yr} type="button" onClick={() => setTanggalInput(val)}
                        className={`flex flex-col items-center py-3 px-2 rounded-xl text-xs font-semibold border transition ${
                          isActive
                            ? "bg-purple-600 text-white border-purple-600 shadow-sm"
                            : "border-slate-200 text-slate-600 hover:border-purple-300 hover:bg-purple-50"
                        }`}>
                        <span className={`text-lg font-bold leading-none mb-0.5 ${isActive ? "text-white" : "text-slate-700"}`}>{yr}</span>
                        <span className={`text-[10px] ${isActive ? "text-purple-200" : "text-slate-400"}`}>31 Des</span>
                        {isActive && <Check size={12} className="mt-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Manual date picker */}
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Atau Pilih Tanggal Lain</p>
                <input
                  type="date"
                  value={tanggalInput}
                  onChange={(e) => setTanggalInput(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-slate-50 text-slate-700"
                />
              </div>

              {/* Selected preview */}
              {tanggalInput && (
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
                  <CalendarDays size={13} className="text-slate-400 shrink-0" />
                  <span className="text-xs text-slate-500">Akan diset ke:</span>
                  <span className="text-xs font-bold text-slate-700 ml-auto">
                    {new Date(tanggalInput).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}
                  </span>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button onClick={() => setShowTglForm(false)}
                  className="flex-1 border border-slate-200 rounded-xl py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition">
                  Batal
                </button>
                <button
                  onClick={handleTanggalSimpan}
                  disabled={loadingTgl || !tanggalInput}
                  className="flex-1 flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold rounded-xl py-2.5 disabled:opacity-50 transition shadow-sm">
                  {loadingTgl
                    ? <><RefreshCw size={13} className="animate-spin" /> Menyimpan...</>
                    : <><Check size={13} /> Simpan Tanggal</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {editIndex !== null && editForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white">
              <div>
                <h2 className="text-base font-bold text-slate-800">Edit Akun</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  <span className="font-mono font-semibold text-purple-600">{editForm.noAkun}</span> — {editForm.perkiraan}
                </p>
              </div>
              <button onClick={() => { setEditIndex(null); setEditForm(null); }}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition">
                <X size={16} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Bulan Lalu (Masuk)", key: "bulanLaluM" },
                  { label: "Bulan Lalu (Keluar)", key: "bulanLaluK" },
                  { label: "Awal Masuk", key: "awalM" },
                  { label: "Awal Keluar", key: "awalK" },
                  { label: "Mutasi Masuk", key: "mutasiM" },
                  { label: "Mutasi Keluar", key: "mutasiK" },
                  { label: "Hari Ini Masuk", key: "hariIniM" },
                  { label: "Hari Ini Keluar", key: "hariIniK" },
                  { label: "Saldo Debet", key: "saldoM" },
                  { label: "Saldo Kredit", key: "saldoK" },
                  { label: "Laba/Rugi Debet", key: "labaRugiM" },
                  { label: "Laba/Rugi Kredit", key: "labaRugiK" },
                  { label: "Neraca Akhir (D)", key: "neracaAkhirM" },
                  { label: "Neraca Akhir (K)", key: "neracaAkhirK" },
                ].map(({ label, key }) => (
                  <div key={key}>
                    <label className={labelClass}>{label} (Rp)</label>
                    <input type="number" min={0}
                      value={(editForm as unknown as Record<string, number>)[key] || 0}
                      onChange={(e) => setEditForm({ ...editForm, [key]: Number(e.target.value) })}
                      className={inputClass} />
                  </div>
                ))}
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => { setEditIndex(null); setEditForm(null); }}
                  className="flex-1 border border-slate-200 rounded-xl py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition font-medium">
                  Batal
                </button>
                <button onClick={handleSave} disabled={saving}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl py-2.5 text-sm disabled:opacity-50 transition shadow-sm">
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}