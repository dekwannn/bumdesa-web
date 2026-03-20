import { google } from "googleapis";
const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID!;
const SHEET = "Piut_Gsm";

function getAuth() {
  return new google.auth.GoogleAuth({
    credentials: { client_email: process.env.GOOGLE_CLIENT_EMAIL, private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n") },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}
function p(v: unknown): number {
  if (!v) return 0; if (typeof v === "number") return v;
  return parseFloat(String(v).replace(/[^0-9.\-]/g, "")) || 0;
}

export async function getGsmData() {
  const sheets = google.sheets({ version: "v4", auth: getAuth() });
  const res = await sheets.spreadsheets.values.get({ spreadsheetId: SPREADSHEET_ID, range: `${SHEET}!B6:I130`, valueRenderOption: "UNFORMATTED_VALUE", dateTimeRenderOption: "FORMATTED_STRING" });
  return (res.data.values || []).filter(r => r[0] && r[3]).map(r => ({
    no: String(r[0]||""), tglRealisasi: String(r[1]||""), noPinj: String(r[2]||""),
    namaPeminjam: String(r[3]||""), pinjamanAwal: p(r[4]), totalAngsuran: p(r[5]),
    totalRealisasi: p(r[6]), saldoPinjaman: p(r[7]),
  }));
}
export async function appendGsm(data: { no:string; tglRealisasi:string; noPinj:string; namaPeminjam:string; pinjamanAwal:number; totalAngsuran:number; totalRealisasi:number; saldoPinjaman:number }) {
  const sheets = google.sheets({ version: "v4", auth: getAuth() });
  await sheets.spreadsheets.values.append({ spreadsheetId: SPREADSHEET_ID, range: `${SHEET}!B6:I6`, valueInputOption: "USER_ENTERED", requestBody: { values: [[data.no,data.tglRealisasi,data.noPinj,data.namaPeminjam,data.pinjamanAwal,data.totalAngsuran,data.totalRealisasi,data.saldoPinjaman]] } });
}
export async function updateGsm(rowIndex: number, data: { no:string; tglRealisasi:string; noPinj:string; namaPeminjam:string; pinjamanAwal:number; totalAngsuran:number; totalRealisasi:number; saldoPinjaman:number }) {
  const sheets = google.sheets({ version: "v4", auth: getAuth() });
  const row = rowIndex + 6;
  await sheets.spreadsheets.values.update({ spreadsheetId: SPREADSHEET_ID, range: `${SHEET}!B${row}:I${row}`, valueInputOption: "USER_ENTERED", requestBody: { values: [[data.no,data.tglRealisasi,data.noPinj,data.namaPeminjam,data.pinjamanAwal,data.totalAngsuran,data.totalRealisasi,data.saldoPinjaman]] } });
}
export async function deleteGsm(rowIndex: number) {
  const sheets = google.sheets({ version: "v4", auth: getAuth() });
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SPREADSHEET_ID });
  const sheetId = meta.data.sheets?.find(s => s.properties?.title === SHEET)?.properties?.sheetId;
  await sheets.spreadsheets.batchUpdate({ spreadsheetId: SPREADSHEET_ID, requestBody: { requests: [{ deleteDimension: { range: { sheetId, dimension: "ROWS", startIndex: rowIndex + 5, endIndex: rowIndex + 6 } } }] } });
}