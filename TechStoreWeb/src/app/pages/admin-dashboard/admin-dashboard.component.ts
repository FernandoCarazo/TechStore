import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';
import { ProductService } from '../../services/product.service';
import { User, Product, Coupon } from '../../models';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-dashboard">
      <h1>Administration Panel</h1>
      
      <div class="tabs">
        <button (click)="activeTab = 'products'" [class.active]="activeTab === 'products'">Products</button>
        <button (click)="activeTab = 'users'" [class.active]="activeTab === 'users'">Users</button>
        <button (click)="activeTab = 'coupons'" [class.active]="activeTab === 'coupons'">Coupons</button>
      </div>

      <div class="tab-content">
        <!-- Products Tab -->
        @if (activeTab === 'products') {
          <section class="admin-section">
            <header class="section-header">
              <h2>Manage Products</h2>
              <button (click)="showProductForm = true" class="btn-add-main">Add New Product</button>
            </header>

            @if (showProductForm) {
              <div class="modal">
                <div class="modal-content">
                  <h3>Add New Product</h3>
                  <form (submit)="addProduct()">
                    <div class="form-group">
                      <label>Name</label>
                      <input type="text" [(ngModel)]="newProduct.name" name="name" required>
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
                      <input type="text" [(ngModel)]="newProduct.brand" name="brand" required>
                    </div>
                    <div class="form-group">
                      <label>Stock</label>
                      <input type="number" [(ngModel)]="newProduct.stock" name="stock" required>
                    </div>
                    <div class="form-group">
                      <label>Image URL</label>
                      <input type="text" [(ngModel)]="newProduct.imageUrl" name="imageUrl" required placeholder="assets/img/...">
                    </div>
                    <div class="modal-actions">
                      <button type="button" (click)="showProductForm = false">Cancel</button>
                      <button type="submit" class="btn-save">Save Product</button>
                    </div>
                  </form>
                </div>
              </div>
            }

            <table class="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (p of products; track p.productId) {
                  <tr>
                    <td>{{ p.productId }}</td>
                    <td><img [src]="p.imageUrl" width="40" height="40"></td>
                    <td>{{ p.name }}</td>
                    <td>{{ p.category }}</td>
                    <td>{{ p.stock }}</td>
                    <td>
                      <span [class.active-pill]="p.isActive" [class.inactive-pill]="!p.isActive">
                        {{ p.isActive ? 'Active' : 'Hidden' }}
                      </span>
                    </td>
                    <td>
                      <button (click)="deleteProduct(p.productId)" class="btn-delete">Hide</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </section>
        }

        <!-- Users Tab -->
        @if (activeTab === 'users') {
          <section class="admin-section">
            <h2>Manage Users</h2>
            <table class="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Admin</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (u of users; track u.userId) {
                  <tr>
                    <td>{{ u.userId }}</td>
                    <td>{{ u.fullName }}</td>
                    <td>{{ u.email }}</td>
                    <td>{{ u.isAdmin ? 'Yes' : 'No' }}</td>
                    <td>
                      <button (click)="toggleAdmin(u.userId)" class="btn-toggle">
                        {{ u.isAdmin ? 'Revoke Admin' : 'Grant Admin' }}
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </section>
        }

        <!-- Coupons Tab -->
        @if (activeTab === 'coupons') {
          <section class="admin-section">
            <header class="section-header">
              <h2>Manage Coupons</h2>
              <div class="coupon-gen">
                <span>Generate:</span>
                <button (click)="generateCoupon(5)">5%</button>
                <button (click)="generateCoupon(8)">8%</button>
                <button (click)="generateCoupon(10)">10%</button>
              </div>
            </header>

            <table class="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Created</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (c of coupons; track c.couponId) {
                  <tr>
                    <td>
                      <code>{{ c.code }}</code>
                      <button (click)="copyCode(c.code)" class="btn-copy">Copy</button>
                    </td>
                    <td>{{ c.discountPercentage }}%</td>
                    <td>{{ c.createdAt | date }}</td>
                    <td>{{ c.isActive ? 'Active' : 'Used/Expired' }}</td>
                    <td>
                      <button (click)="deleteCoupon(c.couponId)" class="btn-delete">Delete</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </section>
        }
      </div>
    </div>
  `,
  styles: [`
    .admin-dashboard { background: white; padding: 2rem; border-radius: 8px; }
    .tabs { display: flex; gap: 1rem; border-bottom: 2px solid #eee; margin-bottom: 2rem; }
    .tabs button { padding: 1rem 2rem; background: none; border: none; cursor: pointer; font-size: 1rem; color: #666; }
    .tabs button.active { color: #007bff; border-bottom: 2px solid #007bff; font-weight: bold; }

    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .admin-table { width: 100%; border-collapse: collapse; }
    .admin-table th, .admin-table td { padding: 1rem; text-align: left; border-bottom: 1px solid #eee; }
    .admin-table th { background: #f8f9fa; }

    .active-pill { background: #d4edda; color: #155724; padding: 0.2rem 0.5rem; border-radius: 12px; font-size: 0.8rem; }
    .inactive-pill { background: #f8d7da; color: #721c24; padding: 0.2rem 0.5rem; border-radius: 12px; font-size: 0.8rem; }

    .btn-delete { color: #dc3545; border: 1px solid #dc3545; background: none; padding: 0.3rem 0.6rem; border-radius: 4px; cursor: pointer; }
    .btn-toggle { background: #007bff; color: white; border: none; padding: 0.4rem 0.8rem; border-radius: 4px; cursor: pointer; }
    .btn-add-main { background: #28a745; color: white; border: none; padding: 0.6rem 1.2rem; border-radius: 4px; cursor: pointer; }

    .modal { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; }
    .modal-content { background: white; padding: 2rem; border-radius: 8px; width: 400px; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2rem; }
    .btn-save { background: #28a745; color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; }

    .coupon-gen { display: flex; gap: 0.5rem; align-items: center; }
    .coupon-gen button { padding: 0.3rem 0.8rem; cursor: pointer; }
    .btn-copy { margin-left: 0.5rem; font-size: 0.7rem; padding: 0.2rem 0.4rem; }
  `]
})
export class AdminDashboardComponent implements OnInit {
  activeTab = 'products';
  products: Product[] = [];
  users: User[] = [];
  coupons: Coupon[] = [];
  
  showProductForm = false;
  newProduct: Partial<Product> = { name: '', category: 'Computers', brand: '', stock: 0, imageUrl: '', isActive: true };

  adminService = inject(AdminService);
  productService = inject(ProductService);

  ngOnInit() {
    this.loadProducts();
    this.loadUsers();
    this.loadCoupons();
  }

  loadProducts() {
    this.productService.getProducts().subscribe(res => this.products = res);
  }

  loadUsers() {
    this.adminService.getUsers().subscribe(res => this.users = res);
  }

  loadCoupons() {
    this.adminService.getCoupons().subscribe(res => this.coupons = res);
  }

  addProduct() {
    this.adminService.postProduct(this.newProduct).subscribe({
      next: (res) => {
        this.products.push(res);
        this.showProductForm = false;
        this.newProduct = { name: '', category: 'Computers', brand: '', stock: 0, imageUrl: '', isActive: true };
      },
      error: (err) => alert('Failed to add product.')
    });
  }

  deleteProduct(id: number) {
    if (confirm('Are you sure you want to hide this product?')) {
      this.adminService.deleteProduct(id).subscribe(() => {
        const p = this.products.find(x => x.productId === id);
        if (p) p.isActive = false;
      });
    }
  }

  toggleAdmin(userId: number) {
    this.adminService.toggleAdmin(userId).subscribe(() => {
      const u = this.users.find(x => x.userId === userId);
      if (u) u.isAdmin = !u.isAdmin;
    });
  }

  generateCoupon(percentage: number) {
    this.adminService.generateCoupon(percentage).subscribe(res => {
      this.coupons.unshift(res);
      this.copyCode(res.code);
      alert(`Coupon ${res.code} generated and copied to clipboard!`);
    });
  }

  deleteCoupon(id: number) {
    this.adminService.deleteCoupon(id).subscribe(() => {
      this.coupons = this.coupons.filter(c => c.couponId !== id);
    });
  }

  copyCode(code: string) {
    navigator.clipboard.writeText(code);
  }
}
