import { NextResponse } from "next/server";
import { updateNL2024Row } from "@/lib/sheets-nl2024";
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    await updateNL2024Row(parseInt(id), body);
    return NextResponse.json({ success: true, message: "Saldo awal berhasil diperbarui" });
  } catch { return NextResponse.json({ success: false, error: "Gagal memperbarui" }, { status: 500 }); }
}