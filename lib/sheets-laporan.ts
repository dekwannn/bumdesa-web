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

function parseNum(val: unknown): number {
  if (val === null || val === undefined || val === "") return 0;
  if (typeof val === "number") return isNaN(val) ? 0 : val;
  const cleaned = String(val).replace(/[^0-9.\-]/g, "");
  return parseFloat(cleaned) || 0;
}

// ── NL (Neraca) ─────────────────────────────────────────────────────────────
// Kolom: B=No C=NoRek D=NamaAkun E=NeracaAwalD F=NeracaAwalK G=MutasiD H=MutasiK
//        I=SaldoD J=SaldoK K=PenyesuaianD L=PenyesuaianK M=NSDisesuaikanD N=NSDisesuaikanK
//        O=LabaRugiD P=LabaRugiK Q=NeracaAkhirD R=NeracaAkhirK
// Data mulai baris 7
export async function getNLData() {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "NL!B7:R160",
    valueRenderOption: "UNFORMATTED_VALUE",
  });
  const rows = response.data.values || [];
  return rows
    .filter(r => r[0] && r[2])
    .map(r => ({
      no: String(r[0] || ""),
      noRek: String(r[1] || ""),
      namaAkun: String(r[2] || ""),
      neracaAwalD: parseNum(r[3]),  neracaAwalK: parseNum(r[4]),
      mutasiD: parseNum(r[5]),      mutasiK: parseNum(r[6]),
      saldoD: parseNum(r[7]),       saldoK: parseNum(r[8]),
      penyesuaianD: parseNum(r[9]), penyesuaianK: parseNum(r[10]),
      nsDisesuaikanD: parseNum(r[11]), nsDisesuaikanK: parseNum(r[12]),
      labaRugiD: parseNum(r[13]),   labaRugiK: parseNum(r[14]),
      neracaAkhirD: parseNum(r[15]), neracaAkhirK: parseNum(r[16]),
    }));
}

// ── RL (Rugi Laba) ───────────────────────────────────────────────────────────
// Baris 9-48 berisi data laporan rugi laba
export async function getRLData() {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "RL!A9:L50",
    valueRenderOption: "UNFORMATTED_VALUE",
  });
  const rows = response.data.values || [];
  return rows
    .filter(r => r[1])
    .map(r => ({
      no: String(r[0] || ""),
      uraian: String(r[1] || ""),
      jumlah2024: parseNum(r[2]),
      jumlah2025: parseNum(r[3]),
    }));
}

// ── ARUS KAS ─────────────────────────────────────────────────────────────────
// Baris 4-151 berisi akun + data arus kas
export async function getArusKasData() {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "ARUS KAS!A4:G152",
    valueRenderOption: "UNFORMATTED_VALUE",
  });
  const rows = response.data.values || [];
  // Baris pertama = header, sisanya = data
  return rows
    .filter(r => r[0] && r[1] && r[0] !== "NO. AKUN")
    .map(r => ({
      noAkun: String(r[0] || ""),
      namaAkun: String(r[1] || ""),
      awal: parseNum(r[2]),
      pemasukanKas: parseNum(r[3]),
      pengeluaranKas: parseNum(r[4]),
      sisaKas: parseNum(r[5]),
    }));
}

