# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-11 · Maker chose build: 通过平台模板维护或官方生成流程，从与当前 SiteEvents 和声明匹配的同一版本恢复真实的 lib/shipsite-funnel.js（导出 installShipsiteFunnel），在当前构建与干净检出中都验证文件在打包前已正确生成。若站点写入工具拒绝平台路径，直接把准确依赖、日志和复现交给有写权限的平台模 — why: 正式构建和随后复查均在共享 SiteEvents 的静态导入处失败；干净工作树有 lib/shipsite-funnel.d.ts，却没有对应运行时，且文件由平台管理。类型检查与 18 项恢复逻辑测量通过，不能证明打包成功或浏览器可用。这是平台模板装配缺陷，不是产品、文案或服务端路由问题；也没有已修复后复发的记录。 (from run_caef573a-60d)
- 2026-12-11 · 候选时间落在参考窗口内，只标「值得查询」；生成或复制交接单不代表恢复成功。 — why: 浏览器无法确认书签或业务数据，只有授权维护者完成官方操作并对照独立业务基准后，才能登记「维护者已核对」。 (from run_eb422594-221-design)

## Open issues
- 2026-12-20 · QA keeps finding: site-outcome:unreachable: / did not open (navigation timeout) — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_59c76856-a5c-infra-qa)

## Lessons
_(none yet)_
