import { Injectable } from '@angular/core';
import { UserService } from './user';

export type Permission =
  | 'quotes.view_all'
  | 'quotes.filter_by_user'
  | 'locations.view_unprofitable'
  | 'financial.view_cards'
  | 'financial.view_charts';

const PERMISSIONS: Record<Permission, string[]> = {
  'quotes.view_all': ['pricing'],
  'quotes.filter_by_user': ['pricing'],
  'locations.view_unprofitable': ['pricing'],

  'financial.view_cards': ['pricing', 'ventas'],
  'financial.view_charts': ['pricing', 'ventas']
};

@Injectable({
  providedIn: 'root'
})
export class AccessControlService {

  constructor(
    private userService: UserService
  ) {}

  can(permission: Permission): boolean {
    const allowedAreas = PERMISSIONS[permission];

    return allowedAreas.some(area =>
      this.userService.hasArea(area)
    );
  }

  canAny(...permissions: Permission[]): boolean {
    return permissions.some(permission =>
      this.can(permission)
    );
  }

  canAll(...permissions: Permission[]): boolean {
    return permissions.every(permission =>
      this.can(permission)
    );
  }
}