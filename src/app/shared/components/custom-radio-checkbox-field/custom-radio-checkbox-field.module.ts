import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomRadioCheckboxFieldComponent } from './custom-radio-checkbox-field.component';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';



@NgModule({
  declarations: [
    CustomRadioCheckboxFieldComponent
  ],
  imports: [
    CommonModule,
    MatCheckboxModule,
    FontAwesomeModule,
    MatRadioModule,
  ]
})
export class CustomRadioCheckboxFieldModule { }
