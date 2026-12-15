import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UserRole } from '../../models/remobile.models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="rm-container" style="max-width:540px;">
      <div class="rm-card">
        <div style="display:flex;gap:8px;margin-bottom:20px;">
          <button type="button" (click)="mode.set('login')" [class]="mode() === 'login' ? 'rm-btn-primary' : 'rm-btn-secondary'">
            Sign In
          </button>
          <button type="button" (click)="mode.set('register')" [class]="mode() === 'register' ? 'rm-btn-primary' : 'rm-btn-secondary'">
            Create Account
          </button>
        </div>

        @if (errorMsg()) {
          <div style="background:#fef2f2;color:#991b1b;padding:10px 12px;border-radius:8px;margin-bottom:14px;font-size:14px;">
            {{ errorMsg() }}
          </div>
        }
        @if (successMsg()) {
          <div style="background:#f0fdf4;color:#065f46;padding:10px 12px;border-radius:8px;margin-bottom:14px;font-size:14px;">
            {{ successMsg() }}
          </div>
        }

        @if (mode() === 'login') {
          <form [formGroup]="loginForm" (ngSubmit)="submitLogin()" style="display:grid;gap:14px;">
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Email</label>
              <input class="rm-input" type="email" formControlName="email" placeholder="user@example.com" />
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Password</label>
              <input class="rm-input" type="password" formControlName="password" />
            </div>
            <button type="submit" class="rm-btn-primary" [disabled]="loginForm.invalid || busy()">
              {{ busy() ? 'Signing in...' : 'Sign In via JWT' }}
            </button>
          </form>
        } @else {
          <form [formGroup]="registerForm" (ngSubmit)="submitRegister()" style="display:grid;gap:12px;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div>
                <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">First Name</label>
                <input class="rm-input" formControlName="first_name" />
              </div>
              <div>
                <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Last Name</label>
                <input class="rm-input" formControlName="last_name" />
              </div>
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Username</label>
              <input class="rm-input" formControlName="username" />
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Email</label>
              <input class="rm-input" type="email" formControlName="email" />
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Phone</label>
              <input class="rm-input" formControlName="phone" />
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Account Role</label>
              <select class="rm-input" formControlName="role">
                <option value="CUSTOMER">Customer</option>
                <option value="DELIVERY_PARTNER">Delivery Partner</option>
                <option value="MANUFACTURER">Manufacturer</option>
                <option value="RECYCLING_PARTNER">Recycling Partner</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Password (min 8 chars)</label>
              <input class="rm-input" type="password" formControlName="password" />
            </div>
            <button type="submit" class="rm-btn-primary" [disabled]="registerForm.invalid || busy()">
              {{ busy() ? 'Creating...' : 'Register Account' }}
            </button>
          </form>
        }
      </div>
    </div>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly mode = signal<'login' | 'register'>('login');
  readonly busy = signal(false);
  readonly errorMsg = signal('');
  readonly successMsg = signal('');

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  readonly registerForm = this.fb.nonNullable.group({
    first_name: ['', Validators.required],
    last_name: ['', Validators.required],
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    role: ['CUSTOMER' as UserRole, Validators.required],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  submitLogin(): void {
    if (this.loginForm.invalid) return;
    this.busy.set(true);
    this.errorMsg.set('');
    const { email, password } = this.loginForm.getRawValue();
    this.auth.login(email, password).subscribe({
      next: (user) => {
        this.busy.set(false);
        const routeMap: Record<UserRole, string> = {
          CUSTOMER: '/customer',
          DELIVERY_PARTNER: '/delivery',
          MANUFACTURER: '/manufacturer',
          RECYCLING_PARTNER: '/recycler',
          ADMIN: '/admin',
        };
        this.router.navigateByUrl(routeMap[user.role] ?? '/');
      },
      error: (err) => {
        this.busy.set(false);
        this.errorMsg.set(err?.error?.detail ?? 'Authentication failed. Check Django API credentials.');
      },
    });
  }

  submitRegister(): void {
    if (this.registerForm.invalid) return;
    this.busy.set(true);
    this.errorMsg.set('');
    this.successMsg.set('');
    this.auth.register(this.registerForm.getRawValue()).subscribe({
      next: () => {
        this.busy.set(false);
        this.successMsg.set('Account created. You can now sign in.');
        this.mode.set('login');
      },
      error: (err) => {
        this.busy.set(false);
        this.errorMsg.set(JSON.stringify(err?.error ?? 'Registration failed.'));
      },
    });
  }
}
