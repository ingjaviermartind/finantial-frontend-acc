import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit
} from '@angular/core';

import { finalize, Observable, of, catchError, tap } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { Subsegment } from '../../models/subsegment';
import { ProductCatalog } from '../../models/product-catalog';
import { department, municipality } from '../../models/location';
import { ServiceOption } from '../../models/services';

import {PricingRequest} from '../../models/pricing';
import { SidebarShell } from '../../layouts/sidebar-shell/sidebar-shell';
import { ReferenceDataStore } from '../../services/shared/reference-data.store';
import { EvaluatorState } from '../../services/evaluator/evaluator.state';
import { ProjectState } from '../../services/projects/project.state';

import { SidebarFormState } from '../../services/state/sidebar-form.state';

import { AccessControlService } from '../../services/access-control';

export type EvaluatorContext = 'evaluator' | 'project';

@Component({
  selector: 'app-evaluator-sidebar',
  standalone: true,
  imports: [
    FormsModule,
    SidebarShell
  ],
  templateUrl: './evaluator-sidebar.html',
  styleUrl: './evaluator-sidebar.scss',
})
export class EvaluatorSidebar implements OnInit {

  

  @Input() isExpanded = true;
  @Input() buttonText = 'Evaluar';
  @Input() context: EvaluatorContext = 'evaluator';
  @Output() evaluate = new EventEmitter<PricingRequest>();
  @Output() aggregate = new EventEmitter<any>();
  @Output() selectedDaneChange = new EventEmitter<municipality | null>();
  

  serviceSearch = '';

  canViewUnprofitable = false;

  serviceOptions: ServiceOption[] = [];
  get selectedService(): ServiceOption | null {
    return this.currentState.selectedService;
  }

  set selectedService(value: ServiceOption | null) {
    this.updateCurrentState({ selectedService: value });
  }
  subsegments: Subsegment[] = [];
  products: ProductCatalog[] = [];
  departments: department[] = [];
  municipalities: municipality[] = [];
  get selectedDepartmentId(): string | null {
    return this.currentState.selectedDepartmentId;
  }
  set selectedDepartmentId(value: string | null) {
    this.updateCurrentState({ selectedDepartmentId: value });
  }
  get selectedMunicipalityId(): string | null {
    return this.currentState.selectedMunicipalityId;
  }

  set selectedMunicipalityId(value: string | null) {
    this.updateCurrentState({ selectedMunicipalityId: value });
  }

  loadingServiceOptions = false;

  // capacityMbps: number | null = null;
  // contractTime: number | null = null;
  // initialCapex = 0;

  get installationCharge(): number {
    return this.currentState.installationCharge;
  }

  set installationCharge(value: number) {
    this.updateCurrentState({ installationCharge: value });
  }

  get isDirect(): boolean {
    return this.currentState.isDirect;
  }

  set isDirect(value: boolean) {
    this.updateCurrentState({ isDirect: value });
  }

  constructor(
    private referenceData : ReferenceDataStore,
    private evaluatorState: EvaluatorState,
    private projectState: ProjectState,
    private accessControl : AccessControlService
  ) {}

  ngOnInit(): void {
    this.canViewUnprofitable = this.accessControl.can('locations.view_unprofitable');
    this.loadingServiceOptions = true;
    this.referenceData.getServiceOptions()
    .pipe(
      finalize(() => {
        this.loadingServiceOptions = false;
      })
    )
    .subscribe({
      next: data => {
        this.serviceOptions = data;
      },
      error: err => {
        console.error('Error cargando servicios:', err);
        this.serviceOptions = [];
      }
    });
    this.referenceData.getSubsegments()
    .subscribe({
      next: data => {
        this.subsegments = data;
      },
      error: err => {
        console.error('Error cargando subsegmentos:', err);
        this.subsegments = [];
      }
    });
    this.referenceData.getProducts()
    .subscribe({
      next: data => {
        this.products = data;
      },
      error: err => {
        console.error('Error cargando productos:', err);
        this.products = [];
      }
    });

    this.referenceData.getDepartments()
    .subscribe({
      next: data => {
        this.departments = data;

        if (this.selectedDepartmentId) {
          this.loadMunicipalities(this.selectedDepartmentId)
            .subscribe(() => {
              this.emitSelectedDaneMunicipality();
            });
        }
      },
      error: err => {
        console.error('Error cargando departamentos:', err);
        this.departments = [];
      }
    });

  }

