import React from 'react';
import './globals.css';

export const metadata = {
  title: 'Realtime Stock Sentiment',
  description: 'Live sentiment from news headlines for popular tickers',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: 16 }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h1>Realtime Stock Sentiment</h1>
            <nav>
              <a href="/" style={{ marginRight: 12 }}>Dashboard</a>
              <a href="/settings">Settings</a>
            </nav>
          </header>
          <main>{children}</main>
          <footer style={{ marginTop: 24, color: '#666' }}>
            Built with Next.js + Firebase
          </footer>
        </div>
      </body>
    </html>
  );
}