import React, { useState } from 'react';
import { fraudService } from '../services/api';

const normal = {
  amount: 500, avg_transaction_amount: 900, account_age_days: 800,
  transaction_velocity: 0, distance_from_home: 0, failed_login_attempts: 0,
  new_device: false, vpn_usage: false, timestamp: '2026-12-28T14:00:00',
};
const scenarios = {
  'Normal payment': normal,
  'Unusual payment': { ...normal, amount: 3000, new_device: true },
  'Simulate attack': {
    amount: 50000, avg_transaction_amount: 900, account_age_days: 100,
    transaction_velocity: 6, distance_from_home: 500, failed_login_attempts: 3,
    new_device: true, vpn_usage: true, timestamp: '2026-12-28T02:00:00',
  },
};

export default function LiveDemo() {
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');

  const run = async (data) => {
    setResult(null);
    setMessage('Checking...');
    try {
      const res = await fraudService.analyzeTransaction({
        ...data,
        transaction_id: `DEMO-${Date.now()}`,
        customer_id: 'C001',
        customer_name: 'Demo Customer',
        merchant_id: 'M001',
        payment_method: 'UPI',
      });
      const score = Math.round(res.confidence * 100);
      const decision = score >= 90 ? 'BLOCK'
        : res.is_fraud || res.risk_indicators.length > 0 ? 'VERIFY (OTP)'
        : 'ALLOW';
      setResult({ ...res, score, decision, amount: data.amount });
      setMessage('');
    } catch {
      setMessage('Request failed. Check that the backend is running and the API key is correct.');
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Live Fraud Demo</h1>
      <div className="flex flex-wrap gap-3">
        {Object.entries(scenarios).map(([name, data]) => (
          <button key={name} onClick={() => run(data)}
            className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500">
            {name}
          </button>
        ))}
      </div>
      <p>{message}</p>
      {result && (
        <div className="p-4 rounded-lg border border-cyan-500/30 bg-slate-900/70">
          <p>Amount: ₹{result.amount.toLocaleString('en-IN')}</p>
          <p>Model risk score: {result.score}/100</p>
          <p className="text-xl font-bold">Decision: {result.decision}</p>
          <p className="mt-2">Why:</p>
          <ul className="list-disc ml-6">
            {result.risk_indicators.length
              ? result.risk_indicators.map((r) => <li key={r}>{r}</li>)
              : <li>No warning signs</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
