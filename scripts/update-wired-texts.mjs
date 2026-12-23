#!/usr/bin/env node

// Baixa os textos oficiais do Habbo e guarda só os que aparecem nas janelas de
// Wired. O servidor do jogo não envia cabeçalhos CORS, então o navegador não
// consegue ler esse arquivo: os textos entram no site durante a compilação.

import { mkdirSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const TEXTS_URL = "https://www.habbo.com.br/gamedata/external_flash_texts/1";
const OUTPUT_FILE = join(
	dirname(fileURLToPath(import.meta.url)),
	"..",
	"src",
	"data",
	"wired-texts.json",
);

const PREFIXES = ["wiredfurni."];
const EXTRA_KEYS = ["cancel", "generic.ok"];

const response = await fetch(TEXTS_URL);
if (!response.ok) {
	console.error(`❌  O Habbo respondeu ${response.status} em ${TEXTS_URL}`);
	process.exit(1);
}

const texts = {};
for (const line of (await response.text()).split(/\r?\n/)) {
	const separator = line.indexOf("=");
	if (separator < 1) continue;

	const key = line.slice(0, separator);
	if (PREFIXES.some((prefix) => key.startsWith(prefix)) || EXTRA_KEYS.includes(key)) {
		texts[key] = line.slice(separator + 1);
	}
}

const sorted = Object.fromEntries(
	Object.entries(texts).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
);

if (!sorted["wiredfurni.title"]) {
	console.error("❌  O arquivo de textos veio sem as chaves das janelas de Wired.");
	process.exit(1);
}

mkdirSync(dirname(OUTPUT_FILE), { recursive: true });
writeFileSync(OUTPUT_FILE, `${JSON.stringify(sorted, null, "\t")}\n`, "utf8");
console.log(`✅  ${Object.keys(sorted).length} textos salvos em src/data/wired-texts.json`);
