"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import {
  AlertCircle, CheckCircle2, Plus, RefreshCw, Search,
  Pencil, Trash2, X, TrendingDown, TrendingUp, Wallet, PiggyBank,
  ChevronLeft, ChevronRight,
} from "lucide-react";

type Row = {
  no: string; noTab: string; namaPenabung: string;
  saldoAwal: number; totalSetoran: number; totalPenarikan: number; saldoTabungan: number;
};

const empty = { no: "", noTab: "", namaPenabung: "", saldoAwal: 0, totalSetoran: 0, totalPenarikan: 0 };
const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const fmt = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n || 0);

export default function TabunganPage() {
  const [data, setData] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Filters
  const [search, setSearch] = useState("");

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
      const r = await fetch("/api/tabungan");
      const j = await r.json();
      if (j.success) setData(j.data); else setError(j.error);
    } catch { setError("Koneksi gagal"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search]);

  const filtered = useMemo(() =>
    data.filter((r) =>
      r.namaPenabung.toLowerCase().includes(search.toLowerCase()) ||
      r.noTab.toLowerCase().includes(search.toLowerCase())
    ), [data, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const totalSaldo = filtered.reduce((s, r) => s + r.saldoTabungan, 0);
  const totalSaldoAwal = filtered.reduce((s, r) => s + r.saldoAwal, 0);
  const totalSetoran = filtered.reduce((s, r) => s + r.totalSetoran, 0);
  const totalPenarikan = filtered.reduce((s, r) => s + r.totalPenarikan, 0);

  function openAdd() {
    const n = data.length > 0 ? String(Number(data[data.length - 1].no) + 1) : "1";
    setForm({ ...empty, no: n }); setEditIndex(null); setShowForm(true);
  }

  function openEdit(idx: number) {
    const r = paginated[idx];
    const ai = data.findIndex((d) => d.noTab === r.noTab);
    setForm({ no: r.no, noTab: r.noTab, namaPenabung: r.namaPenabung, saldoAwal: r.saldoAwal, totalSetoran: r.totalSetoran, totalPenarikan: r.totalPenarikan });
    setEditIndex(ai); setShowForm(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setError(""); setSuccess("");
    try {
      const url = editIndex !== null ? `/api/tabungan/${editIndex}` : "/api/tabungan";
      const r = await fetch(url, { method: editIndex !== null ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const j = await r.json();
      if (j.success) { setSuccess(j.message); setShowForm(false); load(); } else setError(j.error);
    } catch { setError("Gagal menyimpan"); } finally { setSaving(false); }
  }

  async function del(idx: number) {
    const r = paginated[idx];
    const ai = data.findIndex((d) => d.noTab === r.noTab);
    setSaving(true);
    try {
      const res = await fetch(`/api/tabungan/${ai}`, { method: "DELETE" });
      const j = await res.json();
      if (j.success) { setSuccess(j.message); setDelConfirm(null); load(); } else setError(j.error);
    } catch { setError("Gagal menghapus"); } finally { setSaving(false); }
  }

  function getPageNumbers() {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) { for (let i = 1; i <= totalPages; i++) pages.push(i); }
    else {
      pages.push(1);
      if (page > 3) pages.push("...");
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  }

  const ic = "w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent placeholder:text-slate-300";
  const lc = "block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide";

  return (
    <main className="flex-1 p-6 bg-[#f4f6f9] min-h-screen space-y-5">

      {/* ── Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Tabungan Simpanan Sukarela</h1>
          <p className="text-slate-400 text-sm mt-0.5">Per 31 Desember 2025</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-4 py-2 rounded-lg transition text-sm shadow-sm shadow-amber-200">
          <Plus size={15} /> Tambah Penabung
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Total Saldo</p>
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
              <PiggyBank size={14} className="text-amber-500" />
            </div>
          </div>
          <p className="text-lg font-bold text-slate-800">{fmt(totalSaldo)}</p>
          <p className="text-xs text-slate-400 mt-1">{filtered.length} penabung</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Saldo Awal</p>
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
              <Wallet size={14} className="text-slate-500" />
            </div>
          </div>
          <p className="text-lg font-bold text-slate-600">{fmt(totalSaldoAwal)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Total Setoran</p>
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <TrendingUp size={14} className="text-blue-500" />
            </div>
          </div>
          <p className="text-lg font-bold text-blue-600">{fmt(totalSetoran)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Total Penarikan</p>
            <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center">
              <TrendingDown size={14} className="text-red-400" />
            </div>
          </div>
          <p className="text-lg font-bold text-red-500">{fmt(totalPenarikan)}</p>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">

        {/* ── Toolbar: satu baris, search kiri, kontrol kanan ── */}
        <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3">
          {/* Search */}
          <div className="relative w-72">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
            <input
              type="text"
              placeholder="Cari nama atau No. Tabungan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-8 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-slate-50 placeholder:text-slate-300"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500">
                <X size={13} />
              </button>
            )}
          </div>

          {/* Badge hasil filter */}
          {search && (
            <span className="text-xs text-amber-600 font-semibold bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-lg whitespace-nowrap">
              {filtered.length} hasil ditemukan
            </span>
          )}

          {/* Spacer dorong ke kanan */}
          <div className="flex-1" />

          {/* Refresh */}
          <button
            onClick={load}
            className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-500 hover:bg-slate-50 transition whitespace-nowrap"
          >
            <RefreshCw size={13} /> Refresh
          </button>
        </div>

        {/* Table body */}
        {loading ? (
          <div className="py-20 text-center text-slate-400 space-y-2">
            <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm">Memuat data dari Google Sheets...</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 text-xs font-semibold uppercase tracking-wide">
                    <th className="px-4 py-3 text-left">No.</th>
                    <th className="px-4 py-3 text-left">No. Tab.</th>
                    <th className="px-4 py-3 text-left">Nama Penabung</th>
                    <th className="px-4 py-3 text-right">Saldo Awal</th>
                    <th className="px-4 py-3 text-right">Total Setoran</th>
                    <th className="px-4 py-3 text-right">Total Penarikan</th>
                    <th className="px-4 py-3 text-right">Saldo Tabungan</th>
                    <th className="px-4 py-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginated.length === 0 ? (
                    <tr><td colSpan={8} className="py-14 text-center text-slate-400 text-sm">Tidak ada data ditemukan</td></tr>
                  ) : paginated.map((r, i) => (
                    <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 text-slate-400 text-xs">{r.no}</td>
                      <td className="px-4 py-3">
                        <span className="inline-block bg-amber-50 text-amber-700 font-semibold text-xs px-2 py-0.5 rounded-md border border-amber-100">
                          {r.noTab}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-700">{r.namaPenabung}</td>
                      <td className="px-4 py-3 text-right text-slate-500 text-xs tabular-nums">{fmt(r.saldoAwal)}</td>
                      <td className="px-4 py-3 text-right text-blue-600 font-medium text-xs tabular-nums">{fmt(r.totalSetoran)}</td>
                      <td className="px-4 py-3 text-right text-red-400 font-medium text-xs tabular-nums">{fmt(r.totalPenarikan)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        <span className={`text-xs font-bold ${r.saldoTabungan > 0 ? "text-green-600" : "text-slate-400"}`}>
                          {fmt(r.saldoTabungan)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => openEdit(i)} className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition" title="Edit"><Pencil size={13} /></button>
                          <button onClick={() => setDelConfirm(i)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition" title="Hapus"><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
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
                      onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                      className="border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      {PAGE_SIZE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <span className="text-xs text-slate-400">baris</span>
                  </div>
                  <span className="text-xs text-slate-400">
                    {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} dari{" "}
                    <span className="font-semibold text-slate-600">{filtered.length}</span> penabung
                    {search && data.length !== filtered.length && <span className="text-slate-300"> (dari {data.length})</span>}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
                    <ChevronLeft size={14} />
                  </button>
                  {getPageNumbers().map((p, i) =>
                    p === "..." ? (
                      <span key={`e${i}`} className="px-2 text-slate-300 text-xs">•••</span>
                    ) : (
                      <button key={p} onClick={() => setPage(p as number)}
                        className={`min-w-[32px] h-8 rounded-lg text-xs font-medium transition border ${page === p ? "bg-amber-500 text-white border-amber-500 shadow-sm" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                        {p}
                      </button>
                    )
                  )}
                  <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h2 className="text-base font-bold text-slate-800">{editIndex !== null ? "Edit" : "Tambah"} Data Tabungan</h2>
                <p className="text-xs text-slate-400 mt-0.5">Isi semua field yang diperlukan</p>
              </div>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={submit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className={lc}>No. Urut</label><input type="text" value={form.no} onChange={(e) => setForm({ ...form, no: e.target.value })} className={ic} /></div>
                <div><label className={lc}>No. Tabungan *</label><input type="text" value={form.noTab} onChange={(e) => setForm({ ...form, noTab: e.target.value })} required placeholder="t113" className={ic} /></div>
              </div>
              <div><label className={lc}>Nama Penabung *</label><input type="text" value={form.namaPenabung} onChange={(e) => setForm({ ...form, namaPenabung: e.target.value })} required className={ic} /></div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className={lc}>Saldo Awal (Rp)</label><input type="number" value={form.saldoAwal} min={0} onChange={(e) => setForm({ ...form, saldoAwal: Number(e.target.value) })} className={ic} /></div>
                <div><label className={lc}>Total Setoran (Rp)</label><input type="number" value={form.totalSetoran} min={0} onChange={(e) => setForm({ ...form, totalSetoran: Number(e.target.value) })} className={ic} /></div>
                <div><label className={lc}>Total Penarikan (Rp)</label><input type="number" value={form.totalPenarikan} min={0} onChange={(e) => setForm({ ...form, totalPenarikan: Number(e.target.value) })} className={ic} /></div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Saldo Tabungan (otomatis)</span>
                <span className="text-sm font-bold text-amber-600">
                  {fmt(form.saldoAwal + form.totalSetoran - form.totalPenarikan)}
                </span>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border border-slate-200 rounded-xl py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition font-medium">Batal</button>
                <button type="submit" disabled={saving} className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl py-2.5 text-sm disabled:opacity-50 transition shadow-sm">
                  {saving ? "Menyimpan..." : editIndex !== null ? "Simpan Perubahan" : "Tambah Data"}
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
            <h3 className="text-base font-bold text-slate-800 text-center mb-1">Hapus Penabung?</h3>
            <p className="text-sm text-slate-400 text-center mb-5">
              Data <span className="font-semibold text-slate-600">{paginated[delConfirm]?.namaPenabung}</span>{" "}
              <span className="text-xs bg-slate-100 px-1.5 py-0.5 rounded font-mono">{paginated[delConfirm]?.noTab}</span>{" "}
              akan dihapus permanen.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDelConfirm(null)} className="flex-1 border border-slate-200 rounded-xl py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition font-medium">Batal</button>
              <button onClick={() => del(delConfirm)} disabled={saving} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-xl py-2.5 text-sm disabled:opacity-50 transition">
                {saving ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}