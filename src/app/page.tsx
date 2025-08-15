"use client";
import React, { useEffect, useMemo, useState } from 'react';
import { initFirebase, watchAuth, googleSignIn, logout } from '@/lib/firebase';
import { scoreHeadline, aggregateScore, ScoredHeadline, Headline } from '@/lib/sentiment';

const DEFAULT_TICKERS = ['AAPL', 'MSFT', 'TSLA', 'AMZN', 'GOOGL'];

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [tickers, setTickers] = useState<string[]>(DEFAULT_TICKERS);
  const [data, setData] = useState<Record<string, ScoredHeadline[]>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasFirebase = Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID
  );

  // Initialize Firebase from environment (injected via Next.js runtime env)
  useEffect(() => {
    const cfg = {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
    };
    try { initFirebase(cfg as any); } catch {}
    let unsub = () => {};
    if (hasFirebase) {
      unsub = watchAuth(setUser);
    }
    return () => unsub();
  }, [hasFirebase]);

  async function fetchTickerNews(ticker: string): Promise<Headline[]> {
    const res = await fetch(`/api/news?ticker=${encodeURIComponent(ticker)}`);
    if (!res.ok) throw new Error(`Failed to fetch news for ${ticker}`);
    const json = await res.json();
    return json.items as Headline[];
  }

  async function refresh() {
    setLoading(true); setError(null);
    try {
      const entries = await Promise.all(
        tickers.map(async (t) => {
          const items = await fetchTickerNews(t);
          const scored = items.map(scoreHeadline);
          return [t, scored] as const;
        })
      );
      setData(Object.fromEntries(entries));
    } catch (e: any) {
      setError(e.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, [tickers.join(',')]);

  const overall = useMemo(() => {
    const all = Object.values(data).flat();
    return aggregateScore(all);
  }, [data]);

  return (
    <div className="grid">
      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>Market Sentiment</h2>
            <div className="badge">Overall: {overall > 0 ? <span className="score-pos">{overall}</span> : <span className="score-neg">{overall}</span>}</div>
          </div>
          <div>
            {hasFirebase ? (
              user ? (
                <>
                  <span style={{ marginRight: 12 }}>Hi, {user.displayName || user.email}</span>
                  <button className="btn secondary" onClick={() => logout()}>Logout</button>
                </>
              ) : (
                <button className="btn" onClick={() => googleSignIn()}>Sign in with Google</button>
              )
            ) : (
              <span style={{ color: '#9ab' }}>Auth disabled (missing Firebase env)</span>
            )}
          </div>
        </div>
      </div>

      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <TickerEditor value={tickers} onChange={setTickers} onRefresh={refresh} loading={loading} />
        {error && <div style={{ color: '#ff7979', marginTop: 8 }}>{error}</div>}
      </div>

      {tickers.map((t) => (
        <TickerCard key={t} ticker={t} items={data[t] || []} />
      ))}
    </div>
  );
}

function TickerEditor({ value, onChange, onRefresh, loading }: { value: string[]; onChange: (v: string[]) => void; onRefresh: () => void; loading: boolean }) {
  const [text, setText] = useState(value.join(','));
  return (
    <div>
      <h3>Watchlist</h3>
      <div style={{ display: 'flex', gap: 8 }}>
        <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Comma-separated tickers (AAPL,MSFT,TSLA)" style={{ flex: 1 }} />
        <button className="btn secondary" onClick={() => onChange(text.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean))}>Apply</button>
        <button className="btn" onClick={onRefresh} disabled={loading}>{loading ? 'Refreshing...' : 'Refresh'}</button>
      </div>
    </div>
  );
}

function TickerCard({ ticker, items }: { ticker: string; items: ScoredHeadline[] }) {
  const score = aggregateScore(items);
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3>{ticker}</h3>
        <div className="badge">Score: {score > 0 ? <span className="score-pos">{score}</span> : <span className="score-neg">{score}</span>}</div>
      </div>
      <ul style={{ listStyle: 'none', padding: 0, marginTop: 8 }}>
        {items.slice(0, 6).map((item, idx) => (
          <li key={idx} style={{ marginBottom: 8 }}>
            <a href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
            {item.source && <span style={{ marginLeft: 8, color: '#9ab' }}>({item.source})</span>}
          </li>
        ))}
        {!items.length && <li>No recent headlines found.</li>}
      </ul>
    </div>
  );
}