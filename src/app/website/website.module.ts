import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WebsiteRoutingModule } from './website-routing.module';
import { ModalsModule } from '../shared-platform-components/modals/modals.module';

@NgModule({
  declarations: [
  ],
  imports: [
    CommonModule,
    ModalsModule,
    WebsiteRoutingModule
  ]
})

export class WebsiteModule { }
