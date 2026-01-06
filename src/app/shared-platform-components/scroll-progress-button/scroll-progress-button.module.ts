import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollProgressButtonComponent } from './scroll-progress-button.component';
import { ScrollProgressService } from './scroll-progress.service';



@NgModule({
  declarations: [
    ScrollProgressButtonComponent
  ],
  imports: [
    CommonModule
  ],
  exports: [
    ScrollProgressButtonComponent
  ],
  providers: [ScrollProgressService]
})
export class ScrollProgressButtonModule { }
