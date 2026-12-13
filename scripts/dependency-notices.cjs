// Regenerate from the installed dependency tree after npm ci.
const fs = require("node:fs"),
  path = require("node:path");
const lock = require("../package-lock.json");
let direct = "",
  notices = "",
  missing = [];
const declarations = lock.packages[""];
for (const [dir, pkg] of Object.entries(lock.packages)) {
  if (!dir || pkg.dev || !fs.existsSync(dir)) continue;
  const name = dir.split("node_modules/").pop();
  if (declarations.dependencies[name] && dir === "node_modules/" + name) {
    direct +=
      "| " +
      name +
      " | " +
      pkg.version +
      " | " +
      (pkg.license || "Review") +
      " |\n";
  }
  const entries = fs
    .readdirSync(dir)
    .filter(
      (f) =>
        /^(licen[sc]e|notice|copyright)(\.(md|txt|markdown))?$/i.test(f) &&
        fs.statSync(path.join(dir, f)).isFile(),
    );
  if (!entries.length)
    missing.push(
      name + " " + pkg.version + " — " + (pkg.license || "undeclared"),
    );
  for (const file of entries)
    notices +=
      "\n\n--- " +
      name +
      " " +
      pkg.version +
      " • " +
      file +
      " ---\n\n" +
      fs.readFileSync(path.join(dir, file), "utf8");
}
fs.writeFileSync("docs/npm-notices.txt", notices.trim() + "\n");
fs.writeFileSync(
  "THIRD_PARTY_LICENSES.md",
  "# Third-party notices\n\nGenerated from the local npm production dependency tree. Preserve [the Expo template license](LICENSE), [package notices](docs/npm-notices.txt) and [asset credits](ASSET_CREDITS.md). Before publishing, review platform-specific and native dependencies from the target Gradle build as well as packages lacking a top-level notice. Regenerate using `node scripts/dependency-notices.cjs` after installing dependencies.\n\n## Direct runtime dependencies\n\n| Package | Version | Declared license |\n| --- | --- | --- |\n" +
    direct +
    "\n## Packages requiring manual notice review\n\n" +
    missing.map((x) => "- " + x).join("\n") +
    "\n",
);
