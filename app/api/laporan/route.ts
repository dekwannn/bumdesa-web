import { NextResponse } from "next/server";
import { getNLData, getRLData, getArusKasData, getRazioData, getKesehatanData } from "@/lib/sheets-laporan";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sheet = searchParams.get("sheet");

  try {
    switch (sheet) {
      case "nl":    return NextResponse.json({ success: true, data: await getNLData() });
      case "rl":    return NextResponse.json({ success: true, data: await getRLData() });
      case "arus":  return NextResponse.json({ success: true, data: await getArusKasData() });
      case "razio": return NextResponse.json({ success: true, data: await getRazioData() });
      case "kesehatan": return NextResponse.json({ success: true, data: await getKesehatanData() });
      default: return NextResponse.json({ success: false, error: "Sheet tidak dikenal" }, { status: 400 });
    }
  } catch (error) {
    console.error(`GET laporan/${sheet} error:`, error);
    return NextResponse.json({ success: false, error: "Gagal mengambil data laporan" }, { status: 500 });
  }
}