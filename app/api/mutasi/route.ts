import { NextResponse } from "next/server";
import { getMutasiData } from "@/lib/sheets-mutasi";

function parseNum(val: unknown): number {
  if (val === null || val === undefined || val === "") return 0;
  if (typeof val === "number") return val;
  const cleaned = String(val).replace(/[^0-9.\-]/g, "");
  return parseFloat(cleaned) || 0;
}

export async function GET() {
  try {
    const rows = await getMutasiData();

    const data = rows
      .filter((row) => row[0] && row[2]) // ada No.Urut dan Perkiraan
      .map((row) => ({
        noUrut: String(row[0] || ""),
        noAkun: String(row[1] || ""),
        perkiraan: String(row[2] || ""),
        bulanLaluM: parseNum(row[3]),
        bulanLaluK: parseNum(row[4]),
        awalM: parseNum(row[5]),
        awalK: parseNum(row[6]),
        mutasiM: parseNum(row[7]),
        mutasiK: parseNum(row[8]),
        hariIniM: parseNum(row[9]),
        hariIniK: parseNum(row[10]),
        saldoM: parseNum(row[11]),
        saldoK: parseNum(row[12]),
        labaRugiM: parseNum(row[13]),
        labaRugiK: parseNum(row[14]),
        neracaAkhirM: parseNum(row[15]),
        neracaAkhirK: parseNum(row[16]),
      }));

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("GET mutasi error:", error);
    return NextResponse.json({ success: false, error: "Gagal mengambil data" }, { status: 500 });
  }
}