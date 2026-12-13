//
export function totalXP(rows) {
  return rows.reduce((sum, row) => sum + row.amount, 0);
}
// running total after each transaction one point per row for the xp over time line
export function cumulativeXP(rows) {
  let total = 0;
  return rows.map((row) => {
    total += row.amount;
    return { date: new Date(row.createdAt), total };
  });
}

// xp per project name biggest first
export function xpByProject(rows) {
  const totals = new Map();
  for (const row of rows) {
    const name = row.object?.name ?? "unknown";
    totals.set(name, (totals.get(name) ?? 0) + row.amount);
  }
  return [...totals]
    .map(([name, xp]) => ({ name, xp }))
    .sort((a, b) => b.xp - a.xp);
}

export function recentProjects(rows, n = 5) {
  const names = [];
  for (let i = rows.length - 1; i >= 0 && names.length < n; i--) {
    const name = rows[i].object?.name;
    if (name && !names.includes(name)) names.push(name);
  }
  return names;
}

// bytes as the platform shows them
export function formatBytes(n) {
  const units = ["B", "kB", "MB", "GB"];
  let i = 0;
  while (n >= 999.995 && i < units.length - 1) {
    n /= 1000;
    i++;
  }
  return `${Number(n.toFixed(2))} ${units[i]}`;
}
