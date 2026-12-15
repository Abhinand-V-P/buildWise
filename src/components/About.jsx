import { Card } from './ui.jsx';

export default function About() {
  return (
    <div className="container">
      <h1>About BuildWise</h1>
      <p className="subtitle">A transparent, browser-based construction planning tool.</p>

      <Card>
        <h2>What BuildWise does</h2>
        <p className="section-note">
          BuildWise helps homeowners and builders estimate residential construction costs, material requirements,
          and timelines. Every calculation runs entirely in your browser — there is no backend, no account, and no
          data ever leaves your device. Saved estimates live in your browser's local storage only.
        </p>
      </Card>

      <Card>
        <h2>How estimates are produced</h2>
        <ul className="section-note" style={{ listStyle: 'disc inside' }}>
          <li>Material quantities come from configurable coefficients applied to your built-up area, or from quantities you enter from an engineer's BOQ.</li>
          <li>Costs are quantity × price, using the rates you enter. Default rates are sample assumptions only, never live market prices.</li>
          <li>Painting, electrical and plumbing costs use a percentage of the basic construction cost (or manual quotations) and are counted exactly once.</li>
          <li>Durations account for overlapping stages, crew size and working days per week — stages are not simply added.</li>
          <li>Contingency is applied to the subtotal before contingency to reach the final project cost.</li>
        </ul>
      </Card>

      <div className="callout">
        <strong>Disclaimer: </strong>
        BuildWise provides preliminary construction cost and duration estimates based on user-provided rates,
        quantities, and configurable assumptions. Actual construction costs and timelines may vary depending on
        structural design, soil conditions, local regulations, labour availability, material prices, weather, and
        site conditions. This estimate is not a professional engineering quotation or substitute for advice from a
        qualified architect, civil engineer, or contractor.
      </div>
    </div>
  );
}
