import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-access-code-sent',
  templateUrl: './access-code-sent.component.html',
  styleUrls: ['./access-code-sent.component.css']
})
export class AccessCodeSentComponent {
  constructor(private activeModal: NgbActiveModal) { }

	closeModal(result: any) {
		this.activeModal.close(result);
	}
}
