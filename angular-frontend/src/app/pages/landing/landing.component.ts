import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RemobileApiService } from '../../services/remobile-api.service';
import { EnvironmentalImpactSummary } from '../../models/remobile.models';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="rm-container">
      <section class="rm-card" style="display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));align-items:center;padding:36px;">
        <div>
          <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#047857;margin:0 0 8px;">
            Return Your Phone. Restore Our Planet.
          </p>
          <h1 style="font-size:38px;line-height:1.15;margin:0 0 14px;">
            Your Old Phone Deserves a Better Destination.
          </h1>
          <p style="color:#475569;line-height:1.6;margin:0 0 22px;">
            RE-MOBILE connects Customers, Delivery Partners, Manufacturers, and Authorized Recyclers
            in an end-to-end doorstep reverse logistics pipeline backed by Django REST APIs, OpenCV
            preliminary inspection, and MySQL traceability.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:12px;">
            <a routerLink="/customer" class="rm-btn-primary" style="text-decoration:none;">Schedule Pickup</a>
            <a routerLink="/ai-evaluation" class="rm-btn-secondary" style="text-decoration:none;">AI Device Evaluation</a>
            <a routerLink="/login" style="padding:10px 16px;border:1px solid #cbd5e1;border-radius:8px;text-decoration:none;color:#0f172a;font-weight:600;">
              Role Sign In
            </a>
          </div>
        </div>

        <div style="display:grid;gap:12px;grid-template-columns:1fr 1fr;">
          <div class="rm-card" style="background:#f0fdf4;border-color:#bbf7d0;">
            <div style="font-size:12px;color:#065f46;font-weight:600;">Measured Collected</div>
            <div style="font-size:28px;font-weight:700;margin-top:4px;">
              {{ impact()?.measured_and_estimated?.collected ?? 0 }}
            </div>
          </div>
          <div class="rm-card" style="background:#f8fafc;">
            <div style="font-size:12px;color:#475569;font-weight:600;">Measured Refurbished</div>
            <div style="font-size:28px;font-weight:700;margin-top:4px;">
              {{ impact()?.measured_and_estimated?.refurbished ?? 0 }}
            </div>
          </div>
          <div class="rm-card" style="background:#f8fafc;">
            <div style="font-size:12px;color:#475569;font-weight:600;">Est. E-Waste Diverted</div>
            <div style="font-size:28px;font-weight:700;margin-top:4px;">
              {{ impact()?.measured_and_estimated?.ewaste_kg ?? 0 }} kg
            </div>
          </div>
          <div class="rm-card" style="background:#f8fafc;">
            <div style="font-size:12px;color:#475569;font-weight:600;">Est. CO2 Avoided</div>
            <div style="font-size:28px;font-weight:700;margin-top:4px;">
              {{ impact()?.measured_and_estimated?.co2_kg ?? 0 }} kg
            </div>
          </div>
        </div>
      </section>

      <section style="margin-top:28px;">
        <h2 style="font-size:22px;margin:0 0 12px;">Reverse Logistics Chain</h2>
        <div style="display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));">
          <div class="rm-card">
            <strong>1. Customer</strong>
            <p style="color:#475569;font-size:14px;">Register phone with masked IMEI, confirm personal data erasure, and book doorstep pickup.</p>
          </div>
          <div class="rm-card">
            <strong>2. Delivery Partner</strong>
            <p style="color:#475569;font-size:14px;">Accept request, navigate via Maps, scan device QR token, and confirm hub delivery.</p>
          </div>
          <div class="rm-card">
            <strong>3. Manufacturer</strong>
            <p style="color:#475569;font-size:14px;">Inspect hardware on bench, grade components, and route for refurbishment or recycling.</p>
          </div>
          <div class="rm-card">
            <strong>4. Authorized Recycler</strong>
            <p style="color:#475569;font-size:14px;">Recover materials safely, log weights, and issue downloadable PDF recycling certificates.</p>
          </div>
        </div>
      </section>

      <section class="rm-card" style="margin-top:24px;">
        <h3 style="margin:0 0 8px;">Configurable Manufacturer Records</h3>
        <p style="color:#475569;font-size:14px;margin:0 0 12px;">
          Platform brand catalogs are configurable administrative records supporting future OEM API integrations:
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          @for (brand of supportedBrands; track brand) {
            <span style="padding:6px 12px;background:#f1f5f9;border-radius:6px;font-size:13px;font-weight:600;">
              {{ brand }}
            </span>
          }
        </div>
      </section>
    </div>
  `,
})
export class LandingComponent implements OnInit {
  private readonly api = inject(RemobileApiService);
  readonly impact = signal<EnvironmentalImpactSummary | null>(null);
  readonly supportedBrands = ['Samsung', 'Apple', 'Xiaomi', 'Vivo', 'Oppo', 'OnePlus', 'Realme'];

  ngOnInit(): void {
    this.api.getEnvironmentalImpact().subscribe({
      next: (data) => this.impact.set(data),
      error: () => this.impact.set(null),
    });
  }
}
