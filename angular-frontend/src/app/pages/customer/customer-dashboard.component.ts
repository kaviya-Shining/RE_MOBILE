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
          <h1 style="margin:0;font-size:26px;">Customer Returns &amp; Pickup Tracker</h1>
          <p style="margin:4px 0 0;color:#475569;">Schedule doorstep pickup slots and track your phone like an Amazon/Flipkart order.</p>
        </div>
        <div class="rm-card" style="padding:10px 16px;background:#f0fdf4;border-color:#bbf7d0;">
          <span style="font-size:12px;color:#065f46;font-weight:600;">Reward Points:</span>
          <strong style="margin-left:6px;font-size:18px;">{{ auth.currentUser()?.available_points ?? 0 }}</strong>
        </div>
      </div>

      <div style="display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));align-items:start;">
        <div class="rm-card">
          <h2 style="margin:0 0 14px;font-size:18px;">Schedule Doorstep Pickup</h2>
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
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">IMEI (Masked &amp; Hashed on Server)</label>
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
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Pickup Date</label>
              <input class="rm-input" type="date" formControlName="pickup_date" />
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:6px;">Select Doorstep Time Slot</label>
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
                @for (slot of timeSlots; track slot.value) {
                  <button
                    type="button"
                    (click)="pickupForm.patchValue({ pickup_window: slot.value })"
                    [style.background]="pickupForm.value.pickup_window === slot.value ? '#ecfdf5' : '#ffffff'"
                    [style.border-color]="pickupForm.value.pickup_window === slot.value ? '#047857' : '#cbd5e1'"
                    style="padding:8px;border-radius:8px;border:1px solid #cbd5e1;text-align:left;cursor:pointer;"
                  >
                    <div style="font-size:12px;font-weight:700;color:#0f172a;">{{ slot.label }}</div>
                    <div style="font-size:11px;color:#475569;">{{ slot.value }}</div>
                  </button>
                }
              </div>
            </div>

            <label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;background:#fffbeb;padding:10px;border-radius:8px;border:1px solid #fde68a;">
              <input type="checkbox" formControlName="data_erased_confirmed" />
              <span>I confirm all personal data, SIM/eSIM profiles, and account locks are factory-erased before pickup.</span>
            </label>

            <button type="submit" class="rm-btn-primary" [disabled]="pickupForm.invalid || busy()">
              {{ busy() ? 'Confirming Pickup...' : 'Confirm Doorstep Pickup' }}
            </button>
          </form>
        </div>

        <div style="display:grid;gap:16px;">
          <h2 style="margin:0;font-size:18px;">Live Return Tracking (Amazon / Flipkart Style)</h2>
          @for (item of pickups(); track item.id) {
            <div class="rm-card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:1px solid #e2e8f0;padding-bottom:12px;">
                <div>
                  <div style="font-size:12px;color:#64748b;font-family:monospace;">
                    {{ item.request_code }} · IMEI {{ item.masked_imei }}
                  </div>
                  <strong style="font-size:17px;">{{ item.brand }} {{ item.model }}</strong>
                  <div style="font-size:13px;color:#047857;font-weight:600;margin-top:2px;">
                    {{ item.current_status }} · Slot {{ item.pickup_date }} ({{ item.pickup_window }})
                  </div>
                </div>
                <div style="text-align:right;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px 12px;">
                  <div style="font-size:11px;color:#64748b;">Doorstep Pickup PIN</div>
                  <strong style="font-size:18px;font-family:monospace;letter-spacing:0.12em;">{{ pickupPin(item.request_code) }}</strong>
                </div>
              </div>

              <!-- 5-Milestone Horizontal Progress Bar -->
              <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:14px 0;">
                @for (m of milestones; track m.label; let idx = $index) {
                  <div>
                    <div
                      [style.background]="idx <= milestoneIndex(item.current_status) ? '#047857' : '#e2e8f0'"
                      style="height:6px;border-radius:999px;"
                    ></div>
                    <div
                      [style.color]="idx <= milestoneIndex(item.current_status) ? '#0f172a' : '#94a3b8'"
                      style="font-size:11px;font-weight:600;margin-top:4px;"
                    >
                      {{ m.label }}
                    </div>
                  </div>
                }
              </div>

              <!-- Vertical Live Tracking Updates -->
              <div style="border-top:1px solid #f1f5f9;padding-top:12px;">
                <div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:8px;">Tracking Updates</div>
                @for (ev of item.tracking_events; track ev.id) {
                  <div style="display:flex;gap:10px;padding:6px 0;font-size:12px;">
                    <span style="width:8px;height:8px;border-radius:999px;background:#047857;margin-top:4px;flex-shrink:0;"></span>
                    <div>
                      <strong>{{ ev.stage }}</strong> · <span style="color:#64748b;">{{ ev.actor_label }}</span>
                      <div style="color:#475569;">{{ ev.notes }}</div>
                    </div>
                  </div>
                }
              </div>

              <div style="display:flex;gap:12px;margin-top:14px;flex-wrap:wrap;align-items:center;">
                <a
                  [href]="api.getPickupQrUrl(item.request_code)"
                  target="_blank"
                  rel="noopener"
                  style="font-size:13px;font-weight:600;color:#047857;text-decoration:none;"
                >
                  Open QR Pass ({{ item.qr_token }})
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

  readonly timeSlots = [
    { label: 'Morning', value: '09:00-12:00' },
    { label: 'Afternoon', value: '13:00-16:00' },
    { label: 'Evening', value: '17:00-20:00' },
  ];

  readonly milestones = [
    { label: 'Requested', stages: ['Pickup Requested'] },
    { label: 'Confirmed', stages: ['Partner Assigned', 'Pickup Confirmed'] },
    { label: 'Picked Up', stages: ['Device Collected', 'In Transit'] },
    { label: 'At Hub', stages: ['Received at Collection Centre', 'Under Inspection', 'Refurbishment / Recycling'] },
    { label: 'Completed', stages: ['Completed'] },
  ];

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

  pickupPin(requestCode: string): string {
    return requestCode.slice(-4);
  }

  milestoneIndex(status: string): number {
    const idx = this.milestones.findIndex((m) => m.stages.includes(status));
    return idx >= 0 ? idx : 0;
  }

  submitPickup(): void {
    if (this.pickupForm.invalid) return;
    this.busy.set(true);
    this.statusMsg.set('');
    this.errorMsg.set('');
    this.api.registerDeviceAndPickup(this.pickupForm.getRawValue()).subscribe({
      next: (created) => {
        this.busy.set(false);
        this.statusMsg.set(`Pickup scheduled (${created.request_code}) · Pickup PIN ${this.pickupPin(created.request_code)}.`);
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
