import 'server-only';
import { fileCommerce } from './file-store';
import { memoryCommerce } from './memory-store';
import type { CommerceAdapter } from './types';

/**
 * Single entry point for server-side commerce.
 *
 * Drivers:
 *  - COMMERCE_DRIVER=file    local JSON store in .data (default outside Vercel).
 *  - COMMERCE_DRIVER=memory  in-memory demo store for serverless/read-only hosting
 *                            (selected automatically on Vercel when COMMERCE_DRIVER is unset).
 *  - COMMERCE_DRIVER=supabase  production roadmap: implement SupabaseOrderRepository /
 *    SupabaseMessageRepository against supabase/schema.sql.
 *
 * Payments: DemoPaymentProvider makes no network calls. Auth: checkout is guest-only by design.
 */
export function getCommerce(): CommerceAdapter {
  const driver = process.env.COMMERCE_DRIVER ?? (process.env.VERCEL ? 'memory' : 'file');
  if (driver === 'memory') return memoryCommerce;
  if (driver === 'file') return fileCommerce;
  console.warn(`[commerce] Unknown COMMERCE_DRIVER="${driver}", falling back to file store.`);
  return fileCommerce;
}
