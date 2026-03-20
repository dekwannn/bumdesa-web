import { NextResponse } from "next/server";
import { google } from "googleapis";

const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID!;

function getAuth() {
  return new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

// GET: baca tanggal aktif dari sheet TGL
export async function GET() {
  try {
    const auth = getAuth();
    const sheets = google.sheets({ version: "v4", auth });

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: "TGL!B2",
      valueRenderOption: "FORMATTED_VALUE",
    });

    const val = response.data.values?.[0]?.[0] || "";
    return NextResponse.json({ success: true, tanggal: val });
  } catch (error) {
    console.error("GET TGL error:", error);
    return NextResponse.json({ success: false, error: "Gagal membaca tanggal" }, { status: 500 });
  }
}

// POST: update tanggal di sheet TGL → kolom Hari Ini di Mutasi otomatis recalculate
export async function POST(request: Request) {
  try {
    const { tanggal } = await request.json();
    if (!tanggal) return NextResponse.json({ success: false, error: "Tanggal wajib diisi" }, { status: 400 });

    const auth = getAuth();
    const sheets = google.sheets({ version: "v4", auth });

    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: "TGL!B2",
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [[tanggal]] },
    });

    return NextResponse.json({ success: true, message: `Tanggal diubah ke ${tanggal}` });
  } catch (error) {
    console.error("POST TGL error:", error);
    return NextResponse.json({ success: false, error: "Gagal mengubah tanggal" }, { status: 500 });
  }
}