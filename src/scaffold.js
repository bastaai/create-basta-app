import fs from "fs";
import path from "path";

export function createProject({ template, name }) {
  const cwd = process.cwd();
  const projectDir = path.join(cwd, name);

  const templateDir = path.join(
    path.dirname(new URL(import.meta.url).pathname),
    "../templates",
    template
  );

  // 1. Create the project directory
  fs.mkdirSync(projectDir);

  // 2. Copy template; local env files can hold real keys, so only .env.example ships
  const skip = new Set(["node_modules", ".next", ".vercel", ".pnpm-store", ".DS_Store", "gitignore"]);
  fs.cpSync(templateDir, projectDir, {
    recursive: true,
    filter: (src) => {
      const base = path.basename(src);
      if (skip.has(base)) return false;
      return !base.startsWith(".env") || base === ".env.example";
    },
  });

  // 3. npm never packs .gitignore, so it ships as "gitignore"; without it git commits .env.local
  const gitignore = path.join(templateDir, "gitignore");
  if (!fs.existsSync(gitignore)) {
    throw new Error(`template ${template} is missing its gitignore`);
  }
  fs.copyFileSync(gitignore, path.join(projectDir, ".gitignore"));

  console.log(`\n✅ Created project in ${projectDir}`);
  return projectDir;
}
