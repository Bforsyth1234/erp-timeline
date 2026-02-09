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
 * Dates span from mid-2025 through early 2026 for realistic timeline view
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
    '2025-08-15',
    '2025-10-10'
  ),
  createWorkOrder(
    'wo-10',
    'TechPro Solutions',
    'wc-1',
    'complete',
    '2025-10-15',
    '2025-11-30'
  ),
  createWorkOrder(
    'wo-11',
    'Nexus Industries',
    'wc-1',
    'in-progress',
    '2025-12-05',
    '2026-01-20'
  ),
  createWorkOrder(
    'wo-12',
    'Alpha Components',
    'wc-1',
    'open',
    '2026-01-25',
    '2026-03-15'
  ),

  // =====================
  // Rodriques Electrics (wc-2)
  // =====================
  createWorkOrder(
    'wo-2',
    'Rodriques Electrics',
    'wc-2',
    'in-progress',
    '2025-09-01',
    '2025-10-15'
  ),
  createWorkOrder(
    'wo-13',
    'PowerGrid Corp',
    'wc-2',
    'complete',
    '2025-10-20',
    '2025-12-01'
  ),
  createWorkOrder(
    'wo-14',
    'ElectraSys',
    'wc-2',
    'blocked',
    '2025-12-10',
    '2026-01-15'
  ),
  createWorkOrder(
    'wo-15',
    'Voltage Inc',
    'wc-2',
    'open',
    '2026-01-20',
    '2026-02-28'
  ),

  // =====================
  // Konsulting Inc (wc-3)
  // =====================
  createWorkOrder(
    'wo-3',
    'Konsulting Inc',
    'wc-3',
    'in-progress',
    '2025-09-10',
    '2025-10-20'
  ),
  createWorkOrder(
    'wo-4',
    'Compleks Systems',
    'wc-3',
    'in-progress',
    '2025-10-25',
    '2025-12-15'
  ),
  createWorkOrder(
    'wo-16',
    'DataFlow Analytics',
    'wc-3',
    'complete',
    '2025-12-20',
    '2026-01-31'
  ),
  createWorkOrder(
    'wo-17',
    'CloudSync Pro',
    'wc-3',
    'open',
    '2026-02-05',
    '2026-03-20'
  ),

  // =====================
  // McMarrow Distribution (wc-4)
  // =====================
  createWorkOrder(
    'wo-5',
    'McMarrow Distribution',
    'wc-4',
    'blocked',
    '2025-09-20',
    '2025-11-10'
  ),
  createWorkOrder(
    'wo-18',
    'LogiTrans Co',
    'wc-4',
    'complete',
    '2025-11-15',
    '2025-12-20'
  ),
  createWorkOrder(
    'wo-19',
    'FastFreight Ltd',
    'wc-4',
    'in-progress',
    '2026-01-05',
    '2026-02-15'
  ),
  createWorkOrder(
    'wo-20',
    'Supply Chain Plus',
    'wc-4',
    'open',
    '2026-02-20',
    '2026-04-01'
  ),

  // =====================
  // Spartan Manufacturing (wc-5)
  // =====================
  createWorkOrder(
    'wo-6',
    'Spartan Order A',
    'wc-5',
    'complete',
    '2025-08-01',
    '2025-09-15'
  ),
  createWorkOrder(
    'wo-7',
    'Spartan Order B',
    'wc-5',
    'complete',
    '2025-09-20',
    '2025-11-01'
  ),
  createWorkOrder(
    'wo-21',
    'Titan Project',
    'wc-5',
    'in-progress',
    '2025-11-10',
    '2026-01-10'
  ),
  createWorkOrder(
    'wo-22',
    'Warrior Series',
    'wc-5',
    'open',
    '2026-01-15',
    '2026-02-28'
  ),
  createWorkOrder(
    'wo-23',
    'Gladiator Batch',
    'wc-5',
    'open',
    '2026-03-05',
    '2026-04-15'
  ),

  // =====================
  // Assembly Station Alpha (wc-6)
  // =====================
  createWorkOrder(
    'wo-8',
    'Assembly Batch 001',
    'wc-6',
    'complete',
    '2025-09-01',
    '2025-12-15'
  ),
  // createWorkOrder(
  //   'wo-9',
  //   'Quality Check',
  //   'wc-6',
  //   'complete',
  //   '2025-09-20',
  //   '2025-10-30'
  // ),
  // createWorkOrder(
  //   'wo-24',
  //   'Assembly Batch 002',
  //   'wc-6',
  //   'complete',
  //   '2025-11-05',
  //   '2025-12-15'
  // ),
  // createWorkOrder(
  //   'wo-25',
  //   'Integration Test',
  //   'wc-6',
  //   'in-progress',
  //   '2025-12-20',
  //   '2026-02-01'
  // ),
  // createWorkOrder(
  //   'wo-26',
  //   'Final Assembly',
  //   'wc-6',
  //   'blocked',
  //   '2026-02-05',
  //   '2026-03-30'
  // )
];
