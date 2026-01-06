import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UseCloudfrontUrlPipe } from './use-cloudfront-url.pipe';



@NgModule({
  declarations: [
    UseCloudfrontUrlPipe
  ],
  imports: [
    CommonModule
  ],
  exports: [
    UseCloudfrontUrlPipe
  ],
})
export class UseCloudfrontUrlModule { }
