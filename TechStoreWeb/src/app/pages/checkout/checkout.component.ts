import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="checkout-page">
      <h1>Checkout</h1>
      
      <div class="checkout-grid">
        <form (submit)="placeOrder()" class="checkout-form">
          <section>
            <h3>Shipping Information</h3>
            <div class="form-group">
              <label>Full Name</label>
              <input type="text" [(ngModel)]="shipping.fullName" name="fullName" required>
            </div>
            <div class="form-group">
              <label>Address</label>
              <input type="text" [(ngModel)]="shipping.address" name="address" required>
            </div>
          </section>

          <section>
            <h3>Payment Details</h3>
            <div class="form-group">
              <label>Card Number</label>
              <input type="text" [ngModel]="payment.cardNumber" (input)="formatCardNumber($event)" name="cardNumber" required placeholder="1234 1234 1234 1234" maxlength="19" inputmode="numeric">
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Expiry Date</label>
                <input type="text" [ngModel]="payment.expiry" (input)="formatExpiry($event)" name="expiry" required placeholder="MM/YY" maxlength="5" inputmode="numeric">
              </div>
              <div class="form-group">
                <label>CVV</label>
                <input type="text" [ngModel]="payment.cvv" (input)="formatCVV($event)" name="cvv" required placeholder="123" maxlength="3" inputmode="numeric">
              </div>
            </div>

            @if (!hasSavedPaymentInfo) {
              <div class="checkbox-group">
                <label class="checkbox-label">
                  <input type="checkbox" [(ngModel)]="saveAsDefault" name="saveAsDefault">
                  Guardar información de pago para futuras compras
                </label>
              </div>
            }
          </section>

          <button type="submit" class="btn-place-order" [disabled]="loading">
            {{ loading ? 'Processing...' : 'Place Order' }}
          </button>
        </form>

        <aside class="order-summary">
          <h3>Order Summary</h3>
          <div class="summary-details">
            @for (item of cart()?.cartDetails; track item.cartDetailId) {
              <div class="summary-item">
                <span>{{ item.product?.name }} x {{ item.quantity }}</span>
                <span>{{ (item.unitPrice * item.quantity) | currency }}</span>
              </div>
            }
          </div>

          <div class="coupon-section">
            <div class="coupon-input-wrapper">
              <input type="text" [(ngModel)]="couponCode" (ngModelChange)="onCouponCodeChange()" placeholder="Enter coupon code">
              <button type="button" (click)="applyCoupon()" class="btn-apply-coupon" [disabled]="!couponCode.trim()">Apply</button>
            </div>
            @if (couponStatus !== null) {
              <div class="coupon-message" [class.valid]="couponStatus === 'valid'" [class.invalid]="couponStatus === 'invalid'">
                {{ couponMessage }}
              </div>
            }
          </div>

          <div class="totals">
            <div class="row">
              <span>Subtotal:</span>
              <span>{{ subtotal | currency }}</span>
            </div>
            @if (discountAmount > 0) {
              <div class="row discount-row">
                <span>Discount ({{ appliedDiscountPercentage }}%):</span>
                <span>-{{ discountAmount | currency }}</span>
              </div>
            }
            <div class="row total">
              <span>Total:</span>
              <span>{{ total | currency }}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `,
  styles: [`
    .checkout-page h1 { margin-bottom: 2rem; }
    .checkout-grid { display: grid; grid-template-columns: 1fr 400px; gap: 3rem; }
    
    .checkout-form section { background: white; padding: 2rem; border-radius: 8px; margin-bottom: 2rem; }
    .checkout-form h3 { margin-bottom: 1.5rem; color: #333; }
    .form-group { margin-bottom: 1.2rem; }
    .form-group label { display: block; margin-bottom: 0.4rem; font-size: 0.9rem; }
    .form-group input { width: 100%; padding: 0.7rem; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }

    .checkbox-group { display: flex; align-items: center; margin-top: 1.5rem; }
    .checkbox-label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-size: 0.95rem; font-weight: 500; color: #444; }
    .checkbox-label input { width: auto; margin: 0; cursor: pointer; }

    .btn-place-order { width: 100%; padding: 1.2rem; background: #28a745; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 1.1rem; cursor: pointer; }

    .order-summary { background: white; padding: 2rem; border-radius: 8px; height: fit-content; }
    .summary-item { display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 0.8rem; color: #666; }
    .coupon-section { margin: 1.5rem 0; padding: 1rem 0; border-top: 1px solid #eee; border-bottom: 1px solid #eee; }
    .coupon-section input { width: 100%; padding: 0.6rem; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; }
    .coupon-input-wrapper { display: flex; gap: 0.5rem; }
    .coupon-input-wrapper input { flex: 1; }
    .btn-apply-coupon { padding: 0.6rem 1.2rem; background: #007bff; color: white; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; transition: background 0.2s; }
    .btn-apply-coupon:hover:not(:disabled) { background: #0056b3; }
    .btn-apply-coupon:disabled { background: #ccc; cursor: not-allowed; }
    
    .coupon-message { margin-top: 0.5rem; font-size: 0.85rem; font-weight: 500; }
    .coupon-message.valid { color: #28a745; }
    .coupon-message.invalid { color: #dc3545; }

    .totals .row { display: flex; justify-content: space-between; margin-bottom: 0.5rem; }
    .totals .discount-row { color: #28a745; font-weight: 500; display: flex; justify-content: space-between; margin-bottom: 0.5rem; }
    .totals .total { font-size: 1.3rem; font-weight: bold; margin-top: 1rem; color: #333; }
  `]
})
export class CheckoutComponent implements OnInit {
  shipping = { fullName: '', address: '' };
  payment = { cardNumber: '', expiry: '', cvv: '' };
  couponCode = '';
  loading = false;
  hasSavedPaymentInfo = false;
  saveAsDefault = false;

  couponStatus: 'valid' | 'invalid' | null = null;
  couponMessage = '';
  appliedDiscountPercentage = 0;

  orderService = inject(OrderService);
  authService = inject(AuthService);
  cartService = inject(CartService);
  router = inject(Router);

  cart = this.cartService.cart;

  ngOnInit() {
    const user = this.authService.currentUser();
    if (user) {
      this.shipping.fullName = user.fullName;
      this.shipping.address = user.shippingAddress || '';
      
      const cardInfo = user.creditCardInfo || '';
      if (cardInfo.trim().startsWith('{')) {
        try {
          const parsed = JSON.parse(cardInfo);
          if (parsed && (parsed.cardNumber || parsed.expiry || parsed.cvv)) {
            this.payment.cardNumber = parsed.cardNumber || '';
            this.payment.expiry = parsed.expiry || '';
            this.payment.cvv = parsed.cvv || '';
            this.hasSavedPaymentInfo = true;
          }
        } catch (e) {
          this.payment.cardNumber = cardInfo;
        }
      } else if (cardInfo) {
        this.payment.cardNumber = cardInfo;
      }
    }
  }

  get subtotal() {
    return this.cart()?.cartDetails.reduce((acc, curr) => acc + (curr.unitPrice * curr.quantity), 0) ?? 0;
  }

  get discountAmount() {
    if (this.couponStatus === 'valid' && this.appliedDiscountPercentage > 0) {
      return this.subtotal * (this.appliedDiscountPercentage / 100);
    }
    return 0;
  }

  get total() {
    return this.subtotal - this.discountAmount;
  }

  onCouponCodeChange() {
    this.couponStatus = null;
    this.appliedDiscountPercentage = 0;
    this.couponMessage = '';
  }

  applyCoupon() {
    const code = this.couponCode.trim();
    if (!code) {
      this.couponStatus = null;
      this.couponMessage = '';
      this.appliedDiscountPercentage = 0;
      return;
    }

    this.orderService.validateCoupon(code).subscribe({
      next: (coupon) => {
        this.couponStatus = 'valid';
        this.appliedDiscountPercentage = coupon.discountPercentage;
        this.couponMessage = `Coupon applied: ${coupon.discountPercentage}% discount.`;
      },
      error: (err) => {
        this.couponStatus = 'invalid';
        this.appliedDiscountPercentage = 0;
        this.couponMessage = err.error || 'Invalid or expired coupon code.';
      }
    });
  }

  formatCardNumber(event: any) {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    if (value.length > 16) value = value.substring(0, 16);
    
    const formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    
    this.payment.cardNumber = formattedValue;
    input.value = formattedValue;
  }

  formatExpiry(event: any) {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    if (value.length > 4) value = value.substring(0, 4);
    
    if (value.length >= 3) {
      value = value.substring(0, 2) + '/' + value.substring(2);
    }
    
    this.payment.expiry = value;
    input.value = value;
  }

  formatCVV(event: any) {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    if (value.length > 3) value = value.substring(0, 3);
    this.payment.cvv = value;
    input.value = value;
  }

  placeOrder() {
    this.loading = true;

    // Check if user requested saving payment info as default
    if (this.saveAsDefault && !this.hasSavedPaymentInfo) {
      const billingInfoJson = JSON.stringify({
        cardNumber: this.payment.cardNumber,
        expiry: this.payment.expiry,
        cvv: this.payment.cvv
      });

      const user = this.authService.currentUser();
      const payload = {
        fullName: user?.fullName || this.shipping.fullName,
        email: user?.email || '',
        creditCardInfo: billingInfoJson,
        profileImageUrl: user?.profileImageUrl || '',
        shippingAddress: this.shipping.address // Save the unified address here
      };

      this.authService.updateProfile(payload).subscribe({
        next: () => {
          this.submitCheckoutOrder();
        },
        error: (err) => {
          console.error('Failed to save billing info, placing order anyway.', err);
          this.submitCheckoutOrder();
        }
      });
    } else {
      this.submitCheckoutOrder();
    }
  }

  private submitCheckoutOrder() {
    const activeCoupon = this.couponStatus === 'valid' ? this.couponCode : undefined;
    this.orderService.checkout(activeCoupon).subscribe({
      next: (res) => {
        this.cartService.clearCart();
        this.router.navigate(['/success'], { queryParams: { message: res.message } });
      },
      error: (err) => {
        alert(err.error || 'Failed to place order.');
        this.loading = false;
      }
    });
  }
}
