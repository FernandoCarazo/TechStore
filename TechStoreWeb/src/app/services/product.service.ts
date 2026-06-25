import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Product } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly apiUrl = 'http://localhost:5259/api/Products';

  constructor(private http: HttpClient) {}

  getProducts(search?: string, category?: string, includeInactive?: boolean) {
    let params = new HttpParams();
    const cleanSearch = search?.trim();
    const cleanCategory = category?.trim();

    if (cleanSearch) params = params.set('search', cleanSearch);
    if (cleanCategory) params = params.set('category', cleanCategory);
    if (includeInactive !== undefined) params = params.set('includeInactive', includeInactive.toString());
    
    return this.http.get<Product[]>(this.apiUrl, { params });
  }

  getProduct(id: number) {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }
}
