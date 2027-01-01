---
type: policy
status: enforced
owner: queen
updated: 2027-01-01
tags: [colmena, policy, routing]
---

# 🚦 Model Routing Policy

| Task Type | Primary Alias | Fallback |
| :--- | :--- | :--- |
| Search / context | `local_fast` | `cloud_balanced` |
| Code / refactors | `cloud_balanced` | `cloud_reasoning` |
| Architecture / ADRs | `cloud_reasoning` | `cloud_balanced` |

- Related: [[00_Queen/metrics]] · [[02_Decisions/ADR-002-model-routing]]
