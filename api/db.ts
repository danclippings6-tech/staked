import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getDb } from "../lib/mongodb";

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  try {
    const db = await getDb();
    const result = await db.command({ ping: 1 });
    res.status(200).json({
      ok: true,
      database: db.databaseName,
      ping: result.ok === 1,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Database connection failed";
    res.status(503).json({ ok: false, error: message });
  }
}