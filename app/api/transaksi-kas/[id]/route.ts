import { NextResponse } from "next/server";
import { updateTransaksi, deleteTransaksi } from "@/lib/sheets-transaksi";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const rowIndex = parseInt(id);
    const body = await request.json();
    const { no, tanggal, noAk, perkiraan, kode, keterangan, masuk, keluar, saldo } = body;

    await updateTransaksi(rowIndex, {
      no, tanggal, noAk, perkiraan, kode, keterangan,
      masuk: Number(masuk) || 0,
      keluar: Number(keluar) || 0,
      saldo: Number(saldo) || 0,
    });

    return NextResponse.json({ success: true, message: "Transaksi berhasil diperbarui" });
  } catch (error) {
    console.error("PUT transaksi error:", error);
    return NextResponse.json({ success: false, error: "Gagal memperbarui data" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const rowIndex = parseInt(id);
    await deleteTransaksi(rowIndex);
    return NextResponse.json({ success: true, message: "Transaksi berhasil dihapus" });
  } catch (error) {
    console.error("DELETE transaksi error:", error);
    return NextResponse.json({ success: false, error: "Gagal menghapus data" }, { status: 500 });
  }
}