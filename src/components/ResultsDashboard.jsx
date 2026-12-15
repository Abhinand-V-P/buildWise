import { useMemo } from 'react';
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, Legend, LinearScale, Tooltip } from 'chart.js';
import { Bar, Doughnut, Pie } from 'react-chartjs-2';
import { Card, StatCard, WarningBox } from './ui.jsx';
import { BUILDING_TYPE_LABEL, formatMoney, QUALITY_LABEL } from '../lib/estimator';

ChartJS.register(ArcElement, BarElement, CategoryScale, Legend, LinearScale, Tooltip);

const moneyTick = (v) => {
  const n = Number(v);
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}k`;
  return `₹${n}`;
};

export default function ResultsDashboard({ input, result, onDownloadPdf }) {
  const serviceTotal = result.serviceCosts.reduce((s, x) => s + x.cost, 0);

  const pieData = useMemo(
    () => ({
      labels: ['Materials', 'Labour', 'Other Expenses'],
      datasets: [
        {
          data: [result.totalMaterialCost + serviceTotal, result.totalLabourCost, result.totalOtherCost],
          backgroundColor: ['#0f2444', '#f59e0b', '#94a3b8'],
          borderWidth: 2,
          borderColor: '#fff',
        },
      ],
    }),
    [result, serviceTotal],
  );

  const doughnutData = useMemo(
    () => ({
      labels: result.materialCosts.map((m) => m.label),
      datasets: [
        {
          data: result.materialCosts.map((m) => m.cost),
          backgroundColor: ['#0f2444', '#33507e', '#f59e0b', '#fbbf24', '#94a3b8', '#cbd5e1', '#1e3a5f', '#64748b'],
          borderWidth: 2,
          borderColor: '#fff',
        },
      ],
    }),
    [result],
  );

  const stageBarData = useMemo(
    () => ({
      labels: result.stageResults.map((s) => `${s.index + 1}. ${s.name}`),
      datasets: [
        { label: 'Stage Cost', data: result.stageResults.map((s) => s.total), backgroundColor: '#f59e0b', borderRadius: 6 },
      ],
    }),
    [result],
  );

  if (result.totalCost <= 0) {
    return (
      <div className="empty-state">
        <h1>No estimate yet</h1>
        <p>Fill in the Estimate Project form and press Calculate to see your results dashboard.</p>
      </div>
    );
  }

  return (
    <div className="container">
      <WarningBox items={result.missingInputs} />

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1>Results Dashboard</h1>
          <p className="subtitle">
            {input.location.city ? `${input.location.city}, ${input.location.state || input.location.country}` : 'Your project'} ·{' '}
            {BUILDING_TYPE_LABEL[input.building.buildingType]} · {QUALITY_LABEL[input.specs.quality]} ·{' '}
            {result.totalArea.toLocaleString('en-IN')} sq ft · rates as of {input.materials.ratesAsOf}
          </p>
        </div>
        <button className="btn btn-dark" onClick={onDownloadPdf}>
          Download PDF Report
        </button>
      </div>

      <div className="stats-grid mt-16">
        <StatCard accent label="Total Estimated Cost" value={formatMoney(result.totalCost)} sub={`incl. ${result.contingencyPct}% contingency`} />
        <StatCard accent label="Estimated Completion" value={`${result.totalDurationDays} days`} sub={`≈ ${result.totalDurationMonths} months`} />
        <StatCard label="Total Material Cost" value={formatMoney(result.totalMaterialCost)} />
        <StatCard label="Total Labour Cost" value={formatMoney(result.totalLabourCost)} />
        <StatCard label="Total Other Expenses" value={formatMoney(result.totalOtherCost)} />
        <StatCard label="Contingency" value={formatMoney(result.contingencyAmount)} sub={`${result.contingencyPct}% of subtotal`} />
        <StatCard label="Subtotal (before contingency)" value={formatMoney(result.subtotal)} />
        <StatCard label="Cement / Steel" value={`${Math.round(result.quantities[0].quantity)} bags / ${(result.quantities[1].quantity / 1000).toFixed(1)} t`} />
      </div>

      <Card>
        <h2>Material Quantities</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Material</th>
                <th className="num">Quantity</th>
                <th>Unit</th>
                <th>Source</th>
                <th>Assumption Used</th>
              </tr>
            </thead>
            <tbody>
              {result.quantities.map((q) => (
                <tr key={q.key}>
                  <td>{q.label}</td>
                  <td className="num">{q.quantity >= 100 ? Math.round(q.quantity).toLocaleString('en-IN') : q.quantity.toFixed(1)}</td>
                  <td>{q.unit}</td>
                  <td>
                    <span className={`tag ${q.source === 'manual' ? 'manual' : 'coefficient'}`}>
                      {q.source === 'manual' ? 'Manual / BOQ' : 'Coefficient'}
                    </span>
                  </td>
                  <td className="section-note">{q.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="section-note">
          These are planning approximations, not engineering-certified quantities. Verify with a qualified engineer
          before procurement.
        </p>
      </Card>

      <div className="charts-grid">
        <Card>
          <h2>Cost Split</h2>
          <div className="chart-box">
            <Pie data={pieData} />
          </div>
        </Card>
        <Card>
          <h2>Cost Distribution by Material</h2>
          <div className="chart-box">
            <Doughnut data={doughnutData} />
          </div>
        </Card>
      </div>

      <Card>
        <h2>Material-wise Cost Breakdown</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th className="num">Cost</th>
              </tr>
            </thead>
            <tbody>
              {[
                ...result.materialCosts,
                ...result.serviceCosts.map((s) => ({ key: s.label, label: s.label, cost: s.cost })),
                ...result.otherCosts,
              ].map((row) => (
                <tr key={row.key}>
                  <td>{row.label}</td>
                  <td className="num">{formatMoney(row.cost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="section-note">
          Painting, electrical and plumbing basis: {result.serviceCosts.map((s) => `${s.label} — ${s.basis}`).join('; ')}. Each trade is counted once.
        </p>
      </Card>

      <Card>
        <h2>Labour Breakdown</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Trade</th>
                <th className="num">Worker-Days</th>
                <th className="num">Cost</th>
              </tr>
            </thead>
            <tbody>
              {result.labourBreakdown.map((l) => (
                <tr key={l.label}>
                  <td>{l.label}</td>
                  <td className="num">{Math.round(l.workerDays).toLocaleString('en-IN')}</td>
                  <td className="num">{formatMoney(l.cost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="section-note">Worker-days are indicative (cost ÷ wage) and depend on crew size and working days entered.</p>
      </Card>

      <Card>
        <h2>Stage-wise Cost &amp; Duration</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Stage</th>
                <th className="num">Materials</th>
                <th className="num">Labour</th>
                <th className="num">Other</th>
                <th className="num">Total</th>
                <th className="num">Duration</th>
                <th className="num">% of Cost</th>
              </tr>
            </thead>
            <tbody>
              {result.stageResults.map((s) => (
                <tr key={s.name}>
                  <td>
                    {s.index + 1}. {s.name} {s.canOverlap && <em className="section-note">(can overlap)</em>}
                  </td>
                  <td className="num">{formatMoney(s.materialCost)}</td>
                  <td className="num">{formatMoney(s.labourCost)}</td>
                  <td className="num">{formatMoney(s.otherCost)}</td>
                  <td className="num">{formatMoney(s.total)}</td>
                  <td className="num">{s.durationDays} d</td>
                  <td className="num">{s.pctOfTotal.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                <td className="num">{formatMoney(result.totalStageCost)}</td>
                <td className="num">{result.totalDurationDays} d</td>
                <td className="num" colSpan={4}>100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="chart-box mt-16" style={{ maxWidth: '100%' }}>
          <Bar
            data={stageBarData}
            options={{
              plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => moneyTick(c.parsed.y ?? 0) } } },
              scales: { y: { ticks: { callback: moneyTick } } },
            }}
          />
        </div>
      </Card>

      <Card>
        <h2>Construction Timeline</h2>
        <p className="section-note" style={{ marginBottom: 12 }}>
          Overlapping activities run in parallel — total time is shorter than the sum of all stage durations.
        </p>
        {result.schedule.map((s) => {
          const left = ((s.startDay - 1) / result.totalDurationDays) * 100;
          const width = ((s.endDay - s.startDay + 1) / result.totalDurationDays) * 100;
          return (
            <div key={s.name} className="timeline-row">
              <span className="timeline-name">{s.name}</span>
              <div className="timeline-track">
                <div
                  className="timeline-bar"
                  style={{ left: `${left}%`, width: `${Math.max(width, 2)}%` }}
                  title={`Day ${s.startDay}–${s.endDay}`}
                >
                  {s.endDay - s.startDay + 1}d
                </div>
              </div>
              <span className="timeline-days">
                Day {s.startDay}–{s.endDay}
              </span>
            </div>
          );
        })}
        <p className="section-note">
          Total: <strong>{result.totalDurationDays} days</strong> (≈ {result.totalDurationWeeks} weeks /{' '}
          {result.totalDurationMonths} months). Actual duration depends on weather, labour availability, site
          conditions, design changes and material delivery.
        </p>
      </Card>

      <Card>
        <h2>Budget Comparison</h2>
        <div className="features">
          {result.budgetOptions.map((o) => (
            <div key={o.tier} className={`feature ${o.tier === input.specs.quality ? 'active' : ''}`}
              style={o.tier === input.specs.quality ? { borderColor: 'var(--amber)', background: '#fffbeb' } : {}}>
              <h3>{o.name}</h3>
              <p className="cost" style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy)' }}>{formatMoney(o.totalCost)}</p>
              <p className="section-note">
                Materials {formatMoney(o.materialCost)} · Labour {formatMoney(o.labourCost)} · {o.durationDays} days
              </p>
              <p className="section-note">{o.notes}</p>
            </div>
          ))}
        </div>
        <div className="chart-box mt-16" style={{ maxWidth: '100%' }}>
          <Bar
            data={{
              labels: result.budgetOptions.map((o) => o.name),
              datasets: [
                { label: 'Materials', data: result.budgetOptions.map((o) => o.materialCost), backgroundColor: '#0f2444', borderRadius: 6 },
                { label: 'Labour', data: result.budgetOptions.map((o) => o.labourCost), backgroundColor: '#f59e0b', borderRadius: 6 },
              ],
            }}
            options={{
              plugins: { tooltip: { callbacks: { label: (c) => moneyTick(c.parsed.y ?? 0) } } },
              scales: {
                x: { stacked: true },
                y: { stacked: true, ticks: { callback: moneyTick } },
              },
            }}
          />
        </div>
      </Card>

      <p className="disclaimer">
        BuildWise provides preliminary construction cost and duration estimates based on user-provided rates,
        quantities, and configurable assumptions. Actual construction costs and timelines may vary depending on
        structural design, soil conditions, local regulations, labour availability, material prices, weather, and
        site conditions. This estimate is not a professional engineering quotation or substitute for advice from a
        qualified architect, civil engineer, or contractor.
      </p>
    </div>
  );
}
