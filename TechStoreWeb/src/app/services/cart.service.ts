import { Injectable, signal, computed, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Cart } from '../models';
import { tap } from 'rxjs/operators';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly apiUrl = 'http://localhost:5259/api/Cart';
  private cartSignal = signal<Cart | null>(null);

  cart = computed(() => this.cartSignal());
  cartCount = computed(() => this.cartSignal()?.cartDetails.reduce((acc, curr) => acc + curr.quantity, 0) ?? 0);

  constructor(private http: HttpClient, private authService: AuthService) {
    effect(() => {
      if (this.authService.isLoggedIn()) {
        this.getCart().subscribe({
          error: (err) => console.error('Error fetching cart on login/startup:', err)
        });
      } else {
        this.cartSignal.set(null);
      }
    });
  }

  getCart() {
    return this.http.get<Cart>(this.apiUrl).pipe(
      tap(cart => this.cartSignal.set(cart))
    );
  }

  addToCart(productId: number, quantity: number) {
    return this.http.post<Cart>(`${this.apiUrl}/add`, null, {
      params: { productId, quantity }
    }).pipe(
      tap(cart => this.cartSignal.set(cart))
    );
  }

  removeFromCart(productId: number) {
    return this.http.delete<Cart>(`${this.apiUrl}/remove/${productId}`).pipe(
      tap(cart => this.cartSignal.set(cart))
    );
  }

  removeAllFromCart(productId: number) {
    return this.http.delete<Cart>(`${this.apiUrl}/remove-all/${productId}`).pipe(
      tap(cart => this.cartSignal.set(cart))
    );
  }

  clearCart() {
    this.cartSignal.set(null);
  }
}
