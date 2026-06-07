import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User, Product, Coupon } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private readonly usersUrl = 'http://localhost:5259/api/Users';
  private readonly productsUrl = 'http://localhost:5259/api/Products';
  private readonly couponsUrl = 'http://localhost:5259/api/Coupons';

  constructor(private http: HttpClient) {}

  // User Management
  getUsers() {
    return this.http.get<User[]>(this.usersUrl);
  }

  toggleAdmin(userId: number) {
    return this.http.post(`${this.usersUrl}/toggle-admin/${userId}`, {});
  }

  // Product Management
  postProduct(product: Partial<Product>) {
    return this.http.post<Product>(this.productsUrl, product);
  }

  putProduct(id: number, product: Partial<Product>) {
    return this.http.put(`${this.productsUrl}/${id}`, product);
  }

  deleteProduct(id: number) {
    return this.http.delete(`${this.productsUrl}/${id}`);
  }

  // Coupon Management
  getCoupons() {
    return this.http.get<Coupon[]>(this.couponsUrl);
  }

  generateCoupon(percentage: number) {
    return this.http.post<Coupon>(`${this.couponsUrl}/generate`, null, {
      params: { percentage }
    });
  }

  deleteCoupon(id: number) {
    return this.http.delete(`${this.couponsUrl}/${id}`);
  }
}
