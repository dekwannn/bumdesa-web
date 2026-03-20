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

type Row = {
  no: string;
  tglRealisasi: string;
  noPinj: string;
  namaPeminjam: string;
  pinjamanAwal: number;
  totalAngsuran: number;
  totalRealisasi: number;
  saldoPinjaman: number;
};

const empty = {
  no: "",
  tglRealisasi: new Date().toISOString().split("T")[0],
  noPinj: "",
  namaPeminjam: "",
  pinjamanAwal: 0,
  totalAngsuran: 0,
  totalRealisasi: 0,
};

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const fmt = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(n || 0);

const fmtD = (s: string) => {
  try {
    return new Date(s).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return s || "-";
  }
};

export default function PiutangGsmPage() {
  const [data, setData] = useState<Row[]>([]);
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
  const [form, setForm] = useState(empty);
  const [delConfirm, setDelConfirm] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/piutang-gsm");
      const j = await r.json();
      if (j.success) setData(j.data);
      else setError(j.error);
    } catch {
      setError("Koneksi gagal");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    setPage(1);
  }, [search, dateFrom, dateTo]);

  // ── Filtered ──
  const filtered = useMemo(
    () =>
      data.filter((r) => {
        const matchSearch =
          r.namaPeminjam.toLowerCase().includes(search.toLowerCase()) ||
          r.noPinj.toLowerCase().includes(search.toLowerCase());
        const rowDate = r.tglRealisasi ? new Date(r.tglRealisasi) : null;
        const matchFrom =
          !dateFrom || (rowDate && rowDate >= new Date(dateFrom));
        const matchTo =
          !dateTo || (rowDate && rowDate <= new Date(dateTo + "T23:59:59"));
        return matchSearch && matchFrom && matchTo;
      }),
    [data, search, dateFrom, dateTo],
  );

  // ── Pagination ──
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const totalSaldo = filtered.reduce((s, r) => s + r.saldoPinjaman, 0);
  const totalAngsuran = filtered.reduce((s, r) => s + r.totalAngsuran, 0);
  const totalRealisasi = filtered.reduce((s, r) => s + r.totalRealisasi, 0);

  const hasFilter = search || dateFrom || dateTo;
  const clearFilters = () => {
    setSearch("");
    setDateFrom("");
    setDateTo("");
  };

  function openAdd() {
    const n =
      data.length > 0 ? String(Number(data[data.length - 1].no) + 1) : "1";
    setForm({ ...empty, no: n });
    setEditIndex(null);
    setShowForm(true);
  }

  function openEdit(idx: number) {
    const r = paginated[idx];
    const ai = data.findIndex((d) => d.noPinj === r.noPinj);
    setForm({
      no: r.no,
      tglRealisasi: r.tglRealisasi?.split("T")[0] || "",
      noPinj: r.noPinj,
      namaPeminjam: r.namaPeminjam,
      pinjamanAwal: r.pinjamanAwal,
      totalAngsuran: r.totalAngsuran,
      totalRealisasi: r.totalRealisasi,
    });
    setEditIndex(ai);
    setShowForm(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const url =
        editIndex !== null
          ? `/api/piutang-gsm/${editIndex}`
          : "/api/piutang-gsm";
      const r = await fetch(url, {
        method: editIndex !== null ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const j = await r.json();
      if (j.success) {
        setSuccess(j.message);
        setShowForm(false);
        load();
      } else setError(j.error);
    } catch {
      setError("Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  }

  async function del(idx: number) {
    const r = paginated[idx];
    const ai = data.findIndex((d) => d.noPinj === r.noPinj);
    setSaving(true);
    try {
      const res = await fetch(`/api/piutang-gsm/${ai}`, { method: "DELETE" });
      const j = await res.json();
      if (j.success) {
        setSuccess(j.message);
        setDelConfirm(null);
        load();
      } else setError(j.error);
    } catch {
      setError("Gagal menghapus");
    } finally {
      setSaving(false);
    }
  }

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

  const ic =
    "w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-300";
  const lc =
    "block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide";

  return (
    <main className="flex-1 p-6 bg-[#f4f6f9] min-h-screen space-y-5">
      {/* ── Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">
            Piutang GSM
          </h1>
          <p className="text-slate-400 text-sm mt-0.5">Per 31 Desember 2025</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg transition text-sm shadow-sm shadow-blue-200"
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
              Total Saldo
            </p>
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
              <Wallet size={14} className="text-slate-500" />
            </div>
          </div>
          <p className="text-xl font-bold text-slate-800">{fmt(totalSaldo)}</p>
          <p className="text-xs text-slate-400 mt-1">
            {filtered.length} peminjam aktif
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              Total Angsuran
            </p>
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <TrendingUp size={14} className="text-blue-500" />
            </div>
          </div>
          <p className="text-xl font-bold text-blue-600">
            {fmt(totalAngsuran)}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              Total Realisasi
            </p>
            <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center">
              <TrendingDown size={14} className="text-orange-500" />
            </div>
          </div>
          <p className="text-xl font-bold text-orange-600">
            {fmt(totalRealisasi)}
          </p>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="px-4 py-3 border-b border-slate-100 space-y-3">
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
                className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50 placeholder:text-slate-300"
              />
            </div>
            <button
              onClick={load}
              className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-500 hover:bg-slate-50 transition mr-54"
            >
              <RefreshCw size={13} /> Refresh
            </button>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                <CalendarDays size={13} /> Filter Tanggal:
              </div>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <span className="text-slate-300 text-sm">—</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {hasFilter && (
                <>
                  <button
                    onClick={clearFilters}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 bg-slate-100 hover:bg-slate-200 transition"
                  >
                    <FilterX size={12} /> Hapus Filter
                  </button>
                  <span className="text-xs text-blue-600 font-semibold bg-blue-50 border border-blue-100 px-2 py-1 rounded-lg">
                    {filtered.length} hasil
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Table body */}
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
                    <th className="px-4 py-3 text-left">Tgl Realisasi</th>
                    <th className="px-4 py-3 text-left">No. Pinj.</th>
                    <th className="px-4 py-3 text-left">Nama Peminjam</th>
                    <th className="px-4 py-3 text-right">Pinjaman Awal</th>
                    <th className="px-4 py-3 text-right">Angsuran</th>
                    <th className="px-4 py-3 text-right">Realisasi</th>
                    <th className="px-4 py-3 text-right">Saldo</th>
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
                    paginated.map((r, i) => (
                      <tr
                        key={i}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="px-4 py-3 text-slate-400 text-xs">
                          {r.no}
                        </td>
                        <td className="px-4 py-3 text-slate-500 whitespace-nowrap text-xs">
                          {fmtD(r.tglRealisasi)}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block bg-blue-50 text-blue-700 font-semibold text-xs px-2 py-0.5 rounded-md border border-blue-100">
                            {r.noPinj}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-700">
                          {r.namaPeminjam}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-500 text-xs tabular-nums">
                          {fmt(r.pinjamanAwal)}
                        </td>
                        <td className="px-4 py-3 text-right text-blue-600 font-medium text-xs tabular-nums">
                          {fmt(r.totalAngsuran)}
                        </td>
                        <td className="px-4 py-3 text-right text-orange-500 font-medium text-xs tabular-nums">
                          {fmt(r.totalRealisasi)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          <span
                            className={`text-xs font-bold ${r.saldoPinjaman > 0 ? "text-red-500" : "text-green-600"}`}
                          >
                            {fmt(r.saldoPinjaman)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => openEdit(i)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"
                              title="Edit"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              onClick={() => setDelConfirm(i)}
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

            {/* Pagination */}
            {filtered.length > 0 && (
              <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Tampilkan</span>
                    <select
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value));
                        setPage(1);
                      }}
                      className="border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                    {hasFilter && data.length !== filtered.length && (
                      <span className="text-slate-300">
                        {" "}
                        (dari {data.length})
                      </span>
                    )}
                  </span>
                </div>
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
                        key={`e${i}`}
                        className="px-2 text-slate-300 text-xs"
                      >
                        •••
                      </span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => setPage(p as number)}
                        className={`min-w-[32px] h-8 rounded-lg text-xs font-medium transition border ${page === p ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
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
                  {editIndex !== null ? "Edit" : "Tambah"} Data Pinjaman GSM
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
            <form onSubmit={submit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={lc}>No. Urut *</label>
                  <input
                    type="text"
                    value={form.no}
                    onChange={(e) => setForm({ ...form, no: e.target.value })}
                    required
                    className={ic}
                  />
                </div>
                <div>
                  <label className={lc}>No. Pinjaman *</label>
                  <input
                    type="text"
                    value={form.noPinj}
                    onChange={(e) =>
                      setForm({ ...form, noPinj: e.target.value })
                    }
                    required
                    placeholder="PG100"
                    className={ic}
                  />
                </div>
              </div>
              <div>
                <label className={lc}>Nama Peminjam *</label>
                <input
                  type="text"
                  value={form.namaPeminjam}
                  onChange={(e) =>
                    setForm({ ...form, namaPeminjam: e.target.value })
                  }
                  required
                  className={ic}
                />
              </div>
              <div>
                <label className={lc}>Tanggal Realisasi</label>
                <input
                  type="date"
                  value={form.tglRealisasi}
                  onChange={(e) =>
                    setForm({ ...form, tglRealisasi: e.target.value })
                  }
                  className={ic}
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={lc}>Pinjaman Awal (Rp)</label>
                  <input
                    type="number"
                    value={form.pinjamanAwal}
                    min={0}
                    onChange={(e) =>
                      setForm({ ...form, pinjamanAwal: Number(e.target.value) })
                    }
                    className={ic}
                  />
                </div>
                <div>
                  <label className={lc}>Total Angsuran (Rp)</label>
                  <input
                    type="number"
                    value={form.totalAngsuran}
                    min={0}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        totalAngsuran: Number(e.target.value),
                      })
                    }
                    className={ic}
                  />
                </div>
                <div>
                  <label className={lc}>Total Realisasi (Rp)</label>
                  <input
                    type="number"
                    value={form.totalRealisasi}
                    min={0}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        totalRealisasi: Number(e.target.value),
                      })
                    }
                    className={ic}
                  />
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Saldo (otomatis)
                </span>
                <span
                  className={`text-sm font-bold ${form.pinjamanAwal + form.totalRealisasi - form.totalAngsuran > 0 ? "text-red-500" : "text-green-600"}`}
                >
                  {fmt(
                    form.pinjamanAwal +
                      form.totalRealisasi -
                      form.totalAngsuran,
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
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl py-2.5 text-sm disabled:opacity-50 transition shadow-sm"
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
      {delConfirm !== null && (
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
                {paginated[delConfirm]?.namaPeminjam}
              </span>{" "}
              <span className="text-xs bg-slate-100 px-1.5 py-0.5 rounded font-mono">
                {paginated[delConfirm]?.noPinj}
              </span>{" "}
              akan dihapus permanen.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDelConfirm(null)}
                className="flex-1 border border-slate-200 rounded-xl py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition font-medium"
              >
                Batal
              </button>
              <button
                onClick={() => del(delConfirm)}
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
