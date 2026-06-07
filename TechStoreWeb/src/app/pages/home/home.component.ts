import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="home">
      <header class="hero">
        <h1>Welcome to TechStore</h1>
        <p>The best technology at your fingertips.</p>
        <a routerLink="/products" class="btn-primary">Shop All Products</a>
      </header>

      <section class="categories">
        <h2>Browse by Category</h2>
        <div class="category-grid">
          @for (cat of categories; track cat.name) {
            <div class="category-card" [routerLink]="['/products']" [queryParams]="{category: cat.name}">
              <div class="category-icon">{{ cat.icon }}</div>
              <h3>{{ cat.name }}</h3>
            </div>
          }
        </div>
      </section>
    </div>
  `,
  styles: [`
    .hero {
      text-align: center;
      padding: 4rem 2rem;
      background: linear-gradient(135deg, #007bff 0%, #00d4ff 100%);
      color: white;
      border-radius: 8px;
      margin-bottom: 3rem;
    }
    .hero h1 { font-size: 3rem; margin-bottom: 1rem; }
    .hero p { font-size: 1.2rem; margin-bottom: 2rem; }
    .btn-primary {
      background-color: white;
      color: #007bff;
      padding: 0.8rem 2rem;
      border-radius: 4px;
      text-decoration: none;
      font-weight: bold;
      transition: transform 0.3s;
      display: inline-block;
    }
    .btn-primary:hover { transform: scale(1.05); }

    .categories h2 { text-align: center; margin-bottom: 2rem; }
    .category-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
    }
    .category-card {
      background: white;
      padding: 2rem;
      text-align: center;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
      cursor: pointer;
      transition: transform 0.3s, box-shadow 0.3s;
    }
    .category-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    }
    .category-icon { font-size: 3rem; margin-bottom: 1rem; }
    .category-card h3 { color: #333; }
  `]
})
export class HomeComponent {
  categories = [
    { name: 'Computers', icon: '💻' },
    { name: 'Laptops', icon: '💻' },
    { name: 'Accessories', icon: '🖱️' },
    { name: 'Components', icon: '🔌' },
    { name: 'Peripherals', icon: '⌨️' },
    { name: 'Mobile Phones', icon: '📱' }
  ];
}
