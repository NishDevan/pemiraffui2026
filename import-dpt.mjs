import 'dotenv/config';
import XLSX from 'xlsx';
import pg from 'pg';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

async function main() {
  const workbook = XLSX.readFile('./dpt.xlsx');
  let totalInserted = 0;
  let totalSkipped = 0;
  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    let sheetInserted = 0;
    let sheetSkipped = 0;
    for (const row of rows) {
      const name = String(row[1] || '').trim(); // Kolom B = Nama
      const npm = String(row[2] || '').trim();  // Kolom C = NPM
      // Lewati baris kosong atau header yang NPM-nya bukan angka
      if (!name || !/^\d{8,12}$/.test(npm)) {
        continue;
      }
      const batch = /^\d{4}$/.test(sheetName) ? sheetName : `20${npm.slice(0, 2)}`;
      const res = await pool.query(
        `INSERT INTO "Dpt" ("npm", "name", "faculty", "studyProgram", "batch", "hasVoted", "updatedAt")
         VALUES ($1, $2, 'Fakultas Farmasi', 'S1 Farmasi', $3, false, NOW())
         ON CONFLICT ("npm") DO NOTHING`,
        [npm, name, batch]
      );
      if (res.rowCount > 0) {
        sheetInserted++;
        totalInserted++;
      } else {
        sheetSkipped++;
        totalSkipped++;
      }
    }
    console.log(`Sheet "${sheetName}": ${sheetInserted} masuk, ${sheetSkipped} dilewati (duplikat).`);
  }
  console.log(`\nSELESAI! Total masuk: ${totalInserted}, Total dilewati: ${totalSkipped}`);
  await pool.end();
}
main().catch((err) => {
  console.error('Error import DPT:', err);
  process.exit(1);
});