import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models';
import { switchMap, finalize } from 'rxjs/operators';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="product-list-page">
      <aside class="sidebar">
        <h3>Categories</h3>
        <ul>
          <li [routerLink]="['/products']" 
              [queryParams]="{category: null, search: null}" 
              [class.active]="!currentCategory">All Products</li>
          @for (cat of categories; track cat) {
            <li [routerLink]="['/products']" 
                [queryParams]="{category: cat, search: null}" 
                [class.active]="currentCategory === cat">{{ cat }}</li>
          }
        </ul>
      </aside>

      <main class="content">
        <header class="list-header">
          <h2>{{ currentCategory || 'All Products' }}</h2>
          @if (loading) {
            <p>Searching...</p>
          } @else {
            <p>{{ products.length }} products found</p>
          }
        </header>

        @if (loading) {
          <div class="loader">Loading products...</div>
        } @else {
          <div class="product-grid">
            @for (product of products; track product.productId) {
              <div class="product-card">
                <div class="img-container" [routerLink]="['/products', product.productId]">
                  <img [src]="product.imageUrl" [alt]="product.name">
                </div>
                <div class="product-info">
                  <span class="brand">{{ product.brand }}</span>
                  <h3 [routerLink]="['/products', product.productId]">{{ product.name }}</h3>
                  <p class="price">{{ product.price | currency }}</p>
                  <button (click)="addToCart(product)" class="btn-add" [disabled]="product.stock <= 0">
                    {{ product.stock > 0 ? 'Add to Cart' : 'Out of Stock' }}
                  </button>
                </div>
              </div>
            } @empty {
              <div class="no-products">
                <p>No products found matching your criteria.</p>
                <button (click)="clearFilters()" class="btn-clear">Clear all filters</button>
              </div>
            }
          </div>
        }
      </main>
    </div>
  `,
  styles: [`
    .product-list-page { display: grid; grid-template-columns: 250px 1fr; gap: 2rem; }
    .sidebar { background: white; padding: 1.5rem; border-radius: 8px; height: fit-content; }
    .sidebar h3 { margin-bottom: 1rem; border-bottom: 1px solid #eee; padding-bottom: 0.5rem; }
    .sidebar ul { list-style: none; padding: 0; }
    .sidebar li { padding: 0.5rem 0; cursor: pointer; color: #666; transition: color 0.3s; }
    .sidebar li:hover, .sidebar li.active { color: #007bff; font-weight: bold; }

    .list-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1.5rem; }
    
    .product-card { background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.05); transition: transform 0.3s; }
    .product-card:hover { transform: translateY(-5px); }
    .img-container { height: 200px; overflow: hidden; cursor: pointer; display: flex; align-items: center; justify-content: center; background: #fdfdfd; }
    .img-container img { max-width: 100%; max-height: 100%; object-fit: contain; }
    
    .product-info { padding: 1.2rem; }
    .brand { font-size: 0.8rem; color: #999; text-transform: uppercase; }
    .product-info h3 { margin: 0.5rem 0; font-size: 1rem; cursor: pointer; height: 2.5rem; overflow: hidden; }
    .price { font-weight: bold; font-size: 1.2rem; color: #333; margin-bottom: 1rem; }
    .btn-add { width: 100%; padding: 0.6rem; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; }
    .btn-add:disabled { background-color: #ccc; cursor: not-allowed; }
    
    .no-products { grid-column: 1 / -1; text-align: center; padding: 3rem; color: #666; }
    .btn-clear { margin-top: 1rem; padding: 0.5rem 1rem; background: #eee; border: none; border-radius: 4px; cursor: pointer; }
    .loader { text-align: center; padding: 5rem; font-size: 1.2rem; color: #666; }
  `]
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  categories = ['Computers', 'Laptops', 'Accessories', 'Components', 'Peripherals', 'Mobile Phones'];
  currentCategory = '';
  loading = false;
  
  productService = inject(ProductService);
  cartService = inject(CartService);
  route = inject(ActivatedRoute);
  router = inject(Router);
  cdr = inject(ChangeDetectorRef);

  ngOnInit() {
    this.route.queryParamMap.pipe(
      switchMap(params => {
        this.loading = true;
        const category = params.get('category') || '';
        const search = params.get('search') || '';
        this.currentCategory = category;
        // Ensure UI shows loading state immediately
        this.cdr.detectChanges();
        return this.productService.getProducts(search, category).pipe(
          finalize(() => {
            this.loading = false;
            this.cdr.detectChanges();
          })
        );
      })
    ).subscribe({
      next: res => {
        this.products = res;
        this.cdr.detectChanges(); // Force refresh
      },
      error: err => {
        console.error('Error loading products', err);
        this.products = [];
        this.cdr.detectChanges();
      }
    });
  }

  clearFilters() {
    this.router.navigate(['/products'], { queryParams: { category: null, search: null } });
  }

  addToCart(product: Product) {
    this.cartService.addToCart(product.productId, 1).subscribe({
      next: () => alert(`${product.name} added to cart!`),
      error: (err) => {
        if (err.status === 401) {
          alert('Please sign in to add items to cart.');
        } else {
          alert('An error occurred. Please try again.');
        }
      }
    });
  }
}
