import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

export type SkeletonVariant = 'stats' | 'table' | 'cards' | 'profile' | 'details' | 'charts';

@Component({
  selector: 'app-skeleton-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (variant === 'stats') {
      <div class="sk-stats-grid" aria-busy="true" aria-label="جاري تحميل الإحصائيات">
        @for (item of countArray(count || 4); track $index) {
          <div class="sk-stat-card">
            <div class="ds-shimmer sk-stat-icon"></div>
            <div class="sk-stat-lines">
              <div class="ds-shimmer ds-shimmer-line" style="width: 55%;"></div>
              <div class="ds-shimmer ds-shimmer-line ds-shimmer-line--lg" style="width: 42%;"></div>
              <div class="ds-shimmer ds-shimmer-line ds-shimmer-line--sm" style="width: 68%;"></div>
            </div>
          </div>
        }
      </div>
    } @else if (variant === 'charts') {
      <div class="sk-charts-grid" aria-busy="true" aria-label="جاري تحميل الرسوم البيانية">
        <div class="sk-chart-card sk-chart-card--wide">
          <div class="sk-chart-header">
            <div class="ds-shimmer ds-shimmer-line ds-shimmer-line--lg" style="width: 38%;"></div>
            <div class="ds-shimmer ds-shimmer-line ds-shimmer-line--sm" style="width: 54%;"></div>
          </div>
          <div class="sk-bars">
            @for (h of [42, 68, 52, 78, 92, 64, 84, 71, 95]; track $index) {
              <div class="ds-shimmer sk-bar" [style.height.%]="h"></div>
            }
          </div>
        </div>

        <div class="sk-chart-card">
          <div class="sk-chart-header">
            <div class="ds-shimmer ds-shimmer-line ds-shimmer-line--lg" style="width: 55%;"></div>
            <div class="ds-shimmer ds-shimmer-line ds-shimmer-line--sm" style="width: 72%;"></div>
          </div>
          <div class="sk-donut-wrap">
            <div class="ds-shimmer sk-donut"></div>
          </div>
        </div>
      </div>
    } @else if (variant === 'cards') {
      <div class="sk-cards-grid" aria-busy="true" aria-label="جاري تحميل البطاقات">
        @for (item of countArray(count || 8); track $index) {
          <div class="sk-media-card">
            <div class="ds-shimmer sk-media-thumb"></div>
            <div class="sk-media-body">
              <div class="ds-shimmer ds-shimmer-line ds-shimmer-line--sm" style="width: 36%;"></div>
              <div class="ds-shimmer ds-shimmer-line ds-shimmer-line--lg" style="width: 74%;"></div>
              <div class="ds-shimmer ds-shimmer-line" style="width: 58%;"></div>
            </div>
            <div class="sk-media-footer">
              <div class="ds-shimmer ds-shimmer-line" style="width: 35%;"></div>
              <div class="sk-circle-pair">
                <div class="ds-shimmer sk-btn-square"></div>
                <div class="ds-shimmer sk-btn-square"></div>
              </div>
            </div>
          </div>
        }
      </div>
    } @else if (variant === 'table') {
      <div class="ds-table-card sk-table-card" aria-busy="true" aria-label="جاري تحميل البيانات">
        <div class="sk-table-head">
          @for (c of countArray(cols || 5); track $index) {
            <div class="ds-shimmer ds-shimmer-line" [style.width]="colWidth($index)"></div>
          }
        </div>
        @for (r of countArray(rows || 6); track $index) {
          <div class="sk-table-row">
            @for (c of countArray(cols || 5); track $index) {
              @if ($index === 0 && showAvatar) {
                <div class="sk-avatar-cell">
                  <div class="ds-shimmer sk-avatar"></div>
                  <div class="sk-avatar-text">
                    <div class="ds-shimmer ds-shimmer-line" style="width: 72%;"></div>
                    <div class="ds-shimmer ds-shimmer-line ds-shimmer-line--sm" style="width: 48%;"></div>
                  </div>
                </div>
              } @else {
                <div class="ds-shimmer ds-shimmer-line" [style.width]="colWidth($index)"></div>
              }
            }
          </div>
        }
      </div>
    } @else if (variant === 'details') {
      <div class="sk-details-grid" aria-busy="true" aria-label="جاري تحميل التفاصيل">
        <div class="sk-details-main">
          <div class="sk-box">
            <div class="ds-shimmer ds-shimmer-line ds-shimmer-line--lg" style="width: 36%;"></div>
            <div class="sk-items-list">
              @for (item of countArray(3); track $index) {
                <div class="sk-item-row">
                  <div class="ds-shimmer sk-avatar"></div>
                  <div class="sk-avatar-text">
                    <div class="ds-shimmer ds-shimmer-line" style="width: 60%;"></div>
                    <div class="ds-shimmer ds-shimmer-line ds-shimmer-line--sm" style="width: 32%;"></div>
                  </div>
                  <div class="ds-shimmer ds-shimmer-line" style="width: 74px;"></div>
                </div>
              }
            </div>
          </div>
        </div>
        <div class="sk-details-side">
          <div class="sk-box">
            <div class="ds-shimmer ds-shimmer-line ds-shimmer-line--lg" style="width: 45%;"></div>
            <div class="ds-shimmer ds-shimmer-line" style="width: 82%;"></div>
            <div class="ds-shimmer ds-shimmer-line" style="width: 64%;"></div>
            <div class="ds-shimmer ds-shimmer-line" style="width: 70%;"></div>
          </div>
        </div>
      </div>
    } @else if (variant === 'profile') {
      <div class="sk-box" aria-busy="true" aria-label="جاري تحميل الملف الشخصي">
        <div class="sk-avatar-cell" style="margin-bottom: 20px;">
          <div class="ds-shimmer sk-avatar sk-avatar--lg"></div>
          <div class="sk-avatar-text">
            <div class="ds-shimmer ds-shimmer-line ds-shimmer-line--lg" style="width: 180px;"></div>
            <div class="ds-shimmer ds-shimmer-line ds-shimmer-line--sm" style="width: 120px;"></div>
          </div>
        </div>
        <div class="sk-form-grid">
          @for (item of countArray(4); track $index) {
            <div class="sk-field">
              <div class="ds-shimmer ds-shimmer-line ds-shimmer-line--sm" style="width: 90px;"></div>
              <div class="ds-shimmer" style="height: 42px; border-radius: 10px;"></div>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    :host {
      display: block;
    }

    .sk-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 22px;
    }

    .sk-stat-card,
    .sk-chart-card,
    .sk-media-card,
    .sk-box {
      background: var(--bg-surface, #ffffff);
      border: 1px solid var(--border-default, #e2e8f0);
      border-radius: 16px;
      padding: 20px;
    }

    .sk-stat-card {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .sk-stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      flex-shrink: 0;
    }

    .sk-stat-lines {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .sk-charts-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 20px;
      margin-bottom: 22px;
    }

    .sk-chart-header {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 22px;
    }

    .sk-bars {
      height: 220px;
      display: flex;
      align-items: flex-end;
      gap: 12px;
      padding-top: 12px;
    }

    .sk-bar {
      flex: 1;
      border-radius: 8px 8px 4px 4px;
    }

    .sk-donut-wrap {
      height: 220px;
      display: grid;
      place-items: center;
    }

    .sk-donut {
      width: 170px;
      height: 170px;
      border-radius: 50%;
    }

    .sk-cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 18px;
    }

    .sk-media-card {
      padding: 0;
      overflow: hidden;
    }

    .sk-media-thumb {
      height: 170px;
      border-radius: 0;
    }

    .sk-media-body {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }

    .sk-media-footer {
      padding: 12px 16px;
      border-top: 1px solid var(--border-subtle, #f1f5f9);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .sk-circle-pair {
      display: flex;
      gap: 6px;
    }

    .sk-btn-square {
      width: 32px;
      height: 32px;
      border-radius: 8px;
    }

    .sk-table-card {
      padding: 6px 16px;
    }

    .sk-table-head,
    .sk-table-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
      align-items: center;
      gap: 16px;
      padding: 14px 4px;
    }

    .sk-table-head {
      border-bottom: 1px solid var(--border-default, #e2e8f0);
    }

    .sk-table-row {
      border-bottom: 1px solid var(--border-subtle, #f1f5f9);
    }

    .sk-table-row:last-child {
      border-bottom: 0;
    }

    .sk-avatar-cell {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .sk-avatar {
      width: 42px;
      height: 42px;
      border-radius: 11px;
      flex-shrink: 0;
    }

    .sk-avatar--lg {
      width: 60px;
      height: 60px;
      border-radius: 16px;
    }

    .sk-avatar-text {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 7px;
      min-width: 0;
    }

    .sk-details-grid {
      display: grid;
      grid-template-columns: 1.6fr 1fr;
      gap: 20px;
    }

    .sk-items-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 16px;
    }

    .sk-item-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px;
      border-radius: 12px;
      border: 1px solid var(--border-subtle, #f1f5f9);
    }

    .sk-details-side .sk-box {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .sk-form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .sk-field {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    @media (max-width: 1024px) {
      .sk-charts-grid,
      .sk-details-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 640px) {
      .sk-form-grid {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class SkeletonLoader {
  @Input() variant: SkeletonVariant = 'table';
  @Input() count = 4;
  @Input() rows = 6;
  @Input() cols = 5;
  @Input() showAvatar = true;

  countArray(len: number): number[] {
    return Array.from({ length: len }, (_, i) => i);
  }

  colWidth(index: number): string {
    const widths = ['78%', '64%', '52%', '68%', '46%', '58%'];
    return widths[index % widths.length];
  }
}
