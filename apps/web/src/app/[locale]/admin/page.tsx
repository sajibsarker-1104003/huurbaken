'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';

type Lead = {
  id: string;
  createdAt: string;
  status: 'NEW' | 'CONTACTED' | 'CLOSED';
  name: string;
  email: string;
  phone: string;
  propertyType: string;
  city: string;
  postcode: string;
  units: number;
  currentlyRented: string;
  monthlyRent: number | null;
  message: string | null;
  locale: string;
};

type Stats = {
  total: number;
  last7Days: number;
  byStatus: Record<string, number>;
};

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';
const DEFAULT_KEY = process.env.NEXT_PUBLIC_ADMIN_API_KEY ?? '';

export default function AdminPage() {
  const t = useTranslations('common');
  const [key, setKey] = useState('');
  const [authed, setAuthed] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<string>('');

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('hb_admin_key') : null;
    if (saved) {
      setKey(saved);
      setAuthed(true);
    } else if (DEFAULT_KEY) {
      setKey(DEFAULT_KEY);
    }
  }, []);

  const fetchData = useCallback(async (adminKey: string) => {
    setLoading(true);
    setError('');
    try {
      const headers = { 'X-Admin-Key': adminKey };
      const [listRes, statsRes] = await Promise.all([
        fetch(`${API}/leads${filter ? `?status=${filter}` : ''}`, { headers }),
        fetch(`${API}/leads/stats`, { headers }),
      ]);
      if (!listRes.ok || !statsRes.ok) {
        throw new Error(listRes.status === 401 ? 'Invalid admin key' : 'Failed to load');
      }
      const listData = await listRes.json();
      const statsData = await statsRes.json();
      setLeads(listData.items ?? []);
      setStats(statsData);
      setAuthed(true);
      localStorage.setItem('hb_admin_key', adminKey);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
      setAuthed(false);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    if (authed && key) fetchData(key);
  }, [authed, key, filter, fetchData]);

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`${API}/leads/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Key': key },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Update failed');
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status: status as Lead['status'] } : l)));
      if (stats) {
        // optimistic stats refresh
        fetchData(key);
      }
    } catch {
      setError('Failed to update status');
    }
  };

  const logout = () => {
    localStorage.removeItem('hb_admin_key');
    setAuthed(false);
    setKey('');
    setLeads([]);
    setStats(null);
  };

  if (!authed) {
    return (
      <div className="section">
        <div className="wrap max-w-md">
          <h1 className="mb-2 text-3xl">Admin</h1>
          <p className="mb-6 text-ink-soft">Enter the admin API key to manage leads.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchData(key);
            }}
            className="space-y-4"
          >
            <div>
              <label className="field-label" htmlFor="admin-key">
                Admin Key
              </label>
              <input
                id="admin-key"
                type="password"
                className="field"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="X-Admin-Key value"
                autoComplete="off"
              />
            </div>
            {error && <p className="text-sm text-brick">{error}</p>}
            <button type="submit" className="btn btn-primary w-full" disabled={loading || !key}>
              {loading ? '…' : 'Unlock'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="section !pt-10">
      <div className="wrap">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl">Admin · Leads</h1>
            <p className="text-ink-soft">Manage property owner submissions</p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => fetchData(key)} className="btn btn-ghost-light !min-h-[40px] !px-4 text-sm" disabled={loading}>
              Refresh
            </button>
            <button type="button" onClick={logout} className="btn btn-ghost-light !min-h-[40px] !px-4 text-sm">
              Logout
            </button>
          </div>
        </div>

        {stats && (
          <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Total', value: stats.total },
              { label: 'Last 7 days', value: stats.last7Days },
              { label: 'New', value: stats.byStatus?.NEW ?? 0 },
              { label: 'Contacted', value: stats.byStatus?.CONTACTED ?? 0 },
            ].map((s) => (
              <div key={s.label} className="card !p-4">
                <p className="text-sm text-ink-soft">{s.label}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">{s.value}</p>
              </div>
            ))}
          </div>
        )}

        <div className="mb-4 flex flex-wrap gap-2">
          {['', 'NEW', 'CONTACTED', 'CLOSED'].map((s) => (
            <button
              key={s || 'all'}
              type="button"
              onClick={() => setFilter(s)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                filter === s ? 'bg-beacon text-night' : 'bg-elevated border border-ink-line text-ink hover:border-beacon'
              }`}
            >
              {s || 'All'}
            </button>
          ))}
        </div>

        {error && <p className="mb-4 text-sm text-brick">{error}</p>}

        <div className="overflow-x-auto rounded-2xl border border-ink-line">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-elevated text-ink-soft">
              <tr>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Contact</th>
                <th className="px-4 py-3 font-semibold">Property</th>
                <th className="px-4 py-3 font-semibold">City</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-ink-soft">
                    {loading ? 'Loading…' : 'No leads yet'}
                  </td>
                </tr>
              )}
              {leads.map((lead) => (
                <tr key={lead.id} className="border-t border-ink-line hover:bg-elevated/50">
                  <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 font-medium">{lead.name}</td>
                  <td className="px-4 py-3">
                    <div className="text-xs">{lead.email}</div>
                    <div className="text-xs text-ink-soft">{lead.phone}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="capitalize">{lead.propertyType.toLowerCase()}</span>
                    <span className="text-ink-soft"> · {lead.units}u</span>
                  </td>
                  <td className="px-4 py-3">{lead.city}</td>
                  <td className="px-4 py-3">
                    <select
                      value={lead.status}
                      onChange={(e) => updateStatus(lead.id, e.target.value)}
                      className="rounded-md border border-ink-line bg-surface px-2 py-1 text-sm"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
