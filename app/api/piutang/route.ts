import { NextResponse } from "next/server";
import { getSheetData, appendRow } from "@/lib/sheets";

// Handle berbagai format angka dari Google Sheets
function parseNum(val: unknown): number {
  if (val === null || val === undefined || val === "") return 0;
  if (typeof val === "number") return val;
  // Hapus semua karakter non-digit kecuali minus
  const cleaned = String(val).replace(/[^0-9\-]/g, "");
  return parseInt(cleaned) || 0;
}

export async function GET() {
  try {
    const rows = await getSheetData();

    const data = rows
      .filter((row) => row[0] && row[3]) // harus ada No. dan Nama
      .map((row) => ({
        no: String(row[0] || ""),
        tglRealisasi: String(row[1] || ""),
        noPinj: String(row[2] || ""),
        namaPeminjam: String(row[3] || ""),
        pinjamanAwal: parseNum(row[4]),
        totalMasuk: parseNum(row[5]),
        totalKeluar: parseNum(row[6]),
        saldoPinjaman: parseNum(row[7]),
      }));

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("GET error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal mengambil data" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { no, tglRealisasi, noPinj, namaPeminjam, pinjamanAwal, totalMasuk, totalKeluar } = body;

    if (!no || !namaPeminjam || !noPinj) {
      return NextResponse.json(
        { success: false, error: "No, No. Pinjaman, dan Nama Peminjam wajib diisi" },
        { status: 400 }
      );
    }

    const saldoPinjaman = (Number(pinjamanAwal) || 0) + (Number(totalKeluar) || 0) - (Number(totalMasuk) || 0);

    await appendRow({
      no,
      tglRealisasi,
      noPinj,
      namaPeminjam,
      pinjamanAwal: Number(pinjamanAwal) || 0,
      totalMasuk: Number(totalMasuk) || 0,
      totalKeluar: Number(totalKeluar) || 0,
      saldoPinjaman,
    });

    return NextResponse.json({ success: true, message: "Data berhasil ditambahkan" });
  } catch (error) {
    console.error("POST error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal menambahkan data" },
      { status: 500 }
    );
  }
}