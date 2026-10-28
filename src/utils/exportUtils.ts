import { Transaction, Account, Category, Budget, Debt, Bill, SavingsGoal, UserSettings } from '../types';
import { formatBDT, formatDateBD } from './formatters';
import { calculatePeriodSummary, calculateNetWorth } from './financeEngine';

export interface FullAppData {
  version: string;
  exportedAt: string;
  settings: UserSettings;
  accounts: Account[];
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  debts: Debt[];
  bills: Bill[];
  savingsGoals: SavingsGoal[];
}

/**
 * Export transactions to standard CSV format
 */
export function exportTransactionsToCSV(
  transactions: Transaction[],
  accounts: Account[],
  categories: Category[]
): void {
  const accountMap = new Map(accounts.map((a) => [a.id, a.name]));
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const headers = [
    'Transaction ID',
    'Date & Time (Asia/Dhaka)',
    'Type',
    'Category',
    'Subcategory',
    'Amount (BDT)',
    'From Account',
    'To Account',
    'Description',
    'Notes',
    'Tags',
  ];

  const rows = transactions.map((tx) => [
    `"${tx.id}"`,
    `"${tx.date}"`,
    `"${tx.type.toUpperCase()}"`,
    `"${tx.categoryId ? categoryMap.get(tx.categoryId) || tx.categoryId : 'N/A'}"`,
    `"${tx.subcategory || ''}"`,
    tx.amount,
    `"${tx.fromAccountId ? accountMap.get(tx.fromAccountId) || '' : ''}"`,
    `"${tx.toAccountId ? accountMap.get(tx.toAccountId) || '' : ''}"`,
    `"${(tx.description || '').replace(/"/g, '""')}"`,
    `"${(tx.notes || '').replace(/"/g, '""')}"`,
    `"${(tx.tags || []).join(', ')}"`,
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
  downloadBlob(csvContent, `MoneyTrackBD_Transactions_${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
}

/**
 * Export formatted Excel-ready HTML table workbook
 */
export function exportExcelWorkbook(
  transactions: Transaction[],
  accounts: Account[],
  categories: Category[]
): void {
  const accountMap = new Map(accounts.map((a) => [a.id, a.name]));
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  let html = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
  <head>
    <meta http-equiv="content-type" content="application/vnd.ms-excel; charset=UTF-8">
    <style>
      body { font-family: Arial, sans-serif; }
      table { border-collapse: collapse; width: 100%; }
      th { background-color: #064e3b; color: #ffffff; padding: 10px; border: 1px solid #d1d5db; text-align: left; }
      td { padding: 8px; border: 1px solid #e5e7eb; }
      .num { text-align: right; mso-number-format:"\\৳\\ #\\,##0\\.00"; }
      .date { mso-number-format:"yyyy-mm-dd hh:mm"; }
      .type-income { color: #047857; font-weight: bold; }
      .type-expense { color: #b91c1c; font-weight: bold; }
      .title { font-size: 18px; font-weight: bold; color: #064e3b; margin-bottom: 8px; }
    </style>
  </head>
  <body>
    <div class="title">MoneyTrack BD - Financial Statement Ledger</div>
    <p>Export Date: ${new Date().toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })} | Total Records: ${transactions.length}</p>
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>Type</th>
          <th>Category</th>
          <th>Subcategory</th>
          <th>Amount (BDT)</th>
          <th>Source Account</th>
          <th>Destination Account</th>
          <th>Description</th>
          <th>Notes</th>
        </tr>
      </thead>
      <tbody>
  `;

  for (const tx of transactions) {
    const typeClass = tx.type === 'income' ? 'type-income' : tx.type === 'expense' ? 'type-expense' : '';
    html += `
      <tr>
        <td class="date">${tx.date.replace('T', ' ')}</td>
        <td class="${typeClass}">${tx.type.toUpperCase()}</td>
        <td>${tx.categoryId ? categoryMap.get(tx.categoryId) || tx.categoryId : '-'}</td>
        <td>${tx.subcategory || '-'}</td>
        <td class="num">${tx.amount}</td>
        <td>${tx.fromAccountId ? accountMap.get(tx.fromAccountId) || '-' : '-'}</td>
        <td>${tx.toAccountId ? accountMap.get(tx.toAccountId) || '-' : '-'}</td>
        <td>${escapeHtml(tx.description)}</td>
        <td>${escapeHtml(tx.notes || '')}</td>
      </tr>
    `;
  }

  html += `
      </tbody>
    </table>
  </body>
  </html>
  `;

  downloadBlob(html, `MoneyTrackBD_Excel_Report_${new Date().toISOString().slice(0, 10)}.xls`, 'application/vnd.ms-excel;charset=utf-8;');
}

/**
 * Export complete application backup as JSON
 */
export function exportAppJSONBackup(data: FullAppData): void {
  const json = JSON.stringify(data, null, 2);
  downloadBlob(json, `MoneyTrackBD_FullBackup_${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function downloadBlob(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
