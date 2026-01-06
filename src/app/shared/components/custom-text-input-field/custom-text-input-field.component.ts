import { Component, Input, OnChanges, OnDestroy, SimpleChanges, forwardRef } from '@angular/core';
import { AbstractControl, ControlValueAccessor, FormGroup, NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator } from '@angular/forms';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-custom-text-input-field',
  templateUrl: './custom-text-input-field.component.html',
  styleUrls: ['./custom-text-input-field.component.css'],

})
export class CustomTextInputFieldComponent {
  @Input() field!: any;
  @Input() form!: FormGroup;
  @Input() socialIcon!: any;
  get isValid() {
    return this.form.controls[this.field.machine_name].valid;
  }
  // @Input('label') label = 'Label';
  // @Input('required') required = '';
  // value = '';
  // disabled = false;
  // touched = false;
  // private isRequired: boolean = false;

  // onChange = (value: any) => { };

  // onTouched = () => { };
  // validatorOnChange = () => {};


  // ngOnChanges(changes: SimpleChanges): void {
  //   console.log(changes)
  // }

  // registerOnChange(onChange: any) {
  //   this.onChange = onChange;
  // }

  // registerOnTouched(onTouched: any) {
  //   this.onTouched = onTouched;
  // }

  // setDisabledState?(isDisabled: boolean): void {
  //   this.disabled = isDisabled;
  // }

  // // validate(control: AbstractControl): ValidationErrors | null {
  // //   return null;
  // // }

  // validate(control: AbstractControl): ValidationErrors | null {
  //   return this.isRequired && !control.value ? { required: true } : null;
  // }

  // setInputValue(value: string) {
  //   this.markAsTouched();
  //   if (!this.disabled) {
  //     this.value = value;
  //     this.onChange(this.value);
  //   }
  // }

  // writeValue(value: string) {
  //   this.value = value;
  // }

  // markAsTouched() {
  //   if (!this.touched) {
  //     this.touched = true;
  //     this.onTouched();
  //   }
  // }
  // registerOnValidatorChange(fn: () => void): void {
  //   this.validatorOnChange = fn;
  // }
}
