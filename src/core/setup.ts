import fs from 'node:fs/promises';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import pc from 'picocolors';
import { fileExists, resolveVaultPath } from './vault.js';
import { runInitCommand } from '../commands/init.js';
import { appendLogWithRust, scanVaultWithRust } from './rustBridge.js';

export type AiMode = 'local' | 'cloud' | 'hybrid';
export type CloudProvider = 'anthropic' | 'openai' | 'gemini';

export interface HiveSetupConfig {
  mode: AiMode;
  localProvider: string;
  localUrl: string;
  localModel: string;
  cloudProvider: CloudProvider;
  cloudModel: string;
  cloudApiKeyEnv: string;
  maxCostPerRunUsd: number;
}

function buildConfigYaml(projectName: string, cfg: HiveSetupConfig): string {
  const preferLocal = cfg.mode === 'local' || cfg.mode === 'hybrid';

  const modelsBlock =
    cfg.mode === 'local'
      ? `models:
  local_fast:
    provider: ${cfg.localProvider}
    base_url: ${cfg.localUrl}
    model: ${cfg.localModel}
    max_tokens: 4096`
      : cfg.mode === 'cloud'
        ? `models:
  cloud_balanced:
    provider: ${cfg.cloudProvider}
    api_key_env: ${cfg.cloudApiKeyEnv}
    model: ${cfg.cloudModel}
    max_tokens: 8192`
        : `models:
  local_fast:
    provider: ${cfg.localProvider}
    base_url: ${cfg.localUrl}
    model: ${cfg.localModel}
    max_tokens: 4096
  cloud_balanced:
    provider: ${cfg.cloudProvider}
    api_key_env: ${cfg.cloudApiKeyEnv}
    model: ${cfg.cloudModel}
    max_tokens: 8192`;

  const defaultModel = cfg.mode === 'cloud' ? 'cloud_balanced' : 'local_fast';
  const architectModel = cfg.mode === 'local' ? 'local_fast' : 'cloud_balanced';

  return `hive:
  name: ${projectName}
  vault_path: ./.colmena
  obsidian_links: true
  ai_mode: ${cfg.mode}

budget:
  max_cost_per_run_usd: ${cfg.maxCostPerRunUsd.toFixed(2)}
  daily_limit_usd: 5.00
  prefer_local: ${preferLocal}

${modelsBlock}

agents:
  queen:
    model: ${architectModel}
    role: "Decompose goals, enforce budgets, and update active_plan.md."
  researcher:
    model: ${defaultModel}
    role: "Gather repository context and existing vault notes."
  architect:
    model: ${architectModel}
    role: "Design solutions and write ADRs into 02_Decisions/."
  coder:
    model: ${defaultModel}
    role: "Implement minimal, tested changes."
  reviewer:
    model: ${architectModel}
    role: "Verify safety, cost efficiency, and regressions."
`;
}

async function askChoice(
  rl: readline.Interface,
  question: string,
  options: Array<{ key: string; label: string }>,
  defaultKey: string
): Promise<string> {
  console.log(pc.bold(`\n${question}`));
  for (const opt of options) {
    const marker = opt.key === defaultKey ? pc.yellow(' (default)') : '';
    console.log(`  ${pc.cyan(opt.key)}) ${opt.label}${marker}`);
  }
  const raw = (await rl.question(pc.dim(`Select [${defaultKey}]: `))).trim().toLowerCase();
  const matched = options.find((o) => o.key === raw);
  return matched ? matched.key : defaultKey;
}

async function askText(rl: readline.Interface, label: string, fallback: string): Promise<string> {
  const raw = (await rl.question(`${label} ${pc.dim(`[${fallback}]`)}: `)).trim();
  return raw || fallback;
}

