---
type: dashboard
hive: C.O.L.M.E.N.A
status: operational
updated: 2027-01-01
tags: [colmena, moc, dashboard]
---

# 🐝 C.O.L.M.E.N.A — Hive Command Center

> [!abstract] Local-First Multi-Agent Operating System
> Shared brain for **C.O.L.M.E.N.A.** Open [[00_Queen/hive_map.canvas|Hive Map Canvas]] or Obsidian Graph View to inspect relationships.

```mermaid
flowchart LR
  User([User Goal]) --> Q[👑 The Queen]
  Q --> R[🔍 Researcher]
  Q --> A[📐 Architect]
  Q --> C[🛠️ Coder]
  Q --> V[🛡️ Reviewer]
  R & A & C & V --> K[(🍯 Hive Vault)]
  R & A & C & V --> L[(📜 Logbook)]
```

## 👑 Command Layer
- [[00_Queen/active_plan]] · [[00_Queen/routing_policy]] · [[00_Queen/metrics]] · [[00_Queen/hive_map.canvas]]

## 🤖 Workers
- [[03_Agents/queen|Queen]] · [[03_Agents/researcher|Researcher]] · [[03_Agents/architect|Architect]] · [[03_Agents/coder|Coder]] · [[03_Agents/reviewer|Reviewer]]

## 📚 Memory & Traceability
- [[01_Logbook/2027-01-01]] · [[02_Decisions/ADR-001-init]] · [[02_Decisions/ADR-002-model-routing]] · [[04_Knowledge/architecture_overview]] · [[04_Knowledge/lessons_learned]] · [[04_Knowledge/glossary]] · [[05_Runs/run_index]]

```dataview
TABLE type, status, owner, updated
FROM "00_Queen" OR "02_Decisions" OR "03_Agents" OR "05_Runs"
SORT file.mtime DESC
```
