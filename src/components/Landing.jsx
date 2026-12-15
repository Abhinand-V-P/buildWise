import { Card } from './ui.jsx';

const FEATURES = [
  { title: 'Construction Cost Estimation', desc: 'Estimate the full cost of your residential project from area, specifications and local rates you enter.' },
  { title: 'Material Quantity Calculator', desc: 'Get approximate cement, steel, sand, brick, aggregate, tile and paint quantities with editable assumptions.' },
  { title: 'Labour Cost Calculator', desc: 'Enter local wages for masons, helpers, carpenters, electricians, plumbers and painters.' },
  { title: 'Construction Timeline Estimator', desc: 'See stage-wise durations, overlapping activities and the total completion window.' },
  { title: 'Budget Comparison', desc: 'Compare Economical, Standard and Premium builds side by side and switch the active estimate.' },
  { title: 'What-if Analysis', desc: 'Change area, rates, wages or quality and instantly see the effect on cost and duration.' },
  { title: 'Downloadable PDF Reports', desc: 'Export a professional PDF report with the full breakdown, assumptions and disclaimers.' },
];

export default function Landing({ onStart }) {
  return (
    <div>
      <section className="hero">
        <div className="hero-inner">
          <span className="hero-kicker">Construction Cost &amp; Time Estimator</span>
          <h1>
            Plan Smart. Build Better. <span>Estimate with Confidence.</span>
          </h1>
          <p>
            BuildWise helps homeowners and builders estimate residential construction costs, calculate material
            requirements, compare budgets, and plan construction timelines with ease.
          </p>
          <button className="btn btn-primary" onClick={onStart}>
            Calculate Your Construction Cost
          </button>
          <p className="section-note" style={{ color: 'var(--navy-soft)' }}>
            Runs entirely in your browser — your rates and estimates never leave this device.
          </p>
        </div>
      </section>

      <div className="container">
        <h1>Everything you need to plan a residential build</h1>
        <p className="subtitle">Seven tools in one clean dashboard, all computed locally.</p>
        <div className="features mt-16">
          {FEATURES.map((f) => (
            <div key={f.title} className="feature">
              <div className="feature-icon" aria-hidden="true">
                ▣
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
