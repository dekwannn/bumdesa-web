import { NextResponse } from "next/server";
import { getNL2024Data } from "@/lib/sheets-nl2024";
export async function GET() {
  try { return NextResponse.json({ success: true, data: await getNL2024Data() }); }
  catch { return NextResponse.json({ success: false, error: "Gagal mengambil data" }, { status: 500 }); }
}