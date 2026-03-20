import { NextResponse } from "next/server";
import { getTabunganData, appendTabungan } from "@/lib/sheets-tabungan";
export async function GET() {
  try { return NextResponse.json({ success: true, data: await getTabunganData() }); }
  catch { return NextResponse.json({ success: false, error: "Gagal mengambil data" }, { status: 500 }); }
}
export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.noTab || !body.namaPenabung) return NextResponse.json({ success: false, error: "No. Tabungan dan Nama wajib diisi" }, { status: 400 });
    const saldoTabungan = (body.saldoAwal||0) + (body.totalSetoran||0) - (body.totalPenarikan||0);
    await appendTabungan({ ...body, saldoTabungan });
    return NextResponse.json({ success: true, message: "Data berhasil ditambahkan" });
  } catch { return NextResponse.json({ success: false, error: "Gagal menambahkan data" }, { status: 500 }); }
}