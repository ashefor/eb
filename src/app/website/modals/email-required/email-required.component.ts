import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-email-required',
  templateUrl: './email-required.component.html',
  styleUrls: ['./email-required.component.css']
})
export class EmailRequiredComponent {
  constructor(private activeModal: NgbActiveModal) { }
  
  closeModal(result: any) {
		this.activeModal.close(result);
	}
}
