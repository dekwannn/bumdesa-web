import { NextResponse } from "next/server";
import { updateGsm, deleteGsm } from "@/lib/sheets-gsm";
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const saldoPinjaman = (body.pinjamanAwal||0) + (body.totalRealisasi||0) - (body.totalAngsuran||0);
    await updateGsm(parseInt(id), { ...body, saldoPinjaman });
    return NextResponse.json({ success: true, message: "Data berhasil diperbarui" });
  } catch { return NextResponse.json({ success: false, error: "Gagal memperbarui" }, { status: 500 }); }
}
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await deleteGsm(parseInt(id));
    return NextResponse.json({ success: true, message: "Data berhasil dihapus" });
  } catch { return NextResponse.json({ success: false, error: "Gagal menghapus" }, { status: 500 }); }
}