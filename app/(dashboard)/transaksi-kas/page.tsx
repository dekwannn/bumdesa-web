"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  RefreshCw,
  Search,
  Pencil,
  Trash2,
  X,
  TrendingDown,
  TrendingUp,
  Wallet,
  ChevronLeft,
  ChevronRight,
  FilterX,
  CalendarDays,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

type TransaksiRow = {
  no: string; tanggal: string; noAk: string; perkiraan: string;
  kode: string; keterangan: string; masuk: number; keluar: number; saldo: number;
};
type AkunItem = { noAkun: string; namaAkun: string; label: string; };

const emptyForm = {
  no: "", tanggal: new Date().toISOString().split("T")[0],
  noAk: "", perkiraan: "", kode: "", keterangan: "",
  masuk: 0, keluar: 0, saldo: 0,
};

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

function formatRupiah(num: number) {
  if (!num) return "-";
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num);
}
function formatDate(dateStr: string) {
  if (!dateStr) return "-";
  try { return new Date(dateStr).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }); }
  catch { return dateStr; }
}

// ── Komponen Dropdown Akun dengan Search ─────────────────────────────────────
function AkunDropdown({ value, onChange, akunList }: {
  value: string;
  onChange: (noAkun: string, namaAkun: string) => void;
  akunList: AkunItem[];
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = akunList.filter(a =>
    a.noAkun.includes(search) ||
    a.namaAkun.toLowerCase().includes(search.toLowerCase())
  );

  const selected = akunList.find(a => a.noAkun === value);

  const groups: Record<string, AkunItem[]> = {};
  const groupNames: Record<string, string> = {
    "1": "Aktiva", "2": "Kewajiban", "3": "Modal",
    "4": "Pendapatan", "5": "Biaya",
  };
  filtered.forEach(a => {
    const g = a.noAkun[0];
    if (!groups[g]) groups[g] = [];
    groups[g].push(a);
  });

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => { setOpen(!open); setSearch(""); }}
        className={`w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-left flex items-center justify-between bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${open ? "ring-2 ring-blue-500 border-blue-500" : "hover:border-slate-300"}`}
      >
        <span className={selected ? "text-slate-700" : "text-slate-300"}>
          {selected
            ? <><span className="font-mono font-semibold text-blue-600">{selected.noAkun}</span> — {selected.namaAkun}</>
            : "-- Pilih No. Akun --"}
        </span>
        {open ? <ChevronUp size={14} className="text-slate-400 shrink-0 ml-2" /> : <ChevronDown size={14} className="text-slate-400 shrink-0 ml-2" />}
      </button>

      {open && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
          <div className="p-2 border-b border-slate-100 bg-slate-50">
            <div className="relative">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" />
              <input
                type="text"
                autoFocus
                placeholder="Cari no. akun atau nama..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white placeholder:text-slate-300"
              />
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">Tidak ada akun ditemukan</p>
            ) : search ? (
              filtered.map(a => (
                <button key={a.noAkun} type="button"
                  onClick={() => { onChange(a.noAkun, a.namaAkun); setOpen(false); }}
                  className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-3 transition hover:bg-blue-50 ${value === a.noAkun ? "bg-blue-50 text-blue-700" : "text-slate-700"}`}>
                  <span className="font-mono text-xs text-blue-600 w-12 shrink-0">{a.noAkun}</span>
                  <span>{a.namaAkun}</span>
                  {value === a.noAkun && <span className="ml-auto text-blue-600 text-xs font-bold">✓</span>}
                </button>
              ))
            ) : (
              Object.entries(groups).sort().map(([g, items]) => (
                <div key={g}>
                  <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-slate-50 sticky top-0 border-b border-slate-100">
                    {g}xxx — {groupNames[g] || "Lainnya"} <span className="font-normal">({items.length})</span>
                  </div>
                  {items.map(a => (
                    <button key={a.noAkun} type="button"
                      onClick={() => { onChange(a.noAkun, a.namaAkun); setOpen(false); }}
                      className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-3 transition hover:bg-blue-50 ${value === a.noAkun ? "bg-blue-50 text-blue-700" : "text-slate-700"}`}>
                      <span className="font-mono text-xs text-blue-600 w-12 shrink-0">{a.noAkun}</span>
                      <span>{a.namaAkun}</span>
                      {value === a.noAkun && <span className="ml-auto text-blue-600 text-xs font-bold">✓</span>}
                    </button>
                  ))}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function TransaksiKasPage() {
  const [data, setData] = useState<TransaksiRow[]>([]);
  const [akunList, setAkunList] = useState<AkunItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [filterJenis, setFilterJenis] = useState<"semua" | "masuk" | "keluar">("semua");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Form / modal
  const [showForm, setShowForm] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [dataRes, akunRes] = await Promise.all([
        fetch("/api/transaksi-kas"),
        fetch("/api/akun"),
      ]);
      const dataJson = await dataRes.json();
      const akunJson = await akunRes.json();
      if (dataJson.success) setData(dataJson.data);
      else setError(dataJson.error || "Gagal memuat transaksi");
      if (akunJson.success) setAkunList(akunJson.data);
    } catch { setError("Koneksi gagal."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { setPage(1); }, [search, filterJenis, dateFrom, dateTo]);

  const filtered = useMemo(() => {
    return data.filter(row => {
      const matchSearch =
        row.keterangan.toLowerCase().includes(search.toLowerCase()) ||
        row.perkiraan.toLowerCase().includes(search.toLowerCase()) ||
        row.kode.toLowerCase().includes(search.toLowerCase()) ||
        row.noAk.includes(search);
      const matchJenis =
        filterJenis === "semua" ||
        (filterJenis === "masuk" && row.masuk > 0) ||
        (filterJenis === "keluar" && row.keluar > 0);
      const rowDate = row.tanggal ? new Date(row.tanggal) : null;
      const matchFrom = !dateFrom || (rowDate && rowDate >= new Date(dateFrom));
      const matchTo = !dateTo || (rowDate && rowDate <= new Date(dateTo + "T23:59:59"));
      return matchSearch && matchJenis && !!matchFrom && !!matchTo;
    });
  }, [data, search, filterJenis, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalMasuk = filtered.reduce((s, r) => s + r.masuk, 0);
  const totalKeluar = filtered.reduce((s, r) => s + r.keluar, 0);
  const saldoAkhir = data.length > 0 ? data[data.length - 1].saldo : 0;

  const hasActiveFilter = search || filterJenis !== "semua" || dateFrom || dateTo;
  function clearFilters() {
    setSearch(""); setFilterJenis("semua"); setDateFrom(""); setDateTo("");
  }

  function openAdd() {
    const nextNo = data.length > 0 ? String(Number(data[data.length - 1].no) + 1) : "1";
    setForm({ ...emptyForm, no: nextNo });
    setEditIndex(null); setShowForm(true);
  }
  function openEdit(idx: number) {
    const row = paginated[idx];
    const actualIndex = data.findIndex(d => d.no === row.no && d.tanggal === row.tanggal && d.keterangan === row.keterangan);
    setForm({ no: row.no, tanggal: row.tanggal, noAk: row.noAk, perkiraan: row.perkiraan, kode: row.kode, keterangan: row.keterangan, masuk: row.masuk, keluar: row.keluar, saldo: row.saldo });
    setEditIndex(actualIndex); setShowForm(true);
  }

  function handleAkunChange(noAkun: string, namaAkun: string) {
    setForm(f => ({ ...f, noAk: noAkun, perkiraan: namaAkun }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setError(""); setSuccess("");
    try {
      const url = editIndex !== null ? `/api/transaksi-kas/${editIndex}` : "/api/transaksi-kas";
      const method = editIndex !== null ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const json = await res.json();
      if (json.success) { setSuccess(json.message); setShowForm(false); fetchData(); }
      else setError(json.error || "Terjadi kesalahan");
    } catch { setError("Gagal menyimpan data"); }
    finally { setSaving(false); }
  }

  async function handleDelete(idx: number) {
    const row = paginated[idx];
    const actualIndex = data.findIndex(d => d.no === row.no && d.tanggal === row.tanggal && d.keterangan === row.keterangan);
    setSaving(true);
    try {
      const res = await fetch(`/api/transaksi-kas/${actualIndex}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) { setSuccess(json.message); setDeleteConfirm(null); fetchData(); }
      else setError(json.error || "Gagal menghapus");
    } catch { setError("Gagal menghapus data"); }
    finally { setSaving(false); }
  }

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

  const inputClass = "w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-300";
  const labelClass = "block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide";

  return (
    <main className="flex-1 p-6 bg-[#f4f6f9] min-h-screen space-y-5">
      {/* ── Page Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Transaksi Kas Harian</h1>
          <p className="text-slate-400 text-sm mt-0.5">Januari — Desember 2025</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg transition text-sm shadow-sm shadow-blue-200">
          <Plus size={15} /> Tambah Transaksi
        </button>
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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Saldo Kas Akhir</p>
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
              <Wallet size={14} className="text-slate-500" />
            </div>
          </div>
          <p className="text-xl font-bold text-slate-800">{formatRupiah(saldoAkhir)}</p>
          <p className="text-xs text-slate-400 mt-1">{data.length} transaksi total</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Total Kas Masuk</p>
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <TrendingUp size={14} className="text-blue-500" />
            </div>
          </div>
          <p className="text-xl font-bold text-blue-600">{formatRupiah(totalMasuk)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Total Kas Keluar</p>
            <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center">
              <TrendingDown size={14} className="text-red-500" />
            </div>
          </div>
          <p className="text-xl font-bold text-red-500">{formatRupiah(totalKeluar)}</p>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* ── Toolbar ── */}
        <div className="px-4 py-3 border-b border-slate-100 space-y-3">
          {/* Row 1: search + jenis + refresh */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
              <input type="text" placeholder="Cari keterangan, perkiraan, kode..."
                value={search} onChange={e => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50 placeholder:text-slate-300" />
            </div>
            <div className="flex gap-1.5">
              {(["semua", "masuk", "keluar"] as const).map(f => (
                <button key={f} onClick={() => setFilterJenis(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${filterJenis === f ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "border-slate-200 text-slate-500 hover:bg-slate-50"}`}>
                  {f === "semua" ? "Semua" : f === "masuk" ? "Kas Masuk" : "Kas Keluar"}
                </button>
              ))}
            </div>
            <button onClick={fetchData} className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-500 hover:bg-slate-50 transition">
              <RefreshCw size={13} /> Refresh
            </button>
          </div>

          {/* Row 2: date range + clear filter */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
              <CalendarDays size={13} /> Filter Tanggal:
            </div>
            <div className="flex items-center gap-2">
              <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
                className="pl-3 pr-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              <span className="text-slate-300 text-sm">—</span>
              <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
                className="pl-3 pr-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
            {hasActiveFilter && (
              <>
                <button onClick={clearFilters} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 bg-slate-100 hover:bg-slate-200 transition">
                  <FilterX size={12} /> Hapus Filter
                </button>
                <span className="text-xs text-blue-600 font-semibold bg-blue-50 border border-blue-100 px-2 py-1 rounded-lg">
                  {filtered.length} hasil ditemukan
                </span>
              </>
            )}
          </div>
        </div>

        {/* ── Table body ── */}
        {loading ? (
          <div className="py-20 text-center text-slate-400 space-y-2">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm">Memuat data dari Google Sheets...</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 text-xs font-semibold uppercase tracking-wide">
                    <th className="px-4 py-3 text-left">No.</th>
                    <th className="px-4 py-3 text-left">Tanggal</th>
                    <th className="px-4 py-3 text-left">No. Ak</th>
                    <th className="px-4 py-3 text-left">Perkiraan</th>
                    <th className="px-4 py-3 text-left">Kode</th>
                    <th className="px-4 py-3 text-left">Keterangan</th>
                    <th className="px-4 py-3 text-right">Masuk</th>
                    <th className="px-4 py-3 text-right">Keluar</th>
                    <th className="px-4 py-3 text-right">Saldo</th>
                    <th className="px-4 py-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginated.length === 0 ? (
                    <tr><td colSpan={10} className="py-14 text-center text-slate-400 text-sm">Tidak ada data ditemukan</td></tr>
                  ) : paginated.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 text-slate-400 text-xs">{row.no}</td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap text-xs">{formatDate(row.tanggal)}</td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-600">{row.noAk}</td>
                      <td className="px-4 py-3 text-slate-600 text-xs max-w-[180px] truncate" title={row.perkiraan}>{row.perkiraan}</td>
                      <td className="px-4 py-3">
                        <span className="inline-block bg-blue-50 text-blue-700 font-semibold text-xs px-2 py-0.5 rounded-md border border-blue-100">{row.kode}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-700 text-xs max-w-[160px] truncate" title={row.keterangan}>{row.keterangan}</td>
                      <td className="px-4 py-3 text-right text-blue-600 font-medium text-xs tabular-nums">{row.masuk ? formatRupiah(row.masuk) : "-"}</td>
                      <td className="px-4 py-3 text-right text-red-500 font-medium text-xs tabular-nums">{row.keluar ? formatRupiah(row.keluar) : "-"}</td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        <span className="text-xs font-bold text-slate-700">{formatRupiah(row.saldo)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => openEdit(idx)} className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition" title="Edit">
                            <Pencil size={13} />
                          </button>
                          <button onClick={() => setDeleteConfirm(idx)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition" title="Hapus">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ── Pagination footer ── */}
            {filtered.length > 0 && (
              <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Tampilkan</span>
                    <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
                      className="border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                      {PAGE_SIZE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <span className="text-xs text-slate-400">baris</span>
                  </div>
                  <span className="text-xs text-slate-400">
                    {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} dari{" "}
                    <span className="font-semibold text-slate-600">{filtered.length}</span> data
                    {hasActiveFilter && data.length !== filtered.length && (
                      <span className="text-slate-300"> (difilter dari {data.length})</span>
                    )}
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
                        className={`min-w-[32px] h-8 rounded-lg text-xs font-medium transition border ${page === p ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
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
            )}
          </>
        )}
      </div>

      {/* ── Modal Form ── */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white">
              <div>
                <h2 className="text-base font-bold text-slate-800">{editIndex !== null ? "Edit Transaksi" : "Tambah Transaksi"}</h2>
                <p className="text-xs text-slate-400 mt-0.5">Isi semua field yang diperlukan</p>
              </div>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>No. Urut</label>
                  <input type="text" value={form.no} onChange={e => setForm({ ...form, no: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Tanggal *</label>
                  <input type="date" value={form.tanggal} onChange={e => setForm({ ...form, tanggal: e.target.value })} required className={inputClass} />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  No. Akun & Perkiraan *
                  {akunList.length === 0 && <span className="ml-2 text-orange-400 normal-case font-normal">(Memuat akun...)</span>}
                </label>
                <AkunDropdown value={form.noAk} onChange={handleAkunChange} akunList={akunList} />
              </div>

              {form.noAk && (
                <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5 text-xs text-blue-700 flex gap-2 items-center">
                  <span className="font-mono font-bold">{form.noAk}</span>
                  <span className="text-blue-300">—</span>
                  <span>{form.perkiraan}</span>
                </div>
              )}

              <div>
                <label className={labelClass}>Kode (Ref. Anggota)</label>
                <input type="text" value={form.kode} onChange={e => setForm({ ...form, kode: e.target.value })} placeholder="T005 / PD520 / PEG1" className={inputClass} />
              </div>

              <div>
                <label className={labelClass}>Keterangan</label>
                <input type="text" value={form.keterangan} onChange={e => setForm({ ...form, keterangan: e.target.value })} className={inputClass} />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Kas Masuk (Rp)</label>
                  <input type="number" value={form.masuk} min={0} onChange={e => setForm({ ...form, masuk: Number(e.target.value) })} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Kas Keluar (Rp)</label>
                  <input type="number" value={form.keluar} min={0} onChange={e => setForm({ ...form, keluar: Number(e.target.value) })} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Saldo (Rp)</label>
                  <input type="number" value={form.saldo} min={0} onChange={e => setForm({ ...form, saldo: Number(e.target.value) })} className={inputClass} />
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border border-slate-200 rounded-xl py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition font-medium">
                  Batal
                </button>
                <button type="submit" disabled={saving || !form.noAk} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl py-2.5 text-sm disabled:opacity-50 transition shadow-sm">
                  {saving ? "Menyimpan..." : editIndex !== null ? "Simpan Perubahan" : "Tambah Transaksi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation ── */}
      {deleteConfirm !== null && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 border border-slate-200">
            <div className="w-12 h-12 bg-red-50 border border-red-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Trash2 size={20} className="text-red-500" />
            </div>
            <h3 className="text-base font-bold text-slate-800 text-center mb-1">Hapus Transaksi?</h3>
            <p className="text-sm text-slate-400 text-center mb-5">
              <span className="font-semibold text-slate-600">{paginated[deleteConfirm]?.perkiraan}</span>
              {paginated[deleteConfirm]?.keterangan && (
                <> — <span className="text-slate-500">{paginated[deleteConfirm]?.keterangan}</span></>
              )}{" "}akan dihapus permanen.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 border border-slate-200 rounded-xl py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition font-medium">
                Batal
              </button>
              <button onClick={() => handleDelete(deleteConfirm)} disabled={saving} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-xl py-2.5 text-sm disabled:opacity-50 transition">
                {saving ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}