export async function runInteractiveApp(options: { reconfigure?: boolean } = {}): Promise<void> {
  const cwd = process.cwd();
  const projectName = path.basename(cwd);
  const configPath = path.join(cwd, 'colmena.yaml');
  const vaultPath = resolveVaultPath(cwd);

  console.log(pc.bold(pc.yellow('\n🐝 C.O.L.M.E.N.A. — Hive App Launcher\n')));

  if ((await fileExists(configPath)) && !options.reconfigure) {
    const content = await fs.readFile(configPath, 'utf8');
    const modeMatch = content.match(/ai_mode:\s*(local|cloud|hybrid)/);
    const mode = modeMatch?.[1] ?? 'configured';
    console.log(`${pc.green('✔')} Active config detected in ${pc.bold('colmena.yaml')} (mode: ${pc.cyan(mode)})`);
    console.log(`  Run ${pc.bold('colmena setup')} to switch between Local AI and Paid APIs.`);
    console.log(`  Run ${pc.bold('colmena graph')} or ${pc.bold('colmena log')} to inspect the vault.\n`);
    return;
  }

  const rl = readline.createInterface({ input, output });

  try {
    const modeChoice = await askChoice(
      rl,
      'How do you want to power C.O.L.M.E.N.A.?',
      [
        { key: '1', label: 'Local AI only (Ollama / LM Studio / vLLM — free, private)' },
        { key: '2', label: 'Paid Cloud APIs (Claude / GPT / Gemini)' },
        { key: '3', label: 'Hybrid Hive (Local for fast tasks + Cloud for heavy reasoning)' },
      ],
      '3'
    );

    const mode: AiMode =
      modeChoice === '1' ? 'local' : modeChoice === '2' ? 'cloud' : 'hybrid';

    let localProvider = 'ollama';
    let localUrl = 'http://localhost:11434';
    let localModel = 'qwen2.5-coder:7b';

    if (mode === 'local' || mode === 'hybrid') {
      const lp = await askChoice(
        rl,
        'Choose your local runtime:',
        [
          { key: '1', label: 'Ollama' },
          { key: '2', label: 'LM Studio' },
          { key: '3', label: 'vLLM / OpenAI-compatible local server' },
        ],
        '1'
      );
      localProvider = lp === '2' ? 'lmstudio' : lp === '3' ? 'vllm' : 'ollama';
      localUrl = await askText(rl, 'Local endpoint URL', 'http://localhost:11434');
      localModel = await askText(rl, 'Local model tag', 'qwen2.5-coder:7b');
    }

    let cloudProvider: CloudProvider = 'anthropic';
    let cloudModel = 'claude-sonnet-latest';
    let cloudApiKeyEnv = 'ANTHROPIC_API_KEY';

    if (mode === 'cloud' || mode === 'hybrid') {
      const cp = await askChoice(
        rl,
        'Choose your paid cloud provider:',
        [
          { key: '1', label: 'Anthropic (Claude)' },
          { key: '2', label: 'OpenAI (GPT / o-series)' },
          { key: '3', label: 'Google (Gemini)' },
        ],
        '1'
      );

      if (cp === '2') {
        cloudProvider = 'openai';
        cloudApiKeyEnv = 'OPENAI_API_KEY';
        cloudModel = await askText(rl, 'OpenAI model', 'gpt-4.1');
      } else if (cp === '3') {
        cloudProvider = 'gemini';
        cloudApiKeyEnv = 'GEMINI_API_KEY';
        cloudModel = await askText(rl, 'Gemini model', 'gemini-2.5-pro');
      } else {
        cloudProvider = 'anthropic';
        cloudApiKeyEnv = 'ANTHROPIC_API_KEY';
        cloudModel = await askText(rl, 'Claude model', 'claude-sonnet-latest');
      }
    }

    const budgetRaw = await askText(rl, 'Max budget per run (USD)', mode === 'local' ? '0.00' : '0.50');
    const maxCostPerRunUsd = Number.isFinite(Number(budgetRaw)) ? Math.max(0, Number(budgetRaw)) : 0.5;

    const cfg: HiveSetupConfig = {
      mode,
      localProvider,
      localUrl,
      localModel,
      cloudProvider,
      cloudModel,
      cloudApiKeyEnv,
      maxCostPerRunUsd,
    };

    if (!(await fileExists(vaultPath))) {
      await runInitCommand();
    }

    await fs.writeFile(configPath, buildConfigYaml(projectName, cfg), 'utf8');
    console.log(`\n${pc.green('✔')} Saved ${pc.bold('colmena.yaml')} with mode ${pc.cyan(mode)}`);

    await appendLogWithRust(vaultPath, {
      agent: 'queen',
      action: 'ai_mode_configured',
      details: `Mode: ${mode} | Local: ${localProvider} (${localModel}) | Cloud: ${cloudProvider} (${cloudModel})`,
      links: ['00_Queen/dashboard', '00_Queen/routing_policy'],
    });

    await scanVaultWithRust(vaultPath);
    console.log(`${pc.green('✔')} Hive ready. Open ${pc.bold('.colmena/00_Queen/dashboard.md')} in Obsidian.\n`);
  } finally {
    rl.close();
  }
}