import fs from 'node:fs/promises';
import path from 'node:path';
import pc from 'picocolors';
import { fileExists, getTodayDate, resolveVaultPath } from '../core/vault.js';

export async function runLogCommand(): Promise<void> {
  const date = getTodayDate();
  const logFile = path.join(resolveVaultPath(), '01_Logbook', `${date}.md`);

  if (!(await fileExists(logFile))) {
    console.log(pc.yellow(`No logbook found for ${date}. Run \`colmena init\` first.`));
    return;
  }

  const content = await fs.readFile(logFile, 'utf8');
  console.log(pc.bold(pc.cyan(`\n📜 Logbook — ${date}\n`)));
  console.log(content);
}