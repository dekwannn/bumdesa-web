import { google } from "googleapis";

const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID!;
const SHEET_NAME = "Piut_Penyertaan";

function getAuth() {
  return new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

export async function getSheetData() {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    // Data mulai baris 7 (baris 1-3 judul, 4-5 header, 6 JUMLAH, 7 dst data)
    range: `${SHEET_NAME}!B7:J300`,
    valueRenderOption: "UNFORMATTED_VALUE", // angka sebagai number, bukan string "2,605,000"
    dateTimeRenderOption: "FORMATTED_STRING", // tanggal sebagai string
  });

  return response.data.values || [];
}

export async function appendRow(data: {
  no: string;
  tglRealisasi: string;
  noPinj: string;
  namaPeminjam: string;
  pinjamanAwal: number;
  totalMasuk: number;
  totalKeluar: number;
  saldoPinjaman: number;
}) {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });

  const values = [
    [
      data.no,
      data.tglRealisasi,
      data.noPinj,
      data.namaPeminjam,
      data.pinjamanAwal,
      data.totalMasuk,
      data.totalKeluar,
      data.saldoPinjaman,
    ],
  ];

  const response = await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!B5:J5`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values },
  });

  return response.data;
}

export async function updateRow(
  rowIndex: number,
  data: {
    no: string;
    tglRealisasi: string;
    noPinj: string;
    namaPeminjam: string;
    pinjamanAwal: number;
    totalMasuk: number;
    totalKeluar: number;
    saldoPinjaman: number;
  }
) {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });

  // rowIndex 0-based dari data array, +7 offset (baris 1-6 adalah judul/header/jumlah)
  const sheetRow = rowIndex + 7;
  const values = [
    [
      data.no,
      data.tglRealisasi,
      data.noPinj,
      data.namaPeminjam,
      data.pinjamanAwal,
      data.totalMasuk,
      data.totalKeluar,
      data.saldoPinjaman,
    ],
  ];

  const response = await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!B${sheetRow}:J${sheetRow}`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values },
  });

  return response.data;
}

export async function deleteRow(rowIndex: number) {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });

  // Get sheet ID first
  const sheetMeta = await sheets.spreadsheets.get({
    spreadsheetId: SPREADSHEET_ID,
  });

  const sheet = sheetMeta.data.sheets?.find(
    (s) => s.properties?.title === SHEET_NAME
  );
  const sheetId = sheet?.properties?.sheetId;

  const sheetRow = rowIndex + 6; // 0-based index for API (baris data mulai index 6)

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SPREADSHEET_ID,
    requestBody: {
      requests: [
        {
          deleteDimension: {
            range: {
              sheetId,
              dimension: "ROWS",
              startIndex: sheetRow,
              endIndex: sheetRow + 1,
            },
          },
        },
      ],
    },
  });
}