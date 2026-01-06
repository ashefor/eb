import {Component, OnInit} from '@angular/core';
import { SessionService } from '@self-config/services/session.service';


@Component({
  selector: 'app-coming-soon',
  templateUrl: './coming-soon.component.html',
  styleUrls: ['./coming-soon.component.css']
})
export class ComingSoonComponent implements OnInit{
  NG_APP_RESOURCE_URL = "";
  constructor(private sessionService: SessionService) {
    const processEnv = this.sessionService.processEnv;
    this.NG_APP_RESOURCE_URL = processEnv['NG_APP_RESOURCE_URL'] || '';
  }

  ngOnInit(): void {}



}
