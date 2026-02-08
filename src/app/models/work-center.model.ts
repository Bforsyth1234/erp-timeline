/**
 * Work Center Document Interface
 * Represents a production line, machine, or work area where work orders are scheduled.
 */
export interface WorkCenterDocument {
  docId: string;
  docType: 'workCenter';
  data: {
    name: string;
  };
}

/**
 * Create a new WorkCenterDocument
 */
export function createWorkCenter(id: string, name: string): WorkCenterDocument {
  return {
    docId: id,
    docType: 'workCenter',
    data: { name }
  };
}
