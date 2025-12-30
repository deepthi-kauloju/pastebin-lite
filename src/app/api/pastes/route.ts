import { NextRequest, NextResponse } from 'next/server';
import { kv } from '@vercel/kv';
import { nanoid } from 'nanoid';
import { PasteData } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // --- VALIDATION RULES ---
    if (!body.content || typeof body.content !== 'string' || body.content.length === 0) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    if (body.ttl_seconds !== undefined) {
      if (!Number.isInteger(body.ttl_seconds) || body.ttl_seconds < 1) {
        return NextResponse.json({ error: 'Invalid ttl_seconds' }, { status: 400 });
      }
    }

    if (body.max_views !== undefined) {
      if (!Number.isInteger(body.max_views) || body.max_views < 1) {
        return NextResponse.json({ error: 'Invalid max_views' }, { status: 400 });
      }
    }

    // --- CREATION LOGIC ---
    const id = nanoid(8); // Generate short ID like "u9_aZ2k1"
    const now = Date.now();

    const newPaste: PasteData = {
      content: body.content,
      ttl_seconds: body.ttl_seconds,
      max_views: body.max_views,
      created_at: now,
      expires_at: body.ttl_seconds ? now + (body.ttl_seconds * 1000) : null,
      views: 0,
    };

    // Save to Redis (Vercel KV)
    // We keep the data slightly longer (24h) in DB than strict logic requires, just to be safe.
    const opts: any = {};
    if (body.ttl_seconds) {
      opts.ex = body.ttl_seconds + 86400; 
    }
    
    await kv.set(`paste:${id}`, newPaste, opts);

    // Build the URL dynamically
    const host = req.headers.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';

    return NextResponse.json({
      id: id,
      url: `${protocol}://${host}/p/${id}`
    }, { status: 201 });

  } catch (err) {
    return NextResponse.json({ error: 'Bad Request' }, { status: 400 });
  }
}