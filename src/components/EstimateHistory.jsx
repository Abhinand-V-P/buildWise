import { useState } from 'react';
import { Card } from './ui.jsx';
import { formatMoney } from '../lib/estimator';

export default function EstimateHistory({ history, onOpen, onDelete, onClearAll, onSaveCurrent, canSave }) {
  const [name, setName] = useState('');
  const [compareA, setCompareA] = useState(null);
  const [compareB, setCompareB] = useState(null);

  const a = history.find((h) => h.id === compareA);
  const b = history.find((h) => h.id === compareB);

  return (
    <div className="container">
      <h1>Estimate History</h1>
      <p className="subtitle">
        Estimates you save are kept only in this browser's local storage on this device. Nothing is uploaded to any
        server.
      </p>

      {canSave && (
        <Card>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name this estimate (e.g. 2BHK Mysuru — May rates)"
              style={{ flex: 1, minWidth: 220, border: '1px solid #cbd5e1', borderRadius: 8, padding: '9px 12px', font: 'inherit' }}
            />
            <button className="btn btn-primary" onClick={() => { onSaveCurrent(name || `Estimate ${new Date().toLocaleDateString()}`); setName(''); }}>
              Save Current Estimate
            </button>
          </div>
        </Card>
      )}

      {history.length >= 2 && (
        <Card>
          <h2>Compare Two Estimates</h2>
          <div className="form-grid">
            {[['A', compareA, setCompareA], ['B', compareB, setCompareB]].map(([slot, val, set]) => (
              <div className="field" key={slot}>
                <label>Estimate {slot}</label>
                <select value={val ?? ''} onChange={(e) => set(e.target.value || null)}>
                  <option value="">— choose —</option>
                  {history.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          {a && b && (
            <div className="table-wrap mt-16">
              <table>
                <tbody>
                  <tr>
                    <td>Total Cost</td>
                    <td className="num">{formatMoney(a.result.totalCost)}</td>
                    <td className="num">{formatMoney(b.result.totalCost)}</td>
                    <td className="num" style={{ color: b.result.totalCost - a.result.totalCost >= 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 700 }}>
                      {b.result.totalCost - a.result.totalCost >= 0 ? '+' : '−'}
                      {formatMoney(Math.abs(b.result.totalCost - a.result.totalCost))}
                    </td>
                  </tr>
                  <tr>
                    <td>Duration</td>
                    <td className="num">{a.result.totalDurationDays} days</td>
                    <td className="num">{b.result.totalDurationDays} days</td>
                    <td className="num" style={{ fontWeight: 700 }}>
                      {b.result.totalDurationDays - a.result.totalDurationDays >= 0 ? '+' : '−'}
                      {Math.abs(b.result.totalDurationDays - a.result.totalDurationDays)} d
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {history.length === 0 ? (
        <Card>
          <div className="empty-state">
            <h2 className="mb-0">No saved estimates yet</h2>
            <p>Calculate an estimate, then save it here to compare later.</p>
          </div>
        </Card>
      ) : (
        <div className="history-grid">
          {history.map((h) => (
            <div key={h.id} className="history-card">
              <div className="top">
                <div>
                  <strong>{h.name}</strong>
                  <p className="date">{new Date(h.savedAt).toLocaleString()}</p>
                </div>
                <button
                  className="icon-btn"
                  title="Delete"
                  onClick={() => {
                    if (window.confirm('Delete this saved estimate? This cannot be undone.')) onDelete(h.id);
                  }}
                >
                  ✕
                </button>
              </div>
              <div>
                <p className="cost">{formatMoney(h.result.totalCost)}</p>
                <p className="date">
                  {h.result.totalDurationDays} days · {h.input.location.city || 'Location not set'}
                </p>
              </div>
              <div className="history-actions">
                <button className="btn btn-dark btn-small" style={{ flex: 1 }} onClick={() => onOpen(h)}>
                  Open
                </button>
                <button
                  className={`btn btn-small ${compareA === h.id ? 'btn-dark' : 'btn-outline'}`}
                  onClick={() => setCompareA(compareA === h.id ? null : h.id)}
                >
                  A
                </button>
                <button
                  className={`btn btn-small ${compareB === h.id ? 'btn-dark' : 'btn-outline'}`}
                  onClick={() => setCompareB(compareB === h.id ? null : h.id)}
                >
                  B
                </button>
              </div>
            </div>
          ))}
          <button
            className="btn btn-danger-outline"
            style={{ minHeight: 140 }}
            onClick={() => {
              if (window.confirm('Clear ALL saved estimates? This cannot be undone.')) onClearAll();
            }}
          >
            Clear All History
          </button>
        </div>
      )}
    </div>
  );
}
