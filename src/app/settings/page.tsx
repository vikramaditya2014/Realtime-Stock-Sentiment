"use client";
import React from 'react';

export default function SettingsPage() {
  return (
    <div className="card">
      <h2>Settings</h2>
      <p>In this minimal version, settings are limited to editing tickers on the dashboard. You can extend this page to store user preferences in Firestore.</p>
      <ul>
        <li>Add personalized watchlists</li>
        <li>Change refresh interval</li>
        <li>Pick sentiment model</li>
      </ul>
    </div>
  );
}