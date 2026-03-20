import { NextResponse } from "next/server";
import { updateTabungan, deleteTabungan } from "@/lib/sheets-tabungan";
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const saldoTabungan = (body.saldoAwal||0) + (body.totalSetoran||0) - (body.totalPenarikan||0);
    await updateTabungan(parseInt(id), { ...body, saldoTabungan });
    return NextResponse.json({ success: true, message: "Data berhasil diperbarui" });
  } catch { return NextResponse.json({ success: false, error: "Gagal memperbarui" }, { status: 500 }); }
}
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await deleteTabungan(parseInt(id));
    return NextResponse.json({ success: true, message: "Data berhasil dihapus" });
  } catch { return NextResponse.json({ success: false, error: "Gagal menghapus" }, { status: 500 }); }
}