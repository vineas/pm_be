const {
  parseISO, format,
  startOfWeek, endOfWeek,
  startOfMonth, endOfMonth,
  differenceInCalendarDays, addDays, addMonths
} = require("date-fns");

/** Normalize tanggal berdasarkan mode timeline */
function normalizeRange(startStr, endStr, mode = "daily") {
  let s = parseISO(startStr);
  let e = parseISO(endStr);

  if (mode === "weekly") {
    s = startOfWeek(s, { weekStartsOn: 1 });
    e = endOfWeek(e, { weekStartsOn: 1 });
  }

  if (mode === "monthly") {
    s = startOfMonth(s);
    e = endOfMonth(e);
  }

  return { start: s, end: e };
}

/** Generate time blocks (Labels timeline) */
function generateTimeline(start, end, mode) {
  let cursor = start;
  let labels = [];

  while (cursor <= end) {
    if (mode === "daily") {
      labels.push(format(cursor, "yyyy-MM-dd"));
      cursor = addDays(cursor, 1);
    }
    else if (mode === "weekly") {
      labels.push("Week-" + format(cursor, "w"));
      cursor = addDays(cursor, 7);
    }
    else if (mode === "monthly") {
      labels.push(format(cursor, "MMM-yyyy"));
      cursor = addMonths(cursor, 1);
    }
  }

  return labels;
}

/** ===================== MAIN EXPORT ===================== */
module.exports = function buildGantt(tasks, mode = "daily") {
  const ranges = tasks.map(t => normalizeRange(t.start_date, t.due_date, mode));

  // Tentukan timeline global penuh
  const globalStart = new Date(Math.min(...ranges.map(r => r.start)));
  const globalEnd = new Date(Math.max(...ranges.map(r => r.end)));

  const labels = generateTimeline(globalStart, globalEnd, mode);

  // Build Gantt row
  const rows = tasks.map((task, i) => {
    const r = normalizeRange(task.start_date, task.due_date, mode);

    let startIndex, endIndex;
    if (mode === "daily") {
      startIndex = labels.findIndex(l => l === format(r.start, "yyyy-MM-dd"));
      endIndex = labels.findIndex(l => l === format(r.end, "yyyy-MM-dd"));
    } else if (mode === "weekly") {
      startIndex = labels.findIndex(l => l === "Week-" + format(r.start, "w"));
      endIndex = labels.findIndex(l => l === "Week-" + format(r.end, "w"));
    } else if (mode === "monthly") {
      startIndex = labels.findIndex(l => l === format(r.start, "MMM-yyyy"));
      endIndex = labels.findIndex(l => l === format(r.end, "MMM-yyyy"));
    }

    // Color / progress indicator
    let progress = 0;
    if (task.status === "done") progress = 100;
    else if (task.status === "inprogress") progress = 50;

    return {
      id: task.id,
      name: task.name,
      start: format(r.start,"yyyy-MM-dd"),
      end: format(r.end,"yyyy-MM-dd"),
      duration: differenceInCalendarDays(r.end, r.start) + 1,
      range: { startIndex, endIndex },
      progress,
      blocks: labels.map((_, idx) =>
        idx >= startIndex && idx <= endIndex ? 1 : 0
      )
    };
  });

  return { labels, rows };
};
