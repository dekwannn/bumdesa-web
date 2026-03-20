"use client";
import { useState, useEffect, useCallback } from "react";

type Row = { rowIndex:number; no:string; noRek:string; namaAkun:string; neracaAwalD:number; neracaAwalK:number; neracaAkhirD:number; neracaAkhirK:number; };
const fmt = (n:number) => n ? new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",minimumFractionDigits:0}).format(n) : "-";
const PREVIEW = 20;

export default function SaldoAwalPage() {
  const [data, setData] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(""); const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [viewAll, setViewAll] = useState(false);
  const [editRow, setEditRow] = useState<Row|null>(null);
  const [editForm, setEditForm] = useState({ neracaAwalD:0, neracaAwalK:0 });

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await fetch("/api/nl2024"); const j = await r.json(); if(j.success) setData(j.data); else setError(j.error); }
    catch { setError("Koneksi gagal"); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const filtered = data.filter(r => r.namaAkun.toLowerCase().includes(search.toLowerCase()) || r.noRek.includes(search));
  const displayed = viewAll ? filtered : filtered.slice(0, PREVIEW);

  function openEdit(r: Row) { setEditRow(r); setEditForm({ neracaAwalD: r.neracaAwalD, neracaAwalK: r.neracaAwalK }); }
  async function save() {
    if (!editRow) return;
    setSaving(true); setError(""); setSuccess("");
    try {
      const res = await fetch(`/api/nl2024/${editRow.rowIndex}`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(editForm)});
      const j = await res.json();
      if(j.success){setSuccess(j.message);setEditRow(null);load();}else setError(j.error);
    } catch{setError("Gagal menyimpan");}finally{setSaving(false);}
  }

  return (
    <main className="flex-1 p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Saldo Awal Tahun (NL 2024)</h1>
          <p className="text-gray-500 text-sm">Neraca awal sebagai pondasi perhitungan tahun 2025 · {data.length} akun</p>
        </div>
        <button onClick={load} className="px-4 py-2 border rounded-lg text-sm text-gray-600 hover:bg-gray-50">🔄 Refresh</button>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-700">
        ⚠️ <strong>Perhatian:</strong> Data di halaman ini adalah <strong>saldo neraca awal tahun 2024</strong> yang menjadi dasar perhitungan seluruh laporan 2025. Edit hanya jika ada koreksi saldo awal. Perubahan akan langsung mempengaruhi Mutasi, NL, RL, dan semua laporan.
      </div>

      {error&&<div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex justify-between"><span>⚠️ {error}</span><button onClick={()=>setError("")} className="font-bold ml-4">×</button></div>}
      {success&&<div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex justify-between"><span>✅ {success}</span><button onClick={()=>setSuccess("")} className="font-bold ml-4">×</button></div>}

      <div className="bg-white rounded-xl border shadow-sm">
        <div className="p-4 border-b">
          <input type="text" placeholder="Cari nama akun atau No. Rekening..." value={search} onChange={e=>{setSearch(e.target.value);setViewAll(false);}} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"/>
        </div>
        {loading?<div className="py-16 text-center text-gray-400">⏳ Memuat data...</div>:(
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-600">
                  <tr><th className="px-4 py-3 text-left">No.</th><th className="px-4 py-3 text-left">No. Rek.</th><th className="px-4 py-3 text-left">Nama Akun</th><th className="px-4 py-3 text-right">Neraca Awal (D)</th><th className="px-4 py-3 text-right">Neraca Awal (K)</th><th className="px-4 py-3 text-right bg-orange-50">Neraca Akhir (D)</th><th className="px-4 py-3 text-right bg-orange-50">Neraca Akhir (K)</th><th className="px-4 py-3 text-center">Aksi</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {displayed.map((r,i)=>(
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5 text-gray-400 text-xs">{r.no}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-orange-700 font-medium">{r.noRek}</td>
                      <td className="px-4 py-2.5 font-medium text-gray-800">{r.namaAkun}</td>
                      <td className="px-4 py-2.5 text-right text-blue-600 font-medium">{fmt(r.neracaAwalD)}</td>
                      <td className="px-4 py-2.5 text-right text-red-500 font-medium">{fmt(r.neracaAwalK)}</td>
                      <td className="px-4 py-2.5 text-right text-blue-700 font-semibold bg-orange-50/40">{fmt(r.neracaAkhirD)}</td>
                      <td className="px-4 py-2.5 text-right text-red-600 font-semibold bg-orange-50/40">{fmt(r.neracaAkhirK)}</td>
                      <td className="px-4 py-2.5 text-center"><button onClick={()=>openEdit(r)} className="text-orange-600 hover:text-orange-800 text-xs font-medium px-2 py-1 rounded hover:bg-orange-50">Edit</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t flex items-center justify-between">
              <span className="text-xs text-gray-400">Menampilkan {displayed.length} dari {filtered.length} akun</span>
              {filtered.length > PREVIEW && (
                <button onClick={()=>setViewAll(!viewAll)} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${viewAll?"border text-gray-600 hover:bg-gray-50":"bg-orange-500 hover:bg-orange-600 text-white"}`}>
                  {viewAll?"↑ Tampilkan Lebih Sedikit":`↓ Lihat Semua ${filtered.length} Akun`}
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {editRow&&(
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="p-5 border-b flex justify-between">
              <div><h2 className="font-bold text-gray-800">Edit Saldo Awal</h2><p className="text-xs text-gray-500 mt-0.5">{editRow.noRek} — {editRow.namaAkun}</p></div>
              <button onClick={()=>setEditRow(null)} className="text-gray-400 text-2xl">×</button>
            </div>
            <div className="p-5 space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-700">
                ⚠️ Perubahan ini akan mempengaruhi semua laporan keuangan 2025.
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Neraca Awal Debet (Rp)</label>
                <input type="number" value={editForm.neracaAwalD} min={0} onChange={e=>setEditForm({...editForm,neracaAwalD:Number(e.target.value)})} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"/>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Neraca Awal Kredit (Rp)</label>
                <input type="number" value={editForm.neracaAwalK} min={0} onChange={e=>setEditForm({...editForm,neracaAwalK:Number(e.target.value)})} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"/>
              </div>
              <div className="flex gap-3 pt-1">
                <button onClick={()=>setEditRow(null)} className="flex-1 border rounded-lg py-2 text-sm text-gray-600">Batal</button>
                <button onClick={save} disabled={saving} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg py-2 text-sm disabled:opacity-50">{saving?"Menyimpan...":"Simpan Perubahan"}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}