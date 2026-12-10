import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit
} from '@angular/core';

import { finalize, Observable, of, catchError, map, tap } from 'rxjs';
import { FormsModule } from '@angular/forms';

import { ClientsState } from '../../services/clients-state';
import { ServiceOptionsService } from '../../services/service-options';
import { ActiveService, SelectedDaneLocation } from '../../models/services';

import { ClientSubsegmentService } from '../../services/subsegments';
import { Subsegment } from '../../models/subsegment';

import { ProductCatalogService } from '../../services/product-catalog';
import { ProductCatalog } from '../../models/product-catalog';
import { Department } from '../../services/department';
import { Municipality } from '../../services/municipality';
import { department, municipality } from '../../models/location';
import { ServiceOption } from '../../models/services';
import {
  PricingRequest,
  PricingResponse
} from '../../models/pricing';
import { SidebarShell } from '../../layouts/sidebar-shell/sidebar-shell';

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
  @Output() evaluate = new EventEmitter<PricingRequest>();
  @Output() aggregate = new EventEmitter<any>();
  @Output() selectedDaneChange = new EventEmitter<municipality | null>();

  serviceSearch = '';

  serviceOptions: ServiceOption[] = [];
  selectedService: ServiceOption | null = null;
  subsegments: Subsegment[] = [];
  products: ProductCatalog[] = [];
  departments: department[] = [];
  municipalities: municipality[] = [];
  selectedDepartmentId : string | null = null;
  selectedMunicipalityId : string | null = null;

  loadingServiceOptions = false;

  // capacityMbps: number | null = null;
  // contractTime: number | null = null;
  // initialCapex = 0;

  installationCharge: number = 0;
  isDirect: boolean = true;

  constructor(
    private clientsState: ClientsState,
    private serviceOptionsService : ServiceOptionsService,
    private clientSubsegmentService: ClientSubsegmentService,
    private productCatalogService : ProductCatalogService,
    private departmentService : Department,
    private municipalityService : Municipality
  ) {}

  ngOnInit(): void {
    this.selectedDepartmentId = this.clientsState.selectedEvaluationDepartmentId;
    this.selectedMunicipalityId = this.clientsState.selectedEvaluationMunicipalityId;
    this.capacityMbps = this.clientsState.evaluationCapacityMbps;
    this.contractTime = this.clientsState.evaluationContractTime;
    this.initialCapex = this.clientsState.evaluationInitialCapex;
    this.loadingServiceOptions = true;
    
    this.serviceOptionsService
    .getServiceOptions()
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
    this.clientSubsegmentService
      .getAll()
      .subscribe({
        next: data => {
          this.subsegments = [...data].sort(
            (a, b) => a.name.localeCompare(b.name)
          );
        },
        error: err => {
          console.error(
            'Error cargando subsegmentos:',
            err
          );
        }
      });
    this.productCatalogService
    .getAll()
    .subscribe({
      next: data => {
        this.products = [...data].sort(
          (a, b) => a.product.localeCompare(b.product)
        );
      },
      error: err => {
        console.error(
          'Error cargando productos:',
          err
        );
      }
    });

    this.departmentService
    .getDepartments()
    .subscribe({
      next: data => {
        this.departments = [...data].sort(
          (a, b) => a.name.localeCompare(b.name)
        );

        if (this.selectedDepartmentId) {
          this.loadMunicipalities(this.selectedDepartmentId).subscribe();
        }
      },
      error: err => {
        console.error(
          'Error cargando departamentos:',
          err
        );
      }
    });

  }


  loadMunicipalities(departmentId: string): Observable<municipality[]> {
    return this.municipalityService
      .getByDepartments([departmentId])
      .pipe(
        map(data =>
          [...data].sort((a, b) => a.name.localeCompare(b.name))
        ),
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

  onDepartmentChange(departmentId: string) : void {
    this.selectedDepartmentId = departmentId || null;
    this.selectedMunicipalityId = null;
    this.municipalities = [];
    this.clientsState.selectedEvaluationDepartmentId = this.selectedDepartmentId;
    this.clientsState.selectedEvaluationMunicipalityId = null;
    this.clientsState.selectedService = null;
    this.selectedDaneChange.emit(null);
    if (this.selectedDepartmentId) 
      this.loadMunicipalities(this.selectedDepartmentId).subscribe();
  }

  onMunicipalityChange(municipalityId: string | null): void {
    this.selectedMunicipalityId = municipalityId || null;
    this.clientsState.selectedEvaluationMunicipalityId = this.selectedMunicipalityId;
    this.clientsState.selectedService = null;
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

  get services(): ActiveService[] {
    return this.clientsState.services;
  }


  get selectedSubsegment(): string | null {
    return this.clientsState.selectedSubsegment;
  }

  get selectedProduct(): string | null {
    return this.clientsState.selectedProduct;
  }

  onProductChange(product: string): void {
    this.clientsState.selectedProduct = product || null;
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
    this.clientsState.selectedSubsegment = service.nvosubsegmento?.trim() || null;
    this.clientsState.selectedProduct = service.producto?.trim() || null;
    // Cargar capacidad
    const capacity = service.capacidadbps !== null
      ? Number(service.capacidadbps)
      : null;
    this.capacityMbps =
      capacity !== null && Number.isFinite(capacity)
        ? capacity
        : null;
    // Buscar departamento
    const department = this.departments.find(
      d => d.name.trim().toLowerCase() ===
        (service.departamento ?? '').trim().toLowerCase()
    );
    if (!department) {
      this.selectedDepartmentId = null;
      this.selectedMunicipalityId = null;
      this.municipalities = [];
      this.clientsState.selectedEvaluationDepartmentId = null;
      this.clientsState.selectedEvaluationMunicipalityId = null;
      this.selectedDaneChange.emit(null);
      return;
    }

    this.selectedDepartmentId = department.id;
    this.selectedMunicipalityId = null;
    this.clientsState.selectedEvaluationDepartmentId = department.id;
    this.clientsState.selectedEvaluationMunicipalityId = null;
    // Cargar municipios y seleccionar por código DANE
    this.loadMunicipalities(department.id).subscribe(municipalities => {
      const serviceDane = this.normalizeDane(service.codigo_dane);
      const municipality = municipalities.find(
        m => this.normalizeDane(m.dane) === serviceDane
      );
      if (!municipality) {
        this.selectedMunicipalityId = null;
        this.clientsState.selectedEvaluationMunicipalityId = null;
        this.selectedDaneChange.emit(null);
        console.warn(
          `No se encontró el municipio con DANE ${serviceDane}`
        );
        return;
      }
      this.selectedMunicipalityId = municipality.id;
      this.clientsState.selectedEvaluationMunicipalityId =
        municipality.id;
      this.emitSelectedDaneMunicipality();
    });
  }

  onSubsegmentChange(subsegment: string): void {
    this.clientsState.selectedSubsegment =
      subsegment || null;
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
    this.clientsState.selectedService = null;
    this.clientsState.selectedSubsegment = null;
    this.clientsState.selectedProduct = null;
    this.clientsState.selectedEvaluationDepartmentId = null;
    this.clientsState.selectedEvaluationMunicipalityId = null;
    this.selectedDepartmentId = null;
    this.selectedMunicipalityId = null;
    this.municipalities = [];
    this.capacityMbps = null;
    this.contractTime = null;
    this.initialCapex = 0;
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
      this.serviceSearch
    );
  }

  get capacityMbps(): number | null {
    return this.clientsState.evaluationCapacityMbps;
  }

  set capacityMbps(value: number | null) {
    this.clientsState.evaluationCapacityMbps = value;
  }

  get contractTime(): number | null {
    return this.clientsState.evaluationContractTime;
  }

  set contractTime(value: number | null) {
    this.clientsState.evaluationContractTime = value;
  }

  get initialCapex(): number {
    return this.clientsState.evaluationInitialCapex;
  }

  set initialCapex(value: number) {
    this.clientsState.evaluationInitialCapex = value;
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