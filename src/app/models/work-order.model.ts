/**
 * Work Order Status Type
 * Represents the current state of a work order.
 */
export type WorkOrderStatus = 'open' | 'in-progress' | 'complete' | 'blocked';

/**
 * Work Order Document Interface
 * Represents a scheduled work order assigned to a work center.
 */
export interface WorkOrderDocument {
  docId: string;
  docType: 'workOrder';
  data: {
    name: string;
    workCenterId: string;
    status: WorkOrderStatus;
    startDate: string; // ISO format (e.g., "2025-01-15")
    endDate: string;   // ISO format
  };
}

/**
 * Status display configuration
 */
export interface StatusConfig {
  label: string;
  value: WorkOrderStatus;
  badgeClass: string;
}

/**
 * Status options for dropdowns and display
 */
export const STATUS_OPTIONS: StatusConfig[] = [
  { label: 'Open', value: 'open', badgeClass: 'status-open' },
  { label: 'In progress', value: 'in-progress', badgeClass: 'status-in-progress' },
  { label: 'Complete', value: 'complete', badgeClass: 'status-complete' },
  { label: 'Blocked', value: 'blocked', badgeClass: 'status-blocked' }
];

/**
 * Get status label from value
 */
export function getStatusLabel(status: WorkOrderStatus): string {
  const config = STATUS_OPTIONS.find(s => s.value === status);
  return config?.label ?? status;
}

/**
 * Get status badge class from value
 */
export function getStatusBadgeClass(status: WorkOrderStatus): string {
  const config = STATUS_OPTIONS.find(s => s.value === status);
  return config?.badgeClass ?? '';
}

/**
 * Create a new WorkOrderDocument
 */
export function createWorkOrder(
  id: string,
  name: string,
  workCenterId: string,
  status: WorkOrderStatus,
  startDate: string,
  endDate: string
): WorkOrderDocument {
  return {
    docId: id,
    docType: 'workOrder',
    data: {
      name,
      workCenterId,
      status,
      startDate,
      endDate
    }
  };
}

/**
 * Generate a unique document ID
 */
export function generateDocId(): string {
  return `wo-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
