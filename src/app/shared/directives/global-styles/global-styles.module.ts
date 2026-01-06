import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GlobalStylesDirective } from './global-styles.directive';



@NgModule({
  declarations: [
    GlobalStylesDirective
  ],
  imports: [
    CommonModule
  ],
  exports: [
    GlobalStylesDirective
  ]
})
export class GlobalStylesModule {}
