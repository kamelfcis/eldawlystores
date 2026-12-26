/**
 * One-off: delete all rows from orders, order_items, and order_status_history.
 * Uses SUPABASE_SERVICE_ROLE_KEY (bypasses RLS). Loads .env.local from project root.
 *
 * Usage: node scripts/wipe-orders.mjs
 * Optional: node scripts/wipe-orders.mjs --confirm   (required to actually delete)
 */

import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

function loadEnvFile(filename) {
  const path = join(root, filename);
  if (!existsSync(path)) return;
  const text = readFileSync(path, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile(".env");
loadEnvFile(".env.local");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local"
  );
  process.exit(1);
}

const confirm = process.argv.includes("--confirm");
const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function count(table) {
  const { count, error } = await supabase
    .from(table)
    .select("*", { count: "exact", head: true });
  if (error) throw new Error(`${table} count: ${error.message}`);
  return count ?? 0;
}

/** Delete all rows when the table has a serial/id PK (gte on id with uuid/text still matches all). */
async function deleteAll(table) {
  const { data, error } = await supabase.from(table).delete().gte("id", "00000000-0000-0000-0000-000000000000");
  if (error) throw new Error(`${table} delete: ${error.message}`);
  return data;
}

async function main() {
  const before = {
    order_status_history: await count("order_status_history"),
    order_items: await count("order_items"),
    orders: await count("orders"),
  };

  console.log("Counts before:");
  console.log(JSON.stringify(before, null, 2));

  if (!confirm) {
    console.log("\nDry run only. Re-run with --confirm to delete.");
    return;
  }

  await deleteAll("order_status_history");
  await deleteAll("order_items");
  await deleteAll("orders");

  const after = {
    order_status_history: await count("order_status_history"),
    order_items: await count("order_items"),
    orders: await count("orders"),
  };

  console.log("\nCounts after:");
  console.log(JSON.stringify(after, null, 2));

  console.log("\nRows removed:");
  console.log(
    JSON.stringify(
      {
        order_status_history: before.order_status_history - after.order_status_history,
        order_items: before.order_items - after.order_items,
        orders: before.orders - after.orders,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});