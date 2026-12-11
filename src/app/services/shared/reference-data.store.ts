
import { Injectable } from '@angular/core';
import { Observable, shareReplay, map, of, forkJoin } from 'rxjs';

import { Department } from '../department';
import { Municipality } from '../municipality';
import { ProductCatalogService } from '../product-catalog';
import { ClientSubsegmentService } from '../subsegments';
import { ServiceOptionsService } from '../service-options';

import { department, municipality } from '../../models/location';
import { ProductCatalog } from '../../models/product-catalog';
import { Subsegment } from '../../models/subsegment';
import { ServiceOption } from '../../models/services';

@Injectable({
  providedIn: 'root'
})
export class ReferenceDataStore {

  private departments$?: Observable<department[]>;
  private products$?: Observable<ProductCatalog[]>;
  private subsegments$?: Observable<Subsegment[]>;
  private serviceOptions$?: Observable<ServiceOption[]>;

  constructor(
    private departmentService: Department,
    private municipalityService: Municipality,
    private productCatalogService: ProductCatalogService,
    private subsegmentService: ClientSubsegmentService,
    private serviceOptionsService: ServiceOptionsService
  ) {}

  getDepartments(): Observable<department[]> {
    return this.departments$ ??= this.departmentService
      .getDepartments()
      .pipe(
        map(data =>
          [...data].sort((a, b) => a.name.localeCompare(b.name))
        ),
        shareReplay({ bufferSize: 1, refCount: false })
      );
  }

  getProducts(): Observable<ProductCatalog[]> {
    return this.products$ ??= this.productCatalogService
      .getAll()
      .pipe(
        map(data =>
          [...data].sort((a, b) =>
            a.product.localeCompare(b.product)
          )
        ),
        shareReplay({ bufferSize: 1, refCount: false })
      );
  }

  getSubsegments(): Observable<Subsegment[]> {
    return this.subsegments$ ??= this.subsegmentService
      .getAll()
      .pipe(
        map(data =>
          [...data].sort((a, b) =>
            a.name.localeCompare(b.name)
          )
        ),
        shareReplay({ bufferSize: 1, refCount: false })
      );
  }

  getServiceOptions(): Observable<ServiceOption[]> {
    return this.serviceOptions$ ??= this.serviceOptionsService
      .getServiceOptions()
      .pipe(
        shareReplay({ bufferSize: 1, refCount: false })
      );
  }

  getMunicipalities(
    departmentIds: string[]
  ): Observable<municipality[]> {

    const ids = [...new Set(departmentIds)].sort();

    if (!ids.length) {
      return of([]);
    }

    return this.municipalityService
      .getByDepartments(ids)
      .pipe(
        map(data =>
          [...data].sort((a, b) =>
            a.name.localeCompare(b.name)
          )
        )
      );
  }

  invalidateDepartments(): void {
    this.departments$ = undefined;
  }

  invalidateProducts(): void {
    this.products$ = undefined;
  }

  invalidateSubsegments(): void {
    this.subsegments$ = undefined;
  }

  invalidateServiceOptions(): void {
    this.serviceOptions$ = undefined;
  }

  invalidateAll(): void {
    this.departments$ = undefined;
    this.products$ = undefined;
    this.subsegments$ = undefined;
    this.serviceOptions$ = undefined;
  }

  preloadCommonData(): Observable<unknown> {
    return forkJoin({
      departments: this.getDepartments(),
      products: this.getProducts(),
      subsegments: this.getSubsegments()
    });
  }

  preloadEvaluatorData(): Observable<unknown> {
    return forkJoin({
      ...{
        serviceOptions: this.getServiceOptions()
      },
      ...{
        departments: this.getDepartments(),
        products: this.getProducts(),
        subsegments: this.getSubsegments()
      }
    });
  }

}
