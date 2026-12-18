import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RemobileApiService } from '../../services/remobile-api.service';
import { PickupRequest } from '../../models/remobile.models';

@Component({
  selector: 'app-delivery-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="rm-container">
      <h1 style="margin:0 0 6px;font-size:26px;">Delivery Partner Dispatch &amp; Doorstep Pickup</h1>
      <p style="margin:0 0 20px;color:#475569;">Accept pickup assignments, navigate to customer coordinates, verify 4-digit Pickup PIN or QR, and confirm hub delivery.</p>

      @if (feedback()) {
        <div class="rm-card" style="margin-bottom:16px;background:#f0fdf4;border-color:#bbf7d0;color:#065f46;">
          {{ feedback() }}
        </div>
      }

      <div style="display:grid;gap:16px;">
        @for (pickup of pickups(); track pickup.id) {
          <div class="rm-card">
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;">
              <div>
                <strong>{{ pickup.request_code }}</strong> · {{ pickup.brand }} {{ pickup.model }}
                <div style="font-size:13px;color:#475569;margin-top:4px;">
                  Address: {{ pickup.pickup_address }} · Slot: {{ pickup.pickup_date }} ({{ pickup.pickup_window }})
                </div>
                <div style="font-size:13px;color:#64748b;margin-top:4px;">
                  Masked IMEI: {{ pickup.masked_imei }} · Expected Pickup PIN: <code>{{ pickupPin(pickup.request_code) }}</code>
                </div>
              </div>
              <span style="padding:4px 10px;background:#e0f2fe;color:#0369a1;border-radius:6px;font-size:12px;font-weight:700;height:fit-content;">
                {{ pickup.current_status }}
              </span>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px;">
              <a
                [href]="mapsUrl(pickup.pickup_address)"
                target="_blank"
                rel="noopener"
                class="rm-btn-secondary"
                style="text-decoration:none;font-size:13px;"
              >
                Navigate (Google Maps)
              </a>

              <input
                class="rm-input"
                style="max-width:240px;"
                [(ngModel)]="qrInputs[pickup.request_code]"
                placeholder="Enter 4-digit PIN or QR Token"
              />

              <button type="button" class="rm-btn-primary" (click)="advance(pickup.request_code, 'Partner Assigned')">
                Accept Pickup
              </button>
              <button type="button" class="rm-btn-primary" (click)="advance(pickup.request_code, 'Pickup Confirmed')">
                Out for Pickup
              </button>
              <button type="button" class="rm-btn-primary" (click)="advance(pickup.request_code, 'Device Collected')">
                Verify PIN/QR &amp; Collect
              </button>
              <button type="button" class="rm-btn-secondary" (click)="advance(pickup.request_code, 'In Transit')">
                Mark In Transit
              </button>
              <button type="button" class="rm-btn-secondary" (click)="advance(pickup.request_code, 'Received at Collection Centre')">
                Confirm Hub Drop-Off
              </button>
            </div>
          </div>
        } @empty {
          <div class="rm-card" style="color:#64748b;">No pickup assignments available.</div>
        }
      </div>
    </div>
  `,
})
export class DeliveryDashboardComponent implements OnInit {
  private readonly api = inject(RemobileApiService);
  readonly pickups = signal<PickupRequest[]>([]);
  readonly feedback = signal('');
  qrInputs: Record<string, string> = {};

  ngOnInit(): void {
    this.api.listPickups().subscribe({
      next: (list) => this.pickups.set(list),
    });
  }

  pickupPin(requestCode: string): string {
    return requestCode.slice(-4);
  }

  mapsUrl(address: string): string {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  }

  advance(requestCode: string, status: string): void {
    const qrToken = this.qrInputs[requestCode] ?? '';
    this.api.updatePartnerStatus(requestCode, { status, qr_token: qrToken }).subscribe({
      next: (updated) => {
        this.feedback.set(`${requestCode} updated to "${updated.current_status}".`);
        this.pickups.update((rows) => rows.map((r) => (r.request_code === requestCode ? updated : r)));
      },
      error: (err) => {
        this.feedback.set(err?.error?.error ?? 'Unable to update delivery status.');
      },
    });
  }
}
