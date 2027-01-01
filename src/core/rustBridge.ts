import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { fileExists, getTodayDate } from './vault.js';

const execFileAsync = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const binaryName = process.platform === 'win32' ? 'colmena-core.exe' : 'colmena-core';
const CORE_BINARY = path.resolve(
  __dirname,
  '../../crates/colmena-core/target/release',
  binaryName
);

export interface LogPayload {
  agent: string;
  action: string;
  model?: string;
  details?: string;
  tokens?: number;
  cost_usd?: number;
  links?: string[];
}

export interface HiveGraph {
  nodes: Array<{ id: string; title: string; path: string; links_count: number }>;
  edges: Array<{ source: string; target: string }>;
  updated_at: string;
}

async function collectMarkdownFiles(dir: string, baseDir: string = dir): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectMarkdownFiles(fullPath, baseDir)));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(path.relative(baseDir, fullPath));
    }
  }
  return files;
}

async function scanVaultFallback(vaultPath: string): Promise<HiveGraph> {
  const relFiles = await collectMarkdownFiles(vaultPath);
  const linkRegex = /\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]/g;
  const nodes: HiveGraph['nodes'] = [];
  const edgesSet = new Set<string>();
  const edges: HiveGraph['edges'] = [];

  for (const rel of relFiles) {
    const normalized = rel.replace(/\\/g, '/');
    const id = normalized.replace(/\.md$/, '');
    const title = path.basename(id);
    const content = await fs.readFile(path.join(vaultPath, rel), 'utf8');

    const targets = new Set<string>();
    for (const match of content.matchAll(linkRegex)) {
      const raw = (match[1] ?? '').trim().replace(/\\/g, '/').replace(/\.md$/, '');
      if (raw) targets.add(raw);
    }

    for (const target of targets) {
      const key = `${id}=>${target}`;
      if (!edgesSet.has(key)) {
        edgesSet.add(key);
        edges.push({ source: id, target });
      }
    }

    nodes.push({
      id,
      title,
      path: normalized,
      links_count: targets.size,
    });
  }

  nodes.sort((a, b) => a.id.localeCompare(b.id));
  edges.sort((a, b) => a.source.localeCompare(b.source) || a.target.localeCompare(b.target));

  const graph: HiveGraph = {
    nodes,
    edges,
    updated_at: new Date().toISOString(),
  };

  await fs.writeFile(path.join(vaultPath, 'graph.json'), JSON.stringify(graph, null, 2), 'utf8');
  return graph;
}

async function appendLogFallback(
  vaultPath: string,
  payload: LogPayload
): Promise<{ ok: boolean; log_file: string }> {
  const now = new Date();
  const date = getTodayDate();
  const time = now.toISOString().slice(11, 19);
  const logDir = path.join(vaultPath, '01_Logbook');
  const logFile = path.join(logDir, `${date}.md`);

  await fs.mkdir(logDir, { recursive: true });

  if (!(await fileExists(logFile))) {
    const header = [
      '---',
      'type: logbook',
      `date: ${date}`,
      'tags: [colmena, logbook]',
      '---',
      '',
      `# 📜 Logbook — ${date}`,
      '',
      'Immutable chronological flight recorder for the C.O.L.M.E.N.A. hive.',
      '',
    ].join('\n');
    await fs.writeFile(logFile, header, 'utf8');
  }

  const meta: string[] = [];
  if (payload.model) meta.push(`model: \`${payload.model}\``);
  if (payload.tokens !== undefined) meta.push(`tokens: \`${payload.tokens}\``);
  if (payload.cost_usd !== undefined) meta.push(`cost: \`$${payload.cost_usd.toFixed(4)}\``);

  const metaStr = meta.length > 0 ? ` — ${meta.join(' | ')}` : '';
  const detailsStr = payload.details ? `\n  - ${payload.details}` : '';
  const linksStr =
    payload.links && payload.links.length > 0
      ? `\n  - **Links:** ${payload.links.map((l) => `[[${l}]]`).join(', ')}`
      : '';

  const entry = `### \`${time}\` · **${payload.agent}** → ${payload.action}${metaStr}${detailsStr}${linksStr}\n\n`;
  await fs.appendFile(logFile, entry, 'utf8');

  return { ok: true, log_file: logFile };
}

export async function scanVaultWithRust(vaultPath: string): Promise<HiveGraph> {
  if (!(await fileExists(CORE_BINARY))) {
    return scanVaultFallback(vaultPath);
  }
  const { stdout } = await execFileAsync(CORE_BINARY, ['scan', vaultPath]);
  return JSON.parse(stdout) as HiveGraph;
}

export async function appendLogWithRust(
  vaultPath: string,
  payload: LogPayload
): Promise<{ ok: boolean; log_file: string }> {
  if (!(await fileExists(CORE_BINARY))) {
    return appendLogFallback(vaultPath, payload);
  }
  const { stdout } = await execFileAsync(CORE_BINARY, [
    'append-log',
    vaultPath,
    JSON.stringify(payload),
  ]);
  return JSON.parse(stdout) as { ok: boolean; log_file: string };
}