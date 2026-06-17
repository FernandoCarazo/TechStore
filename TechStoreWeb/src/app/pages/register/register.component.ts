import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>Create Account</h2>
        <form (submit)="onRegister()">
          <div class="form-group">
            <label>Full Name</label>
            <input type="text" [ngModel]="fullName()" (ngModelChange)="fullName.set($event)" name="fullName" required placeholder="Enter your full name">
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" [ngModel]="email()" (ngModelChange)="email.set($event)" name="email" required placeholder="Enter your email">
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" [ngModel]="password()" (ngModelChange)="password.set($event)" name="password" required placeholder="Create a password">
          </div>
          <button type="submit" class="btn-submit" [disabled]="loading()">
            {{ loading() ? 'Creating account...' : 'Register' }}
          </button>
        </form>
        @if (error()) {
          <p class="error-msg">{{ error() }}</p>
        }
        <p class="switch-auth">
          Already have an account? <a routerLink="/login">Sign In here</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-container { display: flex; justify-content: center; align-items: center; min-height: 70vh; }
    .auth-card { background: white; padding: 2.5rem; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); width: 100%; max-width: 400px; }
    .auth-card h2 { margin-bottom: 2rem; text-align: center; }
    .form-group { margin-bottom: 1.5rem; }
    .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 500; }
    .form-group input { width: 100%; padding: 0.75rem; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; }
    .btn-submit { width: 100%; padding: 0.8rem; background-color: #28a745; color: white; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; }
    .btn-submit:disabled { background-color: #ccc; }
    .error-msg { color: #dc3545; margin-top: 1rem; text-align: center; }
    .switch-auth { margin-top: 1.5rem; text-align: center; font-size: 0.9rem; }
  `]
})
export class RegisterComponent {
  fullName = signal('');
  email = signal('');
  password = signal('');
  loading = signal(false);
  error = signal('');

  authService = inject(AuthService);
  router = inject(Router);

  onRegister() {
    this.loading.set(true);
    this.error.set('');
    this.authService.register({ 
      fullName: this.fullName(), 
      email: this.email(), 
      password: this.password() 
    }).subscribe({
      next: () => {
        alert('Account created successfully! Please sign in.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.error.set(err.error || 'Registration failed');
        this.loading.set(false);
      }
    });
  }
}

