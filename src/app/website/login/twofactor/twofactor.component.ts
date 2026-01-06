import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TwoFactorSetupStepOneModalComponent } from '../two-factor-setup-step-one-modal/two-factor-setup-step-one-modal.component';

@Component({
  selector: 'app-twofactor',
  templateUrl: './twofactor.component.html',
  styleUrls: ['./twofactor.component.css']
})
export class TwoFactorComponent implements OnInit {
  constructor (private modalService: NgbModal) {}

  ngOnInit(): void {
    
  }

  openTwoFactorStepOneModal() {
    const modalRef = this.modalService.open(TwoFactorSetupStepOneModalComponent, {modalDialogClass: 'gen-popups-panel-wrapper'});
  }
}
