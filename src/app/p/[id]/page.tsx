import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { kv } from '@vercel/kv';
import { PasteData, getCurrentTime } from '@/lib/utils';

// We disable caching for this page so the view count always updates
export const dynamic = 'force-dynamic';

// Next.js 15 requires params to be a Promise
export default async function PastePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const key = `paste:${id}`;
  const headerList = await headers();

  // 1. Fetch from DB
  const paste = await kv.get<PasteData>(key);

  // 2. Exact same checks as the API
  if (!paste) return notFound();

  const now = getCurrentTime(headerList);
  
  // Check Time Expiry
  if (paste.expires_at && now > paste.expires_at) return notFound();
  
  // Check View Limit
  if (paste.max_views && paste.views >= paste.max_views) return notFound();

  // 3. Increment View
  // We increment in memory first to show the user the correct remaining count
  paste.views += 1;
  // Then we save to DB
  await kv.set(key, paste, { keepTtl: true }); // 'kpat' preserves the TTL on the key

  // 4. Render HTML
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-2xl border border-gray-200">
        <h1 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2">Paste Content</h1>
        
        <div className="bg-gray-100 p-6 rounded-md border border-gray-300 overflow-x-auto">
            <pre className="text-sm font-mono whitespace-pre-wrap break-words text-gray-900">
                {paste.content}
            </pre>
        </div>
        
        <div className="mt-6 text-sm text-gray-500 flex flex-col sm:flex-row justify-between gap-2">
            <span>Paste ID: <span className="font-mono text-gray-700">{id}</span></span>
            
            <div className="flex gap-4">
                {paste.expires_at && (
                    <span>Expires: {new Date(paste.expires_at).toLocaleString()}</span>
                )}
                {paste.max_views && (
                    <span className="font-semibold text-blue-600">
                        Views remaining: {paste.max_views - paste.views}
                    </span>
                )}
            </div>
        </div>
      </div>
    </div>
  );
}