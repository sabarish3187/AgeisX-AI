import React, { useState } from 'react';
import { fraudService } from '../services/api';

const normal = {
  amount: 500, avg_transaction_amount: 900, account_age_days: 800,
  transaction_velocity: 0, distance_from_home: 0, failed_login_attempts: 0,
  new_device: false, vpn_usage: false, timestamp: '2026-12-28T14:00:00',
};
const scenarios = [
  { icon: '🛒', name: 'Normal payment', note: '₹500 from a known device', data: normal },
  { icon: '📱', name: 'Unusual payment', note: '₹3,000 from a new device',
    data: { ...normal, amount: 3000, new_device: true } },
  { icon: '🚨', name: 'Simulate attack', note: '₹50,000 at 2 AM using a VPN',
    data: { amount: 50000, avg_transaction_amount: 900, account_age_days: 100,
      transaction_velocity: 6, distance_from_home: 500, failed_login_attempts: 3,
      new_device: true, vpn_usage: true, timestamp: '2026-12-28T02:00:00' } },
];
const styles = {
  ALLOW: { color: '#34d399', icon: '✅', text: 'Payment approved' },
  VERIFY: { color: '#fbbf24', icon: '🔐', text: 'Ask for OTP (simulated)' },
  BLOCK: { color: '#f87171', icon: '⛔', text: 'Payment blocked' },
};

export default function LiveDemo() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const run = async (data) => {
    setResult(null); setError(''); setLoading(true);
    try {
      const res = await fraudService.analyzeTransaction({
        ...data, transaction_id: `DEMO-${Date.now()}`, customer_id: 'C001',
        customer_name: 'Demo Customer', merchant_id: 'M001', payment_method: 'UPI',
      });
      const score = Math.round(res.confidence * 100);
      const decision = score >= 90 ? 'BLOCK'
        : res.is_fraud || res.risk_indicators.length ? 'VERIFY' : 'ALLOW';
      setResult({ ...res, score, decision, amount: data.amount });
    } catch {
      setError('Request failed. Check the backend terminal.');
    }
    setLoading(false);
  };

  const style = result && styles[result.decision];

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-cyan-300">Live Fraud Demo</h1>
        <p className="text-slate-400">Pick a payment and watch AegisX decide.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {scenarios.map((s) => (
          <button key={s.name} disabled={loading} onClick={() => run(s.data)}
            className="text-left p-5 rounded-2xl border border-slate-700 bg-slate-900/70 hover:border-cyan-400 hover:-translate-y-1 transition-all">
            <div className="text-3xl">{s.icon}</div>
            <div className="mt-3 font-semibold">{s.name}</div>
            <div className="text-sm text-slate-400">{s.note}</div>
          </button>
        ))}
      </div>

      {loading && <p className="text-cyan-300 animate-pulse">Analysing payment...</p>}
      {error && <p className="text-red-400">{error}</p>}

      {result && (
        <div className="p-6 rounded-2xl border-2 bg-slate-900/80" style={{ borderColor: style.color }}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-3xl font-bold" style={{ color: style.color }}>
                {style.icon} {result.decision}
              </div>
              <p className="text-slate-300">{style.text}</p>
            </div>
            <div className="text-2xl font-semibold">₹{result.amount.toLocaleString('en-IN')}</div>
          </div>

          <p className="mt-6 text-sm text-slate-400">Model risk score: {result.score}/100</p>
          <div className="h-3 rounded-full bg-slate-700">
            <div className="h-3 rounded-full" style={{ width: `${result.score}%`, background: style.color }} />
          </div>

          <p className="mt-6 mb-2 font-semibold">Why?</p>
          <div className="flex flex-wrap gap-2">
            {(result.risk_indicators.length ? result.risk_indicators : ['No warning signs']).map((r) => (
              <span key={r} className="px-3 py-1 rounded-full bg-slate-800 text-sm">{r}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
