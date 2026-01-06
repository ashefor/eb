import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProtectedRoutingModule } from './protected-routing.module';
import { AutoAdjustBackgroundModule } from 'src/app/shared/directives/auto-adjust-background/auto-adjust-background.module';
import { ComponentsLoaderComponent } from 'src/app/shared-platform-components/components-loader/components-loader.component';
import { InlineSpinnerComponent } from '@self-config/components/inline-spinner/inline-spinner.component';
import { GlobalStylesModule } from 'src/app/shared/directives/global-styles/global-styles.module';


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ProtectedRoutingModule,
    AutoAdjustBackgroundModule,
    ComponentsLoaderComponent,
    InlineSpinnerComponent,
    GlobalStylesModule,
  ]
})
export class ProtectedModule { }
