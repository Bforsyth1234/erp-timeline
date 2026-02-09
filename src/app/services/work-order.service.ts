import { Injectable, signal, computed, effect } from '@angular/core';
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
  private readonly STORAGE_KEY = 'erp-work-orders';

  // Using signals for reactive state management
  private workOrdersSignal = signal<WorkOrderDocument[]>(this.loadFromStorage());

  // Public computed signal for read access
  readonly workOrders = computed(() => this.workOrdersSignal());

  constructor() {
    // Effect automatically persists whenever signal changes
    effect(() => {
      this.saveToStorage(this.workOrdersSignal());
    });
  }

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
    console.log('[WorkOrderService.validate] Input data:', {
      name: data.name,
      workCenterId: data.workCenterId,
      startDate: data.startDate,
      endDate: data.endDate,
      excludeOrderId
    });

    // Check required fields
    if (!data.name?.trim()) {
      return { valid: false, error: 'Work order name is required' };
    }

    if (!data.workCenterId) {
      console.error('[WorkOrderService.validate] workCenterId is empty!');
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
    const allOrders = this.workOrdersSignal();
    const ordersOnSameCenter = allOrders.filter(o => o.data.workCenterId === data.workCenterId);
    console.log('[WorkOrderService.validate] Orders on same work center:', ordersOnSameCenter.map(o => ({
      docId: o.docId,
      name: o.data.name,
      startDate: o.data.startDate,
      endDate: o.data.endDate
    })));

    const overlapping = findOverlappingOrder(
      {
        workCenterId: data.workCenterId,
        startDate: data.startDate,
        endDate: data.endDate
      },
      allOrders,
      excludeOrderId
    );

    console.log('[WorkOrderService.validate] Overlap check result:', overlapping ? overlapping.data.name : 'none');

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

  /**
   * Load work orders from localStorage
   * Falls back to sample data if localStorage is empty or corrupted
   */
  private loadFromStorage(): WorkOrderDocument[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load work orders from localStorage:', e);
    }
    return [...SAMPLE_WORK_ORDERS];
  }

  /**
   * Save work orders to localStorage
   * Logs error if quota is exceeded but continues working
   */
  private saveToStorage(orders: WorkOrderDocument[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(orders));
    } catch (e) {
      console.error('Failed to save work orders to localStorage:', e);
    }
  }
}
