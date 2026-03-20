import { google } from "googleapis";
const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID!;
const SHEET = "Tabungan";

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

export async function getTabunganData() {
  const sheets = google.sheets({ version: "v4", auth: getAuth() });
  const res = await sheets.spreadsheets.values.get({ spreadsheetId: SPREADSHEET_ID, range: `${SHEET}!B6:H125`, valueRenderOption: "UNFORMATTED_VALUE" });
  return (res.data.values || []).filter(r => r[0] && r[2]).map(r => ({
    no: String(r[0]||""), noTab: String(r[1]||""), namaPenabung: String(r[2]||""),
    saldoAwal: p(r[3]), totalSetoran: p(r[4]), totalPenarikan: p(r[5]), saldoTabungan: p(r[6]),
  }));
}
export async function appendTabungan(data: { no:string; noTab:string; namaPenabung:string; saldoAwal:number; totalSetoran:number; totalPenarikan:number; saldoTabungan:number }) {
  const sheets = google.sheets({ version: "v4", auth: getAuth() });
  await sheets.spreadsheets.values.append({ spreadsheetId: SPREADSHEET_ID, range: `${SHEET}!B6:H6`, valueInputOption: "USER_ENTERED", requestBody: { values: [[data.no,data.noTab,data.namaPenabung,data.saldoAwal,data.totalSetoran,data.totalPenarikan,data.saldoTabungan]] } });
}
export async function updateTabungan(rowIndex: number, data: { no:string; noTab:string; namaPenabung:string; saldoAwal:number; totalSetoran:number; totalPenarikan:number; saldoTabungan:number }) {
  const sheets = google.sheets({ version: "v4", auth: getAuth() });
  const row = rowIndex + 6;
  await sheets.spreadsheets.values.update({ spreadsheetId: SPREADSHEET_ID, range: `${SHEET}!B${row}:H${row}`, valueInputOption: "USER_ENTERED", requestBody: { values: [[data.no,data.noTab,data.namaPenabung,data.saldoAwal,data.totalSetoran,data.totalPenarikan,data.saldoTabungan]] } });
}
export async function deleteTabungan(rowIndex: number) {
  const sheets = google.sheets({ version: "v4", auth: getAuth() });
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SPREADSHEET_ID });
  const sheetId = meta.data.sheets?.find(s => s.properties?.title === SHEET)?.properties?.sheetId;
  await sheets.spreadsheets.batchUpdate({ spreadsheetId: SPREADSHEET_ID, requestBody: { requests: [{ deleteDimension: { range: { sheetId, dimension: "ROWS", startIndex: rowIndex + 5, endIndex: rowIndex + 6 } } }] } });
}