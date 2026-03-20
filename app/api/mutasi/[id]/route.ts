import { NextResponse } from "next/server";
import { updateMutasiRow } from "@/lib/sheets-mutasi";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const rowIndex = parseInt(id);
    const body = await request.json();
    await updateMutasiRow(rowIndex, body);
    return NextResponse.json({ success: true, message: "Data berhasil diperbarui" });
  } catch (error) {
    console.error("PUT mutasi error:", error);
    return NextResponse.json({ success: false, error: "Gagal memperbarui data" }, { status: 500 });
  }
}