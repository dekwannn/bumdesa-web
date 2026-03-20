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

export async function GET() {
  try {
    const auth = getAuth();
    const sheets = google.sheets({ version: "v4", auth });
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: "Akun!A3:B149",
      valueRenderOption: "UNFORMATTED_VALUE",
    });

    const rows = response.data.values || [];
    const data = rows
      .filter(r => r[0] && r[1])
      .map(r => ({
        noAkun: String(r[0]),
        namaAkun: String(r[1]).trim(),
        label: `${r[0]} — ${String(r[1]).trim()}`,
      }));

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("GET akun error:", error);
    return NextResponse.json({ success: false, error: "Gagal mengambil data akun" }, { status: 500 });
  }
}