import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, switchMap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthTokens, UserProfile, UserRole } from '../models/remobile.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly accessKey = 'remobile_jwt_access';
  private readonly refreshKey = 'remobile_jwt_refresh';
  private readonly userKey = 'remobile_current_user';

  readonly currentUser = signal<UserProfile | null>(this.readStoredUser());
  readonly isAuthenticated = computed(() => !!this.getAccessToken());
  readonly userRole = computed<UserRole | null>(() => this.currentUser()?.role ?? null);

  constructor(private readonly http: HttpClient) {}

  getAccessToken(): string | null {
    return localStorage.getItem(this.accessKey);
  }

  login(email: string, password: string): Observable<UserProfile> {
    return this.http
      .post<AuthTokens>(`${environment.apiBaseUrl}/auth/login/`, { email, password })
      .pipe(
        tap((tokens) => {
          localStorage.setItem(this.accessKey, tokens.access);
          localStorage.setItem(this.refreshKey, tokens.refresh);
        }),
        switchMap(() => this.fetchProfile())
      );
  }

  register(payload: {
    email: string;
    username: string;
    first_name: string;
    last_name: string;
    phone: string;
    role: UserRole;
    password: string;
  }): Observable<unknown> {
    return this.http.post(`${environment.apiBaseUrl}/auth/register/`, payload);
  }

  fetchProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${environment.apiBaseUrl}/auth/me/`).pipe(
      tap((user) => {
        localStorage.setItem(this.userKey, JSON.stringify(user));
        this.currentUser.set(user);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.accessKey);
    localStorage.removeItem(this.refreshKey);
    localStorage.removeItem(this.userKey);
    this.currentUser.set(null);
  }

  private readStoredUser(): UserProfile | null {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserProfile;
    } catch {
      return null;
    }
  }
}
