import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-success',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="success-page">
      <div class="success-card">
        <div class="icon">✅</div>
        <h1>Success!</h1>
        <p>{{ message }}</p>
        <div class="actions">
          <a routerLink="/" class="btn-primary">Return to Home</a>
          <a routerLink="/products" class="btn-secondary">Continue Shopping</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .success-page { display: flex; justify-content: center; align-items: center; min-height: 60vh; }
    .success-card { background: white; padding: 3rem; border-radius: 8px; text-align: center; box-shadow: 0 4px 20px rgba(0,0,0,0.1); max-width: 500px; }
    .icon { font-size: 4rem; margin-bottom: 1rem; }
    .success-card h1 { color: #28a745; margin-bottom: 1rem; }
    .success-card p { font-size: 1.1rem; color: #666; margin-bottom: 2rem; }
    .actions { display: flex; gap: 1rem; justify-content: center; }
    .btn-primary, .btn-secondary { padding: 0.8rem 1.5rem; border-radius: 4px; text-decoration: none; font-weight: bold; }
    .btn-primary { background: #007bff; color: white; }
    .btn-secondary { background: #f8f9fa; color: #333; border: 1px solid #ddd; }
  `]
})
export class SuccessComponent implements OnInit {
  message = 'Purchase completed successfully!';
  route = inject(ActivatedRoute);

  ngOnInit() {
    this.message = this.route.snapshot.queryParams['message'] || this.message;
  }
}
