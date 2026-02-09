import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  inject,
  signal,
  HostListener,
  ViewChild,
  ElementRef,
  AfterViewInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import {
  NgbDatepickerModule,
  NgbDateParserFormatter,
  NgbDateStruct,
  NgbInputDatepicker
} from '@ng-bootstrap/ng-bootstrap';

import { WorkOrderService } from '../../services/work-order.service';
import { WorkOrderDocument, STATUS_OPTIONS, WorkOrderStatus } from '../../models/work-order.model';
import { addDays, toISODateString } from '../../utils/date.utils';

/**
 * Custom NgbDateAdapter-style helpers to convert between NgbDateStruct and ISO strings.
 * The form stores NgbDateStruct values for the datepicker fields, and we convert
 * to ISO strings only when submitting.
 */
function dateStringToNgbDate(dateStr: string): NgbDateStruct | null {
  if (!dateStr) return null;
  // Parse ISO date string (YYYY-MM-DD) to avoid timezone issues with new Date()
  const parts = dateStr.split('-');
  return {
    year: parseInt(parts[0], 10),
    month: parseInt(parts[1], 10),
    day: parseInt(parts[2], 10)
  };
}

function ngbDateToString(date: NgbDateStruct | null): string {
  if (!date) return '';
  const month = String(date.month).padStart(2, '0');
  const day = String(date.day).padStart(2, '0');
  return `${date.year}-${month}-${day}`;
}

/**
 * ng-bootstrap formatter/parser for the panel date inputs.
 * Keeps the display format aligned with the UI placeholder: MM.DD.YYYY
 */
class DotDateParserFormatter extends NgbDateParserFormatter {
  parse(value: string): NgbDateStruct | null {
    if (!value) return null;
    const parts = value.trim().split('.');
    if (parts.length !== 3) return null;

    const month = parseInt(parts[0], 10);
    const day = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);

    if (!Number.isFinite(month) || !Number.isFinite(day) || !Number.isFinite(year)) return null;
    if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) return null;

    return { year, month, day };
  }

  format(date: NgbDateStruct | null): string {
    if (!date || !date.year) return '';
    const month = String(date.month).padStart(2, '0');
    const day = String(date.day).padStart(2, '0');
    return `${month}.${day}.${date.year}`;
  }
}

@Component({
  selector: 'app-work-order-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgSelectModule, NgbDatepickerModule],
  templateUrl: './work-order-panel.component.html',
  styleUrl: './work-order-panel.component.scss',
  providers: [{ provide: NgbDateParserFormatter, useClass: DotDateParserFormatter }]
})
export class WorkOrderPanelComponent implements OnInit, OnChanges, OnDestroy, AfterViewInit {
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() workOrder: WorkOrderDocument | null = null;
  @Input() workCenterId = '';
  @Input() startDate = '';

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();

  @ViewChild('nameInput') nameInput!: ElementRef;

  private fb = inject(FormBuilder);
  private workOrderService = inject(WorkOrderService);

  form!: FormGroup;
  statusOptions = STATUS_OPTIONS;
  errorMessage = signal<string>('');
  isSubmitting = signal(false);
  isClosing = signal(false);
  private closeTimeout?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.initForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['mode'] || changes['workOrder'] || changes['workCenterId'] || changes['startDate']) {
      this.initForm();
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      if (this.nameInput) {
        this.nameInput.nativeElement.focus();
      }
    }, 0);
  }

  private initForm(): void {
    // Default dates
    let defaultStartDate = this.startDate || toISODateString(new Date());
    let defaultEndDate = toISODateString(addDays(new Date(defaultStartDate), 7));
    let defaultStatus: WorkOrderStatus = 'open';
    let defaultName = '';

    // If editing, use work order values
    if (this.mode === 'edit' && this.workOrder) {
      defaultName = this.workOrder.data.name;
      defaultStatus = this.workOrder.data.status;
      defaultStartDate = this.workOrder.data.startDate;
      defaultEndDate = this.workOrder.data.endDate;
    }

    // Store NgbDateStruct in form controls for datepicker binding via formControlName.
    // This avoids mixing ngModel + reactive forms which causes ExpressionChangedAfterItWasCheckedError.
    this.form = this.fb.group({
      name: [defaultName, [Validators.required, Validators.minLength(1)]],
      status: [defaultStatus, Validators.required],
      startDate: [dateStringToNgbDate(defaultStartDate), Validators.required],
      endDate: [dateStringToNgbDate(defaultEndDate), Validators.required]
    });

    this.errorMessage.set('');
  }

  /**
   * Opening the ngbDatepicker can flip form control status (ng-untouched -> ng-touched).
   * Defer the toggle to the next microtask to avoid NG0100 in dev mode.
   */
  toggleDatepicker(dp: NgbInputDatepicker, event?: MouseEvent): void {
    event?.preventDefault();
    Promise.resolve().then(() => dp.toggle());
  }

  /**
   * Handle form submission
   */
  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    const formData = this.form.value;
    // Convert NgbDateStruct back to ISO strings for the service
    const startDateStr = ngbDateToString(formData.startDate);
    const endDateStr = ngbDateToString(formData.endDate);

    if (this.mode === 'create') {
      console.log('[WorkOrderPanel.onSubmit] Creating with workCenterId:', this.workCenterId);
      const result = this.workOrderService.create({
        name: formData.name,
        workCenterId: this.workCenterId,
        status: formData.status,
        startDate: startDateStr,
        endDate: endDateStr
      });

      if (!result.valid) {
        this.errorMessage.set(result.error || 'Failed to create work order');
        this.isSubmitting.set(false);
        return;
      }
    } else if (this.workOrder) {
      const result = this.workOrderService.update({
        docId: this.workOrder.docId,
        name: formData.name,
        workCenterId: this.workCenterId,
        status: formData.status,
        startDate: startDateStr,
        endDate: endDateStr
      });

      if (!result.valid) {
        this.errorMessage.set(result.error || 'Failed to update work order');
        this.isSubmitting.set(false);
        return;
      }
    }

    this.isSubmitting.set(false);
    this.save.emit();
  }

  /**
   * Handle Escape key press
   */
  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.onCancel();
  }

  /**
   * Handle cancel
   */
  onCancel(): void {
    if (this.closeTimeout) clearTimeout(this.closeTimeout);
    this.isClosing.set(true);
    this.closeTimeout = setTimeout(() => {
      this.close.emit();
      this.closeTimeout = undefined;
    }, 300);
  }

  /**
   * Handle overlay click
   */
  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('panel-overlay')) {
      this.close.emit();
    }
  }

  /**
   * Cleanup timeout on destroy
   */
  ngOnDestroy(): void {
    if (this.closeTimeout) clearTimeout(this.closeTimeout);
  }

  /**
   * Get form control error state
   */
  hasError(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!(control && control.invalid && control.touched);
  }
}
