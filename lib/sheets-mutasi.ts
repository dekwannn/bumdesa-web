import { google } from "googleapis";

const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID!;
const SHEET_NAME = "Mutasi";

function getAuth() {
  return new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

// Kolom: B=No.Urut C=No.Akun D=Perkiraan E=BulanLaluMasuk F=BulanLaluKeluar
// G=AwalMasuk H=AwalKeluar I=MutasiMasuk J=MutasiKeluar K=HariIniMasuk L=HariIniKeluar
// M=SaldoMasuk N=SaldoKeluar O=LabaRugiMasuk P=LabaRugiKeluar Q=NeracaAkhirMasuk R=NeracaAkhirKeluar
// Data mulai baris 9

export async function getMutasiData() {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!B9:R155`,
    valueRenderOption: "UNFORMATTED_VALUE",
    dateTimeRenderOption: "FORMATTED_STRING",
  });

  return response.data.values || [];
}

export async function updateMutasiRow(
  rowIndex: number,
  data: {
    noUrut: string; noAkun: string; perkiraan: string;
    bulanLaluM: number; bulanLaluK: number;
    awalM: number; awalK: number;
    mutasiM: number; mutasiK: number;
    hariIniM: number; hariIniK: number;
    saldoM: number; saldoK: number;
    labaRugiM: number; labaRugiK: number;
    neracaAkhirM: number; neracaAkhirK: number;
  }
) {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });

  const sheetRow = rowIndex + 9; // data mulai baris 9
  const values = [[
    data.noUrut, data.noAkun, data.perkiraan,
    data.bulanLaluM || "", data.bulanLaluK || "",
    data.awalM || "", data.awalK || "",
    data.mutasiM || "", data.mutasiK || "",
    data.hariIniM || "", data.hariIniK || "",
    data.saldoM || "", data.saldoK || "",
    data.labaRugiM || "", data.labaRugiK || "",
    data.neracaAkhirM || "", data.neracaAkhirK || "",
  ]];

  const response = await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!B${sheetRow}:R${sheetRow}`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values },
  });

  return response.data;
}