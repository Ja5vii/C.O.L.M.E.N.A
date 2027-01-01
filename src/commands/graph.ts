import pc from 'picocolors';
import { fileExists, resolveVaultPath } from '../core/vault.js';
import { scanVaultWithRust } from '../core/rustBridge.js';

export async function runGraphCommand(): Promise<void> {
  const vaultPath = resolveVaultPath();
  if (!(await fileExists(vaultPath))) {
    console.log(pc.red('No .colmena/ vault found. Run `colmena init` first.'));
    return;
  }

  const graph = await scanVaultWithRust(vaultPath);
  console.log(pc.bold(pc.cyan(`\n🕸️  C.O.L.M.E.N.A. Knowledge Graph (updated ${graph.updated_at})\n`)));
  console.log(`Nodes: ${pc.bold(String(graph.nodes.length))} | Edges: ${pc.bold(String(graph.edges.length))}\n`);

  for (const node of graph.nodes) {
    console.log(`  ${pc.yellow('•')} ${pc.bold(node.id)} (${node.links_count} links)`);
  }
  console.log('');
}