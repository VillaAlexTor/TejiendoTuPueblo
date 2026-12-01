import { readFile } from "node:fs/promises";

const languages = ["es", "en"];
const dictionaries = await Promise.all(
  languages.map(async (language) => {
    const source = await readFile(
      new URL(`../src/i18n/${language}.json`, import.meta.url),
      "utf8",
    );
    return [language, Object.keys(JSON.parse(source)).sort()];
  }),
);

const [referenceLanguage, referenceKeys] = dictionaries[0];
for (const [language, keys] of dictionaries.slice(1)) {
  if (JSON.stringify(keys) !== JSON.stringify(referenceKeys)) {
    throw new Error(
      `${language}.json does not match ${referenceLanguage}.json`,
    );
  }
}

console.log(
  `i18n parity: ${referenceKeys.length} keys across ${languages.join(", ")}`,
);
