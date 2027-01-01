import fs from 'node:fs/promises';
import path from 'node:path';
import pc from 'picocolors';
import {
  VAULT_DIR,
  VAULT_SUBDIRS,
  fileExists,
  getTodayDate,
  resolveVaultPath,
} from '../core/vault.js';
import { appendLogWithRust, scanVaultWithRust } from '../core/rustBridge.js';
import {
  getActivePlanTemplate,
  getAdrNoteTemplate,
  getAgentProfileTemplate,
  getArchitectureOverviewTemplate,
  getColmenaCssSnippet,
  getDashboardTemplate,
  getDefaultConfigYaml,
  getGlossaryTemplate,
  getHiveCanvasTemplate,
  getInitialAdrTemplate,
  getLessonNoteTemplate,
  getLessonsLearnedTemplate,
  getMetricsTemplate,
  getObsidianAppearanceConfig,
  getObsidianBookmarksConfig,
  getObsidianGraphConfig,
  getRoutingAdrTemplate,
  getRoutingPolicyTemplate,
  getRunIndexTemplate,
  getRunReportTemplate,
  getSystemPromptTemplate,
} from '../templates/vaultTemplates.js';

export async function runInitCommand(options: { force?: boolean } = {}): Promise<void> {
  const cwd = process.cwd();
  const projectName = path.basename(cwd);
  const vaultPath = resolveVaultPath(cwd);
  const configPath = path.join(cwd, 'colmena.yaml');
  const today = getTodayDate();

  console.log(pc.bold(pc.yellow('\n🐝 Initializing C.O.L.M.E.N.A. AAA+ Obsidian Vault...\n')));

  if ((await fileExists(vaultPath)) && !options.force) {
    console.log(
      pc.yellow(`Vault already exists at ${pc.bold(VAULT_DIR)}/. Use --force to overwrite templates.`)
    );
    return;
  }

  for (const subdir of VAULT_SUBDIRS) {
    await fs.mkdir(path.join(vaultPath, subdir), { recursive: true });
  }
  await fs.mkdir(path.join(vaultPath, '.obsidian', 'snippets'), { recursive: true });

  if (!(await fileExists(configPath)) || options.force) {
    await fs.writeFile(configPath, getDefaultConfigYaml(projectName), 'utf8');
    console.log(`${pc.green('✔')} Created ${pc.bold('colmena.yaml')}`);
  }

  // Obsidian Visual System
  await fs.writeFile(path.join(vaultPath, '.obsidian', 'graph.json'), getObsidianGraphConfig(), 'utf8');
  await fs.writeFile(path.join(vaultPath, '.obsidian', 'appearance.json'), getObsidianAppearanceConfig(), 'utf8');
  await fs.writeFile(path.join(vaultPath, '.obsidian', 'bookmarks.json'), getObsidianBookmarksConfig(today), 'utf8');
  await fs.writeFile(path.join(vaultPath, '.obsidian', 'snippets', 'colmena-theme.css'), getColmenaCssSnippet(), 'utf8');
  await fs.writeFile(path.join(vaultPath, '00_Queen', 'hive_map.canvas'), getHiveCanvasTemplate(today), 'utf8');

  // 00_Queen
  await fs.writeFile(path.join(vaultPath, '00_Queen', 'dashboard.md'), getDashboardTemplate(projectName, today), 'utf8');
  await fs.writeFile(path.join(vaultPath, '00_Queen', 'active_plan.md'), getActivePlanTemplate(today), 'utf8');
  await fs.writeFile(path.join(vaultPath, '00_Queen', 'routing_policy.md'), getRoutingPolicyTemplate(today), 'utf8');
  await fs.writeFile(path.join(vaultPath, '00_Queen', 'metrics.md'), getMetricsTemplate(today), 'utf8');

  // 02_Decisions
  await fs.writeFile(path.join(vaultPath, '02_Decisions', 'ADR-001-init.md'), getInitialAdrTemplate(today), 'utf8');
  await fs.writeFile(path.join(vaultPath, '02_Decisions', 'ADR-002-model-routing.md'), getRoutingAdrTemplate(today), 'utf8');

  // 03_Agents
  await fs.writeFile(
    path.join(vaultPath, '03_Agents', 'queen.md'),
    getAgentProfileTemplate('queen', 'Queen', 'cloud_balanced', 'Central orchestrator and policy router.', ['Decompose goals', 'Enforce budgets'], today),
    'utf8'
  );
  await fs.writeFile(
    path.join(vaultPath, '03_Agents', 'researcher.md'),
    getAgentProfileTemplate('researcher', 'Researcher', 'local_fast', 'Context gathering from repo and vault.', ['Read local context', 'Link findings'], today),
    'utf8'
  );
  await fs.writeFile(
    path.join(vaultPath, '03_Agents', 'architect.md'),
    getAgentProfileTemplate('architect', 'Architect', 'cloud_balanced', 'System design and ADRs.', ['Author ADRs', 'Define contracts'], today),
    'utf8'
  );
  await fs.writeFile(
    path.join(vaultPath, '03_Agents', 'coder.md'),
    getAgentProfileTemplate('coder', 'Coder', 'local_fast', 'Focused implementation.', ['Follow ADRs', 'Keep diffs tight'], today),
    'utf8'
  );
  await fs.writeFile(
    path.join(vaultPath, '03_Agents', 'reviewer.md'),
    getAgentProfileTemplate('reviewer', 'Reviewer', 'cloud_balanced', 'Safety, cost, and regression audit.', ['Review diffs', 'Record lessons'], today),
    'utf8'
  );

  // 04_Knowledge
  await fs.writeFile(path.join(vaultPath, '04_Knowledge', 'architecture_overview.md'), getArchitectureOverviewTemplate(today), 'utf8');
  await fs.writeFile(path.join(vaultPath, '04_Knowledge', 'lessons_learned.md'), getLessonsLearnedTemplate(today), 'utf8');
  await fs.writeFile(path.join(vaultPath, '04_Knowledge', 'glossary.md'), getGlossaryTemplate(today), 'utf8');

  // 05_Runs
  await fs.writeFile(path.join(vaultPath, '05_Runs', 'run_index.md'), getRunIndexTemplate(today), 'utf8');

  // 06_Prompts
  await fs.writeFile(
    path.join(vaultPath, '06_Prompts', 'system_queen.md'),
    getSystemPromptTemplate('The Queen Orchestrator', 'Route work to the lowest-cost capable model.', ['Keep vault accurate', 'Log costs']),
    'utf8'
  );
  await fs.writeFile(
    path.join(vaultPath, '06_Prompts', 'system_reviewer.md'),
    getSystemPromptTemplate('The Reviewer Guardrail', 'Audit quality, safety, and regressions.', ['Flag breaking changes', 'Capture lessons']),
    'utf8'
  );

  // 99_Templates
  await fs.writeFile(path.join(vaultPath, '99_Templates', 'adr_template.md'), getAdrNoteTemplate(), 'utf8');
  await fs.writeFile(path.join(vaultPath, '99_Templates', 'lesson_template.md'), getLessonNoteTemplate(), 'utf8');
  await fs.writeFile(path.join(vaultPath, '99_Templates', 'run_report_template.md'), getRunReportTemplate(), 'utf8');

  const logRes = await appendLogWithRust(vaultPath, {
    agent: 'queen',
    action: 'hive_initialized',
    details: 'Initialized AAA+ Obsidian vault with Graph View, Canvas, Bookmarks, CSS snippet, and 8 layers.',
    links: ['00_Queen/dashboard', '00_Queen/active_plan', '02_Decisions/ADR-001-init'],
  });

  const graph = await scanVaultWithRust(vaultPath);

  console.log(`${pc.green('✔')} Created 8-layer AAA+ vault in ${pc.bold(`${VAULT_DIR}/`)}`);
  console.log(`${pc.green('✔')} Logged event in ${pc.bold(path.relative(cwd, logRes.log_file))}`);
  console.log(`${pc.green('✔')} Indexed ${pc.bold(String(graph.nodes.length))} notes and ${pc.bold(String(graph.edges.length))} links`);
}