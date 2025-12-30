import { NextRequest, NextResponse } from 'next/server';
import { kv } from '@vercel/kv';
import { PasteData, getCurrentTime } from '@/lib/utils';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> } // Updated for Next.js 15
) {
  const { id } = await params; 
  const key = `paste:${id}`;

  // 1. Fetch from DB
  const paste = await kv.get<PasteData>(key);

  if (!paste) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  // 2. Check Time Expiry
  const now = getCurrentTime(req.headers);
  if (paste.expires_at && now > paste.expires_at) {
    return NextResponse.json({ error: 'Expired' }, { status: 404 });
  }

  // 3. Check View Limit
  if (paste.max_views && paste.views >= paste.max_views) {
    return NextResponse.json({ error: 'View limit exceeded' }, { status: 404 });
  }

  // 4. Increment View Count
  paste.views += 1;
  // Save updated count to Redis, keeping the existing TTL
  await kv.set(key, paste, { keepTtl: true }); 

  // 5. Return Response
  return NextResponse.json({
    content: paste.content,
    remaining_views: paste.max_views ? paste.max_views - paste.views : null,
    expires_at: paste.expires_at ? new Date(paste.expires_at).toISOString() : null,
  });
}