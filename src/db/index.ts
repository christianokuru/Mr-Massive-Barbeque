import "server-only";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import pg from "pg";
import ws from "ws";
import * as schema from "./schema";

// WebSocket Pool gives real interactive transactions + SELECT ... FOR UPDATE.
// Cloudflare Workers have a native WebSocket; Node (Vercel, tests) uses `ws`.
neonConfig.webSocketConstructor = typeof WebSocket === "function" ? WebSocket : ws;

const make = (pool: Pool) => drizzle({ client: pool, schema, casing: "snake_case" });
type Drizzle = ReturnType<typeof make>;

function createPool(max = 5) {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return new Pool({ connectionString: url, max });
}

/** Per-request context OpenNext sets on Cloudflare Workers (undefined on Node). */
type CfCtx = { ctx: { waitUntil(p: Promise<unknown>): void }; env?: { HYPERDRIVE?: { connectionString: string } } };
const cfContext = () => (globalThis as Record<symbol, CfCtx | undefined>)[Symbol.for("__cloudflare-context__")];

/**
 * Workers can't share a socket between requests ("Network connection lost" /
 * hung requests), so each request gets its own small pool, closed shortly after.
 * With the HYPERDRIVE binding (normal on Cloudflare) that pool talks to
 * Hyperdrive, which keeps warm connections to Neon, so it's cheap. Hyperdrive
 * query caching must stay OFF: stock, orders and payments need fresh reads.
 * Node (Vercel, tests) keeps one long-lived Neon pool.
 */
const perRequest = new WeakMap<object, Drizzle>();
function workerDb(cf: CfCtx): Drizzle {
  let d = perRequest.get(cf.ctx);
  if (!d) {
    const hyperdrive = cf.env?.HYPERDRIVE?.connectionString;
    let close: () => Promise<void>;
    if (hyperdrive) {
      const pool = new pg.Pool({ connectionString: hyperdrive, max: 5 });
      pool.on("error", () => undefined); // a request's sockets are cut when it ends
      // Same Drizzle API as the Neon driver; types differ only in the driver marker.
      d = drizzlePg({ client: pool, schema, casing: "snake_case" }) as unknown as Drizzle;
      close = () => pool.end();
    } else {
      const pool = createPool(3);
      pool.on("error", () => undefined);
      d = make(pool);
      close = () => pool.end();
    }
    perRequest.set(cf.ctx, d);
    cf.ctx.waitUntil(new Promise((r) => setTimeout(r, 25_000)).then(() => close().catch(() => undefined)));
  }
  return d;
}

const globalForDb = globalThis as unknown as { mbDb?: Drizzle };
function nodeDb(): Drizzle {
  if (!globalForDb.mbDb) globalForDb.mbDb = make(createPool());
  return globalForDb.mbDb;
}

const current = (): Drizzle => {
  const cf = cfContext();
  return cf?.ctx ? workerDb(cf) : nodeDb();
};

/** Same API everywhere; resolves the right connection on every use. */
export const db = new Proxy({} as Drizzle, {
  get(_t, prop) {
    const d = current();
    const v = Reflect.get(d, prop, d);
    return typeof v === "function" ? v.bind(d) : v;
  },
});
export type DB = Drizzle;
export type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];
