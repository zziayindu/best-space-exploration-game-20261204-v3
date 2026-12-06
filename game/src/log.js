// The discovery log: every find, in order, with the sol it happened on. The log is
// the survey's memory — it is shown on screen the whole game and read back on the
// end screen.
export function createLog() {
  return { entries: [] };
}

export function addLog(log, sol, text) {
  log.entries.push({ sol, text });
  if (log.entries.length > 40) log.entries.shift();
}

export function lastEntries(log, n) {
  return log.entries.slice(-n);
}
