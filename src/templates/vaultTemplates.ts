export function getDefaultConfigYaml(projectName: string): string {
  return `hive:
  name: ${projectName}
  vault_path: ./.colmena
  obsidian_links: true
  ai_mode: hybrid

budget:
  max_cost_per_run_usd: 0.50
  daily_limit_usd: 5.00
  prefer_local: true

models:
  local_fast:
    provider: ollama
    base_url: http://localhost:11434
    model: qwen2.5-coder:7b
    max_tokens: 4096
  cloud_balanced:
    provider: anthropic
    api_key_env: ANTHROPIC_API_KEY
    model: claude-sonnet-latest
    max_tokens: 8192

agents:
  queen:
    model: cloud_balanced
    role: "Decompose goals, enforce budgets, resolve conflicts, and update active_plan.md."
  researcher:
    model: local_fast
    role: "Gather repository context, search existing notes, and avoid redundant reads."
  architect:
    model: cloud_balanced
    role: "Design system architecture, define interfaces, and author ADRs in 02_Decisions/."
  coder:
    model: local_fast
    role: "Implement minimal, tested changes aligned with active ADRs."
  reviewer:
    model: cloud_balanced
    role: "Audit security, edge cases, token efficiency, and regressions."
`;
}

export function getObsidianGraphConfig(): string {
  return JSON.stringify(
    {
      'collapse-filter': false,
      search: '',
      showTags: true,
      showAttachments: false,
      hideUnresolved: false,
      showOrphans: true,
      'collapse-color-groups': false,
      colorGroups: [
        { query: 'path:00_Queen', color: { a: 1, rgb: 16096779 } },
        { query: 'path:01_Logbook', color: { a: 1, rgb: 6591981 } },
        { query: 'path:02_Decisions', color: { a: 1, rgb: 4236244 } },
        { query: 'path:03_Agents', color: { a: 1, rgb: 10899199 } },
        { query: 'path:04_Knowledge', color: { a: 1, rgb: 5025616 } },
        { query: 'path:05_Runs', color: { a: 1, rgb: 15892751 } },
        { query: 'path:06_Prompts', color: { a: 1, rgb: 15226767 } },
        { query: 'path:99_Templates', color: { a: 1, rgb: 8421504 } },
      ],
      'collapse-display': false,
      showArrow: true,
      textFadeMultiplier: -0.5,
      nodeSizeMultiplier: 1.25,
      lineSizeMultiplier: 1.15,
      'collapse-forces': true,
      centerStrength: 0.42,
      repelStrength: 13,
      linkStrength: 0.85,
      linkDistance: 230,
      scale: 1,
      close: false,
    },
    null,
    2
  );
}

export function getObsidianAppearanceConfig(): string {
  return JSON.stringify(
    {
      baseFontSize: 15,
      enabledCssSnippets: ['colmena-theme'],
      accentColor: '#f59e0b',
    },
    null,
    2
  );
}

export function getObsidianBookmarksConfig(date: string): string {
  return JSON.stringify(
    {
      items: [
        { type: 'file', title: '🐝 Command Center', path: '00_Queen/dashboard.md' },
        { type: 'file', title: '🗺️ Hive Architecture Canvas', path: '00_Queen/hive_map.canvas' },
        { type: 'file', title: '👑 Active Plan', path: '00_Queen/active_plan.md' },
        { type: 'file', title: '🚦 Routing Policy', path: '00_Queen/routing_policy.md' },
        { type: 'file', title: `📜 Logbook (${date})`, path: `01_Logbook/${date}.md` },
        { type: 'file', title: '🚀 Run Index', path: '05_Runs/run_index.md' },
      ],
    },
    null,
    2
  );
}

export function getColmenaCssSnippet(): string {
  return `/* C.O.L.M.E.N.A. Obsidian Visual Snippet */
body {
  --colmena-gold: #f59e0b;
  --colmena-cyan: #06b6d4;
  --colmena-emerald: #10b981;
  --colmena-purple: #a855f7;
}

.markdown-rendered h1 {
  border-bottom: 2px solid var(--colmena-gold);
  padding-bottom: 0.25rem;
}

.markdown-rendered table {
  border-radius: 6px;
  overflow: hidden;
}

.markdown-rendered th {
  background-color: rgba(245, 158, 11, 0.14);
}
`;
}

