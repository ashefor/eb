import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomSelectFieldComponent } from './custom-select-field.component';
import { Select2Module } from 'ng-select2-component';



@NgModule({
  declarations: [
    CustomSelectFieldComponent
  ],
  imports: [
    CommonModule,
    Select2Module
  ],
  exports: [
    CustomSelectFieldComponent
  ]
})
export class CustomSelectFieldModule { }
