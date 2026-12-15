import type {
  EstimateResult,
  MaterialQuantity,
  ProjectInput,
  QualityTier,
  SavedEstimate,
  StageResult,
} from './types';

export const STAGE_NAMES = [
  'Site Preparation',
  'Excavation & Foundation',
  'Plinth & Ground-Level Work',
  'Structural Construction',
  'Column & Beam Work',
  'Slab & Roofing',
  'Brickwork & Wall Construction',
  'Electrical & Plumbing Installation',
  'Plastering',
  'Flooring & Tiling',
  'Doors & Windows',
  'Painting & Finishing',
  'Final Inspection & Handover',
] as const;

export const QUALITY_LABEL: Record<QualityTier, string> = {
  economical: 'Economical',
  standard: 'Standard',
  premium: 'Premium',
};

export const BUILDING_TYPE_LABEL: Record<string, string> = {
  independent: 'Independent House',
  villa: 'Villa',
  duplex: 'Duplex',
  apartment: 'Apartment-style Unit',
};

export function defaultInput(): ProjectInput {
  const today = new Date().toISOString().slice(0, 10);
  return {
    location: { country: 'India', state: '', district: '', city: '', pincode: '' },
    building: {
      buildingType: 'independent',
      builtUpArea: 1200,
      floors: 1,
      bedrooms: 2,
      bathrooms: 2,
      kitchens: 1,
      livingRooms: 1,
      otherRooms: 0,
    },
    specs: {
      foundation: 'isolated',
      roof: 'flatRcc',
      wall: 'brick',
      flooringQuality: 'standard',
      doorWindowQuality: 'standard',
      interiorFinish: 'standard',
      exteriorFinish: 'standard',
      quality: 'standard',
    },
    labour: {
      mason: 900,
      helper: 600,
      carpenter: 1000,
      electrician: 1100,
      plumber: 1000,
      painter: 800,
      workersPerDay: 12,
      workingDaysPerWeek: 6,
    },
    materials: {
      cementBrand: 'UltraTech',
      cementPricePerBag: 420,
      steelBrand: 'Tata Tiscon',
      steelPricePerKg: 75,
      sandType: 'M-sand',
      sandPricePerLoad: 2600,
      sandLoadCubicFeet: 300,
      brickPricePerUnit: 9,
      aggregatePricePerCubicFeet: 45,
      tilePricePerSqft: 70,
      paintPricePerLitre: 260,
      doorWindowAllowance: 120000,
      roofingMaterialRate: 40,
      electricalMaterialRate: 55,
      plumbingMaterialRate: 50,
      miscMaterialRate: 30,
      otherMaterialCost: 25000,
      ratesAsOf: today,
    },
    coefficients: {
      cementBagsPerSqft: 0.4,
      steelKgPerSqft: 3.8,
      sandCubicFeetPerSqft: 1.8,
      bricksPerSqft: 8,
      aggregateCubicFeetPerSqft: 0.9,
      tileFractionOfArea: 0.85,
      paintLitresPerSqft: 0.18,
    },
    quantities: {
      cementBags: null,
      steelKg: null,
      sandLoads: null,
      bricks: null,
      aggregateCubicFeet: null,
      tileSqft: null,
      paintLitres: null,
    },
    otherCosts: {
      transport: 35000,
      equipment: 45000,
      architectFees: 80000,
      sitePrep: 30000,
      permits: 25000,
      other: 20000,
    },
    services: {
      mode: 'percentage',
      paintPct: 12,
      electricalPct: 12,
      plumbingPct: 11,
      paintManual: 0,
      electricalManual: 0,
      plumbingManual: 0,
    },
    contingency: { pct: 8 },
  };
}

const EMPTY: number = 0;

function nz(v: number | null | undefined): number {
  return typeof v === 'number' && isFinite(v) && v > 0 ? v : EMPTY;
}

