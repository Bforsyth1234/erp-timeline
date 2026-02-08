import { Injectable, signal, computed } from '@angular/core';
import {
  WorkOrderDocument,
  WorkOrderStatus,
  generateDocId
} from '../models/work-order.model';
import { SAMPLE_WORK_ORDERS } from '../data/sample-data';
import { findOverlappingOrder, isValidDateRange } from '../utils/overlap.utils';

export interface CreateWorkOrderData {
  name: string;
  workCenterId: string;
  status: WorkOrderStatus;
  startDate: string;
  endDate: string;
}

export interface UpdateWorkOrderData extends CreateWorkOrderData {
  docId: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  overlappingOrder?: WorkOrderDocument;
}

/**
 * Service for managing work orders with CRUD operations
 */
@Injectable({
  providedIn: 'root'
})
export class WorkOrderService {
  // Using signals for reactive state management
  private workOrdersSignal = signal<WorkOrderDocument[]>([...SAMPLE_WORK_ORDERS]);

  // Public computed signal for read access
  readonly workOrders = computed(() => this.workOrdersSignal());

  /**
   * Get all work orders
   */
  getAll(): WorkOrderDocument[] {
    return this.workOrdersSignal();
  }

  /**
   * Get a work order by ID
   */
  getById(id: string): WorkOrderDocument | undefined {
    return this.workOrdersSignal().find(wo => wo.docId === id);
  }

  /**
   * Get work orders for a specific work center
   */
  getByWorkCenter(workCenterId: string): WorkOrderDocument[] {
    return this.workOrdersSignal().filter(
      wo => wo.data.workCenterId === workCenterId
    );
  }

  /**
   * Validate a work order (for create or update)
   */
  validate(
    data: CreateWorkOrderData,
    excludeOrderId?: string
  ): ValidationResult {
    // Check required fields
    if (!data.name?.trim()) {
      return { valid: false, error: 'Work order name is required' };
    }

    if (!data.workCenterId) {
      return { valid: false, error: 'Work center is required' };
    }

    if (!data.startDate || !data.endDate) {
      return { valid: false, error: 'Start and end dates are required' };
    }

    // Validate date range
    if (!isValidDateRange(data.startDate, data.endDate)) {
      return { valid: false, error: 'End date must be after start date' };
    }

    // Check for overlapping orders
    const overlapping = findOverlappingOrder(
      {
        workCenterId: data.workCenterId,
        startDate: data.startDate,
        endDate: data.endDate
      },
      this.workOrdersSignal(),
      excludeOrderId
    );

    if (overlapping) {
      return {
        valid: false,
        error: `This work order overlaps with "${overlapping.data.name}"`,
        overlappingOrder: overlapping
      };
    }

    return { valid: true };
  }

  /**
   * Create a new work order
   */
  create(data: CreateWorkOrderData): ValidationResult & { order?: WorkOrderDocument } {
    const validation = this.validate(data);

    if (!validation.valid) {
      return validation;
    }

    const newOrder: WorkOrderDocument = {
      docId: generateDocId(),
      docType: 'workOrder',
      data: {
        name: data.name.trim(),
        workCenterId: data.workCenterId,
        status: data.status,
        startDate: data.startDate,
        endDate: data.endDate
      }
    };

    this.workOrdersSignal.update(orders => [...orders, newOrder]);

    return { valid: true, order: newOrder };
  }

  /**
   * Update an existing work order
   */
  update(data: UpdateWorkOrderData): ValidationResult & { order?: WorkOrderDocument } {
    const existingOrder = this.getById(data.docId);

    if (!existingOrder) {
      return { valid: false, error: 'Work order not found' };
    }

    const validation = this.validate(data, data.docId);

    if (!validation.valid) {
      return validation;
    }

    const updatedOrder: WorkOrderDocument = {
      ...existingOrder,
      data: {
        name: data.name.trim(),
        workCenterId: data.workCenterId,
        status: data.status,
        startDate: data.startDate,
        endDate: data.endDate
      }
    };

    this.workOrdersSignal.update(orders =>
      orders.map(order =>
        order.docId === data.docId ? updatedOrder : order
      )
    );

    return { valid: true, order: updatedOrder };
  }

  /**
   * Delete a work order
   */
  delete(id: string): boolean {
    const existingOrder = this.getById(id);

    if (!existingOrder) {
      return false;
    }

    this.workOrdersSignal.update(orders =>
      orders.filter(order => order.docId !== id)
    );

    return true;
  }
}
