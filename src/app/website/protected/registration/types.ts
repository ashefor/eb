export interface AgendaCategoryRecordConstraints {
  attendees: string
  agenda_items: any[]
  agenda_templates: any[]
}
export interface AgendaCategoryRecord {
  _id: string;
  name: string;
  override_constraints_with_frontend: string;
  use_scheduler_in_frontend: string;
  include_external_agenda_items: string;
  scheduler_category: string;
  onsite_check_in: string;
  scheduler_point_of_view: string;
  agenda_category_templates: string[];
  constraints: AgendaCategoryRecordConstraints;
  attendee_pagination_limit?: number;
  event_id: string;
  unique_hash: string;
  created: string;
  updated: string;
}

export interface AgendaTemplateRecord {
  _id: string
  alternate_image: string
  name: string
  sub_title: string
  description: string
  location: string
  status: string
  field_color: string
  title_field_color: string
  field_border_color: string
  categories: string[]
  registration_enabled: string
  app_registration_enabled: string
  hidden_in_app: string
  hidden_in_website: string
  check_in_enabled: string
  same_name_sign_up: string
  same_name_sign_up_times: number
  hosts: any[]
  event_id: string
  unique_hash: string
  created: string
  updated: string
}

export type MappedTemplate = {_id: string, name: string};
  export type MappedAgendaRecord = {
  agenda_category_name: string;
  agenda_category_id: string;
  agenda_template_name: string;
  agenda_template_id: string;
};



export interface TimeSlotPreviewItem {
  template_id: string
  category_id: string
  start_time: string
  end_time: string
  interval: string
  capacity: number
  date: string
  end_date: string
}

export interface ExistingPreviewItem {
  _id: string
  alternate_image: string
  name: string
  sub_title: string
  description: string
  location: string
  status: string
  field_color: string
  title_field_color: string
  field_border_color: string
  categories: string[]
  registration_enabled: string
  app_registration_enabled: string
  hidden_in_app: string
  hidden_in_website: string
  check_in_enabled: string
  same_name_sign_up: string
  same_name_sign_up_times: number
  hosts: any[]
  capacity: number
  waiting_list: number
  waiting_list_display: number
  event_id: string
  template_id: string
  date: string
  start_time: string
  end_date: string
  end_time: string
  featured: string
  start_timestamp: number
  calculated_timestamp: number
  unique_hash: string
  created: string
  updated: string
  interval: string
}
