import { NextResponse } from "next/server";
import { getGsmData, appendGsm } from "@/lib/sheets-gsm";
export async function GET() {
  try { return NextResponse.json({ success: true, data: await getGsmData() }); }
  catch { return NextResponse.json({ success: false, error: "Gagal mengambil data" }, { status: 500 }); }
}
export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.noPinj || !body.namaPeminjam) return NextResponse.json({ success: false, error: "No. Pinjaman dan Nama wajib diisi" }, { status: 400 });
    const saldoPinjaman = (body.pinjamanAwal||0) + (body.totalRealisasi||0) - (body.totalAngsuran||0);
    await appendGsm({ ...body, saldoPinjaman });
    return NextResponse.json({ success: true, message: "Data berhasil ditambahkan" });
  } catch { return NextResponse.json({ success: false, error: "Gagal menambahkan data" }, { status: 500 }); }
}