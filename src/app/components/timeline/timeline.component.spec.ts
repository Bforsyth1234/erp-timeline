import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimelineComponent } from './timeline.component';
import { TimelineService } from '../../services/timeline.service';
import { WorkCenterService } from '../../services/work-center.service';
import { WorkOrderService } from '../../services/work-order.service';

describe('TimelineComponent - Infinite Scroll', () => {
  let component: TimelineComponent;
  let fixture: ComponentFixture<TimelineComponent>;
  let timelineService: TimelineService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimelineComponent],
      providers: [TimelineService, WorkCenterService, WorkOrderService]
    }).compileComponents();

    fixture = TestBed.createComponent(TimelineComponent);
    component = fixture.componentInstance;
    timelineService = TestBed.inject(TimelineService);
    fixture.detectChanges();
  });

  describe('SC1: Right edge scroll appends columns', () => {
    it('should detect right edge scroll when rightRemaining < SCROLL_THRESHOLD', () => {
      // Arrange: Create mock scroll event with right edge condition
      const mockScrollEvent = {
        target: {
          scrollLeft: 800,
          scrollWidth: 1200,
          clientWidth: 300
        } as HTMLElement
      } as unknown as Event;

      spyOn(timelineService, 'extendRange');

      // Act: Trigger scroll
      component.onGridScroll(mockScrollEvent);

      // Assert: Should call extendRange with 'right'
      expect(timelineService.extendRange).toHaveBeenCalledWith('right');
    });

    it('should not trigger extend when far from right edge', () => {
      // Arrange: Scroll position far from edges (scrollLeft=300, right remaining=600)
      const mockScrollEvent = {
        target: {
          scrollLeft: 300,
          scrollWidth: 1200,
          clientWidth: 300
        } as HTMLElement
      } as unknown as Event;

      spyOn(timelineService, 'extendRange');

      // Act: Trigger scroll
      component.onGridScroll(mockScrollEvent);

      // Assert: Should NOT call extendRange
      expect(timelineService.extendRange).not.toHaveBeenCalled();
    });
  });

  describe('SC2: Left edge scroll prepends columns with scroll preservation', () => {
    it('should detect left edge scroll when scrollLeft < SCROLL_THRESHOLD', () => {
      // Arrange: Create mock scroll event with left edge condition
      const mockScrollEvent = {
        target: {
          scrollLeft: 50,
          scrollWidth: 1200,
          clientWidth: 300
        } as HTMLElement
      } as unknown as Event;

      spyOn(timelineService, 'extendRange');

      // Act: Trigger scroll
      component.onGridScroll(mockScrollEvent);

      // Assert: Should call extendRange with 'left'
      expect(timelineService.extendRange).toHaveBeenCalledWith('left');
    });

    it('should preserve scroll position after prepending columns', (done) => {
      // Arrange: Mock grid and header elements with scroll properties
      const mockGridNativeElement = {
        scrollWidth: 1000,
        scrollLeft: 100
      };

      const mockHeaderNativeElement = {
        scrollLeft: 100
      };

      const mockGridElement = {
        nativeElement: mockGridNativeElement
      };

      const mockHeaderElement = {
        nativeElement: mockHeaderNativeElement
      };

      // Override component's elements
      (component as any).timelineGrid = mockGridElement;
      (component as any).timelineHeader = mockHeaderElement;

      spyOn(timelineService, 'extendRange').and.callFake(() => {
        // Simulate DOM update after prepend (scroll width increases)
        mockGridNativeElement.scrollWidth = 1500;
      });

      // Act: Trigger left extend
      const mockScrollEvent = {
        target: {
          scrollLeft: 50,
          scrollWidth: 1000,
          clientWidth: 300
        } as HTMLElement
      } as unknown as Event;

      component.onGridScroll(mockScrollEvent);

      // Assert: After requestAnimationFrame, scrollLeft should be adjusted
      requestAnimationFrame(() => {
        // Width difference = 1500 - 1000 = 500
        // New scrollLeft should be 100 + 500 = 600
        expect(mockGridNativeElement.scrollLeft).toBe(600);
        done();
      });
    });
  });

  describe('SC3: Duplicate extends prevented', () => {
    it('should prevent duplicate extend calls when isExtending is true', () => {
      // Arrange: Set isExtending to true
      (component as any).isExtending = true;

      const mockScrollEvent = {
        target: {
          scrollLeft: 50,
          scrollWidth: 1200,
          clientWidth: 300
        } as HTMLElement
      } as unknown as Event;

      spyOn(timelineService, 'extendRange');

      // Act: Trigger scroll
      component.onGridScroll(mockScrollEvent);

      // Assert: Should NOT call extendRange
      expect(timelineService.extendRange).not.toHaveBeenCalled();
    });

    it('should reset isExtending flag after extend operation', (done) => {
      // Arrange: Mock scroll event
      const mockScrollEvent = {
        target: {
          scrollLeft: 800,
          scrollWidth: 1200,
          clientWidth: 300
        } as HTMLElement
      } as unknown as Event;

      spyOn(timelineService, 'extendRange');

      // Act: Trigger extend
      component.onGridScroll(mockScrollEvent);

      // Assert: isExtending should be true immediately
      expect((component as any).isExtending).toBe(true);

      // After timeout, should reset to false
      setTimeout(() => {
        expect((component as any).isExtending).toBe(false);
        done();
      }, 150);
    });
  });

  describe('SC4: Header syncs with new columns', () => {
    it('should sync header scroll with grid scroll', () => {
      // Arrange: Mock elements
      const mockHeaderElement = {
        nativeElement: {
          scrollLeft: 0
        }
      };

      (component as any).timelineHeader = mockHeaderElement;

      const mockScrollEvent = {
        target: {
          scrollLeft: 250,
          scrollWidth: 1200,
          clientWidth: 300
        } as HTMLElement
      } as unknown as Event;

      // Act: Trigger scroll
      component.onGridScroll(mockScrollEvent);

      // Assert: Header scrollLeft should match grid
      expect(mockHeaderElement.nativeElement.scrollLeft).toBe(250);
    });

    it('should sync header scroll after left prepend adjustment', (done) => {
      // Arrange: Mock grid and header elements
      const mockGridNativeElement = {
        scrollWidth: 1000,
        scrollLeft: 100
      };

      const mockHeaderNativeElement = {
        scrollLeft: 0
      };

      const mockGridElement = {
        nativeElement: mockGridNativeElement
      };

      const mockHeaderElement = {
        nativeElement: mockHeaderNativeElement
      };

      (component as any).timelineHeader = mockHeaderElement;
      (component as any).timelineGrid = mockGridElement;

      spyOn(timelineService, 'extendRange').and.callFake(() => {
        mockGridNativeElement.scrollWidth = 1500;
      });

      // Act: Trigger left extend
      const mockScrollEvent = {
        target: {
          scrollLeft: 50,
          scrollWidth: 1000,
          clientWidth: 300
        } as HTMLElement
      } as unknown as Event;

      component.onGridScroll(mockScrollEvent);

      // Assert: After requestAnimationFrame, header should sync
      requestAnimationFrame(() => {
        expect(mockHeaderNativeElement.scrollLeft).toBe(600);
        done();
      });
    });

    it('should handle missing header element gracefully', () => {
      // Arrange: No header element
      (component as any).timelineHeader = null;

      const mockScrollEvent = {
        target: {
          scrollLeft: 250,
          scrollWidth: 1200,
          clientWidth: 300
        } as HTMLElement
      } as unknown as Event;

      // Act & Assert: Should not throw error
      expect(() => component.onGridScroll(mockScrollEvent)).not.toThrow();
    });
  });

  describe('Edge detection helper methods', () => {
    it('should call syncHeaderScroll from onGridScroll', () => {
      // Arrange
      spyOn<any>(component, 'syncHeaderScroll');
      const mockScrollEvent = {
        target: {
          scrollLeft: 500,
          scrollWidth: 1200,
          clientWidth: 300
        } as HTMLElement
      } as unknown as Event;

      // Act
      component.onGridScroll(mockScrollEvent);

      // Assert
      expect(component['syncHeaderScroll']).toHaveBeenCalledWith(500);
    });

    it('should call detectScrollEdges from onGridScroll when not extending', () => {
      // Arrange
      (component as any).isExtending = false;
      spyOn<any>(component, 'detectScrollEdges');
      const target = {
        scrollLeft: 500,
        scrollWidth: 1200,
        clientWidth: 300
      } as HTMLElement;
      const mockScrollEvent = {
        target
      } as unknown as Event;

      // Act
      component.onGridScroll(mockScrollEvent);

      // Assert
      expect(component['detectScrollEdges']).toHaveBeenCalledWith(target);
    });

    it('should not call detectScrollEdges when extending', () => {
      // Arrange
      (component as any).isExtending = true;
      spyOn<any>(component, 'detectScrollEdges');
      const mockScrollEvent = {
        target: {
          scrollLeft: 500,
          scrollWidth: 1200,
          clientWidth: 300
        } as HTMLElement
      } as unknown as Event;

      // Act
      component.onGridScroll(mockScrollEvent);

      // Assert
      expect(component['detectScrollEdges']).not.toHaveBeenCalled();
    });
  });

  describe('SCROLL_THRESHOLD constant', () => {
    it('should have SCROLL_THRESHOLD set to 200', () => {
      expect((component as any).SCROLL_THRESHOLD).toBe(200);
    });
  });
});
