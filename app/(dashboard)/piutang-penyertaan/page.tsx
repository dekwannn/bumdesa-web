"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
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
  CalendarDays,
  FilterX,
} from "lucide-react";

type PiutangRow = {
  no: string;
  tglRealisasi: string;
  noPinj: string;
  namaPeminjam: string;
  pinjamanAwal: number;
  totalMasuk: number;
  totalKeluar: number;
  saldoPinjaman: number;
};

const emptyForm = {
  no: "",
  tglRealisasi: "",
  noPinj: "",
  namaPeminjam: "",
  pinjamanAwal: 0,
  totalMasuk: 0,
  totalKeluar: 0,
};

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

function formatRupiah(num: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(num);
}

function formatDate(dateStr: string) {
  if (!dateStr) return "-";
  try {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export default function PiutangPenyertaanPage() {
  const [data, setData] = useState<PiutangRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Filters
  const [search, setSearch] = useState("");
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
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/piutang");
      const json = await res.json();
      if (json.success) setData(json.data);
      else setError(json.error || "Gagal memuat data");
    } catch {
      setError("Koneksi gagal. Pastikan kredensial Google sudah diatur.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, dateFrom, dateTo]);

  // ── Filtered data ──
  const filtered = useMemo(() => {
    return data.filter((row) => {
      const matchSearch =
        row.namaPeminjam.toLowerCase().includes(search.toLowerCase()) ||
        row.noPinj.toLowerCase().includes(search.toLowerCase()) ||
        row.no.toString().includes(search);

      const rowDate = row.tglRealisasi ? new Date(row.tglRealisasi) : null;
      const matchFrom = !dateFrom || (rowDate && rowDate >= new Date(dateFrom));
      const matchTo =
        !dateTo || (rowDate && rowDate <= new Date(dateTo + "T23:59:59"));

      return matchSearch && matchFrom && matchTo;
    });
  }, [data, search, dateFrom, dateTo]);

  // ── Pagination ──
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const totalSaldo = filtered.reduce((sum, r) => sum + r.saldoPinjaman, 0);
  const totalMasuk = filtered.reduce((sum, r) => sum + r.totalMasuk, 0);
  const totalKeluar = filtered.reduce((sum, r) => sum + r.totalKeluar, 0);

  const hasActiveFilter = search || dateFrom || dateTo;
  function clearFilters() {
    setSearch("");
    setDateFrom("");
    setDateTo("");
  }

  function openAdd() {
    const nextNo =
      data.length > 0 ? String(Number(data[data.length - 1].no) + 1) : "1";
    setForm({
      ...emptyForm,
      no: nextNo,
      tglRealisasi: new Date().toISOString().split("T")[0],
    });
    setEditIndex(null);
    setShowForm(true);
  }

  function openEdit(idx: number) {
    // idx is relative to paginated; map back to data
    const row = paginated[idx];
    const actualIndex = data.findIndex((d) => d.noPinj === row.noPinj);
    setForm({
      no: row.no,
      tglRealisasi: row.tglRealisasi ? row.tglRealisasi.split("T")[0] : "",
      noPinj: row.noPinj,
      namaPeminjam: row.namaPeminjam,
      pinjamanAwal: row.pinjamanAwal,
      totalMasuk: row.totalMasuk,
      totalKeluar: row.totalKeluar,
    });
    setEditIndex(actualIndex);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const url =
        editIndex !== null ? `/api/piutang/${editIndex}` : "/api/piutang";
      const method = editIndex !== null ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        setSuccess(json.message);
        setShowForm(false);
        fetchData();
      } else setError(json.error || "Terjadi kesalahan");
    } catch {
      setError("Gagal menyimpan data");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(idx: number) {
    const row = paginated[idx];
    const actualIndex = data.findIndex((d) => d.noPinj === row.noPinj);
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/piutang/${actualIndex}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (json.success) {
        setSuccess(json.message);
        setDeleteConfirm(null);
        fetchData();
      } else setError(json.error || "Gagal menghapus");
    } catch {
      setError("Gagal menghapus data");
    } finally {
      setSaving(false);
    }
  }

  // ── Pagination page numbers ──
  function getPageNumbers() {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push("...");
      for (
        let i = Math.max(2, page - 1);
        i <= Math.min(totalPages - 1, page + 1);
        i++
      )
        pages.push(i);
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  }

  const inputClass =
    "w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent placeholder:text-slate-300";
  const labelClass =
    "block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide";

  return (
    <main className="flex-1 p-6 bg-[#f4f6f9] min-h-screen space-y-5">
      {/* ── Page Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">
            Piutang Dana Penyertaan
          </h1>
          <p className="text-slate-400 text-sm mt-0.5">Per 31 Desember 2025</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2 rounded-lg transition text-sm shadow-sm shadow-green-200"
        >
          <Plus size={15} /> Tambah Data
        </button>
      </div>

      {/* ── Alerts ── */}
      {error && (
        <div className="flex items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            {error}
          </div>
          <button onClick={() => setError("")}>
            <X size={15} />
          </button>
        </div>
      )}
      {success && (
        <div className="flex items-center justify-between gap-3 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="shrink-0" />
            {success}
          </div>
          <button onClick={() => setSuccess("")}>
            <X size={15} />
          </button>
        </div>
      )}

      {/* ── Summary Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              Total Saldo Pinjaman
            </p>
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
              <Wallet size={14} className="text-slate-500" />
            </div>
          </div>
          <p className="text-xl font-bold text-slate-800">
            {formatRupiah(totalSaldo)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {filtered.length} peminjam aktif
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              Total Angsuran Masuk
            </p>
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <TrendingUp size={14} className="text-blue-500" />
            </div>
          </div>
          <p className="text-xl font-bold text-blue-600">
            {formatRupiah(totalMasuk)}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              Total Realisasi Keluar
            </p>
            <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center">
              <TrendingDown size={14} className="text-orange-500" />
            </div>
          </div>
          <p className="text-xl font-bold text-orange-600">
            {formatRupiah(totalKeluar)}
          </p>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* ── Toolbar: search + date filter ── */}
        <div className="px-4 py-3 border-b border-slate-100 space-y-3">
          {/* Row 1: search + refresh */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300"
              />
              <input
                type="text"
                placeholder="Cari nama atau No. Pinjaman..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-slate-50 placeholder:text-slate-300"
              />
            </div>
            <button
              onClick={fetchData}
              className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-500 hover:bg-slate-50 transition mr-58"
            >
              <RefreshCw size={13} /> Refresh
            </button>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                <CalendarDays size={13} /> Filter Tanggal:
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="pl-3 pr-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                <span className="text-slate-300 text-sm">—</span>
                <div className="relative">
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="pl-3 pr-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>
              {hasActiveFilter && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 bg-slate-100 hover:bg-slate-200 transition"
                >
                  <FilterX size={12} /> Hapus Filter
                </button>
              )}
              {hasActiveFilter && (
                <span className="text-xs text-green-600 font-semibold bg-green-50 border border-green-100 px-2 py-1 rounded-lg">
                  {filtered.length} hasil ditemukan
                </span>
              )}
            </div>
          </div>

          {/* Row 2: date range filter */}
        </div>

        {/* ── Table body ── */}
        {loading ? (
          <div className="py-20 text-center text-slate-400 space-y-2">
            <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm">Memuat data dari Google Sheets...</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 text-xs font-semibold uppercase tracking-wide">
                    <th className="px-4 py-3 text-left">No.</th>
                    <th className="px-4 py-3 text-left">Tgl Realisasi</th>
                    <th className="px-4 py-3 text-left">No. Pinj.</th>
                    <th className="px-4 py-3 text-left">Nama Peminjam</th>
                    <th className="px-4 py-3 text-right">Pinjaman Awal</th>
                    <th className="px-4 py-3 text-right">Angsuran Masuk</th>
                    <th className="px-4 py-3 text-right">Realisasi Keluar</th>
                    <th className="px-4 py-3 text-right">Saldo Pinjaman</th>
                    <th className="px-4 py-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginated.length === 0 ? (
                    <tr>
                      <td
                        colSpan={9}
                        className="py-14 text-center text-slate-400 text-sm"
                      >
                        Tidak ada data ditemukan
                      </td>
                    </tr>
                  ) : (
                    paginated.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="px-4 py-3 text-slate-400 text-xs">
                          {row.no}
                        </td>
                        <td className="px-4 py-3 text-slate-500 whitespace-nowrap text-xs">
                          {formatDate(row.tglRealisasi)}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block bg-green-50 text-green-700 font-semibold text-xs px-2 py-0.5 rounded-md border border-green-100">
                            {row.noPinj}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-700">
                          {row.namaPeminjam}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-500 text-xs tabular-nums">
                          {formatRupiah(row.pinjamanAwal)}
                        </td>
                        <td className="px-4 py-3 text-right text-blue-600 font-medium text-xs tabular-nums">
                          {formatRupiah(row.totalMasuk)}
                        </td>
                        <td className="px-4 py-3 text-right text-orange-500 font-medium text-xs tabular-nums">
                          {formatRupiah(row.totalKeluar)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          <span
                            className={`text-xs font-bold ${row.saldoPinjaman > 0 ? "text-red-500" : "text-green-600"}`}
                          >
                            {formatRupiah(row.saldoPinjaman)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => openEdit(idx)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"
                              title="Edit"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(idx)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition"
                              title="Hapus"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* ── Pagination footer ── */}
            {filtered.length > 0 && (
              <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-4 flex-wrap">
                {/* Left: rows per page + info */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Tampilkan</span>
                    <select
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value));
                        setPage(1);
                      }}
                      className="border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      {PAGE_SIZE_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <span className="text-xs text-slate-400">baris</span>
                  </div>
                  <span className="text-xs text-slate-400">
                    {(page - 1) * pageSize + 1}–
                    {Math.min(page * pageSize, filtered.length)} dari{" "}
                    <span className="font-semibold text-slate-600">
                      {filtered.length}
                    </span>{" "}
                    data
                    {hasActiveFilter && data.length !== filtered.length && (
                      <span className="text-slate-300">
                        {" "}
                        (difilter dari {data.length})
                      </span>
                    )}
                  </span>
                </div>

                {/* Right: page buttons */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    <ChevronLeft size={14} />
                  </button>

                  {getPageNumbers().map((p, i) =>
                    p === "..." ? (
                      <span
                        key={`ellipsis-${i}`}
                        className="px-2 text-slate-300 text-xs"
                      >
                        •••
                      </span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => setPage(p as number)}
                        className={`min-w-[32px] h-8 rounded-lg text-xs font-medium transition border ${
                          page === p
                            ? "bg-green-600 text-white border-green-600 shadow-sm"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {p}
                      </button>
                    ),
                  )}

                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h2 className="text-base font-bold text-slate-800">
                  {editIndex !== null
                    ? "Edit Data Pinjaman"
                    : "Tambah Data Pinjaman"}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Isi semua field yang diperlukan
                </p>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>No. Urut *</label>
                  <input
                    type="text"
                    value={form.no}
                    onChange={(e) => setForm({ ...form, no: e.target.value })}
                    required
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>No. Pinjaman *</label>
                  <input
                    type="text"
                    value={form.noPinj}
                    onChange={(e) =>
                      setForm({ ...form, noPinj: e.target.value })
                    }
                    required
                    placeholder="PD682"
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Nama Peminjam *</label>
                <input
                  type="text"
                  value={form.namaPeminjam}
                  onChange={(e) =>
                    setForm({ ...form, namaPeminjam: e.target.value })
                  }
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Tanggal Realisasi</label>
                <input
                  type="date"
                  value={form.tglRealisasi}
                  onChange={(e) =>
                    setForm({ ...form, tglRealisasi: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Pinjaman Awal (Rp)</label>
                  <input
                    type="number"
                    value={form.pinjamanAwal}
                    min={0}
                    onChange={(e) =>
                      setForm({ ...form, pinjamanAwal: Number(e.target.value) })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Angsuran Masuk (Rp)</label>
                  <input
                    type="number"
                    value={form.totalMasuk}
                    min={0}
                    onChange={(e) =>
                      setForm({ ...form, totalMasuk: Number(e.target.value) })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Realisasi Keluar (Rp)</label>
                  <input
                    type="number"
                    value={form.totalKeluar}
                    min={0}
                    onChange={(e) =>
                      setForm({ ...form, totalKeluar: Number(e.target.value) })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Saldo Pinjaman (otomatis)
                </span>
                <span
                  className={`text-sm font-bold ${form.pinjamanAwal + form.totalKeluar - form.totalMasuk > 0 ? "text-red-500" : "text-green-600"}`}
                >
                  {formatRupiah(
                    form.pinjamanAwal + form.totalKeluar - form.totalMasuk,
                  )}
                </span>
              </div>
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 border border-slate-200 rounded-xl py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl py-2.5 text-sm disabled:opacity-50 transition shadow-sm"
                >
                  {saving
                    ? "Menyimpan..."
                    : editIndex !== null
                      ? "Simpan Perubahan"
                      : "Tambah Data"}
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
            <h3 className="text-base font-bold text-slate-800 text-center mb-1">
              Hapus Data?
            </h3>
            <p className="text-sm text-slate-400 text-center mb-5">
              Data{" "}
              <span className="font-semibold text-slate-600">
                {paginated[deleteConfirm]?.namaPeminjam}
              </span>{" "}
              <span className="text-xs bg-slate-100 px-1.5 py-0.5 rounded font-mono">
                {paginated[deleteConfirm]?.noPinj}
              </span>{" "}
              akan dihapus permanen.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 border border-slate-200 rounded-xl py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition font-medium"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                disabled={saving}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-xl py-2.5 text-sm disabled:opacity-50 transition"
              >
                {saving ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
