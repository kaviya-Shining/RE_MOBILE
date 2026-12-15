import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RemobileApiService } from '../../services/remobile-api.service';
import { AiEvaluationResponse } from '../../models/remobile.models';

@Component({
  selector: 'app-ai-evaluation',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="rm-container">
      <h1 style="margin:0 0 6px;font-size:26px;">AI Phone Condition Evaluation (OpenCV)</h1>
      <p style="margin:0 0 18px;color:#475569;">
        Upload a smartphone photo for preliminary surface inspection via Django OpenCV computer vision.
      </p>

      <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:12px 16px;margin-bottom:20px;color:#92400e;font-size:14px;">
        <strong>Preliminary Assessment Notice:</strong> Image-based evaluation is an automated surface screening estimate only.
        Final grade and valuation must be confirmed through physical bench inspection.
      </div>

      <div class="rm-card" style="margin-bottom:20px;">
        <input type="file" accept="image/*" (change)="onFileSelected($event)" />
        <button type="button" class="rm-btn-primary" style="margin-left:12px;" [disabled]="!selectedFile() || busy()" (click)="analyze()">
          {{ busy() ? 'Analyzing...' : 'Run OpenCV Surface Check' }}
        </button>
        @if (errorMsg()) {
          <p style="color:#991b1b;margin-top:10px;">{{ errorMsg() }}</p>
        }
      </div>

      @if (result(); as res) {
        <div class="rm-card">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
            <div>
              <div style="font-size:12px;color:#64748b;font-weight:600;">PRELIMINARY CONDITION GRADE</div>
              <div style="font-size:28px;font-weight:700;color:#047857;">{{ res.condition_grade }} ({{ res.condition_score }}/100)</div>
            </div>
            <div>
              <div style="font-size:12px;color:#64748b;font-weight:600;">RECOMMENDED PATHWAY</div>
              <div style="font-size:18px;font-weight:600;">{{ res.recommended_action }}</div>
            </div>
          </div>

          <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));">
            @for (item of res.detected_damages; track item.category) {
              <div style="border:1px solid #e2e8f0;border-radius:8px;padding:12px;">
                <div style="display:flex;justify-content:space-between;">
                  <strong>{{ item.category }}</strong>
                  <span style="font-size:12px;font-weight:700;" [style.color]="item.detected ? '#b91c1c' : '#047857'">
                    {{ item.detected ? item.severity : 'Clear' }}
                  </span>
                </div>
                <p style="font-size:13px;color:#475569;margin:6px 0 0;">{{ item.description }}</p>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class AiEvaluationComponent {
  private readonly api = inject(RemobileApiService);

  readonly selectedFile = signal<File | null>(null);
  readonly busy = signal(false);
  readonly errorMsg = signal('');
  readonly result = signal<AiEvaluationResponse | null>(null);

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedFile.set(file);
  }

  analyze(): void {
    const file = this.selectedFile();
    if (!file) return;
    this.busy.set(true);
    this.errorMsg.set('');
    this.api.evaluatePhoneImage(file).subscribe({
      next: (res) => {
        this.busy.set(false);
        this.result.set(res);
      },
      error: (err) => {
        this.busy.set(false);
        this.errorMsg.set(err?.error?.error ?? 'Sign in first and ensure the Django API is running.');
      },
    });
  }
}
