# 🐝 C.O.L.M.E.N.A.

**Collective Orchestrator for LLM Minds, External Notes & Agents**  
*(From Spanish **"colmena"** — beehive)*

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Status: Alpha](https://img.shields.io/badge/status-alpha-orange.svg)](#roadmap)
[![Local-First](https://img.shields.io/badge/local--first-Markdown%20%2B%20Git-blue.svg)](#the-vault-obsidian-compatible)

> **A local-first, multi-agent AI orchestrator where multiple LLM models share a living, Obsidian-compatible Markdown vault and record every single thought, decision, and token into an immutable logbook.**

Most multi-agent frameworks are black boxes: you send a prompt, agents burn tokens in the dark, and when something breaks you are left scrolling through unreadable JSON logs. **C.O.L.M.E.N.A.** flips that around: **open the `.colmena/` folder in Obsidian and watch your AI hive think in real time.**

---

## ✨ Why C.O.L.M.E.N.A.?

- 🧠 **Shared Hive Mind (No Isolated Agents):** Agents read from and write to the same Markdown knowledge graph using `[[wiki-links]]`, building on previous decisions instead of repeating work.
- 📓 **Obsidian-Compatible Vault:** Everything lives in plain `.md` files with YAML frontmatter. Human-readable, Git-versionable, zero vendor lock-in, no opaque vector database required.
- ✈️ **Immutable Flight Recorder (Logbook):** Every tool call, routing decision, model used, cost, latency, and fallback is logged chronologically.
- ⚡ **Smart Multi-AI Optimization:** Assign the right model to each subtask — fast/local models (Ollama, vLLM) for routine steps, frontier reasoning models only when they actually matter.
- 🔒 **Local-First & Auditable:** Own your memory, track every token, and replay or diff any run directly from disk.

---

## 🏗️ Architecture

C.O.L.M.E.N.A. organizes multi-agent workflows into four core layers:

| Layer | Role |
| :--- | :--- |
| **👑 The Queen** | Central orchestrator and policy router. Decomposes goals, assigns subtasks to the optimal model/agent, manages token budgets, and resolves conflicts. |
| **🐝 The Workers** | Specialized autonomous agents (e.g., *Researcher*, *Architect*, *Coder*, *Reviewer*) running in parallel or sequence across multiple AI providers. |
| **🍯 The Hive (Vault)** | Shared long-term memory stored as plain Markdown notes + YAML frontmatter + `[[wiki-links]]`. Fully browsable as an Obsidian graph. |
| **📜 The Logbook** | Append-only chronological record of every action, reasoning step, tool call, error, fallback, and cost breakdown. |

---

## 📄 License

Distributed under the **MIT License**. Copyright (c) 2026 **Ja5vii** and **J5 Studio**.  
See [`LICENSE`](./LICENSE) for more information.