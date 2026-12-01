
import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { SidebarShell } from '../../../../layouts/sidebar-shell/sidebar-shell';

import {
  Quote,
  QuoteFilters,
  QuoteUser
} from '../../../../models/pricing';

import { QuoteService } from '../../../../services/quote';
import { ProductCatalogService } from '../../../../services/product-catalog';
import { ClientSubsegmentService } from '../../../../services/subsegments';
import { Municipality } from '../../../../services/municipality';
import { Department } from '../../../../services/department';
import { AccessControlService } from '../../../../services/access-control';

interface FilterOption {
  id: string;
  name: string;
  unprofitable?: boolean;
}

interface PeriodUnit {
  value: 'days' | 'weeks' | 'months';
  label: string;
}

@Component({
  selector: 'app-quotes-sidebar',
  standalone: true,
  imports: [
    SidebarShell,
    FormsModule
  ],
  templateUrl: './quotes-sidebar.html',
  styleUrl: './quotes-sidebar.scss',
})
export class QuotesSidebar implements OnInit {

  quotes: Quote[] = [];
  canViewUserFilter = false;
  canViewUnprofitable = false;

  @Input() isExpanded = true;

  // --------------------------------------------------
  // BÚSQUEDA
  // --------------------------------------------------

  quoteCode = '';

  // --------------------------------------------------
  // PERIODO
  // --------------------------------------------------

  periodValue = 1;

  periodUnit: 'days' | 'weeks' | 'months' = 'months';

  periodUnits: PeriodUnit[] = [
    { value: 'days', label: 'Días' },
    { value: 'weeks', label: 'Semanas' },
    { value: 'months', label: 'Meses' }
  ];

  // --------------------------------------------------
  // UBICACIÓN
  // --------------------------------------------------

  departments: FilterOption[] = [];
  municipalities: FilterOption[] = [];

  departmentSearch = '';
  municipalitySearch = '';

  selectedDepartmentIds: string[] = [];
  selectedMunicipalityIds: string[] = [];

  get filteredDepartments(): FilterOption[] {
    const search = this.normalize(this.departmentSearch);
    return this.departments.filter(department =>
      this.normalize(department.name).includes(search)
    );
  }

  get filteredMunicipalities(): FilterOption[] {
    const search = this.normalize(this.municipalitySearch);
    return this.municipalities.filter(municipality =>
      this.normalize(municipality.name).includes(search)
    );
  }

  get allDepartmentsSelected(): boolean {
    return (
      this.filteredDepartments.length > 0 &&
      this.filteredDepartments.every(department =>
        this.selectedDepartmentIds.includes(department.id)
      )
    );
  }

  get allMunicipalitiesSelected(): boolean {
    return (
      this.filteredMunicipalities.length > 0 &&
      this.filteredMunicipalities.every(municipality =>
        this.selectedMunicipalityIds.includes(municipality.id)
      )
    );
  }

  toggleDepartment(id: string): void {
  if (this.selectedDepartmentIds.includes(id)) {
    this.selectedDepartmentIds =
      this.selectedDepartmentIds.filter(item => item !== id);
  } else {
    this.selectedDepartmentIds = [
      ...this.selectedDepartmentIds,
      id
    ];
  }

  this.loadMunicipalities();
  }

  toggleAllDepartments(): void {
    if (this.allDepartmentsSelected) {
      const visibleIds = this.filteredDepartments.map(item => item.id);

      this.selectedDepartmentIds =
        this.selectedDepartmentIds.filter(id =>
          !visibleIds.includes(id)
        );
    } else {
      const ids = this.filteredDepartments.map(item => item.id);

      this.selectedDepartmentIds = [
        ...new Set([...this.selectedDepartmentIds, ...ids])
      ];
    }

    this.loadMunicipalities();
  }

  toggleMunicipality(id: string): void {
    if (this.selectedMunicipalityIds.includes(id)) {
      this.selectedMunicipalityIds =
        this.selectedMunicipalityIds.filter(item => item !== id);
    } else {
      this.selectedMunicipalityIds = [
        ...this.selectedMunicipalityIds,
        id
      ];
    }
  }

  toggleAllMunicipalities(): void {
    if (this.allMunicipalitiesSelected) {
      const visibleIds = this.filteredMunicipalities.map(item => item.id);

      this.selectedMunicipalityIds =
        this.selectedMunicipalityIds.filter(id => !visibleIds.includes(id));

    } else {
      const ids = this.filteredMunicipalities.map(item => item.id);

      this.selectedMunicipalityIds = [
        ...new Set([...this.selectedMunicipalityIds, ...ids])
      ];
    }
  }

  // --------------------------------------------------
  // CARACTERÍSTICAS
  // --------------------------------------------------

