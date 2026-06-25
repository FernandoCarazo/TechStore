import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Order } from '../models';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private readonly apiUrl = 'http://localhost:5259/api/Orders';

  constructor(private http: HttpClient) {}

  getUserOrders() {
    return this.http.get<Order[]>(this.apiUrl);
  }

  checkout(couponCode?: string) {
    let params = new HttpParams();
    if (couponCode) params = params.set('couponCode', couponCode);
    
    return this.http.post<any>(`${this.apiUrl}/checkout`, null, { params });
  }

  validateCoupon(code: string) {
    return this.http.get<any>(`http://localhost:5259/api/Coupons/validate/${code}`);
  }
}