export function getHiveCanvasTemplate(date: string): string {
  const canvas = {
    nodes: [
      { id: 'grp-command', type: 'group', label: '👑 Command Layer (The Queen)', x: -100, y: -260, width: 720, height: 220, color: '2' },
      { id: 'node-dashboard', type: 'file', file: '00_Queen/dashboard.md', x: -70, y: -210, width: 210, height: 140 },
      { id: 'node-plan', type: 'file', file: '00_Queen/active_plan.md', x: 160, y: -210, width: 210, height: 140 },
      { id: 'node-routing', type: 'file', file: '00_Queen/routing_policy.md', x: 390, y: -210, width: 210, height: 140 },
      { id: 'grp-workers', type: 'group', label: '🐝 Workers (Multi-Model Swarm)', x: -180, y: 40, width: 880, height: 200, color: '6' },
      { id: 'node-researcher', type: 'file', file: '03_Agents/researcher.md', x: -150, y: 90, width: 190, height: 120 },
      { id: 'node-architect', type: 'file', file: '03_Agents/architect.md', x: 60, y: 90, width: 190, height: 120 },
      { id: 'node-coder', type: 'file', file: '03_Agents/coder.md', x: 270, y: 90, width: 190, height: 120 },
      { id: 'node-reviewer', type: 'file', file: '03_Agents/reviewer.md', x: 480, y: 90, width: 190, height: 120 },
      { id: 'grp-memory', type: 'group', label: '🍯 Shared Memory & Flight Recorder', x: -100, y: 320, width: 720, height: 210, color: '4' },
      { id: 'node-adr', type: 'file', file: '02_Decisions/ADR-001-init.md', x: -70, y: 370, width: 210, height: 130 },
      { id: 'node-lessons', type: 'file', file: '04_Knowledge/lessons_learned.md', x: 160, y: 370, width: 210, height: 130 },
      { id: 'node-logbook', type: 'file', file: `01_Logbook/${date}.md`, x: 390, y: 370, width: 210, height: 130 },
    ],
    edges: [
      { id: 'e1', fromNode: 'node-plan', fromSide: 'bottom', toNode: 'node-researcher', toSide: 'top', label: 'gather' },
      { id: 'e2', fromNode: 'node-plan', fromSide: 'bottom', toNode: 'node-architect', toSide: 'top', label: 'design' },
      { id: 'e3', fromNode: 'node-routing', fromSide: 'bottom', toNode: 'node-coder', toSide: 'top', label: 'route' },
      { id: 'e4', fromNode: 'node-routing', fromSide: 'bottom', toNode: 'node-reviewer', toSide: 'top', label: 'audit' },
      { id: 'e5', fromNode: 'node-architect', fromSide: 'bottom', toNode: 'node-adr', toSide: 'top', label: 'writes ADR' },
      { id: 'e6', fromNode: 'node-reviewer', fromSide: 'bottom', toNode: 'node-lessons', toSide: 'top', label: 'records' },
      { id: 'e7', fromNode: 'node-coder', fromSide: 'bottom', toNode: 'node-logbook', toSide: 'top', label: 'logs' },
    ],
  };

  return JSON.stringify(canvas, null, 2);
}

export function getDashboardTemplate(projectName: string, date: string): string {
  return `---
type: dashboard
hive: ${projectName}
status: operational
updated: ${date}
tags: [colmena, moc, dashboard]
---

# 🐝 ${projectName} — Hive Command Center

> [!abstract] Local-First Multi-Agent Operating System
> Shared brain for **C.O.L.M.E.N.A.** Open [[00_Queen/hive_map.canvas|Hive Map Canvas]] or Obsidian Graph View to inspect relationships.

\`\`\`mermaid
flowchart LR
  User([User Goal]) --> Q[👑 The Queen]
  Q --> R[🔍 Researcher]
  Q --> A[📐 Architect]
  Q --> C[🛠️ Coder]
  Q --> V[🛡️ Reviewer]
  R & A & C & V --> K[(🍯 Hive Vault)]
  R & A & C & V --> L[(📜 Logbook)]
\`\`\`

## 👑 Command Layer
- [[00_Queen/active_plan]] · [[00_Queen/routing_policy]] · [[00_Queen/metrics]] · [[00_Queen/hive_map.canvas]]

## 🤖 Workers
- [[03_Agents/queen|Queen]] · [[03_Agents/researcher|Researcher]] · [[03_Agents/architect|Architect]] · [[03_Agents/coder|Coder]] · [[03_Agents/reviewer|Reviewer]]

## 📚 Memory & Traceability
- [[01_Logbook/${date}]] · [[02_Decisions/ADR-001-init]] · [[02_Decisions/ADR-002-model-routing]] · [[04_Knowledge/architecture_overview]] · [[04_Knowledge/lessons_learned]] · [[04_Knowledge/glossary]] · [[05_Runs/run_index]]

\`\`\`dataview
TABLE type, status, owner, updated
FROM "00_Queen" OR "02_Decisions" OR "03_Agents" OR "05_Runs"
SORT file.mtime DESC
\`\`\`
`;
}

export function getActivePlanTemplate(date: string): string {
  return `---
type: plan
status: active
priority: high
owner: queen
created: ${date}
updated: ${date}
tags: [colmena, plan, queen]
---

# 👑 Active Plan

- [x] Initialize AAA+ Obsidian Vault (\`.colmena/\`)
- [x] Configure Graph View, Canvas, Bookmarks & CSS snippet
- [ ] Run first end-to-end objective and archive in [[05_Runs/run_index]]

## Links
- [[00_Queen/dashboard]] · [[00_Queen/routing_policy]] · [[01_Logbook/${date}]]
`;
}

