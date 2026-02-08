/**
 * Date utility functions for timeline calculations
 */

export type ZoomLevel = 'hour' | 'day' | 'week' | 'month';

/**
 * Format a date as ISO string (YYYY-MM-DD)
 */
export function toISODateString(date: Date): string {
  return date.toISOString().split('T')[0];
}

/**
 * Format a date for display in MM.DD.YYYY format
 */
export function formatDisplayDate(dateStr: string): string {
  const date = new Date(dateStr);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();
  return `${month}.${day}.${year}`;
}

/**
 * Parse a display date (MM.DD.YYYY) to ISO string
 */
export function parseDisplayDate(displayDate: string): string {
  const [month, day, year] = displayDate.split('.');
  return `${year}-${month}-${day}`;
}

/**
 * Get the start of a month
 */
export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/**
 * Get the end of a month
 */
export function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

/**
 * Get the start of a week (Sunday)
 */
export function startOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  return d;
}

/**
 * Get the start of a day
 */
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Add days to a date
 */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Add months to a date
 */
export function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

/**
 * Add weeks to a date
 */
export function addWeeks(date: Date, weeks: number): Date {
  return addDays(date, weeks * 7);
}

/**
 * Add hours to a date
 */
export function addHours(date: Date, hours: number): Date {
  const result = new Date(date);
  result.setHours(result.getHours() + hours);
  return result;
}

/**
 * Get difference in days between two dates
 */
export function diffInDays(date1: Date, date2: Date): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.floor((date1.getTime() - date2.getTime()) / msPerDay);
}

/**
 * Get difference in milliseconds
 */
export function diffInMs(date1: Date, date2: Date): number {
  return date1.getTime() - date2.getTime();
}

/**
 * Check if a date is today
 */
export function isToday(date: Date): boolean {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

/**
 * Check if a date is in the current month
 */
export function isCurrentMonth(date: Date): boolean {
  const today = new Date();
  return (
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

/**
 * Format month header label
 */
export function formatMonthLabel(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

/**
 * Format week header label
 */
export function formatWeekLabel(date: Date): string {
  const weekStart = startOfWeek(date);
  const weekEnd = addDays(weekStart, 6);
  const startMonth = weekStart.toLocaleDateString('en-US', { month: 'short' });
  const endMonth = weekEnd.toLocaleDateString('en-US', { month: 'short' });

  if (startMonth === endMonth) {
    return `${startMonth} ${weekStart.getDate()}-${weekEnd.getDate()}`;
  }
  return `${startMonth} ${weekStart.getDate()} - ${endMonth} ${weekEnd.getDate()}`;
}

/**
 * Format day header label
 */
export function formatDayLabel(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
}

/**
 * Format hour header label
 */
export function formatHourLabel(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    hour12: true
  });
}

/**
 * Generate timeline columns based on zoom level
 */
export interface TimelineColumn {
  date: Date;
  label: string;
  isCurrentPeriod: boolean;
}

export function generateTimelineColumns(
  startDate: Date,
  endDate: Date,
  zoomLevel: ZoomLevel
): TimelineColumn[] {
  const columns: TimelineColumn[] = [];
  let currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    let label: string;
    let isCurrentPeriod = false;

    switch (zoomLevel) {
      case 'month':
        label = formatMonthLabel(currentDate);
        isCurrentPeriod = isCurrentMonth(currentDate);
        columns.push({ date: new Date(currentDate), label, isCurrentPeriod });
        currentDate = addMonths(currentDate, 1);
        break;

      case 'week':
        label = formatWeekLabel(currentDate);
        isCurrentPeriod = isToday(currentDate) ||
          (currentDate <= new Date() && addDays(currentDate, 6) >= new Date());
        columns.push({ date: new Date(currentDate), label, isCurrentPeriod });
        currentDate = addWeeks(currentDate, 1);
        break;

      case 'day':
        label = formatDayLabel(currentDate);
        isCurrentPeriod = isToday(currentDate);
        columns.push({ date: new Date(currentDate), label, isCurrentPeriod });
        currentDate = addDays(currentDate, 1);
        break;

      case 'hour':
        label = formatHourLabel(currentDate);
        const now = new Date();
        isCurrentPeriod = currentDate.getHours() === now.getHours() &&
          isToday(currentDate);
        columns.push({ date: new Date(currentDate), label, isCurrentPeriod });
        currentDate = addHours(currentDate, 1);
        break;
    }
  }

  return columns;
}

/**
 * Get default date range for a zoom level
 */
export function getDefaultDateRange(zoomLevel: ZoomLevel): { start: Date; end: Date } {
  const today = new Date();

  switch (zoomLevel) {
    case 'month':
      // Show 4 months before and 4 months after
      return {
        start: addMonths(startOfMonth(today), -4),
        end: addMonths(startOfMonth(today), 4)
      };

    case 'week':
      // Show 4 weeks before and 4 weeks after
      return {
        start: addWeeks(startOfWeek(today), -4),
        end: addWeeks(startOfWeek(today), 4)
      };

    case 'day':
      // Show 14 days before and 14 days after
      return {
        start: addDays(startOfDay(today), -14),
        end: addDays(startOfDay(today), 14)
      };

    case 'hour':
      // Show 12 hours before and 12 hours after
      return {
        start: addHours(today, -12),
        end: addHours(today, 12)
      };
  }
}

/**
 * Calculate bar position as percentage
 * @param orderStart Work order start date
 * @param orderEnd Work order end date
 * @param timelineStart Timeline start date
 * @param timelineEnd Timeline end date
 * @returns Object with left position and width as percentages
 */
export function calculateBarPosition(
  orderStart: Date,
  orderEnd: Date,
  timelineStart: Date,
  timelineEnd: Date
): { left: number; width: number } {
  const totalRange = timelineEnd.getTime() - timelineStart.getTime();
  const startOffset = orderStart.getTime() - timelineStart.getTime();
  const duration = orderEnd.getTime() - orderStart.getTime();

  // Clamp values to visible range
  const left = Math.max(0, (startOffset / totalRange) * 100);
  const width = Math.max(0, Math.min(100 - left, (duration / totalRange) * 100));

  return { left, width };
}

/**
 * Get date from click position on timeline
 * @param clickX Click X position relative to timeline container
 * @param containerWidth Total width of timeline container
 * @param timelineStart Timeline start date
 * @param timelineEnd Timeline end date
 */
export function getDateFromPosition(
  clickX: number,
  containerWidth: number,
  timelineStart: Date,
  timelineEnd: Date
): Date {
  const percentage = clickX / containerWidth;
  const totalRange = timelineEnd.getTime() - timelineStart.getTime();
  const dateMs = timelineStart.getTime() + (percentage * totalRange);
  return new Date(dateMs);
}
