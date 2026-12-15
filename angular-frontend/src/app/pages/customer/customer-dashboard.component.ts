import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RemobileApiService } from '../../services/remobile-api.service';
import { AuthService } from '../../services/auth.service';
import { Manufacturer, PickupRequest, TRACKING_STAGES } from '../../models/remobile.models';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="rm-container">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
        <div>
          <h1 style="margin:0;font-size:26px;">Customer Reverse Logistics Portal</h1>
          <p style="margin:4px 0 0;color:#475569;">Register old mobile devices, verify data erasure, and track doorstep pickups.</p>
        </div>
        <div class="rm-card" style="padding:10px 16px;background:#f0fdf4;border-color:#bbf7d0;">
          <span style="font-size:12px;color:#065f46;font-weight:600;">Reward Points:</span>
          <strong style="margin-left:6px;font-size:18px;">{{ auth.currentUser()?.available_points ?? 0 }}</strong>
        </div>
      </div>

      <div style="display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));align-items:start;">
        <div class="rm-card">
          <h2 style="margin:0 0 14px;font-size:18px;">Register Device & Schedule Pickup</h2>
          @if (statusMsg()) {
            <div style="padding:10px;border-radius:8px;background:#f0fdf4;color:#065f46;margin-bottom:12px;font-size:14px;">
              {{ statusMsg() }}
            </div>
          }
          @if (errorMsg()) {
            <div style="padding:10px;border-radius:8px;background:#fef2f2;color:#991b1b;margin-bottom:12px;font-size:14px;">
              {{ errorMsg() }}
            </div>
          }

          <form [formGroup]="pickupForm" (ngSubmit)="submitPickup()" style="display:grid;gap:12px;">
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Manufacturer</label>
              <select class="rm-input" formControlName="manufacturer">
                @for (oem of manufacturers(); track oem.id) {
                  <option [ngValue]="oem.id">{{ oem.company_name }}</option>
                }
              </select>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div>
                <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Brand</label>
                <input class="rm-input" formControlName="brand" placeholder="e.g. Samsung" />
              </div>
              <div>
                <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Model</label>
                <input class="rm-input" formControlName="model" placeholder="e.g. Galaxy S21" />
              </div>
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">IMEI (Masked & Hashed on Server)</label>
              <input class="rm-input" formControlName="raw_imei" placeholder="15-digit IMEI; only last 4 digits displayed" />
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div>
                <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Age (Months)</label>
                <input class="rm-input" type="number" formControlName="device_age_months" />
              </div>
              <div>
                <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Declared Condition</label>
                <select class="rm-input" formControlName="declared_condition">
                  <option value="Excellent">Excellent</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                  <option value="Poor">Poor</option>
                </select>
              </div>
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Pickup Address</label>
              <input class="rm-input" formControlName="pickup_address" placeholder="Full street address" />
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div>
                <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Pickup Date</label>
                <input class="rm-input" type="date" formControlName="pickup_date" />
              </div>
              <div>
                <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Time Slot</label>
                <select class="rm-input" formControlName="pickup_window">
                  <option value="09:00-12:00">09:00 - 12:00</option>
                  <option value="13:00-16:00">13:00 - 16:00</option>
                  <option value="17:00-20:00">17:00 - 20:00</option>
                </select>
              </div>
            </div>

            <label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;background:#fffbeb;padding:10px;border-radius:8px;border:1px solid #fde68a;">
              <input type="checkbox" formControlName="data_erased_confirmed" />
              <span>I confirm all personal data, SIM/eSIM profiles, and account locks are factory-erased before pickup.</span>
            </label>

            <button type="submit" class="rm-btn-primary" [disabled]="pickupForm.invalid || busy()">
              {{ busy() ? 'Submitting...' : 'Submit Pickup Request' }}
            </button>
          </form>
        </div>

        <div style="display:grid;gap:16px;">
          <h2 style="margin:0;font-size:18px;">My Return Requests & Live 9-Stage Tracking</h2>
          @for (item of pickups(); track item.id) {
            <div class="rm-card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
                <div>
                  <strong>{{ item.request_code }}</strong> · {{ item.brand }} {{ item.model }}
                  <div style="font-size:13px;color:#64748b;margin-top:4px;">
                    IMEI: {{ item.masked_imei }} · QR Token: <code>{{ item.qr_token }}</code>
                  </div>
                  <div style="font-size:13px;color:#475569;margin-top:4px;">
                    {{ item.pickup_address }} ({{ item.pickup_date }} · {{ item.pickup_window }})
                  </div>
                </div>
                <span style="padding:4px 10px;background:#ecfdf5;color:#047857;border-radius:6px;font-size:12px;font-weight:700;">
                  {{ item.current_status }}
                </span>
              </div>

              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:12px;">
                @for (stage of stages; track stage; let idx = $index) {
                  <div
                    [style.background]="idx <= stageIndex(item.current_status) ? '#d1fae5' : '#f1f5f9'"
                    [style.color]="idx <= stageIndex(item.current_status) ? '#065f46' : '#64748b'"
                    style="padding:5px 8px;border-radius:6px;font-size:11px;font-weight:600;"
                  >
                    {{ idx + 1 }}. {{ stage }}
                  </div>
                }
              </div>

              <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;">
                <a
                  [href]="api.getPickupQrUrl(item.request_code)"
                  target="_blank"
                  rel="noopener"
                  style="font-size:13px;font-weight:600;color:#047857;text-decoration:none;"
                >
                  View QR PNG
                </a>
                @if (item.current_status === 'Completed') {
                  <button type="button" class="rm-btn-secondary" (click)="downloadCertificate(item.request_code)">
                    Download PDF Certificate
                  </button>
                }
              </div>
            </div>
          } @empty {
            <div class="rm-card" style="color:#64748b;">No return requests found yet.</div>
          }
        </div>
      </div>
    </div>
  `,
})
export class CustomerDashboardComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly api = inject(RemobileApiService);
  readonly auth = inject(AuthService);

  readonly stages = TRACKING_STAGES;
  readonly pickups = signal<PickupRequest[]>([]);
  readonly manufacturers = signal<Manufacturer[]>([]);
  readonly busy = signal(false);
  readonly statusMsg = signal('');
  readonly errorMsg = signal('');

  readonly pickupForm = this.fb.nonNullable.group({
    manufacturer: [1, Validators.required],
    brand: ['Samsung', Validators.required],
    model: ['', Validators.required],
    raw_imei: ['', [Validators.required, Validators.minLength(4)]],
    device_age_months: [24, [Validators.required, Validators.min(1)]],
    declared_condition: ['Good', Validators.required],
    storage_gb: [128, Validators.required],
    powers_on: [true],
    data_erased_confirmed: [false, Validators.requiredTrue],
    pickup_address: ['', Validators.required],
    pickup_date: [new Date().toISOString().slice(0, 10), Validators.required],
    pickup_window: ['13:00-16:00', Validators.required],
  });

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.api.listManufacturers().subscribe({
      next: (list) => {
        this.manufacturers.set(list);
        if (list.length > 0) {
          this.pickupForm.patchValue({ manufacturer: list[0].id });
        }
      },
    });
    this.api.listPickups().subscribe({
      next: (list) => this.pickups.set(list),
    });
  }

  stageIndex(status: string): number {
    return this.stages.indexOf(status);
  }

  submitPickup(): void {
    if (this.pickupForm.invalid) return;
    this.busy.set(true);
    this.statusMsg.set('');
    this.errorMsg.set('');
    this.api.registerDeviceAndPickup(this.pickupForm.getRawValue()).subscribe({
      next: (created) => {
        this.busy.set(false);
        this.statusMsg.set(`Pickup scheduled (${created.request_code}).`);
        this.pickups.update((prev) => [created, ...prev]);
        this.pickupForm.patchValue({ model: '', raw_imei: '', data_erased_confirmed: false });
      },
      error: (err) => {
        this.busy.set(false);
        this.errorMsg.set(JSON.stringify(err?.error ?? 'Failed to schedule pickup.'));
      },
    });
  }

  downloadCertificate(requestCode: string): void {
    this.api.downloadCertificatePdf(requestCode).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `CERT-${requestCode}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
      },
    });
  }
}
