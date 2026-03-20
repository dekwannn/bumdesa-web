import { google } from "googleapis";

const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID!;
const SHEET_NAME = "TransaksiKas";

function getAuth() {
  return new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

// Kolom: A(skip) B=No C=Tanggal D=No.Ak E=Perkiraan F=Kode G=Keterangan H=Masuk I=Keluar J=Saldo
// Data mulai baris 6 (baris 1-3 header, 4-5 saldo awal)
export async function getTransaksiData() {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!B6:J5026`,
    valueRenderOption: "UNFORMATTED_VALUE",
    dateTimeRenderOption: "FORMATTED_STRING",
  });

  return response.data.values || [];
}

export async function appendTransaksi(data: {
  no: string;
  tanggal: string;
  noAk: string;
  perkiraan: string;
  kode: string;
  keterangan: string;
  masuk: number;
  keluar: number;
  saldo: number;
}) {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });

  const values = [[
    data.no,
    data.tanggal,
    data.noAk,
    data.perkiraan,
    data.kode,
    data.keterangan,
    data.masuk || "",
    data.keluar || "",
    data.saldo,
  ]];

  const response = await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!B6:J6`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values },
  });

  return response.data;
}

export async function updateTransaksi(
  rowIndex: number,
  data: {
    no: string;
    tanggal: string;
    noAk: string;
    perkiraan: string;
    kode: string;
    keterangan: string;
    masuk: number;
    keluar: number;
    saldo: number;
  }
) {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });

  // rowIndex 0-based dari array, +6 offset (data mulai baris 6)
  const sheetRow = rowIndex + 6;
  const values = [[
    data.no,
    data.tanggal,
    data.noAk,
    data.perkiraan,
    data.kode,
    data.keterangan,
    data.masuk || "",
    data.keluar || "",
    data.saldo,
  ]];

  const response = await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!B${sheetRow}:J${sheetRow}`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values },
  });

  return response.data;
}

export async function deleteTransaksi(rowIndex: number) {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });

  const sheetMeta = await sheets.spreadsheets.get({ spreadsheetId: SPREADSHEET_ID });
  const sheet = sheetMeta.data.sheets?.find((s) => s.properties?.title === SHEET_NAME);
  const sheetId = sheet?.properties?.sheetId;

  // rowIndex 0-based, baris data pertama di sheet index 5 (baris 6)
  const sheetRowIndex = rowIndex + 5;

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SPREADSHEET_ID,
    requestBody: {
      requests: [{
        deleteDimension: {
          range: {
            sheetId,
            dimension: "ROWS",
            startIndex: sheetRowIndex,
            endIndex: sheetRowIndex + 1,
          },
        },
      }],
    },
  });
}