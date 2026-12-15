import { jsPDF } from 'jspdf';
import type { SavedEstimate } from './types';
import { BUILDING_TYPE_LABEL, QUALITY_LABEL, STAGE_NAMES } from './estimator';

export function downloadPdf(est: SavedEstimate) {
  const { input, result } = est;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 44;
  let y = 0;

  const money = (n: number) => 'Rs. ' + Math.round(n).toLocaleString('en-IN');
  const line = (c: [number, number, number]) => {
    doc.setDrawColor(...c);
    doc.line(M, y, W - M, y);
  };
  const text = (s: string, x: number, yy: number, opts: Record<string, unknown> = {}) => doc.text(s, x, yy, opts);

  const newPageIfNeeded = (need = 40) => {
    if (y + need > H - 50) {
      doc.addPage();
      y = 60;
    }
  };

  // Header
  doc.setFillColor(15, 36, 68);
  doc.rect(0, 0, W, 96, 'F');
  doc.setTextColor(245, 158, 11);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  text('BuildWise', M, 48);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  text('Construction Cost & Time Estimator — Preliminary Estimate Report', M, 66);
  text(`Generated: ${new Date().toLocaleString()}`, M, 82);
  y = 128;

  doc.setTextColor(15, 36, 68);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  text(est.name, M, y);
  y += 10;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  const loc = [input.location.city, input.location.district, input.location.state, input.location.country].filter(Boolean).join(', ');
  text(`${loc} ${input.location.pincode ? '— ' + input.location.pincode : ''}`, M, y);
  y += 22;

  const section = (title: string) => {
    newPageIfNeeded(70);
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 36, 68);
    text(title, M, y);
    y += 6;
    line([241, 245, 249]);
    y += 14;
  };

  const kv = (k: string, v: string) => {
    newPageIfNeeded(18);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    text(k, M + 6, y);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    text(v, W / 2, y);
    y += 17;
  };

  // Project location & building
  section('Project Location & Building Specifications');
  kv('Country / State', `${input.location.country || '—'} / ${input.location.state || '—'}`);
  kv('District / City', `${input.location.district || '—'} / ${input.location.city || '—'}`);
  kv('Building Type', BUILDING_TYPE_LABEL[input.building.buildingType] || input.building.buildingType);
  kv('Built-up Area', `${result.totalArea.toLocaleString('en-IN')} sq ft (${input.building.builtUpArea} sq ft x ${input.building.floors} floor(s))`);
  kv('Rooms', `${input.building.bedrooms} BR / ${input.building.bathrooms} Bath / ${input.building.kitchens} Kitchen / ${input.building.livingRooms} Living / ${input.building.otherRooms} Other`);

  // Specs
  section('Construction Specifications');
  kv('Overall Quality', QUALITY_LABEL[input.specs.quality]);
  kv('Foundation', input.specs.foundation);
  kv('Roof', input.specs.roof);
  kv('Walls', input.specs.wall);
  kv('Flooring / Doors-Windows', `${QUALITY_LABEL[input.specs.flooringQuality]} / ${QUALITY_LABEL[input.specs.doorWindowQuality]}`);
  kv('Finishing (Int/Ext)', `${QUALITY_LABEL[input.specs.interiorFinish]} / ${QUALITY_LABEL[input.specs.exteriorFinish]}`);

  // Rates
  section('Material Brands & Rates (entered ' + input.materials.ratesAsOf + ')');
  kv('Cement', `${input.materials.cementBrand} — ${money(input.materials.cementPricePerBag)} / 50 kg bag`);
  kv('Steel', `${input.materials.steelBrand} — Rs. ${input.materials.steelPricePerKg} / kg`);
  kv('Sand', `${input.materials.sandType} — ${money(input.materials.sandPricePerLoad)} / ${input.materials.sandLoadCubicFeet} cu ft load`);
  kv('Bricks / Aggregate', `Rs. ${input.materials.brickPricePerUnit} / unit ; Rs. ${input.materials.aggregatePricePerCubicFeet} / cu ft`);
  kv('Tiles / Paint', `Rs. ${input.materials.tilePricePerSqft} / sq ft ; Rs. ${input.materials.paintPricePerLitre} / L`);
  kv('Daily Wages (M/H/C/E/P/Pt)', `Rs. ${[input.labour.mason, input.labour.helper, input.labour.carpenter, input.labour.electrician, input.labour.plumber, input.labour.painter].map((w) => Math.round(w)).join(' / ')}`);
  kv('Crew & Week', `${input.labour.workersPerDay} workers/day ; ${input.labour.workingDaysPerWeek} working days/week`);

  // Quantities
  section('Estimated Material Quantities (approximate, not engineering-certified)');
  for (const q of result.quantities) {
    kv(q.label, `${q.quantity >= 100 ? Math.round(q.quantity).toLocaleString('en-IN') : q.quantity.toFixed(1)} ${q.unit} (${q.source === 'manual' ? 'manual/BOQ' : 'coefficient'})`);
  }

  // Material costs
  section('Material-wise Cost');
  for (const m of result.materialCosts) kv(m.label, money(m.cost));
  kv('Total Materials', money(result.totalMaterialCost));

  // Labour
  section('Labour Cost');
  for (const l of result.labourBreakdown) kv(l.label, `${Math.round(l.workerDays)} worker-days — ${money(l.cost)}`);
  kv('Total Labour', money(result.totalLabourCost));

  // Other
  section('Other Expenses');
  for (const o of result.otherCosts) kv(o.label, money(o.cost));
  kv('Total Other', money(result.totalOtherCost));

  // Stages
  section('Stage-wise Construction Cost & Duration');
  for (const s of result.stageResults) {
    newPageIfNeeded(20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    text(`${s.index + 1}. ${s.name}`, M + 6, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    text(`Mat ${money(s.materialCost)} | Lab ${money(s.labourCost)} | Other ${money(s.otherCost)} | Total ${money(s.total)} | ${s.durationDays} d (${s.pctOfTotal.toFixed(1)}%)`, W / 2, y);
    y += 16;
  }

  // Totals
  section('Project Totals');
  kv('Subtotal (before contingency)', money(result.subtotal));
  kv(`Contingency (${result.contingencyPct}%)`, money(result.contingencyAmount));
  kv('Final Estimated Cost', money(result.totalCost));
  kv('Estimated Completion', `${result.totalDurationDays} days (~${result.totalDurationMonths} months, incl. overlapping stages)`);
  kv('Basic Construction Cost (for % services)', money(result.basicConstructionCost));

  // Budget comparison
  if (result.budgetOptions.length) {
    section('Budget Comparison');
    for (const o of result.budgetOptions) {
      kv(o.name, `${money(o.totalCost)} — ${o.durationDays} days`);
    }
  }

  // Assumptions & disclaimers
  newPageIfNeeded(150);
  section('Assumptions & Disclaimers');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  const assumptions = [
    `Quantities estimated from coefficients on ${result.totalArea.toLocaleString('en-IN')} sq ft built-up area unless manually overridden (see Quantities section).`,
    `Painting / Electrical / Plumbing basis: ${result.serviceCosts.map((s) => `${s.label} — ${s.basis}`).join('; ')}. Each trade counted once.`,
    'Stage durations account for overlapping activities and the crew size entered; stages are not simply summed.',
    `Material rates entered as of ${input.materials.ratesAsOf}; sample defaults are assumptions, not live market prices.`,
    'Estimated quantities are planning approximations, not engineering-certified quantities.',
  ];
  for (const a of assumptions) {
    const lines = doc.splitTextToSize('• ' + a, W - M * 2 - 12) as string[];
    for (const ln of lines) {
      newPageIfNeeded(16);
      text(ln, M + 6, y);
      y += 13;
    }
  }
  y += 6;
  newPageIfNeeded(70);
  const disclaimer =
    'BuildWise provides preliminary construction cost and duration estimates based on user-provided rates, quantities, and configurable assumptions. Actual construction costs and timelines may vary depending on structural design, soil conditions, local regulations, labour availability, material prices, weather, and site conditions. This estimate is not a professional engineering quotation or substitute for advice from a qualified architect, civil engineer, or contractor.';
  const dl = doc.splitTextToSize(disclaimer, W - M * 2) as string[];
  doc.setFillColor(254, 243, 199);
  const boxH = dl.length * 12 + 18;
  doc.rect(M, y, W - M * 2, boxH, 'F');
  doc.setTextColor(146, 64, 14);
  for (const ln of dl) {
    y += 12;
    text(ln, M + 8, y);
  }
  y += boxH;

  // Footer page numbers
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`BuildWise — preliminary estimate, page ${i} of ${pages}`, W / 2, H - 24, { align: 'center' });
  }

  doc.save(`BuildWise_Estimate_${est.name.replace(/[^a-z0-9]+/gi, '_')}.pdf`);
}

export { STAGE_NAMES };
