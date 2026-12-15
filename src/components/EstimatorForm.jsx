import { useState } from 'react';
import { Card, NumberField, SelectField, TextField, WarningBox } from './ui.jsx';
import { formatMoney } from '../lib/estimator';

export default function EstimatorForm({ input, setInput, result, onCalculate, onReset }) {
  const [tab, setTab] = useState(0);

  const upd = (fn) =>
    setInput((p) => {
      const c = structuredClone(p);
      fn(c);
      return c;
    });

  const TABS = [
    {
      label: 'Location',
      el: (
        <Card>
          <div className="form-grid">
            <TextField label="Country" required value={input.location.country} onChange={(v) => upd((d) => { d.location.country = v; })} placeholder="e.g. India" />
            <TextField label="State" required value={input.location.state} onChange={(v) => upd((d) => { d.location.state = v; })} placeholder="e.g. Karnataka" />
            <TextField label="District" value={input.location.district} onChange={(v) => upd((d) => { d.location.district = v; })} />
            <TextField label="City / Town / Village" required value={input.location.city} onChange={(v) => upd((d) => { d.location.city = v; })} />
            <TextField label="PIN code (optional)" value={input.location.pincode} onChange={(v) => upd((d) => { d.location.pincode = v; })} />
          </div>
          <p className="section-note">
            Your location identifies the project region only — BuildWise does not fetch live local prices. Enter the
            labour and material rates for your area in the following sections.
          </p>
        </Card>
      ),
    },
    {
      label: 'Building',
      el: (
        <Card>
          <div className="form-grid">
            <SelectField label="Building Type" value={input.building.buildingType} onChange={(v) => upd((d) => { d.building.buildingType = v; })}
              options={[
                { value: 'independent', label: 'Independent House' },
                { value: 'villa', label: 'Villa' },
                { value: 'duplex', label: 'Duplex' },
                { value: 'apartment', label: 'Apartment-style Unit' },
              ]} />
            <NumberField label="Built-up Area (per floor, sq ft)" value={input.building.builtUpArea} onChange={(v) => upd((d) => { d.building.builtUpArea = v ?? 0; })} />
            <NumberField label="Number of Floors" value={input.building.floors} onChange={(v) => upd((d) => { d.building.floors = v ?? 0; })} />
            <NumberField label="Bedrooms" value={input.building.bedrooms} onChange={(v) => upd((d) => { d.building.bedrooms = v ?? 0; })} />
            <NumberField label="Bathrooms" value={input.building.bathrooms} onChange={(v) => upd((d) => { d.building.bathrooms = v ?? 0; })} />
            <NumberField label="Kitchens" value={input.building.kitchens} onChange={(v) => upd((d) => { d.building.kitchens = v ?? 0; })} />
            <NumberField label="Living Rooms" value={input.building.livingRooms} onChange={(v) => upd((d) => { d.building.livingRooms = v ?? 0; })} />
            <NumberField label="Other Rooms" value={input.building.otherRooms} onChange={(v) => upd((d) => { d.building.otherRooms = v ?? 0; })} />
          </div>
        </Card>
      ),
    },
    {
      label: 'Specifications',
      el: (
        <Card>
          <div className="form-grid">
            <SelectField label="Foundation" value={input.specs.foundation} onChange={(v) => upd((d) => { d.specs.foundation = v; })}
              options={[
                { value: 'rubble', label: 'Rubble Trench' },
                { value: 'isolated', label: 'Isolated Footings' },
                { value: 'raft', label: 'Raft Foundation' },
              ]} />
            <SelectField label="Roof" value={input.specs.roof} onChange={(v) => upd((d) => { d.specs.roof = v; })}
              options={[
                { value: 'flatRcc', label: 'Flat RCC Slab' },
                { value: 'slopedRcc', label: 'Sloped RCC' },
                { value: 'slopedTiled', label: 'Sloped Tiled' },
              ]} />
            <SelectField label="Walls" value={input.specs.wall} onChange={(v) => upd((d) => { d.specs.wall = v; })}
              options={[
                { value: 'brick', label: 'Solid Bricks' },
                { value: 'block', label: 'Concrete Blocks' },
                { value: 'flyAsh', label: 'Fly-Ash Bricks' },
              ]} />
            <SelectField label="Overall Quality" value={input.specs.quality} onChange={(v) => upd((d) => { d.specs.quality = v; })}
              options={[
                { value: 'economical', label: 'Economical' },
                { value: 'standard', label: 'Standard' },
                { value: 'premium', label: 'Premium' },
              ]} />
            <SelectField label="Flooring Quality" value={input.specs.flooringQuality} onChange={(v) => upd((d) => { d.specs.flooringQuality = v; })}
              options={[
                { value: 'economical', label: 'Economical' },
                { value: 'standard', label: 'Standard' },
                { value: 'premium', label: 'Premium' },
              ]} />
            <SelectField label="Door & Window Quality" value={input.specs.doorWindowQuality} onChange={(v) => upd((d) => { d.specs.doorWindowQuality = v; })}
              options={[
                { value: 'economical', label: 'Economical' },
                { value: 'standard', label: 'Standard' },
                { value: 'premium', label: 'Premium' },
              ]} />
            <SelectField label="Interior Finishing" value={input.specs.interiorFinish} onChange={(v) => upd((d) => { d.specs.interiorFinish = v; })}
              options={[
                { value: 'economical', label: 'Economical' },
                { value: 'standard', label: 'Standard' },
                { value: 'premium', label: 'Premium' },
              ]} />
            <SelectField label="Exterior Finishing" value={input.specs.exteriorFinish} onChange={(v) => upd((d) => { d.specs.exteriorFinish = v; })}
              options={[
                { value: 'economical', label: 'Economical' },
                { value: 'standard', label: 'Standard' },
                { value: 'premium', label: 'Premium' },
              ]} />
          </div>
          <p className="section-note">
            Overall quality adjusts material cost factors: Economical ≈ −15%, Standard = base, Premium ≈ +25%.
          </p>
        </Card>
      ),
    },
    {
      label: 'Labour',
      el: (
        <Card>
          <div className="form-grid">
            <NumberField label="Mason Daily Wage" value={input.labour.mason} onChange={(v) => upd((d) => { d.labour.mason = v ?? 0; })} />
            <NumberField label="Helper Daily Wage" value={input.labour.helper} onChange={(v) => upd((d) => { d.labour.helper = v ?? 0; })} />
            <NumberField label="Carpenter Daily Wage" value={input.labour.carpenter} onChange={(v) => upd((d) => { d.labour.carpenter = v ?? 0; })} />
            <NumberField label="Electrician Daily Wage" value={input.labour.electrician} onChange={(v) => upd((d) => { d.labour.electrician = v ?? 0; })} />
            <NumberField label="Plumber Daily Wage" value={input.labour.plumber} onChange={(v) => upd((d) => { d.labour.plumber = v ?? 0; })} />
            <NumberField label="Painter Daily Wage" value={input.labour.painter} onChange={(v) => upd((d) => { d.labour.painter = v ?? 0; })} />
            <NumberField label="Workers per Day" value={input.labour.workersPerDay} onChange={(v) => upd((d) => { d.labour.workersPerDay = v ?? 0; })} />
            <NumberField label="Working Days per Week" value={input.labour.workingDaysPerWeek} onChange={(v) => upd((d) => { d.labour.workingDaysPerWeek = v ?? 0; })} />
          </div>
          <p className="section-note">
            Wages vary by location — these editable sample values are assumptions, not live market rates. Fewer
            workers or working days will lengthen the estimated schedule.
          </p>
        </Card>
      ),
    },
    {
      label: 'Material Prices',
      el: (
        <Card>
          <div className="form-grid">
            <SelectField label="Cement Brand" value={input.materials.cementBrand} onChange={(v) => upd((d) => { d.materials.cementBrand = v; })}
              options={['UltraTech', 'ACC', 'Dalmia', 'Ambuja', 'Other'].map((b) => ({ value: b, label: b }))} />
            <NumberField label="Cement Price / 50 kg bag" value={input.materials.cementPricePerBag} onChange={(v) => upd((d) => { d.materials.cementPricePerBag = v ?? 0; })} />
            <SelectField label="Steel Brand" value={input.materials.steelBrand} onChange={(v) => upd((d) => { d.materials.steelBrand = v; })}
              options={['Tata Tiscon', 'JSW', 'Jindal', 'SAIL', 'Other'].map((b) => ({ value: b, label: b }))} />
            <NumberField label="Steel Price / kg" value={input.materials.steelPricePerKg} onChange={(v) => upd((d) => { d.materials.steelPricePerKg = v ?? 0; })} />
            <SelectField label="Sand Type" value={input.materials.sandType} onChange={(v) => upd((d) => { d.materials.sandType = v; })}
              options={['M-sand', 'P-sand', 'River sand', 'Other'].map((b) => ({ value: b, label: b }))} />
            <NumberField label="Sand Price / load" value={input.materials.sandPricePerLoad} onChange={(v) => upd((d) => { d.materials.sandPricePerLoad = v ?? 0; })} />
            <NumberField label="Load Volume (cu ft)" value={input.materials.sandLoadCubicFeet} onChange={(v) => upd((d) => { d.materials.sandLoadCubicFeet = v ?? 0; })} />
            <NumberField label="Bricks / Blocks / unit" value={input.materials.brickPricePerUnit} onChange={(v) => upd((d) => { d.materials.brickPricePerUnit = v ?? 0; })} />
            <NumberField label="Aggregate / cu ft" value={input.materials.aggregatePricePerCubicFeet} onChange={(v) => upd((d) => { d.materials.aggregatePricePerCubicFeet = v ?? 0; })} />
            <NumberField label="Tiles / sq ft" value={input.materials.tilePricePerSqft} onChange={(v) => upd((d) => { d.materials.tilePricePerSqft = v ?? 0; })} />
            <NumberField label="Paint / litre" value={input.materials.paintPricePerLitre} onChange={(v) => upd((d) => { d.materials.paintPricePerLitre = v ?? 0; })} />
            <NumberField label="Doors & Windows (lump sum)" value={input.materials.doorWindowAllowance} onChange={(v) => upd((d) => { d.materials.doorWindowAllowance = v ?? 0; })} />
            <NumberField label="Roofing Materials / sq ft" value={input.materials.roofingMaterialRate} onChange={(v) => upd((d) => { d.materials.roofingMaterialRate = v ?? 0; })} />
            <NumberField label="Electrical Materials / sq ft" value={input.materials.electricalMaterialRate} onChange={(v) => upd((d) => { d.materials.electricalMaterialRate = v ?? 0; })} />
            <NumberField label="Plumbing Materials / sq ft" value={input.materials.plumbingMaterialRate} onChange={(v) => upd((d) => { d.materials.plumbingMaterialRate = v ?? 0; })} />
            <NumberField label="Misc. Materials / sq ft" value={input.materials.miscMaterialRate} onChange={(v) => upd((d) => { d.materials.miscMaterialRate = v ?? 0; })} />
            <NumberField label="Other Materials (lump sum)" value={input.materials.otherMaterialCost} onChange={(v) => upd((d) => { d.materials.otherMaterialCost = v ?? 0; })} />
            <TextField label="Rates Entered As Of" value={input.materials.ratesAsOf} onChange={(v) => upd((d) => { d.materials.ratesAsOf = v; })} placeholder="YYYY-MM-DD" />
          </div>
          <p className="section-note">
            All prices are editable at any time. The "Rates Entered As Of" date appears on results and in the PDF
            report so the age of your rates is always clear.
          </p>
        </Card>
      ),
    },
    {
      label: 'Quantities',
      el: (
        <Card>
          <p className="section-note" style={{ marginBottom: 12 }}>
            Quantities are estimated from configurable coefficients applied to total built-up area. Leave a field
            empty to use the coefficient, or enter a quantity from an engineer's Bill of Quantities (BOQ) to override
            it. Calculated values can also be edited before generating the final estimate.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Material</th>
                  <th>Assumption</th>
                  <th className="num">Auto Estimate</th>
                  <th>Manual / Adjusted</th>
                </tr>
              </thead>
              <tbody>
                {([
                  ['cementBags', 'Cement', `${input.coefficients.cementBagsPerSqft} bags/sq ft`],
                  ['steelKg', 'Steel', `${input.coefficients.steelKgPerSqft} kg/sq ft`],
                  ['sandLoads', 'Sand (loads)', `${input.coefficients.sandCubicFeetPerSqft} cu ft/sq ft`],
                  ['bricks', 'Bricks / Blocks', `${input.coefficients.bricksPerSqft} units/sq ft`],
                  ['aggregateCubicFeet', 'Aggregate', `${input.coefficients.aggregateCubicFeetPerSqft} cu ft/sq ft`],
                  ['tileSqft', 'Tiles', `${input.coefficients.tileFractionOfArea * 100}% of area`],
                  ['paintLitres', 'Paint', `${input.coefficients.paintLitresPerSqft} L/sq ft`],
                ]).map(([key, label, assump]) => (
                  <tr key={key}>
                    <td>{label}</td>
                    <td className="section-note">{assump}</td>
                    <td className="num">
                      {result.quantities.find((x) => x.key === key)?.quantity
                        ? Math.round(result.quantities.find((x) => x.key === key).quantity).toLocaleString('en-IN')
                        : '—'}
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        placeholder="auto"
                        style={{ width: 120 }}
                        value={input.quantities[key] ?? ''}
                        onChange={(e) => upd((d) => { d.quantities[key] = e.target.value === '' ? null : Number(e.target.value); })}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3 className="mt-16">Estimation Coefficients (editable assumptions)</h3>
          <div className="form-grid mt-16">
            <NumberField label="Cement (bags/sq ft)" step={0.01} value={input.coefficients.cementBagsPerSqft} onChange={(v) => upd((d) => { d.coefficients.cementBagsPerSqft = v ?? 0; })} />
            <NumberField label="Steel (kg/sq ft)" step={0.1} value={input.coefficients.steelKgPerSqft} onChange={(v) => upd((d) => { d.coefficients.steelKgPerSqft = v ?? 0; })} />
            <NumberField label="Sand (cu ft/sq ft)" step={0.1} value={input.coefficients.sandCubicFeetPerSqft} onChange={(v) => upd((d) => { d.coefficients.sandCubicFeetPerSqft = v ?? 0; })} />
            <NumberField label="Bricks (units/sq ft)" step={0.5} value={input.coefficients.bricksPerSqft} onChange={(v) => upd((d) => { d.coefficients.bricksPerSqft = v ?? 0; })} />
            <NumberField label="Aggregate (cu ft/sq ft)" step={0.1} value={input.coefficients.aggregateCubicFeetPerSqft} onChange={(v) => upd((d) => { d.coefficients.aggregateCubicFeetPerSqft = v ?? 0; })} />
            <NumberField label="Tile Coverage (0–1)" step={0.05} value={input.coefficients.tileFractionOfArea} onChange={(v) => upd((d) => { d.coefficients.tileFractionOfArea = v ?? 0; })} />
            <NumberField label="Paint (L/sq ft)" step={0.01} value={input.coefficients.paintLitresPerSqft} onChange={(v) => upd((d) => { d.coefficients.paintLitresPerSqft = v ?? 0; })} />
          </div>
        </Card>
      ),
    },
    {
      label: 'Costs & Extras',
      el: (
        <Card>
          <h3>Other Project Costs</h3>
          <div className="form-grid mt-16">
            <NumberField label="Transportation" value={input.otherCosts.transport} onChange={(v) => upd((d) => { d.otherCosts.transport = v ?? 0; })} />
            <NumberField label="Equipment" value={input.otherCosts.equipment} onChange={(v) => upd((d) => { d.otherCosts.equipment = v ?? 0; })} />
            <NumberField label="Architect / Engineer Fees" value={input.otherCosts.architectFees} onChange={(v) => upd((d) => { d.otherCosts.architectFees = v ?? 0; })} />
            <NumberField label="Site Preparation" value={input.otherCosts.sitePrep} onChange={(v) => upd((d) => { d.otherCosts.sitePrep = v ?? 0; })} />
            <NumberField label="Permits & Approvals" value={input.otherCosts.permits} onChange={(v) => upd((d) => { d.otherCosts.permits = v ?? 0; })} />
            <NumberField label="Other Expenses" value={input.otherCosts.other} onChange={(v) => upd((d) => { d.otherCosts.other = v ?? 0; })} />
          </div>
          <h3 className="mt-16">Painting / Electrical / Plumbing</h3>
          <SelectField
            label="Pricing Method"
            value={input.services.mode}
            onChange={(v) => upd((d) => { d.services.mode = v; })}
            options={[
              { value: 'percentage', label: 'Percentage of basic construction cost' },
              { value: 'manual', label: 'Manual quotations' },
            ]}
          />
          {input.services.mode === 'percentage' ? (
            <div className="form-grid mt-16">
              <NumberField label="Painting %" step={0.5} value={input.services.paintPct} onChange={(v) => upd((d) => { d.services.paintPct = v ?? 0; })} />
              <NumberField label="Electrical %" step={0.5} value={input.services.electricalPct} onChange={(v) => upd((d) => { d.services.electricalPct = v ?? 0; })} />
              <NumberField label="Plumbing %" step={0.5} value={input.services.plumbingPct} onChange={(v) => upd((d) => { d.services.plumbingPct = v ?? 0; })} />
            </div>
          ) : (
            <div className="form-grid mt-16">
              <NumberField label="Painting Quote" value={input.services.paintManual} onChange={(v) => upd((d) => { d.services.paintManual = v ?? 0; })} />
              <NumberField label="Electrical Quote" value={input.services.electricalManual} onChange={(v) => upd((d) => { d.services.electricalManual = v ?? 0; })} />
              <NumberField label="Plumbing Quote" value={input.services.plumbingManual} onChange={(v) => upd((d) => { d.services.plumbingManual = v ?? 0; })} />
            </div>
          )}
          <p className="section-note">
            Percentages apply to the basic construction cost (materials + labour), and each trade is counted exactly
            once in the project total — no double counting. Suggested range: 10–15%.
          </p>
          <h3 className="mt-16">Contingency</h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {[5, 8, 10].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => upd((d) => { d.contingency.pct = p; })}
                className={`btn btn-small ${input.contingency.pct === p ? 'btn-dark' : 'btn-outline'}`}
              >
                {p}%
              </button>
            ))}
            <input
              type="number"
              min={0}
              step={0.5}
              placeholder="Custom %"
              style={{ width: 110 }}
              value={input.contingency.pct}
              onChange={(e) => upd((d) => { d.contingency.pct = Number(e.target.value); })}
            />
          </div>
        </Card>
      ),
    },
  ];

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1>Estimate Project</h1>
          <p className="subtitle">Fill in each section, then calculate the estimate.</p>
        </div>
        <button className="btn btn-outline" onClick={onReset}>
          Reset Form
        </button>
      </div>

      <div className="nav mt-16" style={{ justifyContent: 'flex-start' }}>
        {TABS.map((t, i) => (
          <button key={t.label} className={tab === i ? 'active' : ''} onClick={() => setTab(i)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-16">{TABS[tab].el}</div>

      <WarningBox items={result.missingInputs} />

      <div className="form-actions">
        <span />
        <button className="btn btn-primary" onClick={onCalculate}>
          Calculate Estimate
        </button>
      </div>
      {result.totalCost > 0 && (
        <p className="section-note" style={{ textAlign: 'center' }}>
          Current estimate: <strong>{formatMoney(result.totalCost)}</strong> · {result.totalDurationDays} days · go
          to <strong>Results</strong> for the full breakdown.
        </p>
      )}
    </div>
  );
}
