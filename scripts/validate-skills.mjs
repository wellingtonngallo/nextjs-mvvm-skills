#!/usr/bin/env node
// Confere cada skill contra as regras do guia oficial de autoria de skills da Anthropic
// e contra as regras deste repositório. Uso: node scripts/validate-skills.mjs
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SKILLS_DIR = join(ROOT, "skills");
const EVALS_DIR = join(ROOT, "evals");

// Limites do guia oficial: nome até 64, descrição até 1024, corpo abaixo de 500 linhas.
const MAX_NAME = 64;
const MAX_DESCRIPTION = 1024;
const MAX_BODY_LINES = 500;
// Mínimo de cenários de teste por skill pedido pelo guia.
const MIN_EVALS = 3;
const NAME_PATTERN = /^[a-z0-9-]+$/;
const RESERVED = ["anthropic", "claude"];

const errors = [];
const fail = (skill, message) => errors.push(`${skill}: ${message}`);

const parseFrontmatter = (text) => {
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);

  if (!match) {
    return null;
  }

  const fields = {};

  for (const line of match[1].split("\n")) {
    const separator = line.indexOf(":");

    if (separator > 0) {
      fields[line.slice(0, separator).trim()] = line.slice(separator + 1).trim();
    }
  }

  return { fields, body: match[2] };
};

const skills = readdirSync(SKILLS_DIR, { withFileTypes: true }).filter((entry) => entry.isDirectory());

for (const { name: folder } of skills) {
  const file = join(SKILLS_DIR, folder, "SKILL.md");

  if (!existsSync(file)) {
    fail(folder, "falta SKILL.md");
    continue;
  }

  const parsed = parseFrontmatter(readFileSync(file, "utf8"));

  if (!parsed) {
    fail(folder, "frontmatter YAML ausente ou malformado");
    continue;
  }

  const { name, description } = parsed.fields;

  if (name !== folder) {
    fail(folder, `name "${name}" diferente da pasta`);
  }

  if (!name || name.length > MAX_NAME || !NAME_PATTERN.test(name)) {
    fail(folder, "name inválido (minúsculas, números e hífen, até 64)");
  }

  if (RESERVED.some((word) => name?.includes(word))) {
    fail(folder, "name usa palavra reservada");
  }

  if (!description || description.length > MAX_DESCRIPTION) {
    fail(folder, `description vazia ou acima de ${MAX_DESCRIPTION} caracteres (${description?.length ?? 0})`);
  }

  if (description && !/\bUse\b/.test(description)) {
    fail(folder, 'description não diz quando usar (falta "Use ...")');
  }

  if (/<[a-z][^>]*>/i.test(description ?? "")) {
    fail(folder, "description com tag XML/HTML");
  }

  const bodyLines = parsed.body.split("\n").length;

  if (bodyLines >= MAX_BODY_LINES) {
    fail(folder, `corpo com ${bodyLines} linhas (limite ${MAX_BODY_LINES})`);
  }

  for (const [, link] of parsed.body.matchAll(/\]\(([^)#]+\.(?:md|json))\)/g)) {
    if (link.startsWith("http")) {
      continue;
    }

    if (link.includes("/") || !existsSync(join(SKILLS_DIR, folder, link))) {
      fail(folder, `referência "${link}" ausente ou com mais de um nível`);
    }
  }

  if (parsed.body.includes("\\") && /[a-z]\\[a-z]/i.test(parsed.body.replace(/`[^`]*`/g, ""))) {
    fail(folder, "caminho no estilo Windows");
  }

  const evalFile = join(EVALS_DIR, `${folder}.json`);

  if (!existsSync(evalFile)) {
    fail(folder, "falta evals/<skill>.json");
    continue;
  }

  const scenarios = JSON.parse(readFileSync(evalFile, "utf8"));

  if (!Array.isArray(scenarios) || scenarios.length < MIN_EVALS) {
    fail(folder, `menos de ${MIN_EVALS} cenários de teste`);
  }

  for (const scenario of scenarios) {
    if (!scenario.query || !Array.isArray(scenario.expected_behavior) || scenario.expected_behavior.length === 0) {
      fail(folder, "cenário sem query ou expected_behavior");
    }
  }
}

if (errors.length > 0) {
  process.stderr.write(`${errors.join("\n")}\n\n${errors.length} problema(s).\n`);
  process.exit(1);
}

process.stdout.write(`OK: ${skills.length} skills conferidas.\n`);
