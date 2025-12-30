// src/lib/utils.ts
import { kv } from "@vercel/kv";

// 1. Helper to get the "current" time.
// If the test header exists AND we are in test mode, use the header time.
// Otherwise, use real system time.
export function getCurrentTime(headers: Headers): number {
  const isTestMode = process.env.TEST_MODE === "1";
  const testTimeHeader = headers.get("x-test-now-ms");

  if (isTestMode && testTimeHeader) {
    const parsed = parseInt(testTimeHeader, 10);
    if (!isNaN(parsed)) return parsed;
  }
  return Date.now();
}

// 2. Define what a Paste looks like in our database
export interface PasteData {
  content: string;
  ttl_seconds?: number;
  max_views?: number;
  created_at: number;
  expires_at: number | null; // Timestamp when it should die
  views: number;
}