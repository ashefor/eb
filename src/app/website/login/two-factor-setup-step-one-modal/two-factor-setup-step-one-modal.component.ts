import { Component, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-two-factor-setup-step-one-modal',
  templateUrl: './two-factor-setup-step-one-modal.component.html',
  styleUrls: ['./two-factor-setup-step-one-modal.component.css'],
  standalone: true
})
export class TwoFactorSetupStepOneModalComponent implements OnInit {
  constructor (public activeModal: NgbActiveModal) {}

  ngOnInit(): void {
    
  }
}