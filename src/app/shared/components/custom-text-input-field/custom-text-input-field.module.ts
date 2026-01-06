import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomTextInputFieldComponent } from './custom-text-input-field.component';
import {  FormsModule, ReactiveFormsModule } from '@angular/forms';



@NgModule({
  declarations: [
    CustomTextInputFieldComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule
  ],
  exports: [
    CustomTextInputFieldComponent
  ]
})
export class CustomTextInputFieldModule { }
