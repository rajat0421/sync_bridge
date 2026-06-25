const XLSX = require('xlsx');

/**
 * Parses an Excel file and returns raw rows + detected column names.
 * First row is treated as the header.
 *
 * @param {string} filePath
 * @returns {{ rows: object[], columns: string[] }}
 */
const parse = (filePath) => {
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
  const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

  return { rows, columns };
};

module.exports = { parse };