export function getRoutingPolicyTemplate(date: string): string {
  return `---
type: policy
status: enforced
owner: queen
updated: ${date}
tags: [colmena, policy, routing]
---

# 🚦 Model Routing Policy

| Task Type | Primary Alias | Fallback |
| :--- | :--- | :--- |
| Search / context | \`local_fast\` | \`cloud_balanced\` |
| Code / refactors | \`cloud_balanced\` | \`cloud_reasoning\` |
| Architecture / ADRs | \`cloud_reasoning\` | \`cloud_balanced\` |

- Related: [[00_Queen/metrics]] · [[02_Decisions/ADR-002-model-routing]]
`;
}

export function getMetricsTemplate(date: string): string {
  return `---
type: metrics
status: tracked
owner: queen
updated: ${date}
tags: [colmena, metrics, budget]
---

# 📈 Hive Metrics & Budgets

- Max cost per run: \`$0.50\` · Daily cap: \`$5.00\`
- Logbook: [[01_Logbook/${date}]] · Runs: [[05_Runs/run_index]]
`;
}

export function getInitialAdrTemplate(date: string): string {
  return `---
id: ADR-001
type: decision
status: accepted
owner: queen
created: ${date}
tags: [colmena, decision, adr]
---

# ADR-001: Local-First Obsidian Vault as Shared Memory

All plans, decisions, agents, prompts, runs, and logs live in \`.colmena/\` using YAML frontmatter and \`[[wiki-links]]\`.
- Links: [[00_Queen/dashboard]] · [[02_Decisions/ADR-002-model-routing]] · [[04_Knowledge/architecture_overview]]
`;
}

export function getRoutingAdrTemplate(date: string): string {
  return `---
id: ADR-002
type: decision
status: accepted
owner: architect
created: ${date}
tags: [colmena, decision, adr, routing]
---

# ADR-002: Tiered Multi-Model Routing Strategy

Route routine work to \`local_fast\` and escalate complex tasks according to [[00_Queen/routing_policy]].
`;
}

export function getArchitectureOverviewTemplate(date: string): string {
  return `---
type: knowledge
status: active
owner: architect
updated: ${date}
tags: [colmena, knowledge, architecture]
---

# 🏗️ Architecture Overview

Hybrid TypeScript CLI (\`src/\`) + Rust core (\`crates/colmena-core/\`) + Obsidian vault (\`.colmena/\`).
- Links: [[00_Queen/dashboard]] · [[02_Decisions/ADR-001-init]] · [[01_Logbook/${date}]]
`;
}

export function getLessonsLearnedTemplate(date: string): string {
  return `---
type: knowledge
status: active
owner: reviewer
updated: ${date}
tags: [colmena, knowledge, memory]
---

# 🧠 Lessons Learned

- Keep routing policies explicit in \`colmena.yaml\` and link every run back to [[01_Logbook/${date}]].
`;
}

export function getGlossaryTemplate(date: string): string {
  return `---
type: knowledge
status: active
owner: queen
updated: ${date}
tags: [colmena, knowledge, glossary]
---

# 📖 Glossary

- **The Queen:** Orchestrator & router.
- **Workers:** Specialized agents.
- **Vault:** \`.colmena/\` Markdown knowledge graph.
- **Logbook:** Append-only flight recorder.
`;
}

export function getRunIndexTemplate(date: string): string {
  return `---
type: index
status: active
owner: queen
updated: ${date}
tags: [colmena, runs, index]
---

# 🚀 Run Index

| Run ID | Date | Goal | Status |
| :--- | :--- | :--- | :--- |
| \`INIT\` | ${date} | Initialize AAA+ Vault | \`completed\` |
`;
}

export function getAgentProfileTemplate(
  id: string,
  name: string,
  modelAlias: string,
  role: string,
  responsibilities: string[],
  date: string
): string {
  const list = responsibilities.map((r) => `- ${r}`).join('\n');
  return `---
type: agent
id: ${id}
model_alias: ${modelAlias}
status: ready
owner: queen
updated: ${date}
tags: [colmena, agent, ${id}]
---

# 🤖 Agent: ${name}

> ${role}

${list}

- Context: [[00_Queen/dashboard]] · [[04_Knowledge/lessons_learned]] · [[01_Logbook/${date}]]
`;
}

export function getSystemPromptTemplate(title: string, roleSummary: string, rules: string[]): string {
  const ruleList = rules.map((r, i) => `${i + 1}. ${r}`).join('\n');
  return `---
type: prompt
status: active
tags: [colmena, prompt]
---

# 🧩 Prompt: ${title}

${roleSummary}

${ruleList}
`;
}

export function getAdrNoteTemplate(): string {
  return `---
id: ADR-XXX
type: decision
status: proposed
owner: architect
created: YYYY-MM-DD
tags: [colmena, decision, adr]
---

# ADR-XXX: Title
`;
}

export function getLessonNoteTemplate(): string {
  return `---
type: knowledge
category: pattern
owner: reviewer
created: YYYY-MM-DD
tags: [colmena, knowledge, lesson]
---

# Lesson: Short Title
`;
}

export function getRunReportTemplate(): string {
  return `---
type: run
run_id: RUN-XXX
status: completed
date: YYYY-MM-DD
cost_usd: 0.0000
tags: [colmena, run]
---

# Run Report: RUN-XXX
`;
}