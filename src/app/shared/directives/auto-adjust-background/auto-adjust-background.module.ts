import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutoAdjustBackgroundDirective } from './auto-adjust-background.directive';



@NgModule({
  declarations: [
    AutoAdjustBackgroundDirective
  ],
  imports: [
    CommonModule
  ],
  exports: [
    AutoAdjustBackgroundDirective
  ]
})
export class AutoAdjustBackgroundModule {}
