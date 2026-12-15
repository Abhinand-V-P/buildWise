// BuildWise — shared types

export interface LocationDetails {
  country: string;
  state: string;
  district: string;
  city: string;
  pincode: string;
}

export type BuildingType = 'independent' | 'villa' | 'duplex' | 'apartment';
export type QualityTier = 'economical' | 'standard' | 'premium';

export interface BuildingDetails {
  buildingType: BuildingType;
  builtUpArea: number; // sq ft per floor
  floors: number;
  bedrooms: number;
  bathrooms: number;
  kitchens: number;
  livingRooms: number;
  otherRooms: number;
}

export interface ConstructionSpecs {
  foundation: 'rubble' | 'isolated' | 'raft';
  roof: 'flatRcc' | 'slopedRcc' | 'slopedTiled';
  wall: 'brick' | 'block' | 'flyAsh';
  flooringQuality: QualityTier;
  doorWindowQuality: QualityTier;
  interiorFinish: QualityTier;
  exteriorFinish: QualityTier;
  quality: QualityTier;
}

export interface LabourRates {
  mason: number;
  helper: number;
  carpenter: number;
  electrician: number;
  plumber: number;
  painter: number;
  workersPerDay: number;
  workingDaysPerWeek: number;
}

export interface MaterialRates {
  cementBrand: string;
  cementPricePerBag: number;
  steelBrand: string;
  steelPricePerKg: number;
  sandType: string;
  sandPricePerLoad: number;
  sandLoadCubicFeet: number;
  brickPricePerUnit: number;
  aggregatePricePerCubicFeet: number;
  tilePricePerSqft: number;
  paintPricePerLitre: number;
  doorWindowAllowance: number; // lump sum
  roofingMaterialRate: number; // per sqft of roof
  electricalMaterialRate: number; // per sqft
  plumbingMaterialRate: number; // per sqft
  miscMaterialRate: number; // per sqft
  otherMaterialCost: number; // lump sum
  ratesAsOf: string; // date of entered rates
}

export interface EditableQuantities {
  cementBags: number | null;
  steelKg: number | null;
  sandLoads: number | null;
  bricks: number | null;
  aggregateCubicFeet: number | null;
  tileSqft: number | null;
  paintLitres: number | null;
}

export interface EstimationCoefficients {
  cementBagsPerSqft: number;
  steelKgPerSqft: number;
  sandCubicFeetPerSqft: number;
  bricksPerSqft: number;
  aggregateCubicFeetPerSqft: number;
  tileFractionOfArea: number;
  paintLitresPerSqft: number;
}

export interface OtherCosts {
  transport: number;
  equipment: number;
  architectFees: number;
  sitePrep: number;
  permits: number;
  other: number;
}

export interface ServicePricing {
  mode: 'percentage' | 'manual';
  paintPct: number; // % of basic construction cost
  electricalPct: number;
  plumbingPct: number;
  paintManual: number;
  electricalManual: number;
  plumbingManual: number;
}

export interface Contingency {
  pct: number;
}

export interface ProjectInput {
  location: LocationDetails;
  building: BuildingDetails;
  specs: ConstructionSpecs;
  labour: LabourRates;
  materials: MaterialRates;
  coefficients: EstimationCoefficients;
  quantities: EditableQuantities; // null = auto-calc
  otherCosts: OtherCosts;
  services: ServicePricing;
  contingency: Contingency;
}

export interface MaterialQuantity {
  key: string;
  label: string;
  quantity: number;
  unit: string;
  source: 'coefficient' | 'manual';
  note: string;
}

export interface StageResult {
  index: number;
  name: string;
  materialCost: number;
  labourCost: number;
  otherCost: number;
  total: number;
  durationDays: number;
  pctOfTotal: number;
  canOverlap: boolean;
}

export interface BudgetOption {
  tier: QualityTier;
  name: string;
  totalCost: number;
  materialCost: number;
  labourCost: number;
  durationDays: number;
  notes: string;
}

export interface EstimateResult {
  totalArea: number;
  quantities: MaterialQuantity[];
  materialCosts: { key: string; label: string; cost: number }[];
  totalMaterialCost: number;
  totalLabourCost: number;
  labourBreakdown: { label: string; workerDays: number; cost: number }[];
  otherCosts: { key: string; label: string; cost: number }[];
  totalOtherCost: number;
  basicConstructionCost: number;
  serviceCosts: { label: string; cost: number; basis: string }[];
  stageResults: StageResult[];
  totalStageCost: number;
  subtotal: number; // before contingency
  contingencyPct: number;
  contingencyAmount: number;
  totalCost: number;
  totalDurationDays: number;
  totalDurationWeeks: number;
  totalDurationMonths: number;
  schedule: { name: string; startDay: number; endDay: number }[];
  budgetOptions: BudgetOption[];
  missingInputs: string[];
}

export interface SavedEstimate {
  id: string;
  name: string;
  savedAt: number;
  input: ProjectInput;
  result: EstimateResult;
}
