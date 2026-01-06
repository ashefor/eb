import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-components-loader',
  standalone: true,
  templateUrl: './components-loader.component.html',
  styleUrls: ['./components-loader.component.css'],
  imports: [
    CommonModule,
    MatProgressSpinnerModule
  ]
})
export class ComponentsLoaderComponent {
  @Input() showLoader: boolean = true;
  @Input() spinnerMessage: string = "";
}
