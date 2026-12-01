import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuotesSidebar } from './quotes-sidebar';

describe('QuotesSidebar', () => {
  let component: QuotesSidebar;
  let fixture: ComponentFixture<QuotesSidebar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuotesSidebar],
    }).compileComponents();

    fixture = TestBed.createComponent(QuotesSidebar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