  private get currentState(): SidebarFormState {
    return this.context === 'project'
      ? this.projectState.snapshot
      : this.evaluatorState.snapshot;
  }

  private updateCurrentState(patch: Partial<SidebarFormState>): void {
    if (this.context === 'project') {
      this.projectState.update(patch);
    } else {
      this.evaluatorState.update(patch);
    }
  }


  loadMunicipalities(departmentId: string): Observable<municipality[]> {
    return this.referenceData
    .getMunicipalities([departmentId])
    .pipe(
      tap(data => {
        this.municipalities = data;
      }),
      catchError(err => {
        console.error('Error cargando municipios:', err);
        this.municipalities = [];
        return of([]);
      })
    );
  }

  onDepartmentChange(departmentId: string): void {
    this.selectedDepartmentId = departmentId || null;
    this.selectedMunicipalityId = null;
    this.municipalities = [];

    this.selectedDaneChange.emit(null);

    if (this.selectedDepartmentId) {
    this.loadMunicipalities(this.selectedDepartmentId)
      .subscribe(() => this.emitSelectedDaneMunicipality());
    }
  }

  onMunicipalityChange(municipalityId: string | null): void {
    this.selectedMunicipalityId = municipalityId || null;
    this.emitSelectedDaneMunicipality();
  }

  private normalizeDane(value: unknown): string {
    return String(value ?? '').trim().padStart(5, '0');
  }

  private emitSelectedDaneMunicipality(): void {
    const SelectedMunicipality = this.municipalities.find(
      m => String(m.id) === String(this.selectedMunicipalityId)
    );
    this.selectedDaneChange.emit(SelectedMunicipality);
  }

  // get services(): ActiveService[] {
  //   return this.clientsState.services;
  // }


  get selectedProduct(): string | null {
    return this.currentState.selectedProduct;
  }

  get selectedSubsegment(): string | null {
    return this.currentState.selectedSubsegment;
  }

  onProductChange(product: string): void {
    this.updateCurrentState({
      selectedProduct: product || null
    });
  }

  searchServices(value: string): ServiceOption[] {
    const search = value.trim().toLowerCase();
    if (search.length < 2) {
      return [];
    }
    return this.serviceOptions
      .filter(service =>
        service.ser.toLowerCase().includes(search) ||
        (service.razon_social ?? '').toLowerCase().includes(search)
      )
      .slice(0, 30);
  }

  selectService(service: ServiceOption): void {
    this.selectedService = service;
    // Cargar producto y subsegmento
    this.updateCurrentState({
      selectedSubsegment: service.nvosubsegmento?.trim() || null,
      selectedProduct: service.producto?.trim() || null
    });
    // Cargar capacidad
    const capacity = service.capacidadbps !== null ? Number(service.capacidadbps) : null;
    this.capacityMbps = capacity !== null && Number.isFinite(capacity) ? capacity : null;

    // Buscar departamento
    const department = this.departments.find(
      d => d.name.trim().toLowerCase() ===
        (service.departamento ?? '').trim().toLowerCase()
    );
    if (!department) {
      this.selectedDepartmentId = null;
      this.selectedMunicipalityId = null;
      this.municipalities = [];
      this.selectedDaneChange.emit(null);
      return;
    }

    this.selectedDepartmentId = department.id;
    this.selectedMunicipalityId = null;

    // Cargar municipios y seleccionar por código DANE
    this.loadMunicipalities(department.id).subscribe(municipalities => {
      const serviceDane = this.normalizeDane(service.codigo_dane);
      const municipality = municipalities.find(
        m => this.normalizeDane(m.dane) === serviceDane
      );
      if (!municipality) {
        this.selectedMunicipalityId = null;
        this.selectedDaneChange.emit(null);
        console.warn(`No se encontró el municipio con DANE ${serviceDane}`);
        return;
      }
      this.selectedMunicipalityId = municipality.id;
      this.emitSelectedDaneMunicipality();
    });
  }