  capacityMin: number | null = null;
  capacityMax: number | null = null;

  products: FilterOption[] = [];
  productSearch = '';
  selectedProductIds: string[] = [];

  get filteredProducts(): FilterOption[] {
    const search = this.normalize(this.productSearch);

    return this.products.filter(product =>
      this.normalize(product.name).includes(search)
    );
  }

  get allProductsSelected(): boolean {
    return (
      this.filteredProducts.length > 0 &&
      this.filteredProducts.every(product =>
        this.selectedProductIds.includes(product.id)
      )
    );
  }

  toggleProduct(id: string): void {
    if (this.selectedProductIds.includes(id)) {
      this.selectedProductIds =
        this.selectedProductIds.filter(item => item !== id);
    } else {
      this.selectedProductIds = [
        ...this.selectedProductIds,
        id
      ];
    }
  }

  toggleAllProducts(): void {
    if (this.allProductsSelected) {
      const visibleIds = this.filteredProducts.map(item => item.id);

      this.selectedProductIds =
        this.selectedProductIds.filter(id => !visibleIds.includes(id));
    } else {
      const ids = this.filteredProducts.map(item => item.id);

      this.selectedProductIds = [
        ...new Set([...this.selectedProductIds, ...ids])
      ];
    }
  }

  subsegments: FilterOption[] = [];
  selectedSubsegmentIds: string[] = [];

  get allSubsegmentsSelected(): boolean {
    return (
      this.subsegments.length > 0 &&
      this.subsegments.every(item =>
        this.selectedSubsegmentIds.includes(item.id)
      )
    );
  }

  toggleSubsegment(id: string): void {
    if (this.selectedSubsegmentIds.includes(id)) {
      this.selectedSubsegmentIds =
        this.selectedSubsegmentIds.filter(item => item !== id);
    } else {
      this.selectedSubsegmentIds = [
        ...this.selectedSubsegmentIds,
        id
      ];
    }
  }

  toggleAllSubsegments(): void {
    if (this.allSubsegmentsSelected) {
      this.selectedSubsegmentIds = [];
    } else {
      this.selectedSubsegmentIds =
        this.subsegments.map(item => item.id);
    }
  }

  // --------------------------------------------------
  // RESPONSABLES
  // --------------------------------------------------

  users: QuoteUser[] = [];
  isLoadingUsers = false;

  userSearch = '';
  selectedUsers: QuoteUser[] = [];

  get selectedUserIds(): number[] {
    return this.selectedUsers.map(user => user.id);
  }

  get filteredUsers(): QuoteUser[] {
    const search = this.normalize(this.userSearch);

    if (search.length < 2) {
      return [];
    }

    return this.users
      .filter(user => {
        if (this.selectedUserIds.includes(user.id)) {
          return false;
        }

        const searchableText = this.normalize([
          user.full_name,
          user.first_name,
          user.last_name,
          user.username,
          user.area,
          user.cargo
        ].join(' '));

        return searchableText.includes(search);
      })
      .slice(0, 20);
  }

  // --------------------------------------------------
  // PERMISOS
  // --------------------------------------------------

  @Input() canViewAllQuotes = false;

  get canEvaluate(): boolean {
    return true;
  }

  // --------------------------------------------------
  // INICIALIZACIÓN
  // --------------------------------------------------

  constructor(
    private quoteService: QuoteService,
    private municipality: Municipality,
    private department: Department,
    private product : ProductCatalogService,
    private subsegment : ClientSubsegmentService,
    private accessControl : AccessControlService
  ) {}

  ngOnInit(): void {
      this.canViewUserFilter = this.accessControl.can('quotes.filter_by_user');

      this.canViewUnprofitable = this.accessControl.can('locations.view_unprofitable');
      this.loadDepartments();
      this.loadProducts();
      this.loadSubsegments();

      if (this.canViewAllQuotes) {
        this.loadUsers();
      }
    }

  private loadDepartments(): void {
    this.department.getDepartments().subscribe({
      next: data => {
        this.departments = [...data]
          .map(department => ({
            id: department.id,
            name: department.name,
            unprofitable: department.unprofitable
          }))
          .sort((a, b) => a.name.localeCompare(b.name));
      },
      error: error => {
        console.error('Error cargando departamentos:', error);
        this.departments = [];
      }
    });
  }

