import { TestBed } from '@angular/core/testing';
import { WorkOrderService } from './work-order.service';
import { SAMPLE_WORK_ORDERS } from '../data/sample-data';

describe('WorkOrderService - localStorage Persistence', () => {
  let service: WorkOrderService;
  const STORAGE_KEY = 'erp-work-orders';

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [WorkOrderService]
    });

    service = TestBed.inject(WorkOrderService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('SC1: Work orders persist after page refresh', () => {
    it('should load from localStorage on initialization', () => {
      // Arrange: Pre-populate localStorage before TestBed setup
      const testOrders = [SAMPLE_WORK_ORDERS[0]];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(testOrders));

      // Act: Create new TestBed and service instance
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [WorkOrderService]
      });
      const newService = TestBed.inject(WorkOrderService);

      // Assert: Should load from localStorage, not sample data
      expect(newService.getAll().length).toBe(1);
      expect(newService.getAll()[0].docId).toBe(testOrders[0].docId);
    });

    it('should use sample data when localStorage is empty', () => {
      // localStorage is cleared in beforeEach

      // Assert: Should use sample data
      expect(service.getAll().length).toBe(SAMPLE_WORK_ORDERS.length);
    });
  });

  describe('SC2: All CRUD operations are persisted automatically', () => {
    it('should persist to localStorage when creating a work order', (done) => {
      // Act: Create a work order
      const createData = {
        name: 'Test Order',
        workCenterId: 'wc-001',
        status: 'open' as const,
        startDate: '2024-01-01T08:00:00.000Z',
        endDate: '2024-01-01T10:00:00.000Z'
      };

      const result = service.create(createData);

      // Assert: Should be valid
      expect(result.valid).toBe(true);

      // Wait for effect to run
      setTimeout(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        expect(stored).toBeTruthy();

        const parsed = JSON.parse(stored!);
        const found = parsed.find((wo: any) => wo.data.name === 'Test Order');
        expect(found).toBeTruthy();
        done();
      }, 100);
    });

    it('should persist to localStorage when updating a work order', (done) => {
      // Arrange: Create a work order first
      const createData = {
        name: 'Original Name',
        workCenterId: 'wc-001',
        status: 'open' as const,
        startDate: '2024-01-01T08:00:00.000Z',
        endDate: '2024-01-01T10:00:00.000Z'
      };

      const createResult = service.create(createData);
      const orderId = createResult.order!.docId;

      // Act: Update the work order
      setTimeout(() => {
        const updateData = {
          docId: orderId,
          name: 'Updated Name',
          workCenterId: 'wc-001',
          status: 'in-progress' as const,
          startDate: '2024-01-01T08:00:00.000Z',
          endDate: '2024-01-01T10:00:00.000Z'
        };

        service.update(updateData);

        // Wait for effect to run
        setTimeout(() => {
          const stored = localStorage.getItem(STORAGE_KEY);
          const parsed = JSON.parse(stored!);
          const found = parsed.find((wo: any) => wo.docId === orderId);

          expect(found.data.name).toBe('Updated Name');
          expect(found.data.status).toBe('in-progress');
          done();
        }, 100);
      }, 100);
    });

    it('should persist to localStorage when deleting a work order', (done) => {
      // Arrange: Create a work order first
      const createData = {
        name: 'To Delete',
        workCenterId: 'wc-001',
        status: 'open' as const,
        startDate: '2024-01-01T08:00:00.000Z',
        endDate: '2024-01-01T10:00:00.000Z'
      };

      const createResult = service.create(createData);
      const orderId = createResult.order!.docId;

      // Act: Delete the work order
      setTimeout(() => {
        const deleteResult = service.delete(orderId);
        expect(deleteResult).toBe(true);

        // Wait for effect to run
        setTimeout(() => {
          const stored = localStorage.getItem(STORAGE_KEY);
          const parsed = JSON.parse(stored!);
          const found = parsed.find((wo: any) => wo.docId === orderId);

          expect(found).toBeUndefined();
          done();
        }, 100);
      }, 100);
    });
  });

  describe('SC3: Corrupted data handling', () => {
    it('should fallback to sample data when localStorage contains invalid JSON', () => {
      // Arrange: Put invalid JSON in localStorage
      localStorage.setItem(STORAGE_KEY, 'invalid{json');

      // Act: Create new TestBed and service instance
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [WorkOrderService]
      });
      const newService = TestBed.inject(WorkOrderService);

      // Assert: Should fallback to sample data
      expect(newService.getAll().length).toBe(SAMPLE_WORK_ORDERS.length);
    });

    it('should fallback to sample data when localStorage contains non-array data', () => {
      // Arrange: Put non-array data in localStorage
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ foo: 'bar' }));

      // Act: Create new TestBed and service instance
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [WorkOrderService]
      });
      const newService = TestBed.inject(WorkOrderService);

      // Assert: Should fallback to sample data
      expect(newService.getAll().length).toBe(SAMPLE_WORK_ORDERS.length);
    });

    it('should log error when loading corrupted data', () => {
      // Arrange: Spy on console.error and setup corrupted data before creating service
      const errorSpy = spyOn(console, 'error');
      localStorage.setItem(STORAGE_KEY, 'invalid{json');

      // Act: Create new TestBed and service instance
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [WorkOrderService]
      });
      const newService = TestBed.inject(WorkOrderService);

      // Assert: Should log error
      expect(errorSpy).toHaveBeenCalledWith(
        'Failed to load work orders from localStorage:',
        jasmine.any(Error)
      );
    });
  });

  describe('SC4: Storage quota handling', () => {
    it('should log error and continue when localStorage quota is exceeded', (done) => {
      // Arrange: Spy on console.error and make setItem throw quota error
      spyOn(console, 'error');
      const quotaError = new Error('QuotaExceededError');
      quotaError.name = 'QuotaExceededError';

      spyOn(localStorage, 'setItem').and.throwError(quotaError);

      // Act: Create a work order (should trigger save)
      const createData = {
        name: 'Test Order',
        workCenterId: 'wc-001',
        status: 'open' as const,
        startDate: '2024-01-01T08:00:00.000Z',
        endDate: '2024-01-01T10:00:00.000Z'
      };

      const result = service.create(createData);

      // Assert: Operation should still succeed
      expect(result.valid).toBe(true);
      expect(result.order).toBeTruthy();

      // Wait for effect to run
      setTimeout(() => {
        // Should log error
        expect(console.error).toHaveBeenCalledWith(
          'Failed to save work orders to localStorage:',
          jasmine.anything()
        );
        done();
      }, 100);
    });

    it('should continue working after storage quota error', (done) => {
      // Arrange: Make first save fail, then succeed
      let callCount = 0;
      spyOn(localStorage, 'setItem').and.callFake(() => {
        callCount++;
        if (callCount === 1) {
          const error = new Error('QuotaExceededError');
          error.name = 'QuotaExceededError';
          throw error;
        }
      });

      // Act: Create two work orders
      const createData1 = {
        name: 'Order 1',
        workCenterId: 'wc-001',
        status: 'open' as const,
        startDate: '2024-01-01T08:00:00.000Z',
        endDate: '2024-01-01T10:00:00.000Z'
      };

      service.create(createData1);

      setTimeout(() => {
        const createData2 = {
          name: 'Order 2',
          workCenterId: 'wc-001',
          status: 'open' as const,
          startDate: '2024-01-02T08:00:00.000Z',
          endDate: '2024-01-02T10:00:00.000Z'
        };

        const result2 = service.create(createData2);

        // Assert: Second operation should succeed
        expect(result2.valid).toBe(true);
        done();
      }, 100);
    });
  });
});
