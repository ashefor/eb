import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SafeUrl } from '@angular/platform-browser';
import { BaseService } from '@self-config/services/base.service';
import { CurrentClientEventTemplateType, CurrentTemplateGlobalStylesType, DynamicObjectType } from '@self-config/types';
import { count, empty, inArray, isArray, isBoolean, isObject, isString, strtolower, strtoupper, trim, underscore } from '@self-config/utils/auxiliary';
import { MappedAgendaRecord } from '../../types';


@Component({
  selector: 'app-attendee-selection-card',
  templateUrl: './attendee-selection-card.component.html',
  styleUrls: ['./attendee-selection-card.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AttendeeSelectionCardComponent implements OnInit {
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
        if (!empty(selected_page_template_data['default_attendee_image'])) {
          this.default_attendee_image = this.baseService.replaceUrlWithCloudFrontUrl(selected_page_template_data['default_attendee_image']);
        } else {
          this.default_attendee_image = this.baseService.replaceUrlWithCloudFrontUrl('https://d3bp9g7eptramp.cloudfront.net/self_config/elliptical_blast_template/assets/images/default_speaker_image.png');
        }
      }
    }
  }

  get selected_page_template_data(): DynamicObjectType {
    return this._selected_page_template_data;
  }

  @Input() currentTemplateGlobalStyles: CurrentTemplateGlobalStylesType = {} as CurrentTemplateGlobalStylesType;
  $content_styles: DynamicObjectType = {};
  currentTemplateLastUpdated: number = 0;
  lastedUpdatedGlobalStyling: number = 0;
  @Input() use_default_fonts: boolean = true;
  default_attendee_image: SafeUrl = '';

  private _current_client_event_template: CurrentClientEventTemplateType = {} as CurrentClientEventTemplateType;
  @Input() set current_client_event_template(value: CurrentClientEventTemplateType) {
    if (!empty(value) && isObject(value)) {
      const current_client_event_template = value;
      this._current_client_event_template = current_client_event_template;
      this.lastedUpdatedGlobalStyling = !empty(current_client_event_template['lasted_updated_global_styling']) ? current_client_event_template['lasted_updated_global_styling'] : 0;
    }
  }

  get current_client_event_template(): CurrentClientEventTemplateType {
    return this._current_client_event_template;
  }


  private _attendee_fields: DynamicObjectType = {};

  @Input() set attendee_fields(value: DynamicObjectType) {

    this._attendee_fields = value;
    this.checkHeadShotVisibility();
    this.checkAttendeeConstraints();
  }

  get attendee_fields(): DynamicObjectType {
    return this._attendee_fields;
  }

  private _selectedAgendaAndTemplateRecord: MappedAgendaRecord | null = null;

  @Input() set selectedAgendaAndTemplateRecord(value: MappedAgendaRecord | null) {
    this._selectedAgendaAndTemplateRecord = value;
    this.checkAttendeeConstraints();
  }

  get selectedAgendaAndTemplateRecord(): MappedAgendaRecord | null {
    return this._selectedAgendaAndTemplateRecord;
  }

  @Input() selected_fields: DynamicObjectType = {};
  @Input() head_shot_field_value: string = '';
  @Input() head_shot_field: string = '';
  show_head_shot: boolean = false;
  isSelected: boolean = false;

  @Output() attendeeSelectionChange: EventEmitter<{ email: string, isSelected: boolean, defaultOperation: boolean }> = new EventEmitter<{ email: string, isSelected: boolean, defaultOperation: boolean }>();

  constructor(
    private baseService: BaseService) {
  }

  ngOnInit() {
  }

  private checkHeadShotVisibility() {
    if (
      (!empty(this.head_shot_field) &&
        (!empty(this.selected_fields[this.head_shot_field]) ||
          !empty(this.attendee_fields[this.head_shot_field])))
    ) {
      // const img_unique_id = `${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
      this.show_head_shot = true;
    }
  }

  private checkAttendeeConstraints() {
    if (empty(this._attendee_fields) || empty(this._selectedAgendaAndTemplateRecord)) {
      return;
    }

    const constraints = this._attendee_fields['scheduler_items'];
    if (constraints &&
      isArray(constraints) &&
      count(constraints) > 0 &&
      !empty(this._selectedAgendaAndTemplateRecord?.agenda_category_id) &&
      !empty(this._selectedAgendaAndTemplateRecord?.agenda_template_id)) {
      this.isSelected = constraints.some((item: any) => {
        if (!empty(item) && !empty(item.category_id) && !empty(item.template_id)) {
          return item.category_id === this._selectedAgendaAndTemplateRecord?.agenda_category_id && item.template_id === this._selectedAgendaAndTemplateRecord?.agenda_template_id
        }
        return false;
      });
      if (this.isSelected) {
        this.attendeeSelectionChange.emit({ email: this._attendee_fields['email'], isSelected: this.isSelected, defaultOperation: true });
      }
    }
  }

  disableSorting = (a: DynamicObjectType, b: DynamicObjectType) => {
    return 1
  }

  onAttendeeSelectionChange(event: any): void {
    const isChecked = event.target.checked;
    this.attendeeSelectionChange.emit({ email: this.attendee_fields['email'], isSelected: isChecked, defaultOperation: false });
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

