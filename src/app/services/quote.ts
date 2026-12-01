
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Quote, QuoteFilters, QuoteUser } from '../models/pricing';

@Injectable({
  providedIn: 'root',
})
export class QuoteService {

  private baseUrl = `${environment.apiUrl}/quotes/`;

  constructor(private http: HttpClient) {}

  // Consultar historial de cotizaciones
  getQuotes(filters?: QuoteFilters): Observable<Quote[]> {
    let params = new HttpParams();

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, value);
        }
      });
    }

    return this.http.get<Quote[]>(
      this.baseUrl,
      { params }
    );
  }

  // Consultar una cotización específica
  getQuote(id: string): Observable<Quote> {
    return this.http.get<Quote>(
      `${this.baseUrl}${id}/`
    );
  }

  getQuoteUsers(): Observable<QuoteUser[]> {
    return this.http.get<QuoteUser[]>(
      `${this.baseUrl}users/`
    );
  }
}
