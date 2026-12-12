// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  incidentExampleLicence: '示例记录按 CC0 1.0 开放，可商用、改编。', incidentExample: '载入本地还原演练示例', incidentExampleCredit: '本站实测：本地 SQLite 备份还原，已核对校验值与样本；非生产站记录。',
  incidentShared: '共享资源', incidentRange: '覆盖窗口', incidentThrough: '数据截至', incidentOverdue: '备份已超龄', incidentFresh: '备份在时限内', incidentNoAge: '未核对备份时限', incidentAge: '副本年龄', incidentOffset: '与起涨相距', incidentDelta: '最大用量增量', incidentReview: '站点排查结果', incidentFilesLocal: '记录仅在此浏览器中处理。',
  incidentFile: "选择记录文件", incidentDrop: "拖入 Workers 与 D1 记录", incidentUnsupported: "PDF 不是逐行 JSON 记录。请选择 UTF-8 编码的 NDJSON 文件，或在下方粘贴记录后再计算。", incidentFormat: "UTF-8 逐行 JSON（.jsonl）", incidentPaste: "或填写逐行 JSON", incidentRun: "计算费用与恢复缺口", incidentNeed: "请先添加排查记录", incidentWorking: "正在核对记录", incidentStop: "取消计算", incidentEmpty: "请选择记录文件，或粘贴逐行 JSON。", incidentError: "无法读取记录。请检查文件编码与逐行 JSON 格式。", incidentDone: "本地交接单", incidentExport: "导出交接单", incidentMinute: "分钟", incidentGap: "可能丢失时长", incidentDrill: "演练耗时", incidentData: "实际还原的数据时间", incidentUnknown: "证据不足", incidentEstimate: "估算时间", incidentCoverage: "覆盖产品", incidentLag: "计量延迟", incidentCount: "记录数", incidentAttribution: "可归属费用（美元）", incidentNotice: "实测通知延迟", incidentReading: "已读取", incidentLine: "行", incidentAbsent: "未提供", incidentTime: "起涨时间", incidentChanges: "风险变更", incidentStale: "备份时间", incidentCost: "费用估算不是最终发票上限。",

  contactEmail: '回复邮箱（选填）', contactMessage: '留言（最多 2000 字）', contactSend: '发送留言', contactBusy: '正在发送…', contactDone: '留言已保存，站主可在收件箱查看。', contactFailed: '未能确认留言已保存。请检查连接后再试。', contactInvalid: '请检查邮箱格式，并填写不超过 2000 字的留言。', privacyIndex: '本页目录', toolLink: '使用站点异常排查',

  "incident": "事故类型",
  "rows": "误删或恶意删除表、记录",
  "deleted": "整个 D1 数据库被删除",
  "unknown": "尚未确定删除范围",
  "plan": "适用方案",
  "free": "免费方案（7 天）",
  "paid": "付费方案（30 天）",
  "unsure": "尚未核实",
  "zone": "时区",
  "time": "事故时间",
  "candidate": "候选恢复时间",
  "verified": "核验状态",
  "pending": "尚未核验",
  "pass": "已核验候选状态符合预期",
  "fail": "核验未通过",
  "opts": "时区与核验状态",
  "run": "计算参考窗口",
  "needTime": "先填写事故时间",
  "needCandidate": "先填写候选恢复时间",
  "placeholder": "年-月-日 时:分",
  "target": "已核对账户、库标识并确认整库已删除",
  "backup": "已确认独立备份可读取",
  "bookmark": "已确认官方候选书签",
  "impact": "已确认覆盖影响并协调暂停写入",
  "undo": "已保留撤销恢复的书签",
  "basis": "独立业务基准与对账结果",
  "actual": "最近一次实际还原的数据时间",
  "reason": "未通过原因",
  "confirmTarget": "先核实账户与目标库",
  "needBackup": "核实独立备份是否可用",
  "importNew": "将独立备份导入新库并独立对账",
  "confirmScope": "先确定删除范围",
  "invalid": "待确认：检查时间格式与时区",
  "order": "待确认：候选时间应早于事故",
  "future": "待确认：事故时间晚于计算时间",
  "unknownPlan": "待确认：先核实适用方案",
  "expired": "候选时间在参考窗口之外",
  "boundary": "位于参考窗口边界，请向官方核实",
  "query": "值得查询事故前书签",
  "confirmed": "维护者已核对",
  "failed": "核验未通过",
  "incomplete": "尚未核验：缺少恢复记录或独立对账依据",
  "local": "本地交接单",
  "copy": "复制交接单",
  "copied": "已复制交接单",
  "manual": "请选中交接单并手动复制",
  "days": "天",
  "asof": "本次计算时间",
  "window": "参考窗口",
  "noActual": "未记录",
  "targetNote": "请先比对账户和库标识。确认整库删除后，只核实独立备份，不查原库书签。",
  "backupNote": "缺少可用备份时，不能标记为可恢复。",
  "queryNote": "窗口只是查询范围，不代表存在可用书签。",
  "scopeNote": "先核对数据库是否存在，再选择相应事故类型。",
  "docs": "官方时间点恢复步骤",
  "importDocs": "官方备份导入步骤",
  "targetDocs": "官方数据库管理说明",
  "yes": "是",
  "no": "否",
  "menu": "菜单",
  "skip": "跳到正文",
  "faq": "常见问题",
  "credit": "由 ShipSite 构建",
  "notSet": "待填写"
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
