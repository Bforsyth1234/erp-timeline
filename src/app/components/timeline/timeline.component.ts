import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef,
  inject,
  signal,
  computed,
  NgZone
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule, NgSelectComponent } from '@ng-select/ng-select';

import { WorkCenterService } from '../../services/work-center.service';
import { WorkOrderService } from '../../services/work-order.service';
import { TimelineService } from '../../services/timeline.service';
import { WorkOrderDocument, getStatusLabel, getStatusBadgeClass } from '../../models/work-order.model';
import { ZoomLevel, calculateBarPosition, toISODateString } from '../../utils/date.utils';
import { WorkOrderPanelComponent } from '../work-order-panel/work-order-panel.component';

interface ZoomOption {
  label: string;
  value: ZoomLevel;
}

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [CommonModule, FormsModule, NgSelectModule, WorkOrderPanelComponent],
  templateUrl: './timeline.component.html',
  styleUrl: './timeline.component.scss'
})
export class TimelineComponent implements OnInit, AfterViewInit {
  @ViewChild('timelineGrid') timelineGrid!: ElementRef<HTMLDivElement>;
  @ViewChild('timelineHeader') timelineHeader!: ElementRef<HTMLDivElement>;

  // Inject services
  private workCenterService = inject(WorkCenterService);
  private workOrderService = inject(WorkOrderService);
  private timelineService = inject(TimelineService);
  private ngZone = inject(NgZone);

  // Zoom level options (Day/Week/Month per spec)
  readonly zoomOptions: ZoomOption[] = [
    { label: 'Day', value: 'day' },
    { label: 'Week', value: 'week' },
    { label: 'Month', value: 'month' }
  ];

  // Current selected zoom level (Day is the default per spec)
  selectedZoom = signal<ZoomLevel>('day');

  // Work centers and work orders from services
  readonly workCenters = computed(() => this.workCenterService.getAll());
  readonly workOrders = computed(() => this.workOrderService.getAll());

  // Timeline columns from service
  readonly columns = computed(() => this.timelineService.columns());
  readonly columnWidth = computed(() => this.timelineService.columnWidth());

  // Panel state
  isPanelOpen = signal(false);
  panelMode = signal<'create' | 'edit'>('create');
  selectedWorkOrder = signal<WorkOrderDocument | null>(null);
  selectedWorkCenterId = signal<string>('');
  selectedStartDate = signal<string>('');

  // Current period label based on zoom level
  readonly currentPeriodLabel = computed(() => {
    switch (this.selectedZoom()) {
      case 'day': return 'Current day';
      case 'week': return 'Current week';
      case 'month': return 'Current month';
    }
  });

  // Current period index and badge position (for overlay below header)
  readonly currentPeriodIndex = computed(() => this.timelineService.getCurrentPeriodIndex());
  readonly currentPeriodBadgeLeft = computed(() => {
    const index = this.currentPeriodIndex();
    if (index < 0) return 0;
    return index * this.columnWidth() + this.columnWidth() / 2;
  });

  // Track hovered row
  hoveredRowId = signal<string | null>(null);

  // Tooltip state - tracks mouse position and whether over empty space
  tooltipLeft = signal(0);
  isOverEmptySpace = signal(false);

  // Infinite scroll state
  private isExtending = false;
  private readonly SCROLL_THRESHOLD = 200;
  private lastScrollTime = 0;
  private readonly SCROLL_THROTTLE_MS = 100;

  ngOnInit(): void {
    // Initialize timeline with day view (default per spec)
    this.timelineService.setZoomLevel('day');
  }

  ngAfterViewInit(): void {
    // Scroll to center on current period after view init
    setTimeout(() => this.scrollToCurrentPeriod(), 100);

    // SC-1: Set up scroll listener outside Angular zone for better performance
    this.ngZone.runOutsideAngular(() => {
      this.timelineGrid.nativeElement.addEventListener('scroll', (event) => {
        this.handleScrollOutsideZone(event);
      });
    });
  }

  /**
   * Handle zoom level change
   */
  onZoomChange(zoom: ZoomLevel): void {
    this.selectedZoom.set(zoom);
    this.timelineService.setZoomLevel(zoom);
    setTimeout(() => this.scrollToCurrentPeriod(), 100);
  }

	openZoomSelect(select: NgSelectComponent): void {
		select.focus();
		select.open();
	}

	onTimescaleLabelKeydown(event: KeyboardEvent, select: NgSelectComponent): void {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			this.openZoomSelect(select);
		}
	}

  /**
   * Scroll the timeline to center on the current period
   */
  scrollToCurrentPeriod(): void {
    const index = this.timelineService.getCurrentPeriodIndex();
    if (index >= 0 && this.timelineGrid) {
      const scrollLeft = (index * this.columnWidth()) - (this.timelineGrid.nativeElement.clientWidth / 2);
      this.timelineGrid.nativeElement.scrollLeft = Math.max(0, scrollLeft);
    }
  }

  /**
   * Handle scroll events outside Angular zone with throttling
   * SC-1 & SC-2: Run outside zone and throttle to 100ms
   */
  private handleScrollOutsideZone(event: Event): void {
    const target = event.target as HTMLElement;

    // Always sync header scroll (cheap operation)
    this.syncHeaderScroll(target.scrollLeft);

    // SC-2: Throttle edge detection to 100ms
    const now = Date.now();
    if (now - this.lastScrollTime < this.SCROLL_THROTTLE_MS) {
      return;
    }
    this.lastScrollTime = now;

    // Skip if already extending
    if (this.isExtending) return;

    // Detect edges and extend if needed (inside zone)
    this.detectScrollEdgesWithZone(target);
  }

  /**
   * Sync header scroll with grid scroll and detect edges for infinite scroll
   * This is kept for template binding compatibility
   */
  onGridScroll(event: Event): void {
    // This method is now only used as a fallback if needed
    // The actual scroll handling is done in handleScrollOutsideZone
  }

  /**
   * Sync header scroll position with grid
   */
  private syncHeaderScroll(scrollLeft: number): void {
    if (this.timelineHeader) {
      this.timelineHeader.nativeElement.scrollLeft = scrollLeft;
    }
  }

  /**
   * Detect scroll edges and trigger extend operations
   * SC-1: Run inside Angular zone when actually extending
   */
  private detectScrollEdgesWithZone(target: HTMLElement): void {
    const { scrollLeft, scrollWidth, clientWidth } = target;
    const rightRemaining = scrollWidth - (scrollLeft + clientWidth);

    if (rightRemaining < this.SCROLL_THRESHOLD) {
      this.ngZone.run(() => this.extendRight());
    } else if (scrollLeft < this.SCROLL_THRESHOLD) {
      this.ngZone.run(() => this.extendLeft());
    }
  }

  /**
   * Detect scroll edges and trigger extend operations (legacy method)
   */
  private detectScrollEdges(target: HTMLElement): void {
    const { scrollLeft, scrollWidth, clientWidth } = target;
    const rightRemaining = scrollWidth - (scrollLeft + clientWidth);

    if (rightRemaining < this.SCROLL_THRESHOLD) {
      this.extendRight();
    } else if (scrollLeft < this.SCROLL_THRESHOLD) {
      this.extendLeft();
    }
  }

  /**
   * Get work orders for a specific work center, filtered to the visible timeline range
   */
  getOrdersForWorkCenter(workCenterId: string): WorkOrderDocument[] {
    const timelineStart = this.timelineService.startDate();
    const timelineEnd = this.timelineService.endDate();

    return this.workOrders().filter(wo => {
      if (wo.data.workCenterId !== workCenterId) return false;

      const orderStart = new Date(wo.data.startDate);
      const orderEnd = new Date(wo.data.endDate);

      // Only include orders that overlap with the visible timeline range
      return orderStart < timelineEnd && orderEnd > timelineStart;
    });
  }

  /**
   * Calculate bar style for a work order
   */
  getBarStyle(order: WorkOrderDocument): { [key: string]: string } {
    const startDate = new Date(order.data.startDate);
    const endDate = new Date(order.data.endDate);
    const timelineStart = this.timelineService.startDate();
    const timelineEnd = this.timelineService.endDate();

    const { left, width } = calculateBarPosition(startDate, endDate, timelineStart, timelineEnd);

    return {
      left: `${left}%`,
      width: `${width}%`
    };
  }

  /**
   * Get status badge class
   */
  getStatusClass(status: string): string {
    return getStatusBadgeClass(status as any);
  }

  /**
   * Get status label
   */
  getStatusText(status: string): string {
    return getStatusLabel(status as any);
  }

  /**
   * Handle click on empty timeline area to create new work order
   */
  onTimelineClick(event: MouseEvent, workCenterId: string): void {
    // Don't trigger if clicking on a work order bar
    if ((event.target as HTMLElement).closest('.work-order-bar')) {
      return;
    }

    const gridElement = this.timelineGrid.nativeElement;
    const rect = gridElement.getBoundingClientRect();
    const clickX = event.clientX - rect.left + gridElement.scrollLeft;
    const totalWidth = this.columns().length * this.columnWidth();

    // Calculate the clicked date
    const percentage = clickX / totalWidth;
    const timelineStart = this.timelineService.startDate();
    const timelineEnd = this.timelineService.endDate();
    const totalRange = timelineEnd.getTime() - timelineStart.getTime();
    const clickedDate = new Date(timelineStart.getTime() + (percentage * totalRange));

    // Open create panel with pre-filled data
    this.selectedWorkCenterId.set(workCenterId);
    this.selectedStartDate.set(toISODateString(clickedDate));
    this.selectedWorkOrder.set(null);
    this.panelMode.set('create');
    this.isPanelOpen.set(true);
  }

  /**
   * Handle edit action from work order bar
   */
  onEditOrder(order: WorkOrderDocument): void {
    this.selectedWorkOrder.set(order);
    this.selectedWorkCenterId.set(order.data.workCenterId);
    this.selectedStartDate.set(order.data.startDate);
    this.panelMode.set('edit');
    this.isPanelOpen.set(true);
  }

  /**
   * Handle delete action from work order bar
   */
  onDeleteOrder(order: WorkOrderDocument): void {
    this.workOrderService.delete(order.docId);
  }

  /**
   * Close the panel
   */
  closePanel(): void {
    this.isPanelOpen.set(false);
    this.selectedWorkOrder.set(null);
  }

  /**
   * Handle panel save/create
   */
  onPanelSave(): void {
    this.closePanel();
  }

  /**
   * Set hovered row
   */
  setHoveredRow(id: string | null): void {
    this.hoveredRowId.set(id);
    if (id === null) {
      this.isOverEmptySpace.set(false);
    }
  }

  /**
   * Track mouse movement over grid row to position tooltip
   */
  onRowMouseMove(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const isOverBar = !!target.closest('.work-order-bar');
    this.isOverEmptySpace.set(!isOverBar);

    if (!isOverBar) {
      const rowElement = event.currentTarget as HTMLElement;
      const rowRect = rowElement.getBoundingClientRect();
      this.tooltipLeft.set(event.clientX - rowRect.left);
    }
  }

  /**
   * Check if column is current period
   */
  isCurrentPeriod(column: any): boolean {
    return column.isCurrentPeriod;
  }

  /**
   * Get total timeline width
   */
  get timelineWidth(): number {
    return this.columns().length * this.columnWidth();
  }

  /**
   * Extend timeline to the right (append future columns)
   * SC-3: Reset isExtending after setTimeout completes
   */
  private extendRight(): void {
    this.isExtending = true;
    this.timelineService.extendRange('right');
    setTimeout(() => {
      this.isExtending = false;
    }, 100);
  }

  /**
   * Extend timeline to the left (prepend past columns) with scroll preservation
   * SC-3: Reset isExtending inside requestAnimationFrame callback after scroll adjustment
   */
  private extendLeft(): void {
    this.isExtending = true;

    const grid = this.timelineGrid.nativeElement;
    const previousScrollWidth = grid.scrollWidth;

    this.timelineService.extendRange('left');

    requestAnimationFrame(() => {
      const newScrollWidth = grid.scrollWidth;
      const widthDifference = newScrollWidth - previousScrollWidth;
      grid.scrollLeft += widthDifference;
      this.timelineHeader.nativeElement.scrollLeft = grid.scrollLeft;
      // SC-3: Reset flag after scroll adjustment completes
      this.isExtending = false;
    });
  }
}
