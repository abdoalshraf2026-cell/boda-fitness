/**
 * Vercel build entry point.
 *
 * Vercel prefers a `vercel-build` script over `build`, so this runs on every
 * deployment. It does what `next build` alone cannot: it brings the production
 * database schema up to date with `prisma/schema.prisma` before the new code
 * serves traffic. Without that step a deploy that adds a table would go live
 * with code querying a table that does not exist.
 *
 * The schema is additive today. `prisma db push` never drops data on its own:
 * if it ever needed to destroy something it stops and the build fails, which
 * leaves the previous deployment serving instead of breaking the site.
 *
 * It prefers DATABASE_URL_UNPOOLED because a schema push needs a direct
 * connection; a pooled (pgbouncer) URL can refuse it. The URL is never printed.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const databaseUrl = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("[vercel-build] no DATABASE_URL or DATABASE_URL_UNPOOLED in the environment — cannot sync the schema.");
  process.exit(1);
}

const env = { ...process.env, DATABASE_URL: databaseUrl };

function bin(name) {
  const local = `node_modules/.bin/${name}`;
  return existsSync(local) ? local : name;
}

function run(label, command, args) {
  console.log(`[vercel-build] ${label}`);
  const res = spawnSync(command, args, { stdio: "inherit", env });
  if (res.error) {
    console.error(`[vercel-build] ${label} could not start: ${res.error.message}`);
    process.exit(1);
  }
  if (res.status !== 0) {
    console.error(`[vercel-build] ${label} failed with exit code ${res.status}`);
    process.exit(res.status ?? 1);
  }
}

run("prisma generate", bin("prisma"), ["generate"]);
run("prisma db push (schema sync)", bin("prisma"), ["db", "push", "--skip-generate"]);
run("next build", bin("next"), ["build"]);

console.log("[vercel-build] done");
