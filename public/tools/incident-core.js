/* Read a local JSONL stream. No credentials, persistence or network. */
const valid = (n) => typeof n === "number" && Number.isFinite(n) && n >= 0;
const stamp = (s) =>
  typeof s === "string" && /(Z|[+-]\d\d:\d\d)$/.test(s) ? Date.parse(s) : NaN;
const elapsed = (a, b) => {
  const n = (stamp(b) - stamp(a)) / 60000;
  return n >= 0 ? Math.round(n * 100) / 100 : null;
};
const key = (...parts) => JSON.stringify(parts);
// Each run has its own accumulator. The caller supplies the clock and byte count.
export function createReview(source, at, size) {
  let line = 0,
    bad = 0;
  const rows = [];
  const fail = (n) => {
    bad = n;
    throw Error("schema");
  };
  const parse = (s) => {
    line++;
    if (!s.trim()) return;
    let r;
    try {
      r = JSON.parse(s);
    } catch {
      throw Error("json");
    }
    if (
      !r ||
      ![
        "usage",
        "rate",
        "mapping",
        "change",
        "backup",
        "action",
        "alert",
      ].includes(r.kind) ||
      typeof r.resource !== "string" ||
      !r.resource.trim() ||
      [
        "site",
        "account",
        "metric",
        "unitName",
        "action",
        "change",
        "risk",
        "backupTime",
        "time",
      ].some((f) => r[f] != null && typeof r[f] !== "string")
    )
      fail(line);
    if (
      r.kind === "usage" &&
      (!["Workers", "D1"].includes(r.product) ||
        !valid(r.value) ||
        !r.metric ||
        !Number.isFinite(stamp(r.time)) ||
        !valid(r.windowMinutes) ||
        !r.windowMinutes)
    )
      fail(line);
    rows.push({ ...r, line });
  };
  function finish() {
    if (!rows.length) throw Error("empty");
    const rates = new Map(),
      maps = new Map(),
      series = new Map(),
      groups = new Map();
    const group = (site) => {
      if (!groups.has(site))
        groups.set(site, {
          site,
          usage: [],
          changes: [],
          alerts: [],
          actions: [],
          backups: [],
        });
      return groups.get(site);
    };
    for (const r of rows) {
      const k = key(r.account, r.resource);
      if (r.kind === "mapping") {
        const names = maps.get(k) || new Set();
        for (const s of Array.isArray(r.sites) ? r.sites : [r.site]) {
          if (typeof s !== "string" || !s.trim()) fail(r.line);
          names.add(s);
        }
        maps.set(k, names);
      }
      if (r.kind === "rate") {
        if (!valid(r.price) || !valid(r.unit) || !r.unit || !r.metric)
          fail(r.line);
        const rk = key(k, r.metric, r.unitName),
          old = rates.get(rk);
        if (old && old.price / old.unit !== r.price / r.unit) fail(r.line);
        rates.set(rk, r);
      }
    }
    for (const r of rows) {
      if (["rate", "mapping"].includes(r.kind)) continue;
      const k = key(r.account, r.resource),
        names = maps.get(k),
        site =
          names?.size > 1
            ? "shared"
            : names?.size && r.site && !names.has(r.site)
              ? "unassigned"
              : r.site || Array.from(names || [])[0] || "unassigned",
        g = group(site);
      if (r.kind === "usage") {
        const id = key(r.account, r.resource, r.product, r.metric, r.unitName);
        if (!series.has(id)) series.set(id, []);
        series.get(id).push({ ...r, site });
      }
      if (r.kind === "backup") {
        const verified =
          r.checksum === "passed" &&
          r.samplePassed === true &&
          Number.isFinite(stamp(r.dataTime));
        const age = elapsed(r.backupTime, r.asOf || at);
        g.backups.push({
          resource: r.resource,
          backupTime: r.backupTime,
          age,
          stale:
            age != null && valid(r.maxAgeMinutes)
              ? age > r.maxAgeMinutes
              : null,
          checksum: typeof r.checksum === "string" ? r.checksum : null,
          verified,
          dataTime: verified ? r.dataTime : null,
          gap: verified ? elapsed(r.dataTime, r.incidentTime) : null,
          duration: elapsed(r.drillStart, r.drillEnd),
        });
      }
      if (r.kind === "change")
        g.changes.push({
          resource: r.resource,
          account: r.account,
          time: r.time,
          change: r.change || r.action,
          risk:
            r.risk ||
            (/bulk.?delete|批量删除/i.test(r.change || r.action || "")
              ? "高风险：批量删除"
              : "待核对"),
        });
      if (r.kind === "alert")
        g.alerts.push({
          resource: r.resource,
          delay: elapsed(r.detectedAt, r.notifiedAt),
        });
      if (r.kind === "action") {
        const comparable =
          valid(r.before) &&
          valid(r.after) &&
          valid(r.beforeMinutes) &&
          r.beforeMinutes > 0 &&
          r.beforeMinutes === r.afterMinutes &&
          !!r.metric;
        g.actions.push({
          resource: r.resource,
          time: r.time,
          action: r.action,
          metric: r.metric,
          delta: comparable ? r.after - r.before : null,
          percent:
            comparable && r.before > 0
              ? ((r.after - r.before) * 100) / r.before
              : null,
        });
      }
    }
    for (const list of series.values()) {
      list.sort((a, b) => stamp(a.time) - stamp(b.time));
      let prev;
      const summaries = new Map();
      for (const r of list) {
        if (
          prev &&
          stamp(r.time) === stamp(prev.time) &&
          r.windowMinutes === prev.windowMinutes
        ) {
          if (
            r.value !== prev.value ||
            r.site !== prev.site ||
            r.baseline !== prev.baseline
          )
            fail(r.line);
          continue;
        }
        if (
          prev &&
          stamp(prev.time) + prev.windowMinutes * 60000 > stamp(r.time)
        )
          fail(r.line);
        let u = summaries.get(r.site);
        if (!u) {
          u = {
            account: r.account,
            resource: r.resource,
            product: r.product,
            metric: r.metric,
            unitName: r.unitName,
            start: null,
            delta: null,
            first: r.time,
            last: r.time,
            delay: null,
            cost: 0,
          };
          summaries.set(r.site, u);
          group(r.site).usage.push(u);
        }
        const base = valid(r.baseline)
          ? r.baseline
          : prev &&
              prev.site === r.site &&
              prev.windowMinutes === r.windowMinutes &&
              elapsed(prev.time, r.time) === r.windowMinutes
            ? prev.value
            : null;
        const d = r.value - base;
        if (
          base !== null &&
          d > (r.absoluteThreshold ?? 0) &&
          (base === 0 || (100 * d) / base > (r.percentThreshold ?? 0))
        ) {
          u.start ??= r.time;
          u.delta = Math.max(u.delta ?? 0, d);
        }
        const rate = rates.get(
          key(key(r.account, r.resource), r.metric, r.unitName),
        );
        if (
          u.cost !== null &&
          rate &&
          base !== null &&
          r.billable === true &&
          rate.source &&
          rate.currency === "USD" &&
          !/percentile|p(50|90|95|99)|query.?count/i.test(r.metric)
        )
          u.cost += (Math.max(0, d) * rate.price) / rate.unit;
        else if (
          base === null ||
          !rate ||
          r.billable !== true ||
          !rate.source ||
          rate.currency !== "USD"
        )
          u.cost = null;
        else u.cost = null;
        u.last = new Date(
          stamp(r.time) + r.windowMinutes * 60000,
        ).toISOString();
        u.delay = elapsed(r.dataThrough, r.collectedAt);
        u.dataThrough = Number.isFinite(stamp(r.dataThrough))
          ? r.dataThrough
          : null;
        prev = r;
      }
    }
    for (const g of groups.values()) {
      g.backups.sort(
        (a, b) => (stamp(b.backupTime) || 0) - (stamp(a.backupTime) || 0),
      );
      for (const c of g.changes) {
        const nearby = g.usage
          .filter(
            (u) =>
              u.account === c.account &&
              u.resource === c.resource &&
              u.start &&
              Number.isFinite(stamp(c.time)),
          )
          .sort(
            (a, b) =>
              Math.abs(stamp(a.start) - stamp(c.time)) -
              Math.abs(stamp(b.start) - stamp(c.time)),
          )[0];
        c.offset = nearby
          ? (stamp(c.time) - stamp(nearby.start)) / 60000
          : null;
      }
    }
    if (!groups.size) fail(line);
    return {
      source,
      at,
      count: rows.length,
      bytes: size,
      size,
      groups: [...groups.values()],
    };
  }
  function failure(e) {
    return {
      error: ["json", "schema", "empty"].includes(e.message)
        ? e.message
        : "read",
      line: Math.max(1, bad || line),
    };
  }
  return { parse, finish, failure, count: () => rows.length };
}
export function reviewText(text, source, at) {
  const review = createReview(
    source,
    at,
    new TextEncoder().encode(text).byteLength,
  );
  try {
    text.split("\n").forEach(review.parse);
    return { result: review.finish() };
  } catch (e) {
    return review.failure(e);
  }
}
