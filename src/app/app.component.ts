import { Component, OnInit } from '@angular/core';
import { RouteConfigLoadEnd, RouteConfigLoadStart, Router } from '@angular/router';
import { BaseService } from '@self-config/services/base.service';


@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit {
  pageLoading: boolean = true;
  constructor(private baseService: BaseService, private router: Router) {
    this.router.events.subscribe((event) => {
      if (event instanceof RouteConfigLoadStart) {
        this.pageLoading = true;
      } else if (event instanceof RouteConfigLoadEnd) {
        this.pageLoading = false;
      }
    });
  }

  ngOnInit(): void {
    this.checkBrowserRequest();
  }

  checkBrowserRequest() {
    if (this.baseService.isBrowserRequest) {
      this.pageLoading = false;
    }
  }
}
