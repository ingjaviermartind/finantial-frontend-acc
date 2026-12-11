import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import {
  ActiveService,
  ServicesMetrics
} from '../../models/services';

export interface ClientsSidebarState {
  selectedDepartmentIds: string[];
  selectedMunicipalityIds: string[];
  selectedClients: string[];

  departmentSearch: string;
  municipalitySearch: string;
  clientSearch: string;
}

export interface ClientPageState {
  sidebar: ClientsSidebarState;
  services: ActiveService[];
  servicesSearched: boolean;
  metrics: ServicesMetrics;
  expandedClientNits: string[];
  isFiltersExpanded: boolean;
}

const initialState: ClientPageState = {
  sidebar: {
    selectedDepartmentIds: [],
    selectedMunicipalityIds: [],
    selectedClients: [],
    departmentSearch: '',
    municipalitySearch: '',
    clientSearch: ''
  },
  services: [],
  servicesSearched: false,
  metrics: {
    total_services: 0,
    unique_clients: 0,
    total_mbps: 0,
    total_mrc: 0,
    mrc_svas: 0
  },
  expandedClientNits: [],
  isFiltersExpanded: true
};

@Injectable({
  providedIn: 'root'
})
export class ClientState {

  private readonly stateSubject =
    new BehaviorSubject<ClientPageState>(initialState);

  readonly state$ = this.stateSubject.asObservable();

  get snapshot(): ClientPageState {
    return this.stateSubject.value;
  }

  update(patch: Partial<ClientPageState>): void {
    this.stateSubject.next({
      ...this.snapshot,
      ...patch
    });
  }

  updateSidebar(sidebar: ClientsSidebarState): void {
    this.update({
      sidebar: { ...sidebar }
    });
  }

  saveServices(
    services: ActiveService[],
    metrics: ServicesMetrics
  ): void {
    this.update({
      services: [...services],
      metrics: { ...metrics },
      servicesSearched: true
    });
  }

  clearResults(): void {
    this.update({
      services: [],
      servicesSearched: false,
      metrics: { ...initialState.metrics }
    });
  }

  clear(): void {
    this.stateSubject.next({
      ...initialState,
      sidebar: { ...initialState.sidebar }
    });
  }
}