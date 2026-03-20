import { NextResponse } from "next/server";
import { updateRow, deleteRow } from "@/lib/sheets";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const rowIndex = parseInt(id);
    const body = await request.json();
    const { no, tglRealisasi, noPinj, namaPeminjam, pinjamanAwal, totalMasuk, totalKeluar } = body;

    const saldoPinjaman =
      (Number(pinjamanAwal) || 0) +
      (Number(totalKeluar) || 0) -
      (Number(totalMasuk) || 0);

    await updateRow(rowIndex, {
      no,
      tglRealisasi,
      noPinj,
      namaPeminjam,
      pinjamanAwal: Number(pinjamanAwal) || 0,
      totalMasuk: Number(totalMasuk) || 0,
      totalKeluar: Number(totalKeluar) || 0,
      saldoPinjaman,
    });

    return NextResponse.json({ success: true, message: "Data berhasil diperbarui" });
  } catch (error) {
    console.error("PUT error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui data" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const rowIndex = parseInt(id);
    await deleteRow(rowIndex);
    return NextResponse.json({ success: true, message: "Data berhasil dihapus" });
  } catch (error) {
    console.error("DELETE error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal menghapus data" },
      { status: 500 }
    );
  }
}