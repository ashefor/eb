import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PublicAuthGuard } from '../middleware/public.auth.guard';
import { UnavailableComponent } from "../shared-platform-components/unavailable/unavailable.component";
import { LoginAuthGuard } from '../middleware/login-auth.guard';
import { RouteResolver } from '@self-config/services/route-resolver.service';

const routes: Routes = [
	{
		path: "",
		loadChildren: () => import('./public/public.module').then(m => m.PublicModule)
	},
	{
		path: "login",
		canActivate: [LoginAuthGuard],
		loadChildren: () => import('./login/login.module').then(m => m.LoginModule)
	},
	{
		path: "registration",
		loadChildren: () => import('./protected/registration/registration.module').then(m => m.RegistrationModule)
	},
	{
		path: "waiver",
		canActivate: [PublicAuthGuard],
		loadChildren: () => import('./protected/waiver/waiver.module').then(m => m.WaiverModule)
	},
	{
		path: "error_404",
		component: UnavailableComponent,
		resolve: {
		  events: RouteResolver
		}
	},
	{
		path: "**",
		redirectTo: "error_404",
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)], // try adding providers
	exports: [RouterModule],
})

export class WebsiteRoutingModule { }
