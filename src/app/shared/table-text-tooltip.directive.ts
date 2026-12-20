import { Directive, HostListener, OnDestroy } from '@angular/core';

@Directive({
  selector: 'td',
  standalone: true,
})
export class TableTextTooltipDirective implements OnDestroy {
  private tooltip: HTMLDivElement | null = null;

  @HostListener('mouseenter', ['$event'])
  onMouseEnter(event: MouseEvent): void {
    const cell = event.currentTarget as HTMLTableCellElement;
    const text = (cell.textContent || '').trim();
    if (!text || cell.scrollWidth <= cell.clientWidth + 2) return;

    this.removeTooltip();
    this.tooltip = document.createElement('div');
    this.tooltip.className = 'dashboard-table-tooltip';
    this.tooltip.textContent = text;
    document.body.appendChild(this.tooltip);

    const rect = cell.getBoundingClientRect();
    const tooltipRect = this.tooltip.getBoundingClientRect();
    const left = Math.max(
      8,
      Math.min(rect.left + rect.width / 2 - tooltipRect.width / 2, window.innerWidth - tooltipRect.width - 8)
    );
    const top =
      rect.top - tooltipRect.height - 10 > 8
        ? rect.top - tooltipRect.height - 10
        : rect.bottom + 10;
    this.tooltip.style.left = `${left}px`;
    this.tooltip.style.top = `${top}px`;
  }

  @HostListener('mouseleave')
  @HostListener('click')
  onMouseLeave(): void {
    this.removeTooltip();
  }

  ngOnDestroy(): void {
    this.removeTooltip();
  }

  private removeTooltip(): void {
    this.tooltip?.remove();
    this.tooltip = null;
  }
}
