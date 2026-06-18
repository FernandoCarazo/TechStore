import { Component, inject, OnInit, AfterViewInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { ReviewService } from '../../services/review.service';
import { AuthService } from '../../services/auth.service';
import { Product, Review } from '../../models';
import { FormsModule } from '@angular/forms';

declare var lucide: any;

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="container py-5">
      <!-- State 1: Loading -->
      @if (loading()) {
        <div class="loader-container">
          <div class="spinner"></div>
          <p>DEBUG: Fetching product data...</p>
        </div>
      } 
      
      <!-- State 2: Error -->
      @else if (error()) {
        <div class="error-container">
          <i data-lucide="alert-triangle" class="error-icon"></i>
          <h2>Operation Failed</h2>
          <p>{{ error() }}</p>
          <button routerLink="/products" class="btn-primary mt-3">Back to Catalog</button>
        </div>
      } 
      
      <!-- State 3: Content Ready -->
      @else if (product()) {
        <nav class="breadcrumb">
          <a routerLink="/products">Products</a>
          <span class="separator">/</span>
          <span class="current">{{ product()!.name }}</span>
        </nav>

        <div class="product-grid">
          <!-- Image Section -->
          <div class="image-gallery">
            <div class="main-image">
              <img [src]="product()!.imageUrl" [alt]="product()!.name" (error)="onImgError($event)">
            </div>
          </div>

          <!-- Info Section -->
          <div class="product-info">
            <div class="badge">{{ product()!.category }}</div>
            <h1 class="product-title">{{ product()!.name }}</h1>
            <div class="brand-info">
              <span>Brand: <strong>{{ product()!.brand }}</strong></span>
            </div>

            <div class="rating-summary">
              <span class="stars">
                @for (star of [1,2,3,4,5]; track star) {
                  <i data-lucide="star" [ngClass]="{'filled': star <= averageRating()}"></i>
                }
              </span>
              <span class="review-count">({{ product()!.reviews?.length || 0 }} reviews)</span>
            </div>

            <div class="price-section">
              <span class="price">{{ product()!.price | currency }}</span>
              <span class="tax-info">Includes VAT and all taxes</span>
            </div>

            <p class="description">
              Experience the best in technology with the {{ product()!.name }}. 
              This {{ product()!.brand }} device is designed to provide exceptional performance and 
              durability for all your professional and personal needs.
            </p>

            <div class="stock-status" [class.out]="product()!.stock <= 0">
              <i [attr.data-lucide]="product()!.stock > 0 ? 'check-circle' : 'alert-circle'"></i>
              @if (product()!.stock > 10) {
                In Stock
              } @else if (product()!.stock > 0) {
                Only {{ product()!.stock }} units left!
              } @else {
                Out of Stock
              }
            </div>

            <div class="purchase-actions">
              <div class="qty-selector">
                <button (click)="updateQty(-1)" [disabled]="quantity() <= 1">-</button>
                <input type="number" [ngModel]="quantity()" (ngModelChange)="quantity.set($event)" min="1" [max]="product()!.stock">
                <button (click)="updateQty(1)" [disabled]="quantity() >= product()!.stock">+</button>
              </div>
              <button (click)="addToCart()" class="btn-primary" [disabled]="product()!.stock <= 0">
                <i data-lucide="shopping-cart"></i>
                Add to Cart
              </button>
            </div>

            <div class="features">
              <div class="feature-item">
                <i data-lucide="truck"></i>
                <div>
                  <strong>Free Delivery</strong>
                  <p>On orders over $500</p>
                </div>
              </div>
              <div class="feature-item">
                <i data-lucide="shield-check"></i>
                <div>
                  <strong>2 Year Warranty</strong>
                  <p>Manufacturer protection</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <section class="details-tabs">
          <div class="tab-header">
            <button class="active">Reviews ({{ product()!.reviews?.length || 0 }})</button>
          </div>

          <div class="tab-content">
            <div class="reviews-layout">
              <div class="reviews-list">
                @for (review of sortedReviews(); track review.reviewId) {
                  <div class="review-card">
                    <div class="review-meta">
                      <div class="user-avatar">
                        {{ review.user?.fullName?.charAt(0) }}
                      </div>
                      <div>
                        <strong>{{ review.user?.fullName }}</strong>
                        <div class="review-stars">
                          @for (s of [1,2,3,4,5]; track s) {
                            <svg 
                              viewBox="0 0 24 24" 
                              fill="none" 
                              stroke="currentColor" 
                              stroke-width="2" 
                              stroke-linecap="round" 
                              stroke-linejoin="round" 
                              class="star-svg small" 
                              [class.filled]="s <= review.rating"
                            >
                              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                            </svg>
                          }
                          <span class="date">{{ review.createdAt | date:'mediumDate' }}</span>
                        </div>
                      </div>

                      @if (authService.isLoggedIn() && review.userId === authService.currentUser()?.userId) {
                        <div class="review-actions">
                          <button (click)="editReview(review)" class="btn-icon" title="Edit">
                            <i data-lucide="pencil"></i>
                          </button>
                          <button (click)="deleteReview(review.reviewId)" class="btn-icon delete" title="Delete">
                            <i data-lucide="x"></i>
                          </button>
                        </div>
                      }
                    </div>

                    @if (editingReview()?.reviewId === review.reviewId) {
                      <div class="edit-review-form">
                        <div class="star-rating-input">
                          @for (s of [1,2,3,4,5]; track s) {
                            <span 
                              class="star-clickable"
                              (click)="updateEditingRating(s)"
                              [class.active]="s <= editingReview()!.rating"
                            >
                              <i data-lucide="star"></i>
                            </span>
                          }
                        </div>
                        <textarea 
                          [ngModel]="editingReview()!.comment" 
                          (ngModelChange)="updateEditingComment($event)"
                          rows="3"
                        ></textarea>
                        <div class="edit-review-actions">
                          <button (click)="saveReview()" class="btn-save">Save</button>
                          <button (click)="cancelEdit()" class="btn-cancel">Cancel</button>
                        </div>
                      </div>
                    } @else {
                      <p class="review-text">{{ review.comment }}</p>
                    }
                  </div>
                } @empty {
                  <div class="empty-state">
                    <i data-lucide="message-square"></i>
                    <p>No reviews yet. Be the first to share your experience!</p>
                  </div>
                }
              </div>

              <div class="review-form-container">
                @if (authService.isLoggedIn()) {
                  <div class="review-form">
                    <h3>Leave a Review</h3>
                    <div class="star-rating-input">
                      @for (s of [1,2,3,4,5]; track s) {
                        <span 
                          class="star-clickable"
                          (click)="updateReviewRating(s)"
                          [class.active]="s <= newReview().rating"
                        >
                          <i data-lucide="star"></i>
                        </span>
                      }
                    </div>
                    <textarea 
                      [ngModel]="newReview().comment" 
                      (ngModelChange)="updateReviewComment($event)"
                      placeholder="What did you like or dislike about this product?"
                      rows="4"
                    ></textarea>
                    <button (click)="submitReview()" class="btn-submit-review" [disabled]="!newReview().comment">
                      Post Review
                    </button>
                  </div>
                } @else {
                  <div class="login-prompt">
                    <p>Want to review this product?</p>
                    <a routerLink="/login" class="btn-outline">Sign in to comment</a>
                  </div>
                }
              </div>
            </div>
          </div>
        </section>
      } 
      
      <!-- State 4: Unexpected (Product is null but no error/loading) -->
      @else {
        <div class="error-container">
          <i data-lucide="help-circle" class="error-icon"></i>
          <h2>No Data Found</h2>
          <p>The server returned an empty response for this product.</p>
          <button routerLink="/products" class="btn-primary mt-3">Back to Catalog</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .container { max-width: 1200px; margin: 0 auto; padding: 0 1rem; }
    .py-5 { padding: 3rem 0; }
    
    .breadcrumb { display: flex; gap: 0.5rem; color: var(--text-muted); font-size: 0.9rem; margin-bottom: 2rem; }
    .breadcrumb a { color: var(--text-muted); }
    .breadcrumb .current { color: var(--text-main); font-weight: 500; }

    .product-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; margin-bottom: 5rem; }
    
    @media (max-width: 992px) {
      .product-grid { grid-template-columns: 1fr; gap: 2rem; }
    }

    .image-gallery { position: sticky; top: 120px; }
    .main-image { background: white; padding: 2rem; border-radius: 16px; border: 1px solid var(--border-color); overflow: hidden; }
    .main-image img { width: 100%; height: auto; transition: transform 0.5s ease; }
    .main-image:hover img { transform: scale(1.05); }

    .badge { display: inline-block; padding: 0.4rem 1rem; background: #e9ecef; border-radius: 50px; font-size: 0.8rem; font-weight: 600; color: #495057; text-transform: uppercase; margin-bottom: 1rem; }
    .product-title { font-size: 2.5rem; margin-bottom: 0.5rem; color: var(--dark-bg); }
    .brand-info { margin-bottom: 1.5rem; color: var(--text-muted); }

    .rating-summary { display: flex; align-items: center; gap: 1rem; margin-bottom: 2rem; }
    .stars { display: flex; gap: 2px; }
    .stars i, .review-stars i { width: 20px; color: #dee2e6; display: inline-block; }
    .stars i.filled, .review-stars i.filled, .filled, .filled svg { color: #ffc107 !important; fill: #ffc107 !important; }
    
    /* Extra guarantee for Lucide SVGs */
    [data-lucide="star"].filled, 
    .filled [data-lucide="star"],
    .filled svg,
    svg.filled { 
      fill: #ffc107 !important; 
      color: #ffc107 !important;
    }

    .price-section { margin-bottom: 2rem; border-bottom: 1px solid var(--border-color); padding-bottom: 2rem; }
    .price { font-size: 2.5rem; font-weight: 800; color: var(--primary-color); display: block; }
    .tax-info { font-size: 0.85rem; color: var(--text-muted); }

    .description { font-size: 1.1rem; line-height: 1.8; color: #555; margin-bottom: 2.5rem; }

    .stock-status { display: flex; align-items: center; gap: 0.5rem; font-weight: 600; color: #28a745; margin-bottom: 1.5rem; }
    .stock-status i { width: 20px; }
    .stock-status.out { color: #dc3545; }

    .purchase-actions { display: flex; gap: 1.5rem; margin-bottom: 3rem; }
    .qty-selector { display: flex; align-items: center; border: 1px solid var(--border-color); border-radius: 12px; overflow: hidden; }
    .qty-selector button { padding: 0.8rem 1.2rem; background: white; border: none; cursor: pointer; font-size: 1.2rem; transition: background 0.2s; }
    .qty-selector button:hover { background: #f8f9fa; }
    .qty-selector input { width: 50px; text-align: center; border: none; font-weight: 600; font-size: 1rem; }
    
    .btn-primary { flex: 1; display: flex; align-items: center; justify-content: center; gap: 0.8rem; background: var(--primary-color); color: white; border: none; border-radius: 12px; font-weight: 700; font-size: 1.1rem; cursor: pointer; transition: all 0.3s; }
    .btn-primary:hover { background: var(--primary-hover); transform: translateY(-2px); box-shadow: 0 8px 20px rgba(0, 123, 255, 0.3); }
    .btn-primary:disabled { background: #ccc; cursor: not-allowed; transform: none; box-shadow: none; }

    .features { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; border-top: 1px solid var(--border-color); padding-top: 2rem; }
    .feature-item { display: flex; gap: 1rem; align-items: center; }
    .feature-item i { width: 24px; color: var(--primary-color); }
    .feature-item strong { display: block; font-size: 0.95rem; }
    .feature-item p { font-size: 0.85rem; color: var(--text-muted); margin: 0; }

    .details-tabs { border-top: 1px solid var(--border-color); padding-top: 4rem; }
    .tab-header { margin-bottom: 3rem; border-bottom: 1px solid var(--border-color); }
    .tab-header button { background: none; border: none; padding: 1rem 2rem; font-size: 1.2rem; font-weight: 700; color: var(--text-muted); cursor: pointer; position: relative; }
    .tab-header button.active { color: var(--primary-color); }
    .tab-header button.active::after { content: ''; position: absolute; bottom: -1px; left: 0; width: 100%; height: 3px; background: var(--primary-color); }

    .reviews-layout { display: grid; grid-template-columns: 1.5fr 1fr; gap: 4rem; }
    @media (max-width: 768px) { .reviews-layout { grid-template-columns: 1fr; } }

    .review-card { background: white; padding: 2rem; border-radius: 16px; border: 1px solid var(--border-color); margin-bottom: 1.5rem; transition: transform 0.2s; }
    .review-meta { display: flex; gap: 1rem; align-items: center; margin-bottom: 1rem; position: relative; }
    .user-avatar { width: 45px; height: 45px; background: #e7f1ff; color: var(--primary-color); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1.2rem; }
    .review-stars { display: flex; align-items: center; gap: 4px; }
    .review-stars .star-svg.small { width: 18px; height: 18px; color: #dee2e6; transition: all 0.2s; }
    .review-stars .star-svg.filled { color: #ffc107; fill: #ffc107; }
    .review-stars .date { margin-left: 0.8rem; font-size: 0.85rem; color: var(--text-muted); }
    .review-text { color: #555; line-height: 1.6; }

    .review-actions { position: absolute; right: 0; top: 0; display: flex; gap: 0.5rem; }
    .btn-icon { background: none; border: none; cursor: pointer; padding: 5px; color: var(--text-muted); transition: color 0.2s; display: flex; align-items: center; }
    .btn-icon:hover { color: var(--text-main); }
    .btn-icon.delete:hover { color: #dc3545; }
    .btn-icon i { width: 18px; height: 18px; }

    .edit-review-form { margin-top: 1rem; background: #f8f9fa; padding: 1rem; border-radius: 8px; }
    .edit-review-actions { display: flex; gap: 1rem; margin-top: 1rem; }
    .btn-save { background: var(--primary-color); color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; }
    .btn-cancel { background: #6c757d; color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; }

    .review-form { background: #f8f9fa; padding: 2rem; border-radius: 16px; position: sticky; top: 120px; }
    .star-rating-input { display: flex; gap: 0.5rem; margin-bottom: 1.5rem; }
    .star-clickable { cursor: pointer; color: #dee2e6; transition: all 0.2s; display: inline-block; padding: 2px; }
    .star-clickable.active { color: #ffc107; }
    .star-clickable.active i, .star-clickable.active svg { fill: #ffc107; }
    .star-clickable:hover { transform: scale(1.2); }
    .star-clickable i, .star-clickable svg { width: 28px; height: 28px; }
    .review-form textarea { width: 100%; border: 1px solid var(--border-color); border-radius: 12px; padding: 1rem; font-family: inherit; margin-bottom: 1.5rem; outline: none; transition: border-color 0.2s; }
    .review-form textarea:focus { border-color: var(--primary-color); }
    .btn-submit-review { width: 100%; padding: 1rem; background: var(--dark-bg); color: white; border: none; border-radius: 12px; font-weight: 600; cursor: pointer; transition: background 0.3s; }
    .btn-submit-review:hover:not(:disabled) { background: #000; }
    .btn-submit-review:disabled { opacity: 0.5; cursor: not-allowed; }

    .empty-state { text-align: center; padding: 4rem; color: var(--text-muted); }
    .empty-state i { width: 50px; height: 50px; margin-bottom: 1rem; opacity: 0.3; }

    .login-prompt { text-align: center; padding: 2rem; background: #fff3cd; border-radius: 12px; color: #856404; }
    .btn-outline { display: inline-block; margin-top: 1rem; padding: 0.6rem 1.2rem; border: 2px solid #856404; border-radius: 8px; font-weight: 600; }

    .loader-container { text-align: center; padding: 10rem 0; }
    .error-container { text-align: center; padding: 8rem 2rem; background: white; border-radius: 20px; border: 1px solid #f5c6cb; }
    .error-icon { width: 64px; height: 64px; color: #dc3545; margin-bottom: 1.5rem; }
    .mt-3 { margin-top: 1rem; }
    .spinner { width: 50px; height: 50px;
 border: 4px solid #f3f3f3; border-top: 4px solid var(--primary-color); border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 1.5rem; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
  `]
})
export class ProductDetailComponent implements OnInit, AfterViewInit {
  product = signal<Product | null>(null);
  quantity = signal(1);
  newReview = signal({ rating: 5, comment: '' });
  editingReview = signal<Review | null>(null);
  error = signal<string | null>(null);
  loading = signal(true);

  route = inject(ActivatedRoute);
  productService = inject(ProductService);
  cartService = inject(CartService);
  reviewService = inject(ReviewService);
  authService = inject(AuthService);

  averageRating = computed(() => {
    const p = this.product();
    if (!p?.reviews?.length) return 0;
    const sum = p.reviews.reduce((acc, curr) => acc + curr.rating, 0);
    return Math.round(sum / p.reviews.length);
  });

  sortedReviews = computed(() => {
    const p = this.product();
    return p?.reviews?.slice().sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ) || [];
  });

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const idStr = params.get('id');
      const id = Number(idStr);
      if (id) {
        this.loadProduct(id);
      } else {
        this.error.set(`Invalid product ID: ${idStr}`);
        this.loading.set(false);
      }
    });
  }

  ngAfterViewInit() {
    this.initIcons();
  }

  private initIcons() {
    if (typeof lucide !== 'undefined') {
      setTimeout(() => lucide.createIcons(), 100);
    }
  }

  loadProduct(id: number) {
    console.log('[DEBUG] Starting loadProduct for ID:', id);
    this.loading.set(true);
    this.error.set(null);
    this.product.set(null);

    this.productService.getProduct(id).subscribe({
      next: (res) => {
        console.log('[DEBUG] Product received successfully:', res);
        this.product.set(res);
        this.loading.set(false);
        // Wait for Angular to render the @if block before initializing icons
        setTimeout(() => this.initIcons(), 50);
      },
      error: (err) => {
        console.error('[DEBUG] Error fetching product:', err);
        this.loading.set(false);
        if (err.status === 404) {
          this.error.set(`Product with ID ${id} not found.`);
        } else {
          this.error.set(`Connection error (${err.status || 'Unknown'}). Check if API is running.`);
        }
      }
    });
  }

  onImgError(event: any) {
    console.warn('[DEBUG] Image failed to load, using placeholder');
    event.target.src = 'https://via.placeholder.com/600x400?text=Image+Not+Found';
  }

  updateQty(val: number) {
    const next = this.quantity() + val;
    const p = this.product();
    if (next >= 1 && (!p || next <= p.stock)) {
      this.quantity.set(next);
    }
  }

  addToCart() {
    const p = this.product();
    if (!p) return;
    this.cartService.addToCart(p.productId, this.quantity()).subscribe({
      next: () => {
        alert(`${p.name} added to cart!`);
      },
      error: (err) => {
        if (err.status === 401) alert('Please sign in to add items to cart.');
        else alert('Failed to add to cart. Try again.');
      }
    });
  }

  updateReviewRating(rating: number) {
    this.newReview.update(r => ({ ...r, rating }));
  }

  updateReviewComment(comment: string) {
    this.newReview.update(r => ({ ...r, comment }));
  }

  submitReview() {
    const p = this.product();
    if (!p) return;
    const reviewData = this.newReview();
    this.reviewService.postReview({
      productId: p.productId,
      rating: reviewData.rating,
      comment: reviewData.comment
    }).subscribe({
      next: (review) => {
        if (!review.user && this.authService.currentUser()) {
          review.user = this.authService.currentUser()!;
        }
        
        // Update the product signal with the new review
        this.product.update(current => {
          if (!current) return null;
          return {
            ...current,
            reviews: [review, ...(current.reviews || [])]
          };
        });

        this.newReview.set({ rating: 5, comment: '' });
        this.initIcons();
      },
      error: (err) => alert(err.error || 'Failed to submit review.')
    });
  }

  editReview(review: Review) {
    this.editingReview.set({ ...review });
    this.initIcons();
  }

  cancelEdit() {
    this.editingReview.set(null);
    this.initIcons();
  }

  updateEditingRating(rating: number) {
    this.editingReview.update(r => r ? ({ ...r, rating }) : null);
  }

  updateEditingComment(comment: string) {
    this.editingReview.update(r => r ? ({ ...r, comment }) : null);
  }

  saveReview() {
    const review = this.editingReview();
    if (!review || !review.reviewId) {
      console.error('[DEBUG] Cannot save review: missing review data or ID', review);
      return;
    }

    this.reviewService.updateReview(review.reviewId, {
      rating: review.rating,
      comment: review.comment
    }).subscribe({
      next: (updatedReview) => {
        this.product.update(current => {
          if (!current || !current.reviews) return current;
          return {
            ...current,
            reviews: current.reviews.map(r => {
              if (r.reviewId === updatedReview.reviewId) {
                // Preserve the user data from the existing review if the API doesn't return it
                return { ...r, ...updatedReview, user: updatedReview.user || r.user };
              }
              return r;
            })
          };
        });
        this.editingReview.set(null);
        setTimeout(() => this.initIcons(), 50);
      },
      error: (err) => {
        console.error('[DEBUG] Error updating review:', err);
        alert(err.error?.message || err.error || 'Failed to update review.');
      }
    });
  }

  deleteReview(reviewId: number) {
    if (!confirm('Are you sure you want to delete this review?')) return;

    this.reviewService.deleteReview(reviewId).subscribe({
      next: () => {
        this.product.update(current => {
          if (!current || !current.reviews) return current;
          return {
            ...current,
            reviews: current.reviews.filter(r => r.reviewId !== reviewId)
          };
        });
        this.initIcons();
      },
      error: (err) => alert(err.error || 'Failed to delete review.')
    });
  }
}
