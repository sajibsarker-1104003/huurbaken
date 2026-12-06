'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

const modes = [
  { id: 'light', label: 'Light', icon: '☀️' },
  { id: 'dark', label: 'Dark', icon: '🌙' },
  { id: 'system', label: 'Auto', icon: '💻' },
] as const;

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className={`inline-flex h-9 items-center gap-0.5 rounded-full border border-white/20 bg-white/5 p-0.5 ${className}`} aria-hidden>
        <span className="h-8 w-8" />
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-0.5 rounded-full border border-white/20 bg-white/5 p-0.5 ${className}`}
      role="group"
      aria-label="Theme"
    >
      {modes.map((m) => (
        <button
          key={m.id}
          type="button"
          onClick={() => setTheme(m.id)}
          className={`flex h-8 w-8 items-center justify-center rounded-full text-sm transition-all ${
            theme === m.id
              ? 'bg-beacon text-night shadow-sm'
              : 'text-white/70 hover:bg-white/10 hover:text-white'
          }`}
          aria-label={m.label}
          aria-pressed={theme === m.id}
          title={m.label}
        >
          <span aria-hidden>{m.icon}</span>
        </button>
      ))}
    </div>
  );
}
