import { animate, state, style, transition, trigger } from '@angular/animations';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewEncapsulation } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { HttpRequestService } from '@self-config/services/http.request.service';
import { CurrentClientEventTemplateType, CurrentTemplateGlobalStylesType, DynamicObjectType } from '@self-config/types';
import { count, inArray, strtolower, strtoupper, trim, underscore } from '@self-config/utils/auxiliary';
import { empty, isArray, isBoolean, isObject, isString } from '@self-config/utils/auxiliary/check-types';
import { Select2Data } from 'ng-select2-component';
import { TimeSlotPreviewModalComponent } from 'src/app/shared-platform-components/modals/time-slot-preview-modal/time-slot-preview-modal.component';
import { ExistingPreviewItem, MappedAgendaRecord } from '../../types';
import { auditTime, Subject, takeUntil } from 'rxjs';
import { EventEmitterService } from '@self-config/services/event.emitter.service';

@Component({
  selector: 'app-time-slot-accordion',
  templateUrl: './time-slot-accordion.component.html',
  styleUrls: ['./time-slot-accordion.component.css'],
  animations: [
    trigger('accordionState', [
      state('closed', style({
        height: '0px',
        overflow: 'hidden',
        opacity: 0,
        padding: '0'
      })),
      state('open', style({
        height: '*',
        opacity: 1,
        padding: '*'
      })),
      transition('closed <=> open', [
        animate('300ms ease-in-out')
      ])
    ]),
    trigger('previewSlotAccordionState', [
      state('closed', style({
        height: '0px',
        overflow: 'hidden',
        opacity: 0,
        padding: '0'
      })),
      state('open', style({
        height: '*',
        opacity: 1,
        padding: '*'
      })),
      transition('closed <=> open', [
        animate('300ms ease-in-out')
      ])
    ])
  ],
  encapsulation: ViewEncapsulation.None
})

export class TimeSlotAccordionComponent implements OnInit, OnDestroy {

  private _selected_page_template_data: DynamicObjectType = {};
  
  @Input() set selected_page_template_data(value: DynamicObjectType) {
      if (!empty(value) && isObject(value)) {
        const selected_page_template_data = value;
        this._selected_page_template_data = selected_page_template_data;
        const content_styles = !empty(selected_page_template_data) && !empty(selected_page_template_data['content_styles']) ? selected_page_template_data['content_styles'] : {};
  
        if (
          content_styles
          && !empty(content_styles)
        ) {
          this.$content_styles = content_styles;
        }
        if (
          !empty(selected_page_template_data)
        ) {
          this.currentTemplateLastUpdated = selected_page_template_data['last_updated'];
        }
        this.updateTemplateState(); 
      }
    }

  get selected_page_template_data(): DynamicObjectType {
    return this._selected_page_template_data;
  }

  private _current_client_event_template: CurrentClientEventTemplateType = {} as CurrentClientEventTemplateType;
  
  @Input() 
  set current_client_event_template(value: CurrentClientEventTemplateType) {
    if (value && isObject(value)) {
      this._current_client_event_template = value;
      this.lastedUpdatedGlobalStyling = value['lasted_updated_global_styling'] ?? 0;
    }
  }

  get current_client_event_template(): CurrentClientEventTemplateType {
    return this._current_client_event_template;
  }

  private _dateSlug: string = '';
  
  @Input() 
  set date_slug(value: string) {
    this._dateSlug = value;
    this.updateTimeSlotForm();
  }
  
  get date_slug(): string {
    return this._dateSlug;
  }

  @Input() currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  @Input() use_default_fonts: boolean = true;
  @Input() tab_date: string = '';
  @Input() open: boolean = true;
  @Input() selectedAgendaTemplateRecord: MappedAgendaRecord | null = null;
  private _existingPreviewSlots: ExistingPreviewItem[] = [];
  @Input() 
  set existingPreviewSlots(value: ExistingPreviewItem[]) {
    this._existingPreviewSlots = value || [];
    
    // Trigger the validator update whenever this data changes
    this.updateValidators();
  }

  get existingPreviewSlots(): ExistingPreviewItem[] {
    return this._existingPreviewSlots;
  }
  
  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;
  time_slot_data: DynamicObjectType = {};
  selectedAccordionIndex: number = 0;

  timeSlotForm: FormGroup;
  intervalData: Select2Data = [
    { value: '15m', label: '15 min' },
    { value: '30m', label: '30 min' },
    { value: '45m', label: '45 min' },
    { value: '60m', label: '60 min' }
  ];

  private destroy$ = new Subject<void>();
  private lastDirtyValue = false;
  @Output() dirtyChange = new EventEmitter<boolean>();
  @Output() submitSingleTimeSlotEmitter = new EventEmitter();

  constructor(
    private modalService: NgbModal,
    private httpService: HttpRequestService,
    private formBuilder: FormBuilder,
    private cdr: ChangeDetectorRef,
    private eventEmitterService: EventEmitterService
  ) {
    this.timeSlotForm = this.formBuilder.group({
      slots: this.formBuilder.array([this.createSlot()]),
    });
  }

  ngOnInit(): void {
    this.listenForFormChanges();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.dirtyChange.emit(false);
    this.dirtyChange.complete();
    this.timeSlotForm.reset();
  }

  private updateTemplateState(): void {
    const data = this._selected_page_template_data;
    if (!data) return;

    const styles = data?.['content_styles'];
    if (styles && Object.keys(styles).length > 0) {
      this.$content_styles = styles;
    }

    if (data['last_updated']) {
      this.currentTemplateLastUpdated = data['last_updated'];
    }
    this.updateTimeSlotForm();
  }

