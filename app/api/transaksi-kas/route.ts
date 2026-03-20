import { NextResponse } from "next/server";
import { getTransaksiData, appendTransaksi } from "@/lib/sheets-transaksi";

function parseNum(val: unknown): number {
  if (val === null || val === undefined || val === "") return 0;
  if (typeof val === "number") return val;
  const cleaned = String(val).replace(/[^0-9\-]/g, "");
  return parseInt(cleaned) || 0;
}

export async function GET() {
  try {
    const rows = await getTransaksiData();

    const data = rows
      .filter((row) => row[0] && row[1]) // harus ada No. dan Tanggal
      .map((row) => ({
        no: String(row[0] || ""),
        tanggal: String(row[1] || ""),
        noAk: String(row[2] || ""),
        perkiraan: String(row[3] || ""),
        kode: String(row[4] || ""),
        keterangan: String(row[5] || ""),
        masuk: parseNum(row[6]),
        keluar: parseNum(row[7]),
        saldo: parseNum(row[8]),
      }));

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("GET transaksi error:", error);
    return NextResponse.json({ success: false, error: "Gagal mengambil data" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { no, tanggal, noAk, perkiraan, kode, keterangan, masuk, keluar, saldo } = body;

    if (!tanggal || !perkiraan) {
      return NextResponse.json(
        { success: false, error: "Tanggal dan Perkiraan wajib diisi" },
        { status: 400 }
      );
    }

    await appendTransaksi({
      no, tanggal, noAk, perkiraan, kode, keterangan,
      masuk: Number(masuk) || 0,
      keluar: Number(keluar) || 0,
      saldo: Number(saldo) || 0,
    });

    return NextResponse.json({ success: true, message: "Transaksi berhasil ditambahkan" });
  } catch (error) {
    console.error("POST transaksi error:", error);
    return NextResponse.json({ success: false, error: "Gagal menambahkan data" }, { status: 500 });
  }
}