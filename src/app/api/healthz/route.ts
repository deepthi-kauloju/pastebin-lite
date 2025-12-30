import { NextResponse } from 'next/server';
import { kv } from '@vercel/kv';

export async function GET() {
  try {
    // Try to talk to the database to ensure we are truly "healthy"
    await kv.ping();
    return NextResponse.json({ ok: true });
  } catch (error) {
    // If database fails, return 500 error
    console.error(error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}