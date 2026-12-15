import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import Chart from 'chart.js/auto';
import { RemobileApiService } from '../../services/remobile-api.service';
import { Complaint, EnvironmentalImpactSummary, Manufacturer } from '../../models/remobile.models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="rm-container">
      <h1 style="margin:0 0 6px;font-size:26px;">Platform Administration & Impact Analytics</h1>
      <p style="margin:0 0 20px;color:#475569;">
        Approve OEM accounts, monitor complaints, and audit reverse logistics pipeline metrics.
      </p>

      <div style="display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));margin-bottom:24px;">
        <div class="rm-card">
          <h2 style="margin:0 0 12px;font-size:17px;">Pipeline Status Breakdown (Chart.js)</h2>
          <canvas #statusChart height="220"></canvas>
        </div>

        <div class="rm-card">
          <h2 style="margin:0 0 12px;font-size:17px;">Manufacturer Registrations</h2>
          @for (oem of manufacturers(); track oem.id) {
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #e2e8f0;">
              <div>
                <strong>{{ oem.company_name }}</strong>
                <div style="font-size:12px;color:#64748b;">Status: {{ oem.registration_status }}</div>
              </div>
              <div style="display:flex;gap:6px;">
                <button type="button" class="rm-btn-primary" style="padding:5px 10px;font-size:12px;" (click)="setStatus(oem.id, 'APPROVED')">
                  Approve
                </button>
                <button type="button" class="rm-btn-secondary" style="padding:5px 10px;font-size:12px;" (click)="setStatus(oem.id, 'SUSPENDED')">
                  Suspend
                </button>
              </div>
            </div>
          } @empty {
            <p style="color:#64748b;">No manufacturers registered yet.</p>
          }
        </div>
      </div>

      <div class="rm-card">
        <h2 style="margin:0 0 12px;font-size:17px;">Customer & Partner Complaints</h2>
        @for (c of complaints(); track c.id) {
          <div style="padding:10px 0;border-bottom:1px solid #e2e8f0;">
            <strong>{{ c.subject }}</strong> · <span style="font-size:12px;color:#047857;">{{ c.status }}</span>
            <p style="margin:4px 0 0;font-size:13px;color:#475569;">{{ c.description }}</p>
          </div>
        } @empty {
          <p style="color:#64748b;">No open complaints.</p>
        }
      </div>
    </div>
  `,
})
export class AdminDashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly api = inject(RemobileApiService);

  @ViewChild('statusChart') statusChartRef?: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;

  readonly manufacturers = signal<Manufacturer[]>([]);
  readonly complaints = signal<Complaint[]>([]);
  readonly impact = signal<EnvironmentalImpactSummary | null>(null);

  ngOnInit(): void {
    this.api.listManufacturers().subscribe({ next: (list) => this.manufacturers.set(list) });
    this.api.listComplaints().subscribe({ next: (list) => this.complaints.set(list) });
    this.api.getEnvironmentalImpact().subscribe({
      next: (data) => {
        this.impact.set(data);
        this.renderChart();
      },
    });
  }

  ngAfterViewInit(): void {
    this.renderChart();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  setStatus(id: number, status: 'APPROVED' | 'SUSPENDED'): void {
    this.api.updateManufacturerStatus(id, status).subscribe({
      next: (updated) => {
        this.manufacturers.update((list) => list.map((m) => (m.id === id ? updated : m)));
      },
    });
  }

  private renderChart(): void {
    const canvas = this.statusChartRef?.nativeElement;
    const breakdown = this.impact()?.status_breakdown ?? [];
    if (!canvas) return;
    this.chart?.destroy();
    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: breakdown.length ? breakdown.map((b) => b.current_status) : ['No Requests Yet'],
        datasets: [
          {
            label: 'Return Requests',
            data: breakdown.length ? breakdown.map((b) => b.total) : [0],
            backgroundColor: '#047857',
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
      },
    });
  }
}
