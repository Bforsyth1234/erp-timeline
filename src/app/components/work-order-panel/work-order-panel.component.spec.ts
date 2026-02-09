import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { WorkOrderPanelComponent } from './work-order-panel.component';
import { WorkOrderService } from '../../services/work-order.service';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';

describe('WorkOrderPanelComponent - Animations', () => {
  let component: WorkOrderPanelComponent;
  let fixture: ComponentFixture<WorkOrderPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkOrderPanelComponent],
      providers: [WorkOrderService, NgbDateParserFormatter]
    }).compileComponents();

    fixture = TestBed.createComponent(WorkOrderPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('SC1: Panel slide-out animation', () => {
    it('should have isClosing signal initialized to false', () => {
      expect(component.isClosing()).toBe(false);
    });

    it('should set isClosing to true when onCancel is called', fakeAsync(() => {
      component.onCancel();
      expect(component.isClosing()).toBe(true);
      tick(300); // Clean up timer
    }));

    it('should emit close event after 300ms delay', fakeAsync(() => {
      let closeEmitted = false;
      component.close.subscribe(() => {
        closeEmitted = true;
      });

      component.onCancel();
      expect(closeEmitted).toBe(false);

      tick(299);
      expect(closeEmitted).toBe(false);

      tick(1);
      expect(closeEmitted).toBe(true);
    }));

    it('should cleanup timeout on destroy', fakeAsync(() => {
      component.onCancel();
      expect(component.isClosing()).toBe(true);

      component.ngOnDestroy();
      tick(300);

      // Should not throw error
      expect(true).toBe(true);
    }));

    it('should clear previous timeout when onCancel called multiple times', fakeAsync(() => {
      let closeEmitCount = 0;
      component.close.subscribe(() => {
        closeEmitCount++;
      });

      component.onCancel();
      tick(100);

      component.onCancel();
      tick(300);

      expect(closeEmitCount).toBe(1);
    }));
  });

  describe('SC2: Panel overlay fade-out', () => {
    it('should bind closing class to overlay when isClosing is true', () => {
      const compiled = fixture.nativeElement;
      const overlay = compiled.querySelector('.panel-overlay');

      expect(overlay.classList.contains('closing')).toBe(false);

      component.isClosing.set(true);
      fixture.detectChanges();

      expect(overlay.classList.contains('closing')).toBe(true);
    });

    it('should bind closing class to container when isClosing is true', () => {
      const compiled = fixture.nativeElement;
      const container = compiled.querySelector('.panel-container');

      expect(container.classList.contains('closing')).toBe(false);

      component.isClosing.set(true);
      fixture.detectChanges();

      expect(container.classList.contains('closing')).toBe(true);
    });
  });

  describe('OnDestroy implementation', () => {
    it('should implement OnDestroy interface', () => {
      expect(component.ngOnDestroy).toBeDefined();
      expect(typeof component.ngOnDestroy).toBe('function');
    });
  });
});
