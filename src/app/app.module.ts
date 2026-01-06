import { NgModule, APP_INITIALIZER } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { BrowserModule, provideClientHydration } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// import {BaseService} from './services/base.service';

import {catchError, of, Observable, firstValueFrom} from "rxjs";

import { ToastrModule } from 'ngx-toastr';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { BaseService } from '@self-config/services/base.service';
import { PageLoaderComponent } from '@self-config/components/page-loader/page-loader.component';
import { httpInterceptorProviders } from '@self-config/helpers/http.interceptor';
import { Router } from '@angular/router';

export function initializeAppFactory(
  baseAppService: BaseService,
): () => Observable<any> {
  return () => baseAppService.loadInitAppData();
}

@NgModule({
  declarations: [
    AppComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    PageLoaderComponent,
    ToastrModule.forRoot(
      {
        timeOut: 5000, // Time to close the toaster (in milliseconds)
        extendedTimeOut:5000,
        tapToDismiss: true,
        positionClass: 'toast-top-right', // Toast position
        closeButton: true, // Show close button
        progressBar: true, // Show progress bar
      }
    ),
    NgbModule,
    BrowserAnimationsModule,
  ],
  providers: [
    httpInterceptorProviders,
    provideClientHydration(),
    {
      provide: APP_INITIALIZER,
      deps: [BaseService, Router],
      multi: true,
      useFactory: (baseService: BaseService, router: Router) => {
      return () =>
        firstValueFrom(
          baseService.loadInitAppData().pipe(
            catchError(err => {
              router.navigate(['/coming-soon'], {skipLocationChange: true});
              return of(null);
            })
          )
        );
    },
    },
  ],
  bootstrap: [AppComponent]
})
export class AppModule {

}