export function formatMoney(n: number): string {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

export function formatQty(n: number): string {
  return n >= 100 ? Math.round(n).toLocaleString('en-IN') : n.toFixed(1);
}

function qualityFactor(q: QualityTier): number {
  return q === 'economical' ? 0.85 : q === 'premium' ? 1.25 : 1;
}

function specRoofFactor(roof: string): number {
  return roof === 'slopedTiled' ? 1.15 : roof === 'slopedRcc' ? 1.08 : 1;
}

function specFoundationFactor(f: string): number {
  return f === 'raft' ? 1.18 : f === 'isolated' ? 1 : 0.94;
}

export function computeEstimate(input: ProjectInput): EstimateResult {
  const { building, specs, labour, materials, coefficients, quantities, otherCosts, services, contingency } = input;
  const missing: string[] = [];

  const totalArea = Math.max(0, building.builtUpArea) * Math.max(0, building.floors);
  if (totalArea <= 0) missing.push('Built-up area and floors must be greater than zero.');

  // ---- Quantities (manual BOQ overrides coefficient defaults) ----
  const auto = {
    cementBags: totalArea * coefficients.cementBagsPerSqft,
    steelKg: totalArea * coefficients.steelKgPerSqft,
    sandLoads: (totalArea * coefficients.sandCubicFeetPerSqft) / Math.max(1, materials.sandLoadCubicFeet),
    bricks: totalArea * coefficients.bricksPerSqft,
    aggregateCubicFeet: totalArea * coefficients.aggregateCubicFeetPerSqft,
    tileSqft: totalArea * coefficients.tileFractionOfArea,
    paintLitres: totalArea * coefficients.paintLitresPerSqft,
  };
  const q = {
    cementBags: quantities.cementBags ?? auto.cementBags,
    steelKg: quantities.steelKg ?? auto.steelKg,
    sandLoads: quantities.sandLoads ?? auto.sandLoads,
    bricks: quantities.bricks ?? auto.bricks,
    aggregateCubicFeet: quantities.aggregateCubicFeet ?? auto.aggregateCubicFeet,
    tileSqft: quantities.tileSqft ?? auto.tileSqft,
    paintLitres: quantities.paintLitres ?? auto.paintLitres,
  };
  const src = (v: number | null) => (v === null ? 'coefficient' : 'manual') as 'coefficient' | 'manual';

  const qtyList: MaterialQuantity[] = [
    { key: 'cementBags', label: 'Cement', quantity: q.cementBags, unit: 'bags (50 kg)', source: src(quantities.cementBags), note: `Area × ${coefficients.cementBagsPerSqft} bags/sq ft` },
    { key: 'steelKg', label: 'Steel', quantity: q.steelKg, unit: 'kg', source: src(quantities.steelKg), note: `Area × ${coefficients.steelKgPerSqft} kg/sq ft` },
    { key: 'sandLoads', label: 'Sand', quantity: q.sandLoads, unit: `loads (${materials.sandLoadCubicFeet} cu ft)`, source: src(quantities.sandLoads), note: `Area × ${coefficients.sandCubicFeetPerSqft} cu ft/sq ft ÷ load size` },
    { key: 'bricks', label: 'Bricks / Blocks', quantity: q.bricks, unit: 'units', source: src(quantities.bricks), note: `Area × ${coefficients.bricksPerSqft} units/sq ft` },
    { key: 'aggregateCubicFeet', label: 'Aggregate', quantity: q.aggregateCubicFeet, unit: 'cu ft', source: src(quantities.aggregateCubicFeet), note: `Area × ${coefficients.aggregateCubicFeetPerSqft} cu ft/sq ft` },
    { key: 'tileSqft', label: 'Tiles', quantity: q.tileSqft, unit: 'sq ft', source: src(quantities.tileSqft), note: `${Math.round(coefficients.tileFractionOfArea * 100)}% of area × ${materials.tilePricePerSqft > 0 ? '' : ''}/sq ft` },
    { key: 'paintLitres', label: 'Paint', quantity: q.paintLitres, unit: 'litres', source: src(quantities.paintLitres), note: `Area × ${coefficients.paintLitresPerSqft} L/sq ft (2 coats)` },
  ];

  // ---- Material costs ----
  const cementCost = q.cementBags * nz(materials.cementPricePerBag);
  const steelCost = q.steelKg * nz(materials.steelPricePerKg);
  const sandCost = q.sandLoads * nz(materials.sandPricePerLoad);
  const brickCost = q.bricks * nz(materials.brickPricePerUnit);
  const aggregateCost = q.aggregateCubicFeet * nz(materials.aggregatePricePerCubicFeet);
  const flooringCost = q.tileSqft * nz(materials.tilePricePerSqft);
  const roofArea = totalArea * specRoofFactor(specs.roof);
  const roofingCost = roofArea * nz(materials.roofingMaterialRate);
  const electricalMat = totalArea * nz(materials.electricalMaterialRate);
  const plumbingMat = totalArea * nz(materials.plumbingMaterialRate);
  const miscMat = totalArea * nz(materials.miscMaterialRate);

  if (nz(materials.cementPricePerBag) === 0) missing.push('Cement price per bag is missing — cement cost treated as incomplete.');
  if (nz(materials.steelPricePerKg) === 0) missing.push('Steel price per kg is missing — steel cost treated as incomplete.');
  if (nz(materials.sandPricePerLoad) === 0) missing.push('Sand price per load is missing — sand cost treated as incomplete.');
  if (nz(materials.brickPricePerUnit) === 0) missing.push('Brick/block price is missing — brickwork cost treated as incomplete.');

  const materialCosts = [
    { key: 'cement', label: 'Cement', cost: cementCost },
    { key: 'steel', label: 'Steel', cost: steelCost },
    { key: 'sand', label: 'Sand', cost: sandCost },
    { key: 'bricks', label: 'Bricks / Blocks', cost: brickCost },
    { key: 'aggregate', label: 'Aggregate', cost: aggregateCost },
    { key: 'flooring', label: 'Flooring / Tiles', cost: flooringCost },
    { key: 'roofing', label: 'Roofing Materials', cost: roofingCost },
    { key: 'misc', label: 'Misc. Materials', cost: miscMat },
  ];
  const totalMaterialCost = materialCosts.reduce((s, m) => s + m.cost, 0);

  // ---- Labour ----
  const totalLabourBudget = totalArea * (labour.mason * 0.22 + labour.helper * 0.30 + labour.carpenter * 0.15 + labour.electrician * 0.08 + labour.plumber * 0.08 + labour.painter * 0.10) / 100 * 4;
  const weights: { label: string; rate: number; w: number }[] = [
    { label: 'Mason', rate: labour.mason, w: 0.28 },
    { label: 'Helper', rate: labour.helper, w: 0.26 },
    { label: 'Carpenter', rate: labour.carpenter, w: 0.16 },
    { label: 'Electrician', rate: labour.electrician, w: 0.10 },
    { label: 'Plumber', rate: labour.plumber, w: 0.10 },
    { label: 'Painter', rate: labour.painter, w: 0.10 },
  ];
  const labourBreakdown = weights.map((x) => ({
    label: x.label,
    workerDays: 0,
    cost: totalLabourBudget * x.w,
  }));
  // worker-days derived from budget ÷ wage (indicative)
  for (const l of labourBreakdown) {
    const rate = weights.find((w) => w.label === l.label)!.rate;
    l.workerDays = rate > 0 ? l.cost / rate : 0;
  }
  const totalLabourCost = totalLabourBudget;

  // ---- Basic construction cost (materials + labour) ----
  const basicConstructionCost = totalMaterialCost + totalLabourCost;

  // ---- Services: paint / electrical / plumbing ----
  const pct = (p: number) => (basicConstructionCost * p) / 100;
  const serviceCosts =
    services.mode === 'percentage'
      ? [
          { label: 'Painting', cost: pct(services.paintPct), basis: `${services.paintPct}% of basic construction cost (₹${Math.round(basicConstructionCost).toLocaleString('en-IN')})` },
          { label: 'Electrical Wiring', cost: pct(services.electricalPct), basis: `${services.electricalPct}% of basic construction cost` },
          { label: 'Plumbing', cost: pct(services.plumbingPct), basis: `${services.plumbingPct}% of basic construction cost` },
        ]
      : [
          { label: 'Painting', cost: nz(services.paintManual), basis: 'Manual quotation' },
          { label: 'Electrical Wiring', cost: nz(services.electricalManual), basis: 'Manual quotation' },
          { label: 'Plumbing', cost: nz(services.plumbingManual), basis: 'Manual quotation' },
        ];
  const electricalTotal = serviceCosts.find((s) => s.label === 'Electrical Wiring')!.cost + electricalMat;
  const plumbingTotal = serviceCosts.find((s) => s.label === 'Plumbing')!.cost + plumbingMat;
  const paintTotal = serviceCosts.find((s) => s.label === 'Painting')!.cost;

  // ---- Other costs ----
  const otherList = [
    { key: 'transport', label: 'Transportation', cost: nz(otherCosts.transport) },
    { key: 'equipment', label: 'Equipment', cost: nz(otherCosts.equipment) },
    { key: 'architectFees', label: 'Architect / Engineer Fees', cost: nz(otherCosts.architectFees) },
    { key: 'sitePrep', label: 'Site Preparation', cost: nz(otherCosts.sitePrep) },
    { key: 'permits', label: 'Permits & Approvals', cost: nz(otherCosts.permits) },
    { key: 'other', label: 'Other Expenses', cost: nz(otherCosts.other) },
    { key: 'doors', label: 'Doors & Windows', cost: nz(materials.doorWindowAllowance) },
    { key: 'otherMat', label: 'Other Materials (lump sum)', cost: nz(materials.otherMaterialCost) },
  ];
  const totalOtherCost = otherList.reduce((s, o) => s + o.cost, 0);

  // ---- Stage-wise allocation (fractions of whole-project buckets; sums to 1) ----
  const stageSpec: { frac: number; dur: number; overlap: boolean }[] = [
    { frac: 0.02, dur: 7, overlap: false },   // Site Preparation
    { frac: 0.09, dur: 14, overlap: false },  // Excavation & Foundation
    { frac: 0.07, dur: 10, overlap: false },  // Plinth
    { frac: 0.14, dur: 25, overlap: false },  // Structural
    { frac: 0.10, dur: 20, overlap: false },  // Column & Beam
    { frac: 0.14, dur: 22, overlap: false },  // Slab & Roofing
    { frac: 0.10, dur: 18, overlap: true },   // Brickwork (overlaps structural)
    { frac: 0.06, dur: 14, overlap: true },   // Electrical & Plumbing
    { frac: 0.06, dur: 12, overlap: true },   // Plastering
    { frac: 0.08, dur: 15, overlap: false },  // Flooring & Tiling
    { frac: 0.05, dur: 8, overlap: true },    // Doors & Windows
    { frac: 0.06, dur: 12, overlap: false },  // Painting & Finishing
    { frac: 0.03, dur: 5, overlap: false },   // Handover
  ];
  const durFactor =
    specFoundationFactor(specs.foundation) *
    (specRoofFactor(specs.roof) > 1 ? 1.06 : 1) *
    (specs.quality === 'premium' ? 1.12 : specs.quality === 'economical' ? 0.92 : 1);
  const crewFactor = Math.max(0.5, 12 / Math.max(1, labour.workersPerDay));
  const weekFactor = 6 / Math.max(1, Math.min(7, labour.workingDaysPerWeek));

  const projectPool =
    totalMaterialCost + totalLabourCost + electricalTotal + plumbingTotal + paintTotal + totalOtherCost;

  const stageResults: StageResult[] = STAGE_NAMES.map((name, i) => {
    const s = stageSpec[i];
    const stageCost = projectPool * s.frac;
    const stageMat = stageCost * 0.62;
    const stageLab = stageCost * 0.33;
    const stageOther = stageCost * 0.05;
    const duration = Math.max(2, Math.round(s.dur * durFactor * crewFactor * weekFactor));
    return {
      index: i,
      name,
      materialCost: stageMat,
      labourCost: stageLab,
      otherCost: stageOther,
      total: stageCost,
      durationDays: duration,
      pctOfTotal: (stageCost / (projectPool || 1)) * 100,
      canOverlap: s.overlap,
    };
  });
  const totalStageCost = stageResults.reduce((s, st) => s + st.total, 0);

  // ---- Schedule with overlapping (critical-path style) ----
  const schedule: { name: string; startDay: number; endDay: number }[] = [];
  let day = 1;
  for (const st of stageResults) {
    const start = st.canOverlap ? Math.max(1, day - Math.round(st.durationDays * 0.4)) : day;
    schedule.push({ name: st.name, startDay: start, endDay: start + st.durationDays - 1 });
    day = schedule[schedule.length - 1].endDay + 1;
  }
  const totalDurationDays = schedule[schedule.length - 1].endDay;

  // ---- Contingency ----
  const subtotal = projectPool;
  const contingencyPct = Math.max(0, contingency.pct);
  const contingencyAmount = (subtotal * contingencyPct) / 100;
  const totalCost = subtotal + contingencyAmount;

  const fmtDuration = (d: number) => d;
  void fmtDuration;

  return {
    totalArea,
    quantities: qtyList,
    materialCosts,
    totalMaterialCost,
    totalLabourCost,
    labourBreakdown,
    otherCosts: otherList,
    totalOtherCost,
    basicConstructionCost,
    serviceCosts,
    stageResults,
    totalStageCost,
    subtotal,
    contingencyPct,
    contingencyAmount,
    totalCost,
    totalDurationDays,
    totalDurationWeeks: Math.ceil(totalDurationDays / 7),
    totalDurationMonths: Math.round((totalDurationDays / 30) * 10) / 10,
    schedule,
    budgetOptions: [],
    missingInputs: missing,
  };
}

// ---- Budget comparison (Economical / Standard / Premium) ----
export function computeBudgets(input: ProjectInput, active: EstimateResult): EstimateResult['budgetOptions'] {
  const tiers: QualityTier[] = ['economical', 'standard', 'premium'];
  const labels: Record<QualityTier, string> = {
    economical: 'Economical',
    standard: 'Standard',
    premium: 'Premium',
  };
  const notes: Record<QualityTier, string> = {
    economical: 'Basic material selections and cost-conscious finishing. Estimated with lower quality factors on materials and finishing.',
    standard: 'Balanced material quality and standard finishing — the default assumption.',
    premium: 'Higher-quality materials and premium finishing. Estimated with higher quality factors on materials and finishing.',
  };
  return tiers.map((tier) => {
    const f = qualityFactor(tier);
    const mat = active.totalMaterialCost * f;
    const serv = active.serviceCosts.reduce((s, x) => s + x.cost, 0) * f;
    const lab = active.totalLabourCost * (tier === 'premium' ? 1.1 : tier === 'economical' ? 0.95 : 1);
    const other = active.totalOtherCost;
    const sub = mat + serv + lab + other;
    const cont = (sub * active.contingencyPct) / 100;
    return {
      tier,
      name: labels[tier],
      totalCost: sub + cont,
      materialCost: mat + serv,
      labourCost: lab,
      durationDays: Math.round(active.totalDurationDays * (tier === 'premium' ? 1.15 : tier === 'economical' ? 0.9 : 1)),
      notes: notes[tier],
    };
  });
}

// ---- What-if: compare original vs modified ----
export interface WhatIfDelta {
  totalCost: number;
  costDiff: number;
  costPct: number;
  durationDiff: number;
}

export function computeWhatIf(base: EstimateResult, modified: EstimateResult): WhatIfDelta {
  const costDiff = modified.totalCost - base.totalCost;
  return {
    totalCost: modified.totalCost,
    costDiff,
    costPct: base.totalCost > 0 ? (costDiff / base.totalCost) * 100 : 0,
    durationDiff: modified.totalDurationDays - base.totalDurationDays,
  };
}

// ---- LocalStorage history ----
const HISTORY_KEY = 'buildwise_history_v1';

export function loadHistory(): SavedEstimate[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveToHistory(est: SavedEstimate) {
  const all = loadHistory();
  all.unshift(est);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(all.slice(0, 50)));
}

export function deleteFromHistory(id: string) {
  const all = loadHistory().filter((e) => e.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(all));
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
}

export { formatMoney as fmtMoney };
export const fmt = formatMoney;
