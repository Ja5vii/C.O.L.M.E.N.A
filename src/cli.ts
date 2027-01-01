#!/usr/bin/env node
import { Command } from 'commander';
import { runInitCommand } from './commands/init.js';
import { runGraphCommand } from './commands/graph.js';
import { runLogCommand } from './commands/log.js';
import { runInteractiveApp } from './core/setup.js';

const program = new Command();

program
  .name('colmena')
  .description('Collective Orchestrator for LLM Minds, External Notes & Agents')
  .version('0.1.0');

program
  .command('setup')
  .description('Interactive wizard to choose Local AI, Paid Cloud APIs (Claude/GPT/Gemini), or Hybrid')
  .action(async () => {
    await runInteractiveApp({ reconfigure: true });
  });

program
  .command('init')
  .description('Initialize an AAA+ Obsidian-compatible .colmena/ vault and colmena.yaml')
  .option('-f, --force', 'Overwrite existing configuration and template notes')
  .action(async (options) => {
    await runInitCommand(options);
  });

program
  .command('graph')
  .description('Rescan the .colmena/ vault using the Rust core (or TS fallback) and print the graph')
  .action(async () => {
    await runGraphCommand();
  });

program
  .command('log')
  .description('Display today’s immutable Logbook entries')
  .action(async () => {
    await runLogCommand();
  });

if (process.argv.length <= 2) {
  await runInteractiveApp();
} else {
  await program.parseAsync();
}