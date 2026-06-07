import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="footer">
      <div class="footer-container">
        <p>&copy; 2026 TechStore. All rights reserved.</p>
        <div class="footer-links">
          <a href="#">About Us</a>
          <a href="#">Contact</a>
          <a href="#">Privacy Policy</a>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background-color: #111;
      color: #777;
      padding: 2rem 0;
      margin-top: 3rem;
      border-top: 1px solid #222;
    }
    .footer-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .footer-links a {
      color: #777;
      text-decoration: none;
      margin-left: 1.5rem;
      font-size: 0.8rem;
    }
    .footer-links a:hover {
      color: white;
    }
  `]
})
export class FooterComponent {}
