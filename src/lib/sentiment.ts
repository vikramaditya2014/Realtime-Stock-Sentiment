import Sentiment from 'sentiment';

const sentiment = new Sentiment();

export type Headline = {
  title: string;
  source?: string;
  url?: string;
  publishedAt?: string;
};

export type ScoredHeadline = Headline & {
  score: number; // -1 to 1 normalized
  comparative: number; // from library
};

export function scoreHeadline(h: Headline): ScoredHeadline {
  const result = sentiment.analyze(h.title || '');
  // Normalize to -1..1 (comparative already divided by tokens)
  let comparative = result.comparative || 0;
  // Clamp
  if (comparative > 1) comparative = 1;
  if (comparative < -1) comparative = -1;
  return {
    ...h,
    score: comparative,
    comparative,
  };
}

export function aggregateScore(items: ScoredHeadline[]): number {
  if (!items.length) return 0;
  const sum = items.reduce((acc, i) => acc + i.score, 0);
  return Number((sum / items.length).toFixed(3));
}