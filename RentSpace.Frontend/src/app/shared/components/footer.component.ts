import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="footer section-padding">
      <div class="container footer-grid">
        <div class="footer-brand">
          <div class="logo">
            <mat-icon>home_work</mat-icon>
            <span>Rental<span>Booking</span></span>
          </div>
          <p>Find your next perfect space with ease. We connect vendors with customers for a seamless booking experience.</p>
          <div class="social-links">
            <button mat-icon-button><mat-icon>facebook</mat-icon></button>
            <button mat-icon-button><mat-icon>twitter</mat-icon></button>
            <button mat-icon-button><mat-icon>instagram</mat-icon></button>
          </div>
        </div>
        
        <div>
          <h3>Quick Links</h3>
          <ul>
            <li><a routerLink="/spaces">Browse Spaces</a></li>
            <li><a routerLink="/login">Login</a></li>
            <li><a routerLink="/register">Register</a></li>
          </ul>
        </div>
        
        <div>
          <h3>Contact Us</h3>
          <ul>
            <li><mat-icon>email</mat-icon> support&#64;rentalbooking.com</li>
            <li><mat-icon>phone</mat-icon> +1 (234) 567-890</li>
            <li><mat-icon>location_on</mat-icon> 123 Rental Ave, City, State</li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom container">
        <p>&copy; 2026 Rental Booking System. All rights reserved.</p>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background: #212529;
      color: white;
      margin-top: 50px;
    }
    .footer-grid {
      display: grid;
      grid-template-columns: 2fr 1fr 1.5fr;
      gap: 40px;
    }
    .footer-brand p {
      color: #adb5bd;
      margin: 20px 0;
      line-height: 1.6;
    }
    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      font-size: 24px;
      mat-icon { font-size: 32px; width: 32px; height: 32px; color: var(--accent-color); }
      span span { color: var(--accent-color); }
    }
    h3 {
      font-size: 1.2rem;
      margin-bottom: 20px;
      border-bottom: 2px solid var(--accent-color);
      display: inline-block;
      padding-bottom: 5px;
    }
    ul {
      list-style: none;
      padding: 0;
      li {
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        gap: 10px;
        color: #adb5bd;
        a { color: inherit; text-decoration: none; transition: var(--transition); }
        a:hover { color: var(--accent-color); }
        mat-icon { font-size: 18px; width: 18px; height: 18px; }
      }
    }
    .footer-bottom {
      border-top: 1px solid #343a40;
      padding-top: 20px;
      margin-top: 40px;
      text-align: center;
      color: #6c757d;
      font-size: 0.9rem;
    }
    @media (max-width: 768px) {
      .footer-grid { grid-template-columns: 1fr; }
    }
  `],
  imports: [RouterModule, MatIconModule, MatButtonModule]
})
export class FooterComponent { }