  onSubsegmentChange(subsegment: string): void {
    this.updateCurrentState({
      selectedSubsegment: subsegment || null
    });
  }

  evaluateService(): void {
    if (!this.canEvaluate) 
      return;
    if (!this.selectedMunicipalityId || !this.selectedProduct || !this.selectedSubsegment || !this.capacityMbps || !this.contractTime) 
      return;
    const selectedProduct = this.products.find(product => product.product === this.selectedProduct);
    const selectedSubsegment = this.subsegments.find(subsegment => subsegment.name === this.selectedSubsegment);
    const selectedDepartment = this.departments.find(department => department.id === this.selectedDepartmentId);
    const selectedMunicipality = this.municipalities.find(municipality => municipality.id === this.selectedMunicipalityId);
    if (!selectedProduct || !selectedSubsegment || !selectedDepartment || !selectedMunicipality) 
      return;
    const request: PricingRequest = {
      municipality_id: this.selectedMunicipalityId,
      product_id: selectedProduct.id,
      subsegment_id: selectedSubsegment.id,
      capacity_mbps: this.capacityMbps,
      contract_time: this.contractTime,
      initial_capex: this.initialCapex ?? 0,
      initial_income: this.installationCharge ?? 0,
      is_direct : this.isDirect
    };
    this.evaluate.emit(request);
    this.aggregate.emit({
      request,
      department: selectedDepartment,
      municipality : selectedMunicipality,
      product : selectedProduct,
      subsegment : selectedSubsegment
    })
  }

  clearSelection(): void {
    this.serviceSearch = '';
    this.selectedService = null;
    this.municipalities = [];
    this.updateCurrentState({
      selectedSubsegment: null,
      selectedProduct: null,
      selectedDepartmentId: null,
      selectedMunicipalityId: null,
      capacityMbps: null,
      contractTime: null,
      initialCapex: 0,
      installationCharge: 0,
      isDirect: true
    });
    this.selectedDaneChange.emit(null);
  }

  hasActiveFilters(): boolean {
    return !!(
      this.selectedService ||
      this.selectedSubsegment ||
      this.selectedProduct ||
      this.selectedDepartmentId ||
      this.selectedMunicipalityId ||
      this.capacityMbps !== null ||
      this.contractTime !== null ||
      this.initialCapex !== 0 ||
      this.installationCharge !== 0 ||
      !this.isDirect ||
      this.serviceSearch
    );
  }

  get capacityMbps(): number | null {
    return this.currentState.capacityMbps;
  }

  set capacityMbps(value: number | null) {
    this.updateCurrentState({ capacityMbps: value });
  }

  get contractTime(): number | null {
    return this.currentState.contractTime;
  }

  set contractTime(value: number | null) {
    this.updateCurrentState({ contractTime: value });
  }

  get initialCapex(): number {
    return this.currentState.initialCapex;
  }

  set initialCapex(value: number) {
    this.updateCurrentState({ initialCapex: value });
  }

  get canEvaluate(): boolean {
    return !!(
      this.selectedMunicipalityId &&
      this.selectedProduct &&
      this.selectedSubsegment &&
      this.capacityMbps &&
      this.contractTime !== null &&
      this.contractTime !== undefined &&
      this.contractTime > 0
    );
  }
}