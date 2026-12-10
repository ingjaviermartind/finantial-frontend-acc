
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import Decimal from 'decimal.js';
import { FinancialCashFlow, CashFlowPeriod } from '../../../../models/pricing';

type Granularity = 'month' | 'quarter' | 'year';
type ValueSource = 'direct' | 'opex' | 'capex';

type DecimalValue = number | string;

interface CashFlowRow {
  key: string;
  label: string;
  section: string;
  source: ValueSource;
}

interface DisplayPeriod {
  key: string;
  label: string;
  periods: CashFlowPeriod[];
}

@Component({
  selector: 'app-cash-flow-detail',
  standalone: true,
  imports: [CurrencyPipe, DecimalPipe],
  templateUrl: './cashflow-detail.html',
  styleUrl: './cashflow-detail.scss'
})
export class CashFlowDetail {

  @Input({ required: true }) cashFlow!: FinancialCashFlow;
  @Output() back = new EventEmitter<void>();

  @Input() title = 'Flujo de caja detallado';
  @Input() subtitle = 'Consulta la evolución financiera y el detalle de los resultados por periodo.';

  granularity: Granularity = 'month';

  private readonly startDate = this.calculateStartDate();

  private calculateStartDate(): Date {
    const date = new Date();
    date.setDate(date.getDate() + 20);

    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  private getPeriodDate(periodNumber: number): Date {
    return new Date(
      this.startDate.getFullYear(),
      this.startDate.getMonth() + periodNumber,
      1
    );
  }

  private getMonthLabel(date: Date): string {
    const month = new Intl.DateTimeFormat('es-CO', {
      month: 'short'
    })
      .format(date)
      .replace('.', '')
      .toLowerCase();

    return `${month}-${date.getFullYear()}`;
  }

  readonly rows: CashFlowRow[] = [
    { key: 'nrc', label: 'Cargo de instalación', section: 'Ingresos', source: 'direct' },
    { key: 'price', label: 'Precio', section: 'Ingresos', source: 'direct' },
    { key: 'income', label: 'Ingresos', section: 'Ingresos', source: 'direct' },

    { key: 'gmf', label: 'GMF', section: 'Cargos', source: 'direct' },
    { key: 'fontic', label: 'FONTIC', section: 'Cargos', source: 'direct' },
    { key: 'ica', label: 'ICA', section: 'Cargos', source: 'direct' },
    { key: 'cartera', label: 'Cartera', section: 'Cargos', source: 'direct' },
    { key: 'charges', label: 'Total cargos', section: 'Cargos', source: 'direct' },

    { key: 'eth_output', label: 'Salida internet', section: 'Desglose OPEX', source: 'opex' },
    { key: 'oym', label: 'Operación y mantenimiento', section: 'Desglose OPEX', source: 'opex' },
    { key: 'poles', label: 'Postes', section: 'Desglose OPEX', source: 'opex' },
    { key: 'ducts', label: 'Ductos', section: 'Desglose OPEX', source: 'opex' },
    { key: 'call_center', label: 'Call Center', section: 'Desglose OPEX', source: 'opex' },
    { key: 'distribution', label: 'Distribución', section: 'Desglose OPEX', source: 'opex' },
    { key: 'collection', label: 'Recaudo', section: 'Desglose OPEX', source: 'opex' },
    { key: 'commission', label: 'Comisión de venta', section: 'Desglose OPEX', source: 'opex' }, 
    { key: 'operational_risk', label: 'Riesgo operacional', section: 'Desglose OPEX', source: 'opex' },
    { key: 'opex_without_charges', label: 'OPEX sin cargos', section: 'Desglose OPEX', source: 'direct' },
    { key: 'opex', label: 'OPEX total', section: 'Desglose OPEX', source: 'direct' },

    { key: 'web_capex', label: 'CAPEX de red', section: 'Desglose CAPEX', source: 'capex' },
    { key: 'initial_capex', label: 'CAPEX inicial', section: 'Desglose CAPEX', source: 'capex' },
    { key: 'unforeseen_capex', label: 'Imprevistos en CAPEX', section: 'Desglose CAPEX', source: 'capex' },
    { key: 'capex', label: 'CAPEX total', section: 'Desglose CAPEX', source: 'direct' },

    { key: 'ebitda', label: 'EBITDA', section: 'Resultados', source: 'direct' },
    { key: 'ebitda_ajustado', label: 'EBIT', section: 'Resultados', source: 'direct' },
    
    { key: 'fcl', label: 'Flujo de caja libre', section: 'Flujo de caja', source: 'direct' },
    { key: 'accumulated_fcl', label: 'FCL acumulado', section: 'Flujo de caja', source: 'direct' },
    { key: 'discount_factor', label: 'Factor de descuento', section: 'Flujo de caja', source: 'direct' },
    { key: 'discounted_fcl', label: 'FCL descontado', section: 'Flujo de caja', source: 'direct' },
    { key: 'vpn', label: 'VPN', section: 'Flujo de caja', source: 'direct' },
    { key: 'income_vpn', label: 'VPN del ingreso', section: 'Flujo de caja', source: 'direct' }
  ];

  get periods(): CashFlowPeriod[] {
    return this.cashFlow?.periods ?? [];
  }

  get initialPeriod(): CashFlowPeriod | undefined {
    return this.periods.find(period => period.period === 0);
  }

  get monthlyPeriods(): CashFlowPeriod[] {
    return this.periods.filter(period => period.period > 0);
  }

  get displayPeriods(): DisplayPeriod[] {
    const groups = new Map<string, DisplayPeriod>();

    for (const period of this.monthlyPeriods) {
      const date = this.getPeriodDate(period.period);
      const year = date.getFullYear();
      const month = date.getMonth();

      let key: string;
      let label: string;

      switch (this.granularity) {
        case 'quarter': {
          const quarter = Math.floor(month / 3) + 1;
          key = `${year}-Q${quarter}`;
          label = `T${quarter} ${year}`;
          break;
        }

        case 'year': {
          key = `${year}`;
          label = `${year}`;
          break;
        }

        default: {
          key = `${year}-${month}`;
          label = this.getMonthLabel(date);
          break;
        }
      }

      if (!groups.has(key)) {
        groups.set(key, {
          key,
          label,
          periods: []
        });
      }

      groups.get(key)!.periods.push(period);
    }

    return Array.from(groups.values());
  }

  get sections(): string[] {
    return [...new Set(this.rows.map(row => row.section))];
  }

  getRows(section: string): CashFlowRow[] {
    return this.rows.filter(row => row.section === section);
  }

  get totalDisplayedPeriods(): number {
    return this.displayPeriods.length + (this.initialPeriod ? 1 : 0);
  }

  getValue(
    period: CashFlowPeriod,
    key: string,
    source: ValueSource
  ): number {
    let value: number | string | null | undefined;

    switch (source) {
      case 'opex':
        value = period.opex_breakdown?.[key];
        break;

      case 'capex':
        value = period.capex_breakdown?.[key];
        break;

      default:
        value = period[key as keyof CashFlowPeriod] as
          number | string | null | undefined;
    }

    const numericValue = Number(value ?? 0);

    return Number.isFinite(numericValue) ? numericValue : 0;
  }

  getDisplayValue(
    displayPeriod: DisplayPeriod,
    key: string,
    source: ValueSource
  ): number {
    const values = displayPeriod.periods.map(period => {
      let value: DecimalValue;

      switch (source) {
        case 'opex':
          value = period.opex_breakdown?.[key] ?? 0;
          break;

        case 'capex':
          value = period.capex_breakdown?.[key] ?? 0;
          break;

        default:
          value = period[key as keyof CashFlowPeriod] as DecimalValue;
      }

      return new Decimal(value ?? 0);
    });

    if (!values.length) return 0;

    if (
      key === 'accumulated_fcl' ||
      key === 'vpn' ||
      key === 'discount_factor' ||
      key === 'income_vpn'
    ) {
      return values[values.length - 1].toNumber();
    }

    return values
      .reduce((total, value) => total.plus(value), new Decimal(0))
      .toNumber();
  }

  goBack(): void {
    this.back.emit();
  }

  getVisibleRows(section: string): CashFlowRow[] {
    return this.getRows(section).filter(row =>
      row.key !== 'discount_factor' || this.granularity === 'month'
    );
  }
}
