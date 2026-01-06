import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Select2Data } from 'ng-select2-component';

@Component({
  selector: 'app-custom-select-field',
  templateUrl: './custom-select-field.component.html',
  styleUrls: ['./custom-select-field.component.css']
})
export class CustomSelectFieldComponent {
  dropdownData: Select2Data = [];
  _field: any;
  @Input() set field(v: any){
    this._field = v;
    if(v.options){
      this.dropdownData = v.options.map((option: any) => {
        return {
          label: option ? option: 'Select an Option',
          value: option
        }
      });
    }
  };
  @Input() form!: FormGroup;
  @Input() socialIcon!: any;
  dropdownSelectedValue: string = "";
  get isValid() {
    return this.form.controls[this.field.machine_name].valid;
  }

}
