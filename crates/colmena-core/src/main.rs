use chrono::Utc;
use regex::Regex;
use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};
use std::env;
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use walkdir::WalkDir;

#[derive(Serialize)]
struct GraphNode {
    id: String,
    title: String,
    path: String,
    links_count: usize,
}

#[derive(Serialize)]
struct GraphEdge {
    source: String,
    target: String,
}

#[derive(Serialize)]
struct HiveGraph {
    nodes: Vec<GraphNode>,
    edges: Vec<GraphEdge>,
    updated_at: String,
}

#[derive(Deserialize)]
struct LogPayload {
    agent: String,
    action: String,
    model: Option<String>,
    details: Option<String>,
    tokens: Option<u64>,
    cost_usd: Option<f64>,
    links: Option<Vec<String>>,
}

#[derive(Serialize)]
struct AppendResult {
    ok: bool,
    log_file: String,
}

fn normalize_note_id(rel_path: &Path) -> String {
    let s = rel_path.to_string_lossy().replace('\\', "/");
    s.strip_suffix(".md").unwrap_or(&s).to_string()
}

fn scan_vault(vault_path: &Path) -> Result<HiveGraph, String> {
    if !vault_path.exists() {
        return Err(format!("Vault path does not exist: {}", vault_path.display()));
    }

    let link_re = Regex::new(r"\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]").map_err(|e| e.to_string())?;
    let mut raw_nodes: HashMap<String, (String, String, Vec<String>)> = HashMap::new();
    let mut node_ids: HashSet<String> = HashSet::new();

    for entry in WalkDir::new(vault_path).into_iter().filter_map(|e| e.ok()) {
        let path = entry.path();
        if !path.is_file() || path.extension().and_then(|e| e.to_str()) != Some("md") {
            continue;
        }

        let rel = path.strip_prefix(vault_path).map_err(|e| e.to_string())?;
        let id = normalize_note_id(rel);
        let title = path
            .file_stem()
            .and_then(|s| s.to_str())
            .unwrap_or(&id)
            .to_string();

        let content = fs::read_to_string(path).unwrap_or_default();
        let mut targets: Vec<String> = Vec::new();
        for cap in link_re.captures_iter(&content) {
            if let Some(target) = cap.get(1) {
                let cleaned = target.as_str().trim().replace('\\', "/");
                let cleaned_id = cleaned.strip_suffix(".md").unwrap_or(&cleaned).to_string();
                if !cleaned_id.is_empty() {
                    targets.push(cleaned_id);
                }
            }
        }

        node_ids.insert(id.clone());
        raw_nodes.insert(
            id,
            (
                title,
                rel.to_string_lossy().replace('\\', "/"),
                targets,
            ),
        );
    }

    let mut nodes = Vec::with_capacity(raw_nodes.len());
    let mut edges = Vec::new();

    for (id, (title, rel_path, targets)) in raw_nodes {
        let unique_targets: HashSet<String> = targets.into_iter().collect();
        let links_count = unique_targets.len();

        for target in unique_targets {
            edges.push(GraphEdge {
                source: id.clone(),
                target,
            });
        }

        nodes.push(GraphNode {
            id,
            title,
            path: rel_path,
            links_count,
        });
    }

    nodes.sort_by(|a, b| a.id.cmp(&b.id));
    edges.sort_by(|a, b| a.source.cmp(&b.source).then(a.target.cmp(&b.target)));

    let graph = HiveGraph {
        nodes,
        edges,
        updated_at: Utc::now().to_rfc3339(),
    };

    let graph_path = vault_path.join("graph.json");
    let json = serde_json::to_string_pretty(&graph).map_err(|e| e.to_string())?;
    fs::write(graph_path, json).map_err(|e| e.to_string())?;

    Ok(graph)
}

fn append_log(vault_path: &Path, payload: LogPayload) -> Result<AppendResult, String> {
    let now = Utc::now();
    let date = now.format("%Y-%m-%d").to_string();
    let time = now.format("%H:%M:%S").to_string();

    let log_dir = vault_path.join("01_Logbook");
    fs::create_dir_all(&log_dir).map_err(|e| e.to_string())?;

    let log_file = log_dir.join(format!("{}.md", date));
    let is_new = !log_file.exists();

    let mut file = OpenOptions::new()
        .create(true)
        .append(true)
        .open(&log_file)
        .map_err(|e| e.to_string())?;

    if is_new {
        let header = format!(
            "---\ntype: logbook\ndate: {}\ntags: [colmena, logbook]\n---\n\n# 📜 Logbook — {}\n\nImmutable chronological flight recorder for the C.O.L.M.E.N.A. hive.\n\n",
            date, date
        );
        file.write_all(header.as_bytes()).map_err(|e| e.to_string())?;
    }

    let mut meta: Vec<String> = Vec::new();
    if let Some(m) = payload.model {
        meta.push(format!("model: `{}`", m));
    }
    if let Some(t) = payload.tokens {
        meta.push(format!("tokens: `{}`", t));
    }
    if let Some(c) = payload.cost_usd {
        meta.push(format!("cost: `${:.4}`", c));
    }

    let meta_str = if meta.is_empty() {
        String::new()
    } else {
        format!(" — {}", meta.join(" | "))
    };

    let mut entry = format!(
        "### `{}` · **{}** → {}{}",
        time, payload.agent, payload.action, meta_str
    );

    if let Some(details) = payload.details {
        entry.push_str(&format!("\n  - {}", details));
    }

    if let Some(links) = payload.links {
        if !links.is_empty() {
            let formatted: Vec<String> = links.into_iter().map(|l| format!("[[{}]]", l)).collect();
            entry.push_str(&format!("\n  - **Links:** {}", formatted.join(", ")));
        }
    }

    entry.push_str("\n\n");
    file.write_all(entry.as_bytes()).map_err(|e| e.to_string())?;

    Ok(AppendResult {
        ok: true,
        log_file: log_file.to_string_lossy().to_string(),
    })
}

fn main() {
    let args: Vec<String> = env::args().collect();
    if args.len() < 3 {
        eprintln!("Usage: colmena-core <scan|append-log> <vault_path> [json_payload]");
        std::process::exit(1);
    }

    let command = args[1].as_str();
    let vault_path = PathBuf::from(&args[2]);

    match command {
        "scan" => match scan_vault(&vault_path) {
            Ok(graph) => println!("{}", serde_json::to_string(&graph).unwrap()),
            Err(err) => {
                eprintln!("{}", err);
                std::process::exit(1);
            }
        },
        "append-log" => {
            if args.len() < 4 {
                eprintln!("Missing JSON payload for append-log");
                std::process::exit(1);
            }
            let payload: LogPayload = match serde_json::from_str(&args[3]) {
                Ok(p) => p,
                Err(e) => {
                    eprintln!("Invalid JSON payload: {}", e);
                    std::process::exit(1);
                }
            };
            match append_log(&vault_path, payload) {
                Ok(res) => println!("{}", serde_json::to_string(&res).unwrap()),
                Err(err) => {
                    eprintln!("{}", err);
                    std::process::exit(1);
                }
            }
        }
        other => {
            eprintln!("Unknown command: {}", other);
            std::process::exit(1);
        }
    }
}