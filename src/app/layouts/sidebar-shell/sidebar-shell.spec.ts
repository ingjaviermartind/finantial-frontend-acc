import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SidebarShell } from './sidebar-shell';

describe('SidebarShell', () => {
  let component: SidebarShell;
  let fixture: ComponentFixture<SidebarShell>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarShell],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarShell);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
