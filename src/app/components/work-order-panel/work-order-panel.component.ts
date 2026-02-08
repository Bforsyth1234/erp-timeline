import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  inject,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgbDatepickerModule, NgbDateStruct, NgbInputDatepicker } from '@ng-bootstrap/ng-bootstrap';

import { WorkOrderService } from '../../services/work-order.service';
import { WorkOrderDocument, STATUS_OPTIONS, WorkOrderStatus } from '../../models/work-order.model';
import { addDays, toISODateString } from '../../utils/date.utils';

@Component({
  selector: 'app-work-order-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgSelectModule, NgbDatepickerModule, NgbInputDatepicker],
  templateUrl: './work-order-panel.component.html',
  styleUrl: './work-order-panel.component.scss'
})
export class WorkOrderPanelComponent implements OnInit, OnChanges {
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() workOrder: WorkOrderDocument | null = null;
  @Input() workCenterId = '';
  @Input() startDate = '';

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private workOrderService = inject(WorkOrderService);

  form!: FormGroup;
  statusOptions = STATUS_OPTIONS;
  errorMessage = signal<string>('');
  isSubmitting = signal(false);

  // Date picker models
  startDateModel: NgbDateStruct | null = null;
  endDateModel: NgbDateStruct | null = null;

  ngOnInit(): void {
    this.initForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['mode'] || changes['workOrder'] || changes['workCenterId'] || changes['startDate']) {
      this.initForm();
    }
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

    this.form = this.fb.group({
      name: [defaultName, [Validators.required, Validators.minLength(1)]],
      status: [defaultStatus, Validators.required],
      startDate: [defaultStartDate, Validators.required],
      endDate: [defaultEndDate, Validators.required]
    });

    // Set date picker models
    this.startDateModel = this.dateStringToNgbDate(defaultStartDate);
    this.endDateModel = this.dateStringToNgbDate(defaultEndDate);

    this.errorMessage.set('');
  }

  /**
   * Convert ISO date string to NgbDateStruct
   */
  private dateStringToNgbDate(dateStr: string): NgbDateStruct | null {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate()
    };
  }

  /**
   * Convert NgbDateStruct to ISO date string
   */
  private ngbDateToString(date: NgbDateStruct | null): string {
    if (!date) return '';
    const month = String(date.month).padStart(2, '0');
    const day = String(date.day).padStart(2, '0');
    return `${date.year}-${month}-${day}`;
  }

  /**
   * Handle start date change
   */
  onStartDateChange(date: NgbDateStruct | null): void {
    this.startDateModel = date;
    this.form.patchValue({ startDate: this.ngbDateToString(date) });
  }

  /**
   * Handle end date change
   */
  onEndDateChange(date: NgbDateStruct | null): void {
    this.endDateModel = date;
    this.form.patchValue({ endDate: this.ngbDateToString(date) });
  }

  /**
   * Format date for display (MM.DD.YYYY)
   */
  formatDisplayDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}.${day}.${year}`;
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

    if (this.mode === 'create') {
      const result = this.workOrderService.create({
        name: formData.name,
        workCenterId: this.workCenterId,
        status: formData.status,
        startDate: formData.startDate,
        endDate: formData.endDate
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
        startDate: formData.startDate,
        endDate: formData.endDate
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
   * Handle cancel
   */
  onCancel(): void {
    this.close.emit();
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
   * Get form control error state
   */
  hasError(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!(control && control.invalid && control.touched);
  }
}
