import { Component } from '@angular/core';
import { PageWithSidebar } from '../../../layouts/page-with-sidebar/page-with-sidebar';
import { QuotesSidebar } from '../components/quotes-sidebar/quotes-sidebar';
import { Quote } from '../../../models/pricing';
@Component({
  selector: 'app-quotes',
  imports: [
    PageWithSidebar,
    QuotesSidebar
  ],
  templateUrl: './quotes.html',
  styleUrl: './quotes.scss',
})
export class Quotes {

  isFiltersExpanded = true;

  constructor () {

  }

  toggleFilters(): void {
    this.isFiltersExpanded = !this.isFiltersExpanded;
  }

  
}
