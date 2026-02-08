import { Injectable, signal, computed } from '@angular/core';
import { WorkCenterDocument } from '../models/work-center.model';
import { SAMPLE_WORK_CENTERS } from '../data/sample-data';

/**
 * Service for managing work centers
 */
@Injectable({
  providedIn: 'root'
})
export class WorkCenterService {
  // Using signals for reactive state management
  private workCentersSignal = signal<WorkCenterDocument[]>(SAMPLE_WORK_CENTERS);

  // Public computed signal for read access
  readonly workCenters = computed(() => this.workCentersSignal());

  /**
   * Get all work centers
   */
  getAll(): WorkCenterDocument[] {
    return this.workCentersSignal();
  }

  /**
   * Get a work center by ID
   */
  getById(id: string): WorkCenterDocument | undefined {
    return this.workCentersSignal().find(wc => wc.docId === id);
  }

  /**
   * Get work center name by ID
   */
  getName(id: string): string {
    const workCenter = this.getById(id);
    return workCenter?.data.name ?? 'Unknown';
  }
}
