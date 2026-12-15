import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RemobileApiService } from '../../services/remobile-api.service';
import { Manufacturer, PickupRequest } from '../../models/remobile.models';

@Component({
  selector: 'app-manufacturer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="rm-container">
      <h1 style="margin:0 0 6px;font-size:26px;">Manufacturer Inspection & Refurbishment Desk</h1>
      <p style="margin:0 0 20px;color:#475569;">
        Manage configurable OEM brand records and submit physical bench inspection findings.
      </p>

      @if (notice()) {
        <div class="rm-card" style="margin-bottom:16px;background:#f0fdf4;border-color:#bbf7d0;color:#065f46;">
          {{ notice() }}
        </div>
      }

      <div style="display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));align-items:start;">
        <div class="rm-card">
          <h2 style="margin:0 0 12px;font-size:18px;">Configurable Manufacturer Records</h2>
          @for (oem of manufacturers(); track oem.id) {
            <div style="padding:10px 0;border-bottom:1px solid #e2e8f0;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>{{ oem.company_name }}</strong>
                <span style="font-size:12px;font-weight:700;color:#047857;">{{ oem.registration_status }}</span>
              </div>
              <div style="font-size:12px;color:#64748b;margin-top:4px;">
                Brands: {{ oem.supported_brands.join(', ') || 'Configurable' }} ·
                OEM API Hook: {{ oem.api_integration_ready ? 'Enabled' : 'Configurable Record (Standby)' }}
              </div>
            </div>
          } @empty {
            <p style="color:#64748b;">No manufacturer records loaded.</p>
          }
        </div>

        <div class="rm-card">
          <h2 style="margin:0 0 12px;font-size:18px;">Physical Bench Inspection</h2>
          <div style="display:grid;gap:12px;">
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Pickup Request</label>
              <select class="rm-input" [(ngModel)]="selectedCode">
                @for (p of pickups(); track p.id) {
                  <option [value]="p.request_code">{{ p.request_code }} — {{ p.brand }} {{ p.model }} ({{ p.current_status }})</option>
                }
              </select>
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Verified Condition</label>
              <select class="rm-input" [(ngModel)]="verifiedCondition">
                <option value="Excellent">Excellent</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Poor">Poor</option>
              </select>
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Screen Status</label>
              <input class="rm-input" [(ngModel)]="screenStatus" />
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Battery Health (%)</label>
              <input class="rm-input" type="number" min="0" max="100" [(ngModel)]="batteryHealthPct" />
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Inspection Notes</label>
              <textarea class="rm-input" rows="3" [(ngModel)]="inspectionNotes"></textarea>
            </div>
            <button type="button" class="rm-btn-primary" (click)="submitInspection()">
              Record Physical Inspection
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ManufacturerDashboardComponent implements OnInit {
  private readonly api = inject(RemobileApiService);

  readonly manufacturers = signal<Manufacturer[]>([]);
  readonly pickups = signal<PickupRequest[]>([]);
  readonly notice = signal('');

  selectedCode = '';
  verifiedCondition = 'Good';
  screenStatus = 'Intact / Minor hairline scuff';
  batteryHealthPct = 82;
  inspectionNotes = 'Verified hardware telemetry and chassis alignment on bench.';

  ngOnInit(): void {
    this.api.listManufacturers().subscribe({ next: (data) => this.manufacturers.set(data) });
    this.api.listPickups().subscribe({
      next: (data) => {
        this.pickups.set(data);
        if (data.length > 0) this.selectedCode = data[0].request_code;
      },
    });
  }

  submitInspection(): void {
    if (!this.selectedCode) return;
    this.api
      .submitManufacturerInspection(this.selectedCode, {
        verified_condition: this.verifiedCondition,
        screen_status: this.screenStatus,
        battery_health_pct: this.batteryHealthPct,
        reusable_components: ['Display Assembly', 'Camera Module'],
        inspection_notes: this.inspectionNotes,
      })
      .subscribe({
        next: (updated) => {
          this.notice.set(`Physical inspection recorded for ${updated.request_code} (${updated.current_status}).`);
          this.pickups.update((rows) => rows.map((r) => (r.request_code === updated.request_code ? updated : r)));
        },
        error: () => this.notice.set('Unable to submit inspection. Ensure Manufacturer role permissions.'),
      });
  }
}