  private updateTimeSlotForm(): void {
    const timeSlotMap = this._selected_page_template_data?.['time_slot_data'];

    if (this._dateSlug && timeSlotMap && timeSlotMap[this._dateSlug]) {
      
      this.time_slot_data = timeSlotMap[this._dateSlug];
      const slotData = this.time_slot_data;

      this.timeSlotForm.patchValue({
        start_time: slotData['start_time'] ?? '08:00',
        end_time: slotData['end_time'] ?? '12:00',
        interval: slotData['time_interval'] ?? '30',
        capacity: slotData['capacity'] ?? '100'
      }, { emitEvent: false }); 
    }
  }

  listenForFormChanges() {
    this.timeSlotForm.valueChanges.pipe(
      auditTime(500), 
      takeUntil(this.destroy$)
    ).subscribe(() => {
      const isDirty = this.timeSlotForm.dirty;
      if (isDirty !== this.lastDirtyValue) {
        this.lastDirtyValue = isDirty;
        this.dirtyChange.emit(isDirty);
      }
    });
  }

  isAnySlotFilled(slots: any[]): boolean {
  if (!slots || slots.length === 0) {
    return false;
  }

  for (const slot of slots) {
    if (
      !empty(slot.start_time) || 
      !empty(slot.end_time) || 
      !empty(slot.interval) ||
      !empty(slot.capacity)
    ) {
      return true;
    }
  }

  return false;
}

  isFormDirty() : boolean {
    // return this.timeSlotForm.dirty || this.existingPreviewSlots.length < 1;
    return this.existingPreviewSlots.length == 0 || this.isAnySlotFilled(this.slots.value);
  }

  getFormValue() {
    const slots = this.timeSlotForm.get('slots') as FormArray;
    return (slots.value || []).map((slot: any) => ({
      ...slot,
      template_id: this.selectedAgendaTemplateRecord?.agenda_template_id || '',
      category_id: this.selectedAgendaTemplateRecord?.agenda_category_id || '',
      date: this.tab_date
    }));
  }

  markAsPristine() {
    this.timeSlotForm.markAsPristine();
    this.dirtyChange.emit(false);
    this.lastDirtyValue = false;
    this.cdr.detectChanges();
  }

  resetForm() {
    this.timeSlotForm.reset();
    this.slots.clear();
    this.slots.push(this.createSlot());
    this.markAsPristine();
  }

  get slots(): FormArray {
    return this.timeSlotForm.get('slots') as FormArray;
  }

  createSlot(): FormGroup {
    this.dirtyChange.emit(true);

    const isRequired = this._existingPreviewSlots.length === 0;
    const validators = isRequired ? [Validators.required] : [];

    return this.formBuilder.group({
      start_time: [null, validators],
      end_time:   [null, validators],
      interval:   [null, validators],
      capacity:   [null]
    });
  }

  private updateValidators() {
    if (!this.timeSlotForm) return;

    const slotsArray = this.timeSlotForm.get('slots') as FormArray;
    const shouldBeRequired = this._existingPreviewSlots.length === 0;
    
    const fieldsToCheck = ['start_time', 'end_time', 'interval'];

    slotsArray.controls.forEach((control: AbstractControl) => {
      const group = control as FormGroup;

      fieldsToCheck.forEach(key => {
        const field = group.get(key);
        if (field) {
          if (shouldBeRequired) {
            field.setValidators([Validators.required]);
          } else {
            field.clearValidators();
          }
          field.updateValueAndValidity({ emitEvent: false });
        }
      });
    });
  }

  addSlot() {
    this.slots.push(this.createSlot());
  }

  removeSlot(index: number) {
    this.slots.removeAt(index);
  }

  openPreviewModal() {
    if (this.timeSlotForm.valid && this.selectedAgendaTemplateRecord) {
      const mappedTimeSlots = this.getFormValue();
      
      this.httpService.post('/registration/preview-time-slots', { time_slots: mappedTimeSlots })
        .subscribe({
          next: (response: any) => {
            if (response?.success) {
              const slots = response.data || [];
              const modal = this.modalService.open(TimeSlotPreviewModalComponent,
              {
                animation: true,
                centered: true,
                backdrop: 'static',
                keyboard: false,
                modalDialogClass: `modal-dialog time-slot-preview-modal-wrapper`
              }
            );
              modal.componentInstance.previewSlots = slots;
              modal.result.then(() => {}, () => {});
              this.cdr.markForCheck(); 
            }
          }
        });
    } else {
      return this.eventEmitterService.emit({
          name: "display-errors",
            value: { errors: { error: 'Please fill in all the required fields' } }
        });
    }
  }

  removeTimeSlot(id: string) {
    this.httpService.post('/registration/delete-time-slots', { id }).subscribe({
      next: (response: any) => {
        if (response?.success) {
          this.existingPreviewSlots = this.existingPreviewSlots.filter(slot => slot._id !== id);
          this.cdr.markForCheck(); 
        }
      }
    });
  }

  toggleAccordion() {
    this.open = !this.open;
  }

  toggleMobileSlotPreview(index: number) {
    this.selectedAccordionIndex = (this.selectedAccordionIndex === index) ? -1 : index;
  }

  submitSingleTimeSlot() {
    if (this.timeSlotForm.valid) {
      this.submitSingleTimeSlotEmitter.emit();
    } else {
      this.timeSlotForm.markAllAsTouched();
      this.timeSlotForm.markAsDirty();
    }
  }

  protected readonly empty = empty;
  protected readonly inArray = inArray;
  protected readonly strtoupper = strtoupper;
  protected readonly isString = isString;
  protected readonly trim = trim;
  protected readonly isBoolean = isBoolean;
  protected readonly underscore = underscore;
  protected readonly strtolower = strtolower;
  protected readonly isArray = isArray;
  protected readonly count = count;
}
