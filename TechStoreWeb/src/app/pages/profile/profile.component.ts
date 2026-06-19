import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="profile-container">
      <div class="profile-card">
        <div class="profile-header">
          <h2>User Profile Settings</h2>
          <p>Update your personal information and payment methods</p>
        </div>

        <div class="profile-content">
          <!-- Left column: Profile Picture -->
          <div class="avatar-section">
            <div class="avatar-wrapper">
              <img [src]="profileImageUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + (fullName || 'user')" alt="Profile Avatar" class="profile-avatar">
            </div>
            <div class="form-group">
              <label for="profileImageUrlInput">Profile Image URL</label>
              <input type="text" id="profileImageUrlInput" [(ngModel)]="profileImageUrl" name="profileImageUrl" placeholder="Enter image link (e.g. Unsplash or web image)">
              @if (profileImageUrl) {
                <button type="button" (click)="clearProfileImage()" class="btn-clear-image">Clear Image Link</button>
              }
            </div>
          </div>

          <!-- Right column: User Details Form -->
          <form (ngSubmit)="onSave()" class="profile-form">
            @if (successMessage()) {
              <div class="alert alert-success">{{ successMessage() }}</div>
            }
            @if (errorMessage()) {
              <div class="alert alert-danger">{{ errorMessage() }}</div>
            }

            <!-- Profile Details -->
            <div class="section-title">Profile Details</div>
            <div class="form-grid">
              <div class="form-group">
                <label for="fullName">Full Name</label>
                <input type="text" id="fullName" [(ngModel)]="fullName" name="fullName" required placeholder="John Doe">
              </div>

              <div class="form-group">
                <label for="email">Email Address</label>
                <input type="email" id="email" [(ngModel)]="email" name="email" required placeholder="john.doe@example.com">
              </div>

              <div class="form-group">
                <label for="password">New Password (leave empty to keep current)</label>
                <input type="password" id="password" [(ngModel)]="password" name="password" placeholder="••••••••">
              </div>
            </div>

            <!-- Address & Payment Information -->
            <div class="section-title">Address & Payment Information</div>
            <div class="form-grid">
              <div class="form-group full-width">
                <label for="address">Address</label>
                <input type="text" id="address" [(ngModel)]="shippingAddress" name="shippingAddress" placeholder="123 Main St, City, Country">
              </div>

              <div class="form-group full-width">
                <label for="cardNumber">Card Number</label>
                <input type="text" id="cardNumber" [ngModel]="billing.cardNumber" (input)="formatCardNumber($event)" name="cardNumber" placeholder="1234 1234 1234 1234" maxlength="19" inputmode="numeric">
              </div>

              <div class="form-group">
                <label for="expiry">Expiry Date</label>
                <input type="text" id="expiry" [ngModel]="billing.expiry" (input)="formatExpiry($event)" name="expiry" placeholder="MM/YY" maxlength="5" inputmode="numeric">
              </div>

              <div class="form-group">
                <label for="cvv">CVV</label>
                <input type="text" id="cvv" [ngModel]="billing.cvv" (input)="formatCVV($event)" name="cvv" placeholder="123" maxlength="3" inputmode="numeric">
              </div>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn-save" [disabled]="loading()">
                {{ loading() ? 'Saving Changes...' : 'Save Profile Changes' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-container {
      max-width: 1100px;
      margin: 3rem auto;
      padding: 0 1.5rem;
    }
    
    .profile-card {
      background: white;
      border-radius: 16px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
      padding: 3rem;
      border: 1px solid #f0f0f0;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .profile-card:hover {
      box-shadow: 0 15px 40px rgba(0, 0, 0, 0.08);
    }

    .profile-header {
      margin-bottom: 2.5rem;
      border-bottom: 1px solid #f0f0f0;
      padding-bottom: 1.5rem;
    }

    .profile-header h2 {
      margin: 0;
      font-size: 1.8rem;
      color: #1a1a1a;
      font-weight: 700;
    }

    .profile-header p {
      margin: 0.5rem 0 0 0;
      color: #777;
      font-size: 1rem;
    }

    .profile-content {
      display: grid;
      grid-template-columns: 240px 1fr;
      gap: 4rem;
    }

    @media (max-width: 768px) {
      .profile-content {
        grid-template-columns: 1fr;
        gap: 2rem;
      }
    }

    .avatar-section {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .avatar-wrapper {
      width: 150px;
      height: 150px;
      border-radius: 50%;
      overflow: hidden;
      margin-bottom: 1.5rem;
      border: 4px solid #f0f0f0;
      box-shadow: 0 4px 12px rgba(0,0,0,0.08);
      background: #fafafa;
    }

    .profile-avatar {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s ease;
    }

    .avatar-wrapper:hover .profile-avatar {
      transform: scale(1.05);
    }

    .profile-form {
      display: block;
    }

    .section-title {
      font-size: 1.2rem;
      font-weight: 700;
      color: #333;
      margin: 2rem 0 1rem 0;
      padding-bottom: 0.5rem;
      border-bottom: 2px solid #f0f0f0;
      text-align: left;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
    }

    .full-width {
      grid-column: span 2;
    }



    @media (max-width: 768px) {
      .form-grid {
        grid-template-columns: 1fr;
      }
      .full-width {
        grid-column: span 1;
      }
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-bottom: 1rem;
      text-align: left;
      width: 100%;
    }

    .form-group label {
      font-size: 0.9rem;
      font-weight: 600;
      color: #444;
    }

    .form-group input {
      padding: 0.75rem 1rem;
      border: 1px solid #dcdcdc;
      border-radius: 8px;
      font-size: 0.95rem;
      transition: border-color 0.2s, box-shadow 0.2s;
    }

    .form-group input:focus {
      outline: none;
      border-color: #007bff;
      box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.15);
    }

    .alert {
      padding: 1rem;
      border-radius: 8px;
      margin-bottom: 1.5rem;
      font-size: 0.95rem;
      font-weight: 500;
    }

    .alert-success {
      background: #e6f4ea;
      color: #137333;
      border: 1px solid #ceead6;
    }

    .alert-danger {
      background: #fce8e6;
      color: #c5221f;
      border: 1px solid #fad2cf;
    }

    .form-actions {
      margin-top: 2rem;
      border-top: 1px solid #f0f0f0;
      padding-top: 1.5rem;
      display: flex;
      justify-content: flex-end;
    }

    .btn-save {
      padding: 0.8rem 2rem;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.2s, transform 0.1s;
    }

    .btn-save:hover:not(:disabled) {
      background: #0056b3;
      transform: translateY(-1px);
    }

    .btn-save:active:not(:disabled) {
      transform: translateY(0);
    }

    .btn-save:disabled {
      background: #b3d7ff;
      cursor: not-allowed;
    }

    .btn-clear-image {
      margin-top: 0.5rem;
      background: none;
      border: 1px solid #dc3545;
      color: #dc3545;
      border-radius: 6px;
      padding: 0.4rem 0.8rem;
      font-size: 0.85rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      width: 100%;
    }

    .btn-clear-image:hover {
      background: #dc3545;
      color: white;
    }
  `]
})
export class ProfileComponent implements OnInit {
  authService = inject(AuthService);

  fullName = '';
  email = '';
  password = '';
  profileImageUrl = '';
  shippingAddress = '';
  billing = {
    cardNumber: '',
    expiry: '',
    cvv: ''
  };

  loading = signal(false);
  successMessage = signal('');
  errorMessage = signal('');

  ngOnInit() {
    const user = this.authService.currentUser();
    if (user) {
      this.fullName = user.fullName;
      this.email = user.email;
      this.profileImageUrl = user.profileImageUrl || '';
      this.shippingAddress = user.shippingAddress || '';
      
      const cardInfo = user.creditCardInfo || '';
      if (cardInfo.trim().startsWith('{')) {
        try {
          const parsed = JSON.parse(cardInfo);
          this.billing.cardNumber = parsed.cardNumber || '';
          this.billing.expiry = parsed.expiry || '';
          this.billing.cvv = parsed.cvv || '';
        } catch (e) {
          this.billing.cardNumber = cardInfo;
        }
      } else {
        this.billing.cardNumber = cardInfo;
      }
    }
  }

  formatCardNumber(event: any) {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    if (value.length > 16) value = value.substring(0, 16);
    
    const formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    
    this.billing.cardNumber = formattedValue;
    input.value = formattedValue;
  }

  formatExpiry(event: any) {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    if (value.length > 4) value = value.substring(0, 4);
    
    if (value.length >= 3) {
      value = value.substring(0, 2) + '/' + value.substring(2);
    }
    
    this.billing.expiry = value;
    input.value = value;
  }

  formatCVV(event: any) {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    if (value.length > 3) value = value.substring(0, 3);
    this.billing.cvv = value;
    input.value = value;
  }

  onSave() {
    this.loading.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');

    const creditCardJson = JSON.stringify({
      cardNumber: this.billing.cardNumber,
      expiry: this.billing.expiry,
      cvv: this.billing.cvv
    });

    const payload = {
      fullName: this.fullName,
      email: this.email,
      creditCardInfo: creditCardJson,
      profileImageUrl: this.profileImageUrl,
      shippingAddress: this.shippingAddress,
      ...(this.password ? { password: this.password } : {})
    };

    this.authService.updateProfile(payload).subscribe({
      next: () => {
        this.loading.set(false);
        this.successMessage.set('Profile updated successfully!');
        this.password = ''; // clear password field
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to update profile. Please try again.');
      }
    });
  }

  clearProfileImage() {
    this.profileImageUrl = '';
  }
}
