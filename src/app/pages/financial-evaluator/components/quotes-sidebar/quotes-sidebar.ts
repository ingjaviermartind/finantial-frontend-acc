import { Component, Input, Output, EventEmitter } from '@angular/core';
import { SidebarShell } from '../../../../layouts/sidebar-shell/sidebar-shell';

@Component({
  selector: 'app-quotes-sidebar',
  standalone: true,
  imports: [
    SidebarShell
  ],
  templateUrl: './quotes-sidebar.html',
  styleUrl: './quotes-sidebar.scss',
})

export class QuotesSidebar {
  @Input() isExpanded = true;

  get canEvaluate(): boolean {
    return !!(
      false
    );
  }

  constructor () {

  }

  searchQuotes() : void {

  }
 
  hasActiveFilters(): boolean {
    return !!(
      false
    );
  }

  clearSelection(): void {

  }
}