  private loadMunicipalities(): void {
    if (this.selectedDepartmentIds.length === 0) {
      this.municipalities = [];
      this.selectedMunicipalityIds = [];
      return;
    }

    this.municipality.getByDepartments(this.selectedDepartmentIds).subscribe({
      next: data => {
        this.municipalities = [...data]
          .map(municipality => ({
            id: municipality.id,
            name: municipality.name,
            unprofitable: municipality.unprofitable
          }))
          .sort((a, b) => a.name.localeCompare(b.name));

        const availableIds = this.municipalities.map(item => item.id);

        this.selectedMunicipalityIds =
          this.selectedMunicipalityIds.filter(id =>
            availableIds.includes(id)
          );
      },
      error: error => {
        console.error('Error cargando municipios:', error);
        this.municipalities = [];
        this.selectedMunicipalityIds = [];
      }
    });
  }

  

  private loadProducts(): void {
    this.product
      .getAll()
      .subscribe({
        next: data => {
          this.products = [...data]
            .map(product => ({
              id: product.id,
              name: product.product
            }))
            .sort((a, b) => a.name.localeCompare(b.name));
        },
        error: error => {
          console.error('Error cargando productos:', error);
          this.products = [];
        }
      });
  }

  private loadSubsegments(): void {
    this.subsegment
      .getAll()
      .subscribe({
        next: data => {
          this.subsegments = [...data]
            .map(subsegment => ({
              id: subsegment.id,
              name: subsegment.name
            }))
            .sort((a, b) => a.name.localeCompare(b.name));
        },
        error: error => {
          console.error('Error cargando subsegmentos:', error);
          this.subsegments = [];
        }
      });
  }

  private loadUsers(): void {
    this.isLoadingUsers = true;

    this.quoteService.getQuoteUsers().subscribe({
      next: users => {
        this.users = users;
        this.isLoadingUsers = false;
      },
      error: error => {
        console.error('Error consultando usuarios:', error);
        this.isLoadingUsers = false;
      }
    });
  }

  // --------------------------------------------------
  // PERIODO
  // --------------------------------------------------

  onPeriodChange(): void {
    this.periodValue = Math.max(1, this.periodValue || 1);
  }

  private getPeriodDates(): { date_from: string; date_to: string } {
    const today = new Date();
    const start = new Date(today);

    switch (this.periodUnit) {
      case 'days':
        start.setDate(start.getDate() - this.periodValue);
        break;

      case 'weeks':
        start.setDate(start.getDate() - this.periodValue * 7);
        break;

      case 'months':
        start.setMonth(start.getMonth() - this.periodValue);
        break;
    }

    return {
      date_from: this.formatDate(start),
      date_to: this.formatDate(today)
    };
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // --------------------------------------------------
  // USUARIOS
  // --------------------------------------------------

  selectUser(user: QuoteUser): void {
    if (this.selectedUserIds.includes(user.id)) {
      return;
    }

    this.selectedUsers = [...this.selectedUsers, user];
    this.userSearch = '';
  }

  removeUser(userId: number): void {
    this.selectedUsers = this.selectedUsers.filter(
      user => user.id !== userId
    );
  }

  clearSelectedUsers(): void {
    this.selectedUsers = [];
  }

  // --------------------------------------------------
  // UTILIDADES
  // --------------------------------------------------

  private normalize(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  // --------------------------------------------------
  // CONSULTA
  // --------------------------------------------------

  searchQuotes(): void {
    const dates = this.getPeriodDates();

    const filters: QuoteFilters = {
      code: this.quoteCode || undefined,
      ...dates,

      department: this.selectedDepartmentIds,
      municipality: this.selectedMunicipalityIds,
      product: this.selectedProductIds,
      subsegment: this.selectedSubsegmentIds,
      created_by: this.selectedUserIds,

      capacity_min: this.capacityMin ?? undefined,
      capacity_max: this.capacityMax ?? undefined
    };

    this.quoteService.getQuotes(filters).subscribe({
      next: quotes => {
        this.quotes = quotes;
        console.log(quotes);
      },
      error: error => {
        console.error('Error consultando cotizaciones:', error);
      }
    });
  }

  hasActiveFilters(): boolean {
    return !!(
      this.quoteCode ||
      this.selectedDepartmentIds.length ||
      this.selectedMunicipalityIds.length ||
      this.selectedProductIds.length ||
      this.selectedSubsegmentIds.length ||
      this.selectedUsers.length ||
      this.capacityMin !== null ||
      this.capacityMax !== null ||
      this.periodValue !== 1 ||
      this.periodUnit !== 'months'
    );
  }

  clearSelection(): void {
    this.quoteCode = '';

    this.periodValue = 1;
    this.periodUnit = 'months';

    this.departmentSearch = '';
    this.municipalitySearch = '';
    this.selectedDepartmentIds = [];
    this.selectedMunicipalityIds = [];

    this.capacityMin = null;
    this.capacityMax = null;

    this.productSearch = '';
    this.selectedProductIds = [];

    this.selectedSubsegmentIds = [];

    this.userSearch = '';
    this.selectedUsers = [];
  }
}
