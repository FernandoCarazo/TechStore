import { Component, inject, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';
import { ProductService } from '../../services/product.service';
import { User, Product, Coupon } from '../../models';
import { FormsModule } from '@angular/forms';

declare var lucide: any;

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-dashboard">
      <!-- Dashboard Header -->
      <header class="dashboard-header">
        <div class="header-info">
          <h1>Control Center</h1>
          <p class="subtitle">Manage products, permissions, and marketing campaigns</p>
        </div>
        
        <!-- Summary Cards -->
        <div class="summary-cards">
          <div class="card">
            <div class="card-icon products-icon">
              <i data-lucide="package"></i>
            </div>
            <div class="card-data">
              <span class="count">{{ products.length }}</span>
              <span class="label">Total Products</span>
            </div>
          </div>
          <div class="card">
            <div class="card-icon users-icon">
              <i data-lucide="users"></i>
            </div>
            <div class="card-data">
              <span class="count">{{ users.length }}</span>
              <span class="label">Registered Users</span>
            </div>
          </div>
          <div class="card">
            <div class="card-icon coupons-icon">
              <i data-lucide="ticket"></i>
            </div>
            <div class="card-data">
              <span class="count">{{ coupons.length }}</span>
              <span class="label">Active Coupons</span>
            </div>
          </div>
        </div>
      </header>

      <!-- Navigation Tabs -->
      <div class="tabs-container">
        <div class="tabs">
          <button (click)="setActiveTab('products')" [class.active]="activeTab === 'products'">
            <i data-lucide="package"></i>
            <span>Products</span>
          </button>
          <button (click)="setActiveTab('users')" [class.active]="activeTab === 'users'">
            <i data-lucide="users"></i>
            <span>Users & Permissions</span>
          </button>
          <button (click)="setActiveTab('coupons')" [class.active]="activeTab === 'coupons'">
            <i data-lucide="ticket"></i>
            <span>Discount Coupons</span>
          </button>
        </div>
      </div>

      <!-- Tab Content Area -->
      <div class="tab-content">
        
        <!-- PRODUCTS TAB -->
        @if (activeTab === 'products') {
          <section class="admin-section animate-fade-in">
            <div class="section-header">
              <h2>Product Inventory</h2>
              <button (click)="openAddModal()" class="btn btn-primary">
                <i data-lucide="plus"></i>
                <span>Add Product</span>
              </button>
            </div>

            <!-- Product Form Modal -->
            @if (showProductForm) {
              <div class="modal-backdrop">
                <div class="modal-card">
                  <div class="modal-header">
                    <h3>{{ isEditMode ? 'Edit Product' : 'Add New Product' }}</h3>
                    <button class="btn-close" (click)="closeProductForm()">
                      <i data-lucide="x"></i>
                    </button>
                  </div>
                  <form (submit)="saveProduct()">
                    <div class="form-grid">
                      <div class="form-group col-span-2">
                        <label>Product Name</label>
                        <input type="text" [(ngModel)]="newProduct.name" name="name" required placeholder="e.g. Intel Core i9-14900K">
                      </div>
                      
                      <div class="form-group">
                        <label>Category</label>
                        <select [(ngModel)]="newProduct.category" name="category" required>
                          <option value="Computers">Computers</option>
                          <option value="Laptops">Laptops</option>
                          <option value="Accessories">Accessories</option>
                          <option value="Components">Components</option>
                          <option value="Peripherals">Peripherals</option>
                          <option value="Mobile Phones">Mobile Phones</option>
                        </select>
                      </div>

                      <div class="form-group">
                        <label>Brand</label>
                        <input type="text" [(ngModel)]="newProduct.brand" name="brand" required placeholder="e.g. Intel">
                      </div>

                      <div class="form-group">
                        <label>Price (USD)</label>
                        <input type="number" step="0.01" min="0" [(ngModel)]="newProduct.price" name="price" required placeholder="0.00">
                      </div>

                      <div class="form-group">
                        <label>Available Stock</label>
                        <input type="number" min="0" [(ngModel)]="newProduct.stock" name="stock" required placeholder="0">
                      </div>

                      <div class="form-group col-span-2">
                        <label>Image URL</label>
                        <input type="text" [(ngModel)]="newProduct.imageUrl" name="imageUrl" required placeholder="e.g. assets/img/i9.jpg or https://...">
                      </div>

                      <div class="form-group col-span-2 form-group-checkbox">
                        <label>
                          <input type="checkbox" [(ngModel)]="newProduct.isActive" name="isActive">
                          <span>Visible to customers (Active)</span>
                        </label>
                      </div>
                    </div>
                    
                    <div class="modal-footer">
                      <button type="button" class="btn btn-secondary" (click)="closeProductForm()">Cancel</button>
                      <button type="submit" class="btn btn-primary">
                        <i data-lucide="save"></i>
                        <span>{{ isEditMode ? 'Save Changes' : 'Create Product' }}</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            }

            <div class="table-container">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock Status</th>
                    <th>Status</th>
                    <th class="actions-hdr">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (p of products; track p.productId) {
                    <tr [class.row-hidden]="!p.isActive">
                      <td>
                        <div class="product-cell">
                          <img [src]="p.imageUrl" alt="{{ p.name }}" class="product-thumb" onerror="this.src='https://images.unsplash.com/photo-1542751371-adc38448a05e?w=100'">
                          <div class="product-meta">
                            <span class="product-title">{{ p.name }}</span>
                            <span class="product-brand">{{ p.brand }}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span class="category-badge">{{ p.category }}</span>
                      </td>
                      <td class="price-cell">\${{ p.price | number:'1.2-2' }}</td>
                      <td>
                        @if (p.stock > 10) {
                          <span class="stock-badge in-stock"><i data-lucide="check"></i> {{ p.stock }} units</span>
                        } @else if (p.stock > 0) {
                          <span class="stock-badge low-stock"><i data-lucide="alert-triangle"></i> Low stock ({{ p.stock }})</span>
                        } @else {
                          <span class="stock-badge out-stock"><i data-lucide="slash"></i> Out of stock</span>
                        }
                      </td>
                      <td>
                        <span class="status-pill" [class.active-status]="p.isActive" [class.hidden-status]="!p.isActive">
                          {{ p.isActive ? 'Active' : 'Hidden' }}
                        </span>
                      </td>
                      <td class="actions-cell">
                        <button (click)="openEditModal(p)" class="btn-action edit" title="Edit Product">
                          <i data-lucide="edit-3"></i>
                        </button>
                        @if (p.isActive) {
                          <button (click)="deleteProduct(p.productId)" class="btn-action delete" title="Hide Product">
                            <i data-lucide="eye-off"></i>
                          </button>
                        } @else {
                          <button (click)="activateProduct(p)" class="btn-action activate" title="Show Product">
                            <i data-lucide="eye"></i>
                          </button>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        }

        <!-- USERS TAB -->
        @if (activeTab === 'users') {
          <section class="admin-section animate-fade-in">
            <div class="section-header">
              <h2>User Permissions</h2>
            </div>
            
            <div class="table-container">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>User Profile</th>
                    <th>Email Address</th>
                    <th>System Role</th>
                    <th class="actions-hdr">Toggle Permissions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (u of users; track u.userId) {
                    <tr>
                      <td><span class="id-badge">#{{ u.userId }}</span></td>
                      <td>
                        <div class="user-cell">
                          <img [src]="u.profileImageUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + u.fullName" alt="Avatar" class="avatar-thumb">
                          <span class="user-name">{{ u.fullName }}</span>
                        </div>
                      </td>
                      <td><span class="email-text">{{ u.email }}</span></td>
                      <td>
                        <span class="role-pill" [class.admin-role]="u.isAdmin" [class.user-role]="!u.isAdmin">
                          <i [attr.data-lucide]="u.isAdmin ? 'shield-check' : 'user'"></i>
                          {{ u.isAdmin ? 'Administrator' : 'Customer' }}
                        </span>
                      </td>
                      <td class="actions-cell">
                        <button (click)="toggleAdmin(u.userId)" class="btn btn-toggle" [class.revoke]="u.isAdmin" [class.grant]="!u.isAdmin">
                          <i [attr.data-lucide]="u.isAdmin ? 'shield-off' : 'shield'"></i>
                          <span>{{ u.isAdmin ? 'Revoke Admin' : 'Grant Admin' }}</span>
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        }

        <!-- COUPONS TAB -->
        @if (activeTab === 'coupons') {
          <section class="admin-section animate-fade-in">
            <div class="section-header">
              <h2>Discount Coupon Campaigns</h2>
              
              <!-- Coupon Generator Controls -->
              <div class="coupon-gen-box">
                <span class="gen-title">Generate Discount:</span>
                <div class="gen-buttons">
                  <button (click)="generateCoupon(5)" class="btn-gen" [class.has-code]="generatedCoupons[5]">
                    <span class="pct">5% OFF</span>
                    @if (generatedCoupons[5]) {
                      <span class="code">{{ generatedCoupons[5] }}</span>
                    } @else {
                      <span class="click-info">Click to generate</span>
                    }
                  </button>
                  <button (click)="generateCoupon(8)" class="btn-gen" [class.has-code]="generatedCoupons[8]">
                    <span class="pct">8% OFF</span>
                    @if (generatedCoupons[8]) {
                      <span class="code">{{ generatedCoupons[8] }}</span>
                    } @else {
                      <span class="click-info">Click to generate</span>
                    }
                  </button>
                  <button (click)="generateCoupon(10)" class="btn-gen" [class.has-code]="generatedCoupons[10]">
                    <span class="pct">10% OFF</span>
                    @if (generatedCoupons[10]) {
                      <span class="code">{{ generatedCoupons[10] }}</span>
                    } @else {
                      <span class="click-info">Click to generate</span>
                    }
                  </button>
                </div>
              </div>
            </div>

            <!-- Copied Feedback Banner -->
            @if (copiedMessage) {
              <div class="copied-banner animate-slide-in">
                <i data-lucide="check-circle-2"></i>
                <span>Coupon code <strong>{{ copiedMessage }}</strong> copied to clipboard!</span>
              </div>
            }

            <div class="table-container">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Coupon Code</th>
                    <th>Discount</th>
                    <th>Date Created</th>
                    <th>Status</th>
                    <th class="actions-hdr">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (c of coupons; track c.couponId) {
                    <tr>
                      <td>
                        <div class="coupon-code-container">
                          <code class="coupon-code-label">{{ c.code }}</code>
                          <button (click)="copyCode(c.code)" class="btn-icon-copy" title="Copy to Clipboard">
                            <i data-lucide="copy"></i>
                          </button>
                        </div>
                      </td>
                      <td>
                        <span class="discount-badge">{{ c.discountPercentage }}% Discount</span>
                      </td>
                      <td><span class="date-text">{{ c.createdAt | date:'mediumDate' }}</span></td>
                      <td>
                        <span class="status-pill" [class.active-status]="c.isActive" [class.hidden-status]="!c.isActive">
                          {{ c.isActive ? 'Active' : 'Deactivated' }}
                        </span>
                      </td>
                      <td class="actions-cell">
                        @if (c.isActive) {
                          <button (click)="deleteCoupon(c.couponId)" class="btn-action delete" title="Deactivate Coupon">
                            <i data-lucide="trash-2"></i>
                          </button>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        }
      </div>
    </div>
  `,
  styles: [`
    /* TechStore Dark Premium Theme & Glassmorphism Dashboard Custom Styles */
    :host {
      --bg-gradient: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
      --glass-bg: rgba(30, 41, 59, 0.45);
      --glass-border: rgba(255, 255, 255, 0.08);
      --glass-glow: rgba(99, 102, 241, 0.15);
      --color-primary: #6366f1; /* Indigo */
      --color-primary-hover: #4f46e5;
      --color-success: #10b981; /* Emerald */
      --color-warning: #f59e0b; /* Amber */
      --color-danger: #ef4444; /* Rose */
      --color-text-main: #f8fafc;
      --color-text-muted: #94a3b8;
      display: block;
      color: var(--color-text-main);
      font-family: 'Outfit', 'Inter', sans-serif;
    }

    .admin-dashboard {
      min-height: 100vh;
      background: var(--bg-gradient);
      padding: 2.5rem;
      border-radius: 16px;
      backdrop-filter: blur(8px);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    }

    /* Dashboard Header */
    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 2rem;
      margin-bottom: 3rem;
      border-bottom: 1px solid var(--glass-border);
      padding-bottom: 2rem;
    }

    .header-info h1 {
      font-size: 2.5rem;
      font-weight: 800;
      background: linear-gradient(to right, #a5b4fc, #818cf8, #c084fc);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin: 0 0 0.5rem 0;
      letter-spacing: -0.5px;
    }

    .header-info .subtitle {
      color: var(--color-text-muted);
      font-size: 1rem;
      margin: 0;
    }

    /* Summary Cards */
    .summary-cards {
      display: flex;
      gap: 1.5rem;
      flex-wrap: wrap;
    }

    .summary-cards .card {
      background: var(--glass-bg);
      border: 1px solid var(--glass-border);
      border-radius: 12px;
      padding: 1rem 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      min-width: 200px;
      backdrop-filter: blur(10px);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .summary-cards .card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px var(--glass-glow);
    }

    .card-icon {
      width: 48px;
      height: 48px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .card-icon i {
      width: 24px;
      height: 24px;
    }

    .products-icon { background: rgba(99, 102, 241, 0.2); color: #818cf8; }
    .users-icon { background: rgba(16, 185, 129, 0.2); color: #34d399; }
    .coupons-icon { background: rgba(192, 132, 252, 0.2); color: #d8b4fe; }

    .card-data {
      display: flex;
      flex-direction: column;
    }

    .card-data .count {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--color-text-main);
    }

    .card-data .label {
      font-size: 0.8rem;
      color: var(--color-text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    /* Navigation Tabs */
    .tabs-container {
      margin-bottom: 2.5rem;
    }

    .tabs {
      display: inline-flex;
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid var(--glass-border);
      padding: 0.35rem;
      border-radius: 30px;
      gap: 0.25rem;
    }

    .tabs button {
      background: transparent;
      border: none;
      color: var(--color-text-muted);
      padding: 0.75rem 1.75rem;
      font-size: 0.95rem;
      font-weight: 600;
      border-radius: 25px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .tabs button i {
      width: 18px;
      height: 18px;
    }

    .tabs button.active {
      background: var(--color-primary);
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
    }

    .tabs button:hover:not(.active) {
      color: var(--color-text-main);
      background: rgba(255, 255, 255, 0.05);
    }

    /* Sections */
    .admin-section {
      background: var(--glass-bg);
      border: 1px solid var(--glass-border);
      border-radius: 16px;
      padding: 2rem;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1.5rem;
    }

    .section-header h2 {
      font-size: 1.5rem;
      font-weight: 700;
      margin: 0;
      letter-spacing: -0.2px;
    }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.65rem 1.25rem;
      font-weight: 600;
      font-size: 0.9rem;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
      border: none;
    }

    .btn i {
      width: 16px;
      height: 16px;
    }

    .btn-primary {
      background: var(--color-primary);
      color: white;
    }

    .btn-primary:hover {
      background: var(--color-primary-hover);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.35);
    }

    .btn-secondary {
      background: rgba(255, 255, 255, 0.08);
      color: var(--color-text-main);
      border: 1px solid var(--glass-border);
    }

    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.15);
    }

    /* Table styles */
    .table-container {
      overflow-x: auto;
      border-radius: 12px;
      border: 1px solid var(--glass-border);
      background: rgba(15, 23, 42, 0.35);
    }

    .admin-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    .admin-table th {
      background: rgba(15, 23, 42, 0.55);
      color: var(--color-text-muted);
      font-size: 0.8rem;
      text-transform: uppercase;
      font-weight: 700;
      letter-spacing: 0.5px;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid var(--glass-border);
    }

    .admin-table td {
      padding: 1.1rem 1.5rem;
      border-bottom: 1px solid var(--glass-border);
      font-size: 0.95rem;
      color: #e2e8f0;
    }

    .admin-table tbody tr {
      transition: background-color 0.2s ease;
    }

    .admin-table tbody tr:hover {
      background-color: rgba(255, 255, 255, 0.02);
    }

    .admin-table tbody tr.row-hidden {
      opacity: 0.55;
    }

    .admin-table tbody tr.row-hidden td {
      color: #64748b;
    }

    .actions-hdr {
      text-align: right;
    }

    .actions-cell {
      text-align: right;
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
    }

    /* Product cell details */
    .product-cell {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .product-thumb {
      width: 46px;
      height: 46px;
      border-radius: 8px;
      object-fit: cover;
      background: #1e293b;
      border: 1px solid rgba(255, 255, 255, 0.05);
    }

    .product-meta {
      display: flex;
      flex-direction: column;
    }

    .product-title {
      font-weight: 600;
      color: var(--color-text-main);
    }

    .product-brand {
      font-size: 0.8rem;
      color: var(--color-text-muted);
    }

    .category-badge {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid var(--glass-border);
      color: #cbd5e1;
      padding: 0.25rem 0.65rem;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 500;
    }

    .price-cell {
      font-weight: 700;
      color: #f1f5f9;
    }

    .stock-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.8rem;
      font-weight: 600;
      padding: 0.25rem 0.6rem;
      border-radius: 6px;
    }

    .stock-badge i {
      width: 14px;
      height: 14px;
    }

    .in-stock { background: rgba(16, 185, 129, 0.15); color: #34d399; }
    .low-stock { background: rgba(245, 158, 11, 0.15); color: #fbbf24; }
    .out-stock { background: rgba(239, 68, 68, 0.15); color: #f87171; }

    .status-pill {
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 700;
      padding: 0.15rem 0.5rem;
      border-radius: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .active-status { background: rgba(16, 185, 129, 0.2); color: #34d399; }
    .hidden-status { background: rgba(239, 68, 68, 0.15); color: #f87171; }

    /* Action Buttons in Tables */
    .btn-action {
      width: 32px;
      height: 32px;
      border-radius: 6px;
      border: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;
      background: rgba(255, 255, 255, 0.05);
      color: var(--color-text-muted);
    }

    .btn-action i {
      width: 16px;
      height: 16px;
    }

    .btn-action.edit:hover {
      background: rgba(245, 158, 11, 0.2);
      color: #fbbf24;
    }

    .btn-action.delete:hover {
      background: rgba(239, 68, 68, 0.2);
      color: #f87171;
    }

    .btn-action.activate:hover {
      background: rgba(16, 185, 129, 0.2);
      color: #34d399;
    }

    /* Modal Styling */
    .modal-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(15, 23, 42, 0.8);
      backdrop-filter: blur(10px);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
      animation: modalFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .modal-card {
      background: #1e1b4b;
      border: 1px solid rgba(255, 255, 255, 0.12);
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.6);
      width: 100%;
      max-width: 580px;
      border-radius: 16px;
      overflow: hidden;
      animation: modalSlideUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .modal-header {
      padding: 1.5rem;
      border-bottom: 1px solid var(--glass-border);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .modal-header h3 {
      margin: 0;
      font-size: 1.3rem;
      font-weight: 700;
      color: #fff;
    }

    .btn-close {
      background: transparent;
      border: none;
      color: var(--color-text-muted);
      cursor: pointer;
      transition: color 0.2s;
    }

    .btn-close:hover {
      color: #fff;
    }

    .form-grid {
      padding: 1.5rem;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.25rem;
    }

    .col-span-2 {
      grid-column: span 2;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }

    .form-group label {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--color-text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .form-group input, .form-group select {
      background: rgba(15, 23, 42, 0.5);
      border: 1px solid var(--glass-border);
      color: #fff;
      padding: 0.65rem 0.85rem;
      border-radius: 8px;
      font-size: 0.95rem;
      transition: border-color 0.2s, box-shadow 0.2s;
    }

    .form-group input:focus, .form-group select:focus {
      outline: none;
      border-color: var(--color-primary);
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.25);
    }

    .form-group-checkbox {
      flex-direction: row;
      align-items: center;
      gap: 0.5rem;
      margin-top: 0.5rem;
    }

    .form-group-checkbox label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      text-transform: none;
      font-size: 0.95rem;
      font-weight: 500;
      color: var(--color-text-main);
      cursor: pointer;
      letter-spacing: 0;
    }

    .form-group-checkbox input[type="checkbox"] {
      width: 1.15rem;
      height: 1.15rem;
      cursor: pointer;
      accent-color: var(--color-primary);
      background: rgba(15, 23, 42, 0.5);
      border: 1px solid var(--glass-border);
      border-radius: 4px;
    }

    .modal-footer {
      padding: 1.25rem 1.5rem;
      border-top: 1px solid var(--glass-border);
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      background: rgba(15, 23, 42, 0.2);
    }

    /* Users tab elements */
    .id-badge {
      font-family: monospace;
      color: #818cf8;
      background: rgba(99, 102, 241, 0.15);
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      font-weight: bold;
    }

    .user-cell {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .avatar-thumb {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .user-name {
      font-weight: 600;
    }

    .email-text {
      color: var(--color-text-muted);
    }

    .role-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.8rem;
      font-weight: 700;
      padding: 0.25rem 0.6rem;
      border-radius: 20px;
    }

    .admin-role { background: rgba(99, 102, 241, 0.2); color: #a5b4fc; }
    .user-role { background: rgba(255, 255, 255, 0.05); color: #94a3b8; }

    .btn-toggle {
      font-size: 0.8rem;
      padding: 0.45rem 0.9rem;
      border-radius: 6px;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
    }

    .btn-toggle.grant {
      background: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.25);
    }

    .btn-toggle.grant:hover {
      background: rgba(16, 185, 129, 0.25);
    }

    .btn-toggle.revoke {
      background: rgba(239, 68, 68, 0.15);
      color: #f87171;
      border: 1px solid rgba(239, 68, 68, 0.25);
    }

    .btn-toggle.revoke:hover {
      background: rgba(239, 68, 68, 0.25);
    }

    /* Coupons Styling */
    .coupon-gen-box {
      background: rgba(15, 23, 42, 0.45);
      border: 1px solid var(--glass-border);
      border-radius: 12px;
      padding: 1rem 1.5rem;
      display: flex;
      align-items: center;
      gap: 1.5rem;
      flex-wrap: wrap;
    }

    .gen-title {
      font-weight: 700;
      font-size: 0.95rem;
      color: #fff;
    }

    .gen-buttons {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .btn-gen {
      background: rgba(99, 102, 241, 0.1);
      border: 1px solid rgba(99, 102, 241, 0.3);
      color: #a5b4fc;
      padding: 0.65rem 1.25rem;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      min-width: 140px;
    }

    .btn-gen .pct {
      font-size: 1rem;
      font-weight: 800;
    }

    .btn-gen .click-info {
      font-size: 0.65rem;
      color: var(--color-text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-top: 0.15rem;
    }

    .btn-gen .code {
      font-family: monospace;
      font-weight: 700;
      font-size: 0.8rem;
      background: rgba(255, 255, 255, 0.15);
      color: #fff;
      padding: 0.1rem 0.4rem;
      border-radius: 4px;
      margin-top: 0.25rem;
    }

    .btn-gen:hover {
      background: var(--color-primary);
      color: #fff;
      border-color: var(--color-primary);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
    }

    .btn-gen:hover .click-info {
      color: #e0e7ff;
    }

    .btn-gen.has-code {
      background: rgba(16, 185, 129, 0.12);
      border-color: rgba(16, 185, 129, 0.4);
      color: #34d399;
    }

    .btn-gen.has-code:hover {
      background: var(--color-success);
      color: #fff;
      border-color: var(--color-success);
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
    }

    .coupon-code-container {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .coupon-code-label {
      font-family: monospace;
      font-size: 1rem;
      font-weight: 700;
      color: #fff;
      background: rgba(255, 255, 255, 0.08);
      padding: 0.25rem 0.6rem;
      border-radius: 6px;
      border: 1px solid var(--glass-border);
    }

    .btn-icon-copy {
      background: transparent;
      border: none;
      color: var(--color-text-muted);
      cursor: pointer;
      transition: color 0.2s;
    }

    .btn-icon-copy:hover {
      color: #fff;
    }

    .discount-badge {
      background: rgba(192, 132, 252, 0.15);
      color: #d8b4fe;
      border: 1px solid rgba(192, 132, 252, 0.25);
      padding: 0.25rem 0.6rem;
      border-radius: 6px;
      font-size: 0.85rem;
      font-weight: 600;
    }

    .copied-banner {
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.25);
      color: #34d399;
      padding: 0.75rem 1.25rem;
      border-radius: 8px;
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .copied-banner i {
      width: 18px;
      height: 18px;
    }

    /* Animations */
    .animate-fade-in {
      animation: fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .animate-slide-in {
      animation: slideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateY(-12px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes modalFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes modalSlideUp {
      from { opacity: 0; transform: translateY(20px) scale(0.95); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
  `]
})
export class AdminDashboardComponent implements OnInit, AfterViewInit {
  activeTab = 'products';
  products: Product[] = [];
  users: User[] = [];
  coupons: Coupon[] = [];
  
  showProductForm = false;
  isEditMode = false;
  editingProductId?: number;
  
  newProduct: Partial<Product> = { 
    name: '', 
    category: 'Computers', 
    brand: '', 
    stock: 0, 
    price: 0, 
    imageUrl: '', 
    isActive: true 
  };

  // Coupon tracking
  generatedCoupons: { [key: number]: string } = {};
  copiedMessage = '';

  adminService = inject(AdminService);
  productService = inject(ProductService);

  ngOnInit() {
    this.loadProducts();
    this.loadUsers();
    this.loadCoupons();
  }

  ngAfterViewInit() {
    this.initIcons();
  }

  initIcons() {
    setTimeout(() => {
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    }, 50);
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
    this.initIcons();
  }

  loadProducts() {
    this.productService.getProducts(undefined, undefined, true).subscribe(res => {
      this.products = res;
      this.initIcons();
    });
  }

  loadUsers() {
    this.adminService.getUsers().subscribe(res => {
      this.users = res;
      this.initIcons();
    });
  }

  loadCoupons() {
    this.adminService.getCoupons().subscribe(res => {
      this.coupons = res;
      this.initIcons();
    });
  }

  openAddModal() {
    this.isEditMode = false;
    this.editingProductId = undefined;
    this.newProduct = { 
      name: '', 
      category: 'Computers', 
      brand: '', 
      stock: 0, 
      price: 0, 
      imageUrl: '', 
      isActive: true 
    };
    this.showProductForm = true;
    this.initIcons();
  }

  openEditModal(product: Product) {
    this.isEditMode = true;
    this.editingProductId = product.productId;
    this.newProduct = { ...product };
    this.showProductForm = true;
    this.initIcons();
  }

  closeProductForm() {
    this.showProductForm = false;
    this.isEditMode = false;
    this.editingProductId = undefined;
  }

  saveProduct() {
    if (this.isEditMode && this.editingProductId !== undefined) {
      // Edit mode
      const updatedProduct = { ...this.newProduct, productId: this.editingProductId } as Product;
      this.adminService.putProduct(this.editingProductId, updatedProduct).subscribe({
        next: () => {
          const idx = this.products.findIndex(x => x.productId === this.editingProductId);
          if (idx !== -1) {
            this.products[idx] = updatedProduct;
          }
          this.closeProductForm();
          this.initIcons();
        },
        error: (err) => alert('Failed to update product.')
      });
    } else {
      // Add mode
      this.adminService.postProduct(this.newProduct).subscribe({
        next: (res) => {
          this.products.push(res);
          this.closeProductForm();
          this.initIcons();
        },
        error: (err) => alert('Failed to add product.')
      });
    }
  }

  deleteProduct(id: number) {
    if (confirm('Are you sure you want to hide this product from customers?')) {
      this.adminService.deleteProduct(id).subscribe(() => {
        const p = this.products.find(x => x.productId === id);
        if (p) {
          p.isActive = false;
        }
        this.initIcons();
      });
    }
  }

  activateProduct(product: Product) {
    if (confirm('Are you sure you want to make this product visible to customers again?')) {
      const updatedProduct = { ...product, isActive: true };
      this.adminService.putProduct(product.productId, updatedProduct).subscribe(() => {
        product.isActive = true;
        this.initIcons();
      });
    }
  }

  toggleAdmin(userId: number) {
    this.adminService.toggleAdmin(userId).subscribe((res: any) => {
      const u = this.users.find(x => x.userId === userId);
      if (u && res) {
        u.isAdmin = res.isAdmin;
      }
      this.initIcons();
    });
  }

  generateCoupon(percentage: number) {
    this.adminService.generateCoupon(percentage).subscribe(res => {
      this.coupons.unshift(res);
      this.generatedCoupons[percentage] = res.code;
      this.copyCode(res.code);
      this.initIcons();
    });
  }

  deleteCoupon(id: number) {
    if (confirm('Are you sure you want to deactivate this coupon?')) {
      this.adminService.deleteCoupon(id).subscribe(() => {
        const c = this.coupons.find(x => x.couponId === id);
        if (c) {
          c.isActive = false;
        }
        this.initIcons();
      });
    }
  }

  copyCode(code: string) {
    navigator.clipboard.writeText(code).then(() => {
      this.copiedMessage = code;
      this.initIcons();
      setTimeout(() => {
        this.copiedMessage = '';
      }, 4000);
    });
  }
}