// ── RAZIO ────────────────────────────────────────────────────────────────────
export async function getRazioData() {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "RAZIO!B3:AB54",
    valueRenderOption: "UNFORMATTED_VALUE",
  });
  const rows = response.data.values || [];

  // Extract 8 rasio dari struktur yang unik
  // Setiap rasio: baris 1=nomor+nama, baris 2=pembilang+nilai, baris 3=penyebut+nilai, baris 4-5=penjelasan, baris 6=hasil
  const rasios = [
    { no: 1, nama: "Rentabilitas (Modal Sendiri)", pembilang: "Hasil Usaha", penyebut: "Kekayaan Bersih", nilaiP: 0, nilaiQ: 0, hasil: 0, keterangan: "Kemampuan menghasilkan hasil usaha dengan Modal Sendiri" },
    { no: 2, nama: "Likwiditas", pembilang: "Aktiva Lancar", penyebut: "Hutang Lancar", nilaiP: 0, nilaiQ: 0, hasil: 0, keterangan: "Kemampuan membayar Hutang Lancar dengan Aktiva Lancar" },
    { no: 3, nama: "Solvabilitas", pembilang: "Total Aktiva", penyebut: "Total Kewajiban", nilaiP: 0, nilaiQ: 0, hasil: 0, keterangan: "Kemampuan membayar semua Hutang dengan semua Kekayaan" },
    { no: 4, nama: "Efisiensi", pembilang: "Biaya", penyebut: "Pendapatan", nilaiP: 0, nilaiQ: 0, hasil: 0, keterangan: "Kemampuan mencapai tingkat efisiensi" },
    { no: 5, nama: "Pendayagunaan Asset", pembilang: "Total Pendapatan", penyebut: "Total Aktiva Tetap", nilaiP: 0, nilaiQ: 0, hasil: 0, keterangan: "Kemampuan mengelola aktiva untuk menghasilkan pendapatan" },
    { no: 6, nama: "Biaya Operasional", pembilang: "Biaya Gaji", penyebut: "Biaya Operasional", nilaiP: 0, nilaiQ: 0, hasil: 0, keterangan: "Tingkat distribusi biaya-biaya" },
    { no: 7, nama: "Permodalan", pembilang: "Modal Sendiri", penyebut: "Pinjaman Berisiko", nilaiP: 0, nilaiQ: 0, hasil: 0, keterangan: "Kemampuan menutup kerugian" },
    { no: 8, nama: "Modal Sendiri", pembilang: "Modal Sendiri", penyebut: "Total Aktiva", nilaiP: 0, nilaiQ: 0, hasil: 0, keterangan: "Kemampuan menutup kerugian yang diderita" },
  ];

  // Map nilai dari rows
  const valueMap: Record<number, number[]> = {};
  rows.forEach((row, i) => {
    row.forEach((cell) => {
      if (typeof cell === "number" && cell > 1000) {
        if (!valueMap[i]) valueMap[i] = [];
        valueMap[i].push(cell);
      }
    });
  });

  // Assign nilai dari struktur sheet yang diketahui
  try {
    rasios[0].nilaiP = parseNum(rows[4]?.[3]); rasios[0].nilaiQ = parseNum(rows[5]?.[1]); rasios[0].hasil = parseNum(rows[7]?.[2]);
    rasios[1].nilaiP = parseNum(rows[10]?.[3]); rasios[1].nilaiQ = parseNum(rows[11]?.[1]); rasios[1].hasil = parseNum(rows[14]?.[2]);
    rasios[2].nilaiP = parseNum(rows[17]?.[3]); rasios[2].nilaiQ = parseNum(rows[18]?.[1]); rasios[2].hasil = parseNum(rows[21]?.[2]);
    rasios[3].nilaiP = parseNum(rows[26]?.[3]); rasios[3].nilaiQ = parseNum(rows[27]?.[1]); rasios[3].hasil = parseNum(rows[26]?.[3]) / (parseNum(rows[27]?.[1]) || 1);
    rasios[4].nilaiP = parseNum(rows[32]?.[3]); rasios[4].nilaiQ = parseNum(rows[33]?.[1]); rasios[4].hasil = parseNum(rows[32]?.[3]) / (parseNum(rows[33]?.[1]) || 1);
    rasios[5].nilaiP = parseNum(rows[38]?.[3]); rasios[5].nilaiQ = parseNum(rows[39]?.[1]); rasios[5].hasil = parseNum(rows[38]?.[3]) / (parseNum(rows[39]?.[1]) || 1);
    rasios[6].nilaiP = parseNum(rows[43]?.[3]); rasios[6].nilaiQ = parseNum(rows[44]?.[1]); rasios[6].hasil = parseNum(rows[43]?.[3]) / (parseNum(rows[44]?.[1]) || 1);
    rasios[7].nilaiP = parseNum(rows[48]?.[3]); rasios[7].nilaiQ = parseNum(rows[49]?.[1]); rasios[7].hasil = parseNum(rows[48]?.[3]) / (parseNum(rows[49]?.[1]) || 1);
  } catch { /* silent */ }

  return rasios;
}

// ── KESEHATAN ─────────────────────────────────────────────────────────────────
export async function getKesehatanData() {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "KESEHATAN!A1:K20",
    valueRenderOption: "UNFORMATTED_VALUE",
  });
  const rows = response.data.values || [];

  return {
    totalSkor: parseNum(rows[2]?.[1]),
    rekomendasi: String(rows[4]?.[1] || ""),
    indikators: [
      { nama: "Margin Laba Bersih", nilai: parseNum(rows[2]?.[4]), skor: parseNum(rows[2]?.[5]) },
      { nama: "ROA (Return on Asset)", nilai: parseNum(rows[5]?.[1]), skor: parseNum(rows[5]?.[2]) },
      { nama: "ROE (Return on Equity)", nilai: parseNum(rows[8]?.[1]), skor: parseNum(rows[8]?.[2]) },
      { nama: "Current Ratio", nilai: parseNum(rows[11]?.[1]), skor: parseNum(rows[11]?.[2]) },
      { nama: "Debt to Equity Ratio", nilai: parseNum(rows[14]?.[1]), skor: parseNum(rows[14]?.[2]) },
    ],
  };
}