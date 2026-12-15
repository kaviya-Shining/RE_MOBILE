import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header style="background:#0f172a;color:#ffffff;border-bottom:1px solid #1e293b;">
      <div class="rm-container" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;padding-top:14px;padding-bottom:14px;">
        <a routerLink="/" style="color:#ffffff;text-decoration:none;font-weight:800;font-size:18px;letter-spacing:0.04em;">
          RE-MOBILE
        </a>

        <nav style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;font-size:14px;">
          <a routerLink="/" routerLinkActive="active-link" [routerLinkActiveOptions]="{ exact: true }" style="color:#cbd5e1;text-decoration:none;">Home</a>
          <a routerLink="/ai-evaluation" routerLinkActive="active-link" style="color:#cbd5e1;text-decoration:none;">AI Evaluation</a>
          <a routerLink="/customer" routerLinkActive="active-link" style="color:#cbd5e1;text-decoration:none;">Customer</a>
          <a routerLink="/delivery" routerLinkActive="active-link" style="color:#cbd5e1;text-decoration:none;">Delivery</a>
          <a routerLink="/manufacturer" routerLinkActive="active-link" style="color:#cbd5e1;text-decoration:none;">Manufacturer</a>
          <a routerLink="/recycler" routerLinkActive="active-link" style="color:#cbd5e1;text-decoration:none;">Recycler</a>
          <a routerLink="/admin" routerLinkActive="active-link" style="color:#cbd5e1;text-decoration:none;">Admin</a>

          @if (auth.isAuthenticated()) {
            <button type="button" class="rm-btn-primary" style="padding:6px 12px;font-size:13px;" (click)="signOut()">
              Sign Out ({{ auth.userRole() }})
            </button>
          } @else {
            <a routerLink="/login" class="rm-btn-primary" style="padding:6px 14px;font-size:13px;text-decoration:none;">
              Sign In
            </a>
          }
        </nav>
      </div>
    </header>

    <main style="min-height:calc(100vh - 64px);padding-top:12px;">
      <router-outlet />
    </main>
  `,
})
export class AppComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  signOut(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
