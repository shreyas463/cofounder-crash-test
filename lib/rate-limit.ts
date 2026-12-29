import { sql } from "./db";

export async function overLimit(bucket: string, limit: number, windowSeconds: number): Promise<boolean> {
  const rows = await sql<{ hits: number }>(
    `insert into rate_limits (bucket, hits, reset_at)
     values ($1, 1, now() + ($2::text || ' seconds')::interval)
     on conflict (bucket) do update set
       hits = case when rate_limits.reset_at < now() then 1 else rate_limits.hits + 1 end,
       reset_at = case
         when rate_limits.reset_at < now() then now() + ($2::text || ' seconds')::interval
         else rate_limits.reset_at
       end
     returning hits`,
    [bucket, String(windowSeconds)],
  );
  return (rows[0]?.hits ?? 1) > limit;
}
