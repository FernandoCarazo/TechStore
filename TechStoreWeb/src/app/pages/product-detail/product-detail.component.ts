import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { ReviewService } from '../../services/review.service';
import { AuthService } from '../../services/auth.service';
import { Product, Review } from '../../models';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    @if (product) {
      <div class="product-detail">
        <div class="product-main">
          <div class="image-section">
            <img [src]="product.imageUrl" [alt]="product.name">
          </div>
          <div class="info-section">
            <span class="brand">{{ product.brand }}</span>
            <h1>{{ product.name }}</h1>
            <p class="category">Category: {{ product.category }}</p>
            <p class="price">$99.99</p>
            <p class="stock" [class.low]="product.stock < 5">
              Availability: {{ product.stock > 0 ? product.stock + ' in stock' : 'Out of Stock' }}
            </p>

            <div class="actions">
              <input type="number" [(ngModel)]="quantity" min="1" [max]="product.stock" class="qty-input">
              <button (click)="addToCart()" class="btn-add" [disabled]="product.stock <= 0">
                Add to Cart
              </button>
            </div>
          </div>
        </div>

        <section class="reviews-section">
          <h2>Customer Reviews</h2>
          
          @if (authService.isLoggedIn()) {
            <div class="add-review">
              <h3>Write a Review</h3>
              <div class="rating-input">
                <label>Rating:</label>
                <select [(ngModel)]="newReview.rating">
                  <option [value]="5">5 Stars</option>
                  <option [value]="4">4 Stars</option>
                  <option [value]="3">3 Stars</option>
                  <option [value]="2">2 Stars</option>
                  <option [value]="1">1 Star</option>
                </select>
              </div>
              <textarea [(ngModel)]="newReview.comment" placeholder="Share your thoughts..."></textarea>
              <button (click)="submitReview()" class="btn-review">Submit Review</button>
            </div>
          }

          <div class="reviews-list">
            @for (review of product.reviews; track review.reviewId) {
              <div class="review-card">
                <div class="review-header">
                  <strong>{{ review.user?.fullName }}</strong>
                  <span class="rating">{{ '⭐'.repeat(review.rating) }}</span>
                  <span class="date">{{ review.createdAt | date }}</span>
                </div>
                <p>{{ review.comment }}</p>
              </div>
            } @empty {
              <p>No reviews yet for this product.</p>
            }
          </div>
        </section>
      </div>
    } @else {
      <p>Loading product...</p>
    }
  `,
  styles: [`
    .product-detail { background: white; padding: 2rem; border-radius: 8px; }
    .product-main { display: grid; grid-template-columns: 1fr 1.2fr; gap: 3rem; margin-bottom: 4rem; }
    .image-section img { width: 100%; border-radius: 8px; }
    
    .brand { color: #888; text-transform: uppercase; font-size: 0.9rem; }
    .price { font-size: 2rem; font-weight: bold; color: #333; margin: 1.5rem 0; }
    .stock { font-weight: 500; color: #28a745; }
    .stock.low { color: #dc3545; }
    
    .actions { display: flex; gap: 1rem; margin-top: 2rem; }
    .qty-input { width: 60px; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; }
    .btn-add { flex: 1; padding: 1rem; background-color: #007bff; color: white; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; }

    .reviews-section { border-top: 1px solid #eee; padding-top: 2rem; }
    .add-review { background: #f9f9f9; padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem; }
    .add-review textarea { width: 100%; height: 100px; margin: 1rem 0; padding: 0.8rem; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; }
    .btn-review { background-color: #333; color: white; padding: 0.6rem 1.5rem; border: none; border-radius: 4px; cursor: pointer; }

    .review-card { border-bottom: 1px solid #eee; padding: 1.5rem 0; }
    .review-header { display: flex; gap: 1rem; align-items: center; margin-bottom: 0.5rem; }
    .rating { color: #ffc107; }
    .date { color: #999; font-size: 0.8rem; }
  `]
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;
  quantity = 1;
  newReview = { rating: 5, comment: '' };

  route = inject(ActivatedRoute);
  productService = inject(ProductService);
  cartService = inject(CartService);
  reviewService = inject(ReviewService);
  authService = inject(AuthService);

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.productService.getProduct(id).subscribe(res => {
      this.product = res;
    });
  }

  addToCart() {
    if (!this.product) return;
    this.cartService.addToCart(this.product.productId, this.quantity).subscribe({
      next: () => alert('Added to cart!'),
      error: () => alert('Please sign in first.')
    });
  }

  submitReview() {
    if (!this.product) return;
    this.reviewService.postReview({
      productId: this.product.productId,
      rating: this.newReview.rating,
      comment: this.newReview.comment
    }).subscribe({
      next: (review) => {
        alert('Review submitted!');
        this.product?.reviews?.unshift(review);
        this.newReview = { rating: 5, comment: '' };
      },
      error: (err) => alert(err.error || 'Failed to submit review.')
    });
  }
}
