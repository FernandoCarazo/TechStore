import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { Cart } from '../../models';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="cart-page">
      <h1>Your Shopping Cart</h1>

      @if (cart()?.cartDetails?.length) {
        <div class="cart-content">
          <div class="cart-items">
            @for (item of cart()?.cartDetails; track item.cartDetailId) {
              <div class="cart-item">
                <img [src]="item.product?.imageUrl || 'assets/img/placeholder.png'" [alt]="item.product?.name || 'Product'">
                <div class="item-info">
                  <h3>{{ item.product?.name || 'Loading...' }}</h3>
                  <p class="price">{{ item.unitPrice | currency }}</p>
                </div>
                <div class="item-qty">
                  <span>Qty: {{ item.quantity }}</span>
                </div>
                <div class="item-total">
                  {{ (item.unitPrice * item.quantity) | currency }}
                </div>
                <div class="item-actions">
                  <button (click)="removeItem(item.productId)" class="btn-remove" title="Remove one item">Remove</button>
                  <button (click)="removeAllItem(item.productId)" class="btn-remove-all" title="Remove all items of this product">×</button>
                </div>
              </div>
            }
          </div>

          <div class="cart-summary">
            <h3>Summary</h3>
            <div class="summary-row">
              <span>Subtotal:</span>
              <span>{{ subtotal | currency }}</span>
            </div>
            <div class="summary-row total">
              <span>Total:</span>
              <span>{{ subtotal | currency }}</span>
            </div>
            <button routerLink="/checkout" class="btn-checkout">Proceed to Checkout</button>
            <a routerLink="/products" class="continue-link">Continue Shopping</a>
          </div>
        </div>
      } @else {
        <div class="empty-cart">
          <p>Your cart is empty.</p>
          <a routerLink="/products" class="btn-primary">Browse Products</a>
        </div>
      }
    </div>
  `,
  styles: [`
    .cart-page h1 { margin-bottom: 2rem; }
    .cart-content { display: grid; grid-template-columns: 1fr 350px; gap: 2rem; }
    
    .cart-items { background: white; border-radius: 8px; padding: 1rem; }
    .cart-item { display: grid; grid-template-columns: 80px 1fr 100px 100px 120px; gap: 1rem; align-items: center; padding: 1.5rem 0; border-bottom: 1px solid #eee; }
    .cart-item img { width: 80px; height: 80px; object-fit: contain; }
    .item-info h3 { margin: 0 0 0.5rem 0; font-size: 1rem; }
    .price { color: #888; }
    .item-total { font-weight: bold; }
    .item-actions { display: flex; align-items: center; gap: 0.75rem; justify-content: flex-end; }
    .btn-remove { background: none; border: none; color: #dc3545; cursor: pointer; font-size: 0.8rem; padding: 0.25rem 0; }
    .btn-remove:hover { text-decoration: underline; }
    .btn-remove-all { background: #dc3545; border: none; color: white; cursor: pointer; font-size: 0.9rem; font-weight: bold; border-radius: 4px; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; transition: background-color 0.2s; }
    .btn-remove-all:hover { background: #c82333; }

    .cart-summary { background: white; padding: 2rem; border-radius: 8px; height: fit-content; position: sticky; top: 2rem; }
    .summary-row { display: flex; justify-content: space-between; margin-bottom: 1rem; }
    .total { border-top: 1px solid #eee; padding-top: 1rem; font-size: 1.2rem; font-weight: bold; }
    .btn-checkout { width: 100%; padding: 1rem; background-color: #007bff; color: white; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; margin: 1rem 0; }
    .continue-link { display: block; text-align: center; color: #666; font-size: 0.9rem; text-decoration: none; }

    .empty-cart { text-align: center; padding: 5rem; background: white; border-radius: 8px; }
    .btn-primary { display: inline-block; margin-top: 1rem; padding: 0.8rem 2rem; background: #007bff; color: white; text-decoration: none; border-radius: 4px; }
  `]
})
export class CartComponent implements OnInit {
  cartService = inject(CartService);
  cart = this.cartService.cart;

  get subtotal() {
    return this.cart()?.cartDetails.reduce((acc, curr) => acc + (curr.unitPrice * curr.quantity), 0) ?? 0;
  }

  ngOnInit() {
    this.cartService.getCart().subscribe();
  }

  removeItem(productId: number) {
    this.cartService.removeFromCart(productId).subscribe();
  }

  removeAllItem(productId: number) {
    this.cartService.removeAllFromCart(productId).subscribe();
  }
}
