import React, { useState } from 'react';
import axios from 'axios';
import { fraudService } from '../services/api';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  headers: { 'X-API-Key': import.meta.env.VITE_API_KEY },
});
const button = 'px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500';

export default function Investigate() {
  const [rings, setRings] = useState([]);
  const [report, setReport] = useState(null);
  const [message, setMessage] = useState('');

  const run = async (task) => {
    setMessage('Working...');
    try {
      await task();
      setMessage('');
    } catch {
      setMessage('Request failed. Check the backend terminal.');
    }
  };

  const loadRings = async () => setRings((await api.get('/fraud/rings')).data);

  // Three different customers paying from the same device
  const simulateRing = async () => {
    for (const n of [1, 2, 3]) {
      await fraudService.analyzeTransaction({
        transaction_id: `RING-${Date.now()}-${n}`, customer_id: `C10${n}`,
        customer_name: `Demo ${n}`, merchant_id: 'M001', payment_method: 'UPI',
        amount: 50000, avg_transaction_amount: 900, account_age_days: 100,
        transaction_velocity: 6, distance_from_home: 500, failed_login_attempts: 3,
        new_device: true, vpn_usage: true, timestamp: '2026-12-28T02:00:00',
        device_id: 'DEVICE-999',
      });
    }
    await loadRings();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Investigation</h1>
      <div className="flex flex-wrap gap-3">
        <button className={button} onClick={() => run(simulateRing)}>Simulate fraud ring</button>
        <button className={button} onClick={() => run(loadRings)}>Show rings</button>
        <button className={button}
          onClick={() => run(async () => setReport((await api.get('/fraud/summary')).data))}>
          Summarise latest case
        </button>
      </div>
      <p>{message}</p>
      {rings.map((ring) => {
        const gap = 600 / ring.accounts.length;
        return (
          <svg key={ring.shared} viewBox="0 0 600 220" className="w-full max-w-2xl">
            {ring.accounts.map((account, i) => (
              <g key={account}>
                <line x1="300" y1="50" x2={gap * (i + 0.5)} y2="175" stroke="#22d3ee" />
                <circle cx={gap * (i + 0.5)} cy="175" r="28" fill="#0e7490" />
                <text x={gap * (i + 0.5)} y="180" textAnchor="middle" fill="white" fontSize="12">{account}</text>
              </g>
            ))}
            <rect x="200" y="20" width="200" height="40" rx="8" fill="#b91c1c" />
            <text x="300" y="45" textAnchor="middle" fill="white" fontSize="14">{ring.shared}</text>
          </svg>
        );
      })}
      {report && (
        <div className="p-4 rounded-lg border border-cyan-500/30 bg-slate-900/70">
          <p className="font-bold">Case report ({report.source})</p>
          <p>{report.summary}</p>
        </div>
      )}
    </div>
  );
}
