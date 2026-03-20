import { google } from "googleapis";
const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID!;
const SHEET = "NL 2024";

function getAuth() {
  return new google.auth.GoogleAuth({
    credentials: { client_email: process.env.GOOGLE_CLIENT_EMAIL, private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n") },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}
function p(v: unknown): number {
  if (!v) return 0; if (typeof v === "number") return isNaN(v) ? 0 : v;
  return parseFloat(String(v).replace(/[^0-9.\-]/g, "")) || 0;
}

// Kolom: A=No B=NoRek C=NamaAkun D=NeracaAwalD E=NeracaAwalK ... P=NeracaAkhirD Q=NeracaAkhirK
// Data mulai baris 7
export async function getNL2024Data() {
  const sheets = google.sheets({ version: "v4", auth: getAuth() });
  const res = await sheets.spreadsheets.values.get({ spreadsheetId: SPREADSHEET_ID, range: `${SHEET}!A7:Q186`, valueRenderOption: "UNFORMATTED_VALUE" });
  return (res.data.values || []).filter(r => r[0] && r[2]).map((r, i) => ({
    rowIndex: i,
    no: String(r[0]||""), noRek: String(r[1]||""), namaAkun: String(r[2]||""),
    neracaAwalD: p(r[3]), neracaAwalK: p(r[4]),
    neracaAkhirD: p(r[15]), neracaAkhirK: p(r[16]),
  }));
}
export async function updateNL2024Row(rowIndex: number, data: { neracaAwalD: number; neracaAwalK: number }) {
  const sheets = google.sheets({ version: "v4", auth: getAuth() });
  const row = rowIndex + 7;
  // Hanya update kolom D dan E (Neraca Awal Debet & Kredit)
  await sheets.spreadsheets.values.update({ spreadsheetId: SPREADSHEET_ID, range: `${SHEET}!D${row}:E${row}`, valueInputOption: "USER_ENTERED", requestBody: { values: [[data.neracaAwalD || "", data.neracaAwalK || ""]] } });
}