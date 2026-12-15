
import { municipality, department } from './location';
import { ProductCatalog } from './product-catalog';
import { Subsegment } from './subsegment';

export interface PricingRequest { 
    municipality_id: string;
    product_id: string;
    subsegment_id: string;
    capacity_mbps: number;
    contract_time: number;
    initial_income: number;
    initial_capex?:number;
    price_per_mbps?: number;
    is_direct : boolean;
}

export interface EvaluationResult { 
    approved: boolean;
    capex: number;
    financial_cashflow: FinancialCashFlow;
    margin: number;
    monthly_income : number;
    opex_m: number;
    payback: number;
    payback_percent : number;
    price_monthly: number;
    price_per_mbps: number;
    tir: number;
    vpn: number;    
}

export interface PriceComparison {
  breakeven: number | string | null;
  market_average: number | string | null;
  market_median: number | string | null;
  ml_price: number | string | null;
  sample_size: number | null;
  source: string | null;
  suggested_price?: number | string | null;
  tariff_base: number | string | null;
  tariff_discount: number | string | null;
  tariff_special: number | string | null;
}

export interface PricingResponse { 
    suggested: EvaluationResult;
    predicted: EvaluationResult;
    floor: EvaluationResult;
    price_comparison: PriceComparison;
 }

type DecimalValue = number | string;

export interface CashFlowPeriod {
  period: number;
  // Ingresos
  price:DecimalValue;
  nrc:DecimalValue;
  income: DecimalValue;
  // Desglose OPEX
  opex_breakdown: Record<string, DecimalValue>;
  opex: DecimalValue;
  // Cargos
  gmf: DecimalValue;
  fontic: DecimalValue;
  ica: DecimalValue;
  cartera: DecimalValue;
  charges: DecimalValue;
  // Resultados
  ebitda: DecimalValue;
  ebitda_ajustado: DecimalValue;
  // Desglose CAPEX
  capex_breakdown: Record<string, DecimalValue>;
  capex: DecimalValue;
  // Flujo de caja
  fcl: DecimalValue;
  discount_factor: DecimalValue;
  discounted_fcl: DecimalValue;
  accumulated_fcl: DecimalValue;
  vpn: DecimalValue;
  income_vpn: DecimalValue;
}

export interface FinancialCashFlow {
    project_snapshot: Record<string, unknown>;
    variables_snapshot: Record<string, unknown>;
    periods: CashFlowPeriod[];
}

export interface ProjectServiceDetails {
  department: department;
  municipality: municipality;
  product: ProductCatalog;
  subsegment: Subsegment;
}

export interface DetailedPricingRequest {
    request: PricingRequest;
    department: department;
    municipality: municipality;
    product: ProductCatalog;
    subsegment: Subsegment;
}


export interface ProjectServiceRow {
  id: number;
  request: PricingRequest;
  selected: boolean;

  loading: boolean;
  result?: PricingResponse;
  error?: string;

  pricePerMbps: number | null;
  loadingPrice: boolean;
  priceResult?: EvaluationResult;

  location?: municipality;
  details: ProjectServiceDetails;
}

export interface MultiProjectPricingRequest {
    contract_time: number;
    products: {
        capacity_mbps: number;
        product_type: string;
        product: string;
        subsegment: string;
        price_per_mbps: number | null;
        initial_income: number;
        initial_capex: number;
        is_direct: boolean;
    }[];
}

export interface IndividualEvaluationResult extends EvaluationResult {
  cost_factor : number;
}

export interface GroupEvaluationResult extends EvaluationResult {
  evaluation_type: 'group';
  products: IndividualEvaluationResult[];
}



export interface Quote {
  id: string;
  code: string;
  municipality_name: string;
  department_name: string;
  subsegment_name: string;
  product_name: string;
  capacity: number | string;
  contract_time: number;
  created_by_name: string;
  created_at: string;
  suggested_price: EvaluationResult;
  floor_price: EvaluationResult;
}

export interface QuoteFilters {
  code?: string;
  date_from?: string;
  date_to?: string;
  municipality?: string[];
  department?: string[];
  created_by?: number[];
  product?: string[];
  subsegment?: string[];

  capacity_min?: number;
  capacity_max?: number;

}

export interface QuoteUser {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  area: string;
  area_key: string;
  cargo: string;
}