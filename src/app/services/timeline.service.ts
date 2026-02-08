import { Injectable, signal, computed } from '@angular/core';
import {
  ZoomLevel,
  getDefaultDateRange,
  generateTimelineColumns,
  TimelineColumn,
  addMonths,
  addWeeks,
  addDays,
  addHours,
  startOfMonth
} from '../utils/date.utils';

/**
 * Service for managing timeline state and configuration
 */
@Injectable({
  providedIn: 'root'
})
export class TimelineService {
  // Current zoom level
  private zoomLevelSignal = signal<ZoomLevel>('month');

  // Timeline date range
  private startDateSignal = signal<Date>(new Date());
  private endDateSignal = signal<Date>(new Date());

  // Public computed signals
  readonly zoomLevel = computed(() => this.zoomLevelSignal());
  readonly startDate = computed(() => this.startDateSignal());
  readonly endDate = computed(() => this.endDateSignal());

  // Timeline columns based on current zoom and date range
  readonly columns = computed(() =>
    generateTimelineColumns(
      this.startDateSignal(),
      this.endDateSignal(),
      this.zoomLevelSignal()
    )
  );

  // Column width based on zoom level
  readonly columnWidth = computed(() => {
    switch (this.zoomLevelSignal()) {
      case 'month': return 100;
      case 'week': return 120;
      case 'day': return 100;
      case 'hour': return 60;
    }
  });

  constructor() {
    // Initialize with default date range for month view
    this.setZoomLevel('month');
  }

  /**
   * Set the zoom level and update date range accordingly
   */
  setZoomLevel(level: ZoomLevel): void {
    this.zoomLevelSignal.set(level);
    const { start, end } = getDefaultDateRange(level);
    this.startDateSignal.set(start);
    this.endDateSignal.set(end);
  }

  /**
   * Extend the timeline range (for infinite scroll)
   */
  extendRange(direction: 'left' | 'right'): void {
    const level = this.zoomLevelSignal();

    if (direction === 'left') {
      const currentStart = this.startDateSignal();
      let newStart: Date;

      switch (level) {
        case 'month':
          newStart = addMonths(currentStart, -2);
          break;
        case 'week':
          newStart = addWeeks(currentStart, -2);
          break;
        case 'day':
          newStart = addDays(currentStart, -7);
          break;
        case 'hour':
          newStart = addHours(currentStart, -6);
          break;
      }

      this.startDateSignal.set(newStart);
    } else {
      const currentEnd = this.endDateSignal();
      let newEnd: Date;

      switch (level) {
        case 'month':
          newEnd = addMonths(currentEnd, 2);
          break;
        case 'week':
          newEnd = addWeeks(currentEnd, 2);
          break;
        case 'day':
          newEnd = addDays(currentEnd, 7);
          break;
        case 'hour':
          newEnd = addHours(currentEnd, 6);
          break;
      }

      this.endDateSignal.set(newEnd);
    }
  }

  /**
   * Center the timeline on today's date
   */
  centerOnToday(): void {
    this.setZoomLevel(this.zoomLevelSignal());
  }

  /**
   * Get the index of the current period column (for scrolling)
   */
  getCurrentPeriodIndex(): number {
    const cols = this.columns();
    return cols.findIndex(col => col.isCurrentPeriod);
  }
}
