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
  createWorkCenter('wc-6', 'Assembly Station Alpha'),
  createWorkCenter('wc-7', 'Blank')
];

/**
 * Sample Work Orders
 * Dates span from Oct 2025 through May 2026 for realistic timeline view.
 * Each work center has at most 3 non-overlapping orders with clear gaps.
 */
export const SAMPLE_WORK_ORDERS: WorkOrderDocument[] = [
  // =====================
  // Genesis Hardware (wc-1)
  // =====================
  createWorkOrder(
    'wo-1',
    'Centrix Ltd',
    'wc-1',
    'complete',
    '2025-10-01',
    '2025-11-15'
  ),
  createWorkOrder(
    'wo-10',
    'TechPro Solutions',
    'wc-1',
    'in-progress',
    '2025-12-01',
    '2026-01-31'
  ),
  createWorkOrder(
    'wo-12',
    'Alpha Components',
    'wc-1',
    'open',
    '2026-03-01',
    '2026-04-30'
  ),

  // =====================
  // Rodriques Electrics (wc-2)
  // =====================
  createWorkOrder(
    'wo-2',
    'Rodriques Electrics',
    'wc-2',
    'complete',
    '2025-10-15',
    '2025-11-30'
  ),
  createWorkOrder(
    'wo-14',
    'ElectraSys',
    'wc-2',
    'blocked',
    '2026-01-05',
    '2026-02-28'
  ),
  createWorkOrder(
    'wo-15',
    'Voltage Inc',
    'wc-2',
    'open',
    '2026-04-01',
    '2026-05-15'
  ),

  // =====================
  // Konsulting Inc (wc-3)
  // =====================
  createWorkOrder(
    'wo-3',
    'Konsulting Inc',
    'wc-3',
    'in-progress',
    '2025-11-01',
    '2025-12-15'
  ),
  createWorkOrder(
    'wo-16',
    'DataFlow Analytics',
    'wc-3',
    'complete',
    '2026-01-10',
    '2026-02-28'
  ),
  createWorkOrder(
    'wo-17',
    'CloudSync Pro',
    'wc-3',
    'open',
    '2026-04-01',
    '2026-05-20'
  ),

  // =====================
  // McMarrow Distribution (wc-4)
  // =====================
  createWorkOrder(
    'wo-5',
    'McMarrow Distribution',
    'wc-4',
    'blocked',
    '2025-10-01',
    '2025-11-20'
  ),
  createWorkOrder(
    'wo-18',
    'LogiTrans Co',
    'wc-4',
    'complete',
    '2025-12-15',
    '2026-01-31'
  ),
  createWorkOrder(
    'wo-19',
    'FastFreight Ltd',
    'wc-4',
    'in-progress',
    '2026-03-01',
    '2026-04-15'
  ),

  // =====================
  // Spartan Manufacturing (wc-5)
  // =====================
  createWorkOrder(
    'wo-6',
    'Spartan Order A',
    'wc-5',
    'complete',
    '2025-10-15',
    '2025-12-01'
  ),
  createWorkOrder(
    'wo-21',
    'Titan Project',
    'wc-5',
    'in-progress',
    '2026-01-15',
    '2026-03-15'
  ),
  createWorkOrder(
    'wo-22',
    'Warrior Series',
    'wc-5',
    'open',
    '2026-04-15',
    '2026-05-31'
  ),

  // =====================
  // Assembly Station Alpha (wc-6)
  // =====================
  createWorkOrder(
    'wo-8',
    'Assembly Batch 001',
    'wc-6',
    'complete',
    '2025-11-01',
    '2026-01-15'
  )
];
