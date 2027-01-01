import fs from 'node:fs/promises';
import path from 'node:path';

export const VAULT_DIR = '.colmena';

export const VAULT_SUBDIRS = [
  '00_Queen',
  '01_Logbook',
  '02_Decisions',
  '03_Agents',
  '04_Knowledge',
  '05_Runs',
  '06_Prompts',
  '99_Templates',
] as const;

export function getTodayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export function resolveVaultPath(cwd: string = process.cwd()): string {
  return path.join(cwd, VAULT_DIR);
}