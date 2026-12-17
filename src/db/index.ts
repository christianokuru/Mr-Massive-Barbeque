import "server-only";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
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
type CfCtx = { ctx: { waitUntil(p: Promise<unknown>): void } };
const cfContext = () => (globalThis as Record<symbol, CfCtx | undefined>)[Symbol.for("__cloudflare-context__")];

/**
 * Workers can't share a socket between requests ("Network connection lost" /
 * hung requests), so each request gets its own small pool, closed when the
 * request finishes. Node keeps one long-lived pool.
 */
const perRequest = new WeakMap<object, Drizzle>();
function workerDb(cf: CfCtx): Drizzle {
  let d = perRequest.get(cf.ctx);
  if (!d) {
    const pool = createPool(3);
    // Workers cut a request's sockets when it ends; don't let that crash the isolate.
    pool.on("error", () => undefined);
    d = make(pool);
    perRequest.set(cf.ctx, d);
    cf.ctx.waitUntil(new Promise((r) => setTimeout(r, 25_000)).then(() => pool.end().catch(() => undefined)));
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
