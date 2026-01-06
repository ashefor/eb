import {Component, Input, OnInit} from '@angular/core';
import {empty, htmlentities, isString, trim} from "@self-config/utils/auxiliary";
import {DynamicObjectType} from "@self-config/types";
import {FormGroup} from "@angular/forms";

@Component({
  selector: 'app-hidden-input-field',
  templateUrl: './hidden-input-field.component.html',
  styleUrls: ['./hidden-input-field.component.css']
})
export class HiddenInputFieldComponent implements OnInit {

  @Input() fieldName: string = ""
  @Input() fieldId: string = ""
  @Input() fieldValue: string = ""
  @Input() dataAttributes: DynamicObjectType = {}
  @Input() attendeeFormGroupRef: any = FormGroup;

  constructor() {
  }

  ngOnInit(): void {

  }

  protected readonly empty = empty;
  protected readonly htmlentities = htmlentities;
  protected readonly isString = isString;
  protected readonly trim = trim;
}
