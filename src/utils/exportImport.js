/**
 * Export / Import utilities
 */

/** Export full app data as JSON file download */
export function exportJSON(data, filename = 'splitsync-backup.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Import JSON from a File object — returns parsed object or throws */
export async function importJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = e => {
      try { resolve(JSON.parse(e.target.result)); }
      catch { reject(new Error('Invalid JSON file')); }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

/** Export expenses for a trip as CSV */
export function exportCSV(expenses, members, tripName = 'trip') {
  const memberMap = Object.fromEntries(members.map(m => [m.id, m.name]));

  const header = ['Title','Category','Amount','Date','Paid By','Split Method','Notes','Tags'];
  const rows   = expenses.map(exp => {
    const paidByNames = exp.paidBy.map(p => `${memberMap[p.memberId] || p.memberId}(${p.amount})`).join('; ');
    return [
      `"${exp.title}"`,
      exp.category,
      exp.amount,
      exp.paidDate,
      `"${paidByNames}"`,
      exp.splitMethod,
      `"${exp.notes || ''}"`,
      `"${(exp.tags || []).join(', ')}"`,
    ].join(',');
  });

  const csv  = [header.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `${tripName.replace(/\s+/g, '_')}_expenses.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Generate printable HTML report and open in new window */
export function printReport(trip, members, expenses, balances, settlements) {
  const memberMap = Object.fromEntries(members.map(m => [m.id, m.name]));
  const total     = expenses.reduce((s, e) => s + e.amount, 0);

  const settlementRows = settlements
    .map(s => `<tr><td>${memberMap[s.from]}</td><td>→</td><td>${memberMap[s.to]}</td><td>₹${s.amount.toLocaleString()}</td></tr>`)
    .join('');

  const expenseRows = expenses
    .map(e => `<tr><td>${e.title}</td><td>${e.category}</td><td>₹${e.amount.toLocaleString()}</td><td>${e.paidDate}</td></tr>`)
    .join('');

  const html = `<!DOCTYPE html><html><head><title>${trip.name} - Expense Report</title>
  <style>body{font-family:sans-serif;padding:24px} table{border-collapse:collapse;width:100%;margin-bottom:24px}
  th,td{border:1px solid #ddd;padding:8px;text-align:left} th{background:#f3f4f6}
  h1{color:#059669} h2{color:#374151;border-bottom:2px solid #e5e7eb;padding-bottom:8px}</style>
  </head><body>
  <h1>${trip.name}</h1>
  <p>${trip.description || ''}</p>
  <p><strong>Total Expenses:</strong> ₹${total.toLocaleString()}</p>
  <h2>Expenses</h2>
  <table><thead><tr><th>Title</th><th>Category</th><th>Amount</th><th>Date</th></tr></thead>
  <tbody>${expenseRows}</tbody></table>
  <h2>Settlements</h2>
  <table><thead><tr><th>From</th><th></th><th>To</th><th>Amount</th></tr></thead>
  <tbody>${settlementRows}</tbody></table>
  </body></html>`;

  const w = window.open('', '_blank');
  w.document.write(html);
  w.document.close();
  w.print();
}
