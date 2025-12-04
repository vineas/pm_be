const {
  parseISO,
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
} = require("date-fns");
function buildCurvaS(tasks, from, to) {
  const start = parseISO(from);
  const end = parseISO(to);
  const days = eachDayOfInterval({ start, end });
  const planned = days.map((d) => ({
    date: d.toISOString().slice(0, 10),
    value: 0,
  }));
  const actual = days.map((d) => ({
    date: d.toISOString().slice(0, 10),
    value: 0,
  }));
  const mapIdx = new Map(planned.map((p, i) => [p.date, i]));
  let totalBobot = 0;
  tasks.forEach((t) => (totalBobot += t.bobot || 0));
  tasks.forEach((t) => {
    const s = parseISO(t.start_date);
    const e = parseISO(t.due_date);
    const dur = Math.max(1, differenceInCalendarDays(e, s) + 1);
    const perDay = (t.bobot || 0) / dur;
    let cur = s;
    while (cur <= e) {
      const key = cur.toISOString().slice(0, 10);
      if (mapIdx.has(key)) planned[mapIdx.get(key)].value += perDay;
      cur = addDays(cur, 1);
    }
    if (t.status === "done" && t.done_date) {
      const key = t.done_date.slice(0, 10);
      if (mapIdx.has(key)) actual[mapIdx.get(key)].value += t.bobot || 0;
    }
  });
  // cumulative sum
  for (let i = 1; i < planned.length; i++)
    planned[i].value += planned[i - 1].value;
  for (let i = 1; i < actual.length; i++)
    actual[i].value += actual[i - 1].value;
  // convert to percent of total
  const plannedPct = planned.map((p) =>
    totalBobot ? (p.value / totalBobot) * 100 : 0
  );
  const actualPct = actual.map((a) =>
    totalBobot ? (a.value / totalBobot) * 100 : 0
  );
  return {
    labels: planned.map((p) => p.date),
    planned: plannedPct,
    actual: actualPct,
  };
}
module.exports = { buildCurvaS };
