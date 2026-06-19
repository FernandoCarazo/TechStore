import { Component, inject, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { filter, Subscription } from 'rxjs';

declare var lucide: any;

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit, OnDestroy, AfterViewInit {
  authService = inject(AuthService);
  cartService = inject(CartService);
  router = inject(Router);
  route = inject(ActivatedRoute);
  
  searchTerm: string = '';
  private routerSub?: Subscription;

  ngOnInit() {
    // Sync search input with URL search param using the root route state
    this.routerSub = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      let route = this.router.routerState.root;
      while (route.firstChild) {
        route = route.firstChild;
      }
      const search = route.snapshot.queryParams['search'];
      this.searchTerm = search || '';
    });
  }

  ngAfterViewInit() {
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }

  ngOnDestroy() {
    this.routerSub?.unsubscribe();
  }

  onSearch() {
    const term = this.searchTerm.trim();
    if (term) {
      // Global search: navigate to /products and explicitly clear any active category filter
      this.router.navigate(['/products'], { 
        queryParams: { search: term, category: null },
        queryParamsHandling: 'merge' // Use merge to replace only specified keys
      });
    } else {
      // If search is empty, just go to products without filters
      this.router.navigate(['/products'], { queryParams: { search: null }, queryParamsHandling: 'merge' });
    }
  }

  logout() {
    this.authService.logout();
    this.cartService.clearCart();
  }
}
