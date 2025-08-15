import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const ticker = (searchParams.get('ticker') || '').toUpperCase().trim();
  if (!ticker) {
    return NextResponse.json({ error: 'ticker is required' }, { status: 400 });
  }

  const apiKey = process.env.NEWSAPI_KEY;
  if (!apiKey) {
    // Dev fallback when NEWSAPI_KEY is not set: return mock headlines so the UI works locally.
    const now = new Date().toISOString();
    return NextResponse.json({
      items: [
        { title: `${ticker} rallies after analyst upgrade`, source: 'MockNews', url: '#', publishedAt: now },
        { title: `${ticker} faces regulatory scrutiny`, source: 'MockNews', url: '#', publishedAt: now },
        { title: `Market mixed while ${ticker} outperforms peers`, source: 'MockNews', url: '#', publishedAt: now },
      ],
    });
  }

  try {
    const url = new URL('https://newsapi.org/v2/everything');
    // Simple query: prefer ticker symbol; you can extend to company name mapping later
    url.searchParams.set('q', ticker);
    url.searchParams.set('language', 'en');
    url.searchParams.set('sortBy', 'publishedAt');
    url.searchParams.set('pageSize', '10');

    const resp = await fetch(url.toString(), {
      headers: { 'X-Api-Key': apiKey },
      // Cache on the server for 60s to avoid rate limits; client can still poll every minute
      next: { revalidate: 60 },
    });

    if (!resp.ok) {
      const text = await resp.text();
      return NextResponse.json({ error: `Upstream error ${resp.status}: ${text}` }, { status: 502 });
    }

    const json = await resp.json();
    const items = (json.articles || []).map((a: any) => ({
      title: a.title,
      source: a.source?.name,
      url: a.url,
      publishedAt: a.publishedAt,
    }));

    return NextResponse.json({ items });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch news' }, { status: 500 });
  }
}