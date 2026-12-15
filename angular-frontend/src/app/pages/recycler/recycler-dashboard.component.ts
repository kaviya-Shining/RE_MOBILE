import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RemobileApiService } from '../../services/remobile-api.service';
import { PickupRequest } from '../../models/remobile.models';

@Component({
  selector: 'app-recycler-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="rm-container">
      <h1 style="margin:0 0 6px;font-size:26px;">Authorized Recycling & Recovery Facility</h1>
      <p style="margin:0 0 20px;color:#475569;">
        Log component recovery weights, finalize responsible recycling, and issue verifiable PDF certificates.
      </p>

      @if (notice()) {
        <div class="rm-card" style="margin-bottom:16px;background:#f0fdf4;border-color:#bbf7d0;color:#065f46;">
          {{ notice() }}
        </div>
      }

      <div class="rm-card" style="max-width:640px;">
        <h2 style="margin:0 0 14px;font-size:18px;">Complete Device Recovery & Issue Certificate</h2>
        <div style="display:grid;gap:12px;">
          <div>
            <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Inbound Return Request</label>
            <select class="rm-input" [(ngModel)]="selectedCode">
              @for (p of pickups(); track p.id) {
                <option [value]="p.request_code">{{ p.request_code }} — {{ p.brand }} {{ p.model }} ({{ p.current_status }})</option>
              }
            </select>
          </div>

          <div>
            <label style="display:block;font-size:13px;font-weight:600;margin-bottom:6px;">Recovered Components</label>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              @for (comp of componentCatalog; track comp) {
                <label style="display:flex;gap:6px;align-items:center;font-size:13px;">
                  <input type="checkbox" [checked]="selectedComponents.includes(comp)" (change)="toggleComponent(comp)" />
                  {{ comp }}
                </label>
              }
            </div>
          </div>

          <div>
            <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Recovered Material Mass (grams)</label>
            <input class="rm-input" type="number" [(ngModel)]="materialWeightGrams" />
          </div>

          <div>
            <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Processing Outcome</label>
            <select class="rm-input" [(ngModel)]="outcome">
              <option value="COMPLETED">Material Recycled & Certificate Issued</option>
              <option value="REFURBISHED">Refurbished for Secondary Lifecycle</option>
            </select>
          </div>

          <button type="button" class="rm-btn-primary" (click)="finalize()">
            Complete Processing & Issue Certificate
          </button>
        </div>
      </div>
    </div>
  `,
})
export class RecyclerDashboardComponent implements OnInit {
  private readonly api = inject(RemobileApiService);

  readonly pickups = signal<PickupRequest[]>([]);
  readonly notice = signal('');

  readonly componentCatalog = [
    'Lithium-ion Battery',
    'OLED/LCD Panel',
    'Logic Board (Precious Metals)',
    'Aluminum / Titanium Chassis',
    'Camera Module',
  ];

  selectedCode = '';
  selectedComponents = ['Lithium-ion Battery', 'Logic Board (Precious Metals)'];
  materialWeightGrams = 184;
  outcome = 'COMPLETED';

  ngOnInit(): void {
    this.api.listPickups().subscribe({
      next: (data) => {
        this.pickups.set(data);
        if (data.length > 0) this.selectedCode = data[0].request_code;
      },
    });
  }

  toggleComponent(comp: string): void {
    if (this.selectedComponents.includes(comp)) {
      this.selectedComponents = this.selectedComponents.filter((c) => c !== comp);
    } else {
      this.selectedComponents = [...this.selectedComponents, comp];
    }
  }

  finalize(): void {
    if (!this.selectedCode) return;
    this.api
      .completeRecycling(this.selectedCode, {
        recovered_components: this.selectedComponents,
        material_weight_grams: this.materialWeightGrams,
        recycling_status: this.outcome,
      })
      .subscribe({
        next: (res) => {
          this.notice.set(`Completed! Certificate ${res.certificate} issued.`);
        },
        error: () => this.notice.set('Unable to complete recycling. Ensure Recycling Partner permissions.'),
      });
  }
}
