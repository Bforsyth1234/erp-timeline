import { WorkCenterDocument, createWorkCenter } from '../models/work-center.model';
import { WorkOrderDocument, createWorkOrder } from '../models/work-order.model';

/**
 * Sample Work Centers (matching PDF design)
 */
export const SAMPLE_WORK_CENTERS: WorkCenterDocument[] = [
  createWorkCenter('wc-1', 'Genesis Hardware'),
  createWorkCenter('wc-2', 'Rodriques Electrics'),
  createWorkCenter('wc-3', 'Konsulting Inc'),
  createWorkCenter('wc-4', 'McMarrow Distribution'),
  createWorkCenter('wc-5', 'Spartan Manufacturing'),
  createWorkCenter('wc-6', 'Assembly Station Alpha')
];

/**
 * Sample Work Orders (matching PDF design + additional for all statuses)
 * Dates are relative to create a realistic timeline view
 */
export const SAMPLE_WORK_ORDERS: WorkOrderDocument[] = [
  // Genesis Hardware - Complete order
  createWorkOrder(
    'wo-1',
    'Centrix Ltd',
    'wc-1',
    'complete',
    '2024-08-15',
    '2024-10-10'
  ),

  // Rodriques Electrics - In progress
  createWorkOrder(
    'wo-2',
    'Rodriques Electrics',
    'wc-2',
    'in-progress',
    '2024-09-01',
    '2024-10-15'
  ),

  // Konsulting Inc - Two orders (non-overlapping)
  createWorkOrder(
    'wo-3',
    'Konsulting Inc',
    'wc-3',
    'in-progress',
    '2024-09-10',
    '2024-10-20'
  ),
  createWorkOrder(
    'wo-4',
    'Compleks Systems',
    'wc-3',
    'in-progress',
    '2024-10-25',
    '2024-12-15'
  ),

  // McMarrow Distribution - Blocked
  createWorkOrder(
    'wo-5',
    'McMarrow Distribution',
    'wc-4',
    'blocked',
    '2024-09-20',
    '2024-11-10'
  ),

  // Spartan Manufacturing - Open orders
  createWorkOrder(
    'wo-6',
    'Spartan Order A',
    'wc-5',
    'open',
    '2024-11-01',
    '2024-12-01'
  ),
  createWorkOrder(
    'wo-7',
    'Spartan Order B',
    'wc-5',
    'open',
    '2024-12-05',
    '2025-01-15'
  ),

  // Assembly Station Alpha - Complete
  createWorkOrder(
    'wo-8',
    'Assembly Batch 001',
    'wc-6',
    'complete',
    '2024-08-01',
    '2024-09-15'
  ),

  // Additional order for variety
  createWorkOrder(
    'wo-9',
    'Quality Check',
    'wc-6',
    'open',
    '2024-10-01',
    '2024-10-30'
  )
];
