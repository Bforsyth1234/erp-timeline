import { WorkOrderDocument } from '../models/work-order.model';

/**
 * Check if two date ranges overlap
 * @param start1 Start date of first range (ISO string)
 * @param end1 End date of first range (ISO string)
 * @param start2 Start date of second range (ISO string)
 * @param end2 End date of second range (ISO string)
 * @returns true if ranges overlap
 */
export function datesOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const s1 = new Date(start1).getTime();
  const e1 = new Date(end1).getTime();
  const s2 = new Date(start2).getTime();
  const e2 = new Date(end2).getTime();

  // Two ranges overlap if one starts before the other ends
  // and the other starts before the first one ends
  const overlaps = s1 <= e2 && s2 <= e1;
  console.log('[datesOverlap] Comparing:', { start1, end1, start2, end2, overlaps });
  return overlaps;
}

/**
 * Check if a work order overlaps with any existing orders on the same work center
 * @param newOrder The work order to check
 * @param existingOrders List of existing work orders
 * @param excludeOrderId Optional order ID to exclude (for edit mode)
 * @returns The first overlapping order if found, or null
 */
export function findOverlappingOrder(
  newOrder: {
    workCenterId: string;
    startDate: string;
    endDate: string;
  },
  existingOrders: WorkOrderDocument[],
  excludeOrderId?: string
): WorkOrderDocument | null {
  // Filter to orders on the same work center (excluding the order being edited)
  const ordersOnSameCenter = existingOrders.filter(
    order =>
      order.data.workCenterId === newOrder.workCenterId &&
      order.docId !== excludeOrderId
  );

  // Check for overlap with each order
  for (const order of ordersOnSameCenter) {
    if (
      datesOverlap(
        newOrder.startDate,
        newOrder.endDate,
        order.data.startDate,
        order.data.endDate
      )
    ) {
      return order;
    }
  }

  return null;
}

/**
 * Validate that end date is after start date
 * @param startDate Start date (ISO string)
 * @param endDate End date (ISO string)
 * @returns true if end date is after start date
 */
export function isValidDateRange(startDate: string, endDate: string): boolean {
  return new Date(endDate).getTime() > new Date(startDate).getTime();
}
