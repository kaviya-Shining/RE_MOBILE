import { Routes } from '@angular/router';
import { LandingComponent } from './pages/landing/landing.component';
import { LoginComponent } from './pages/auth/login.component';
import { CustomerDashboardComponent } from './pages/customer/customer-dashboard.component';
import { DeliveryDashboardComponent } from './pages/delivery/delivery-dashboard.component';
import { ManufacturerDashboardComponent } from './pages/manufacturer/manufacturer-dashboard.component';
import { RecyclerDashboardComponent } from './pages/recycler/recycler-dashboard.component';
import { AdminDashboardComponent } from './pages/admin/admin-dashboard.component';
import { AiEvaluationComponent } from './pages/ai-evaluation/ai-evaluation.component';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'login', component: LoginComponent },
  {
    path: 'customer',
    component: CustomerDashboardComponent,
    canActivate: [roleGuard],
    data: { roles: ['CUSTOMER', 'ADMIN'] },
  },
  {
    path: 'delivery',
    component: DeliveryDashboardComponent,
    canActivate: [roleGuard],
    data: { roles: ['DELIVERY_PARTNER', 'ADMIN'] },
  },
  {
    path: 'manufacturer',
    component: ManufacturerDashboardComponent,
    canActivate: [roleGuard],
    data: { roles: ['MANUFACTURER', 'ADMIN'] },
  },
  {
    path: 'recycler',
    component: RecyclerDashboardComponent,
    canActivate: [roleGuard],
    data: { roles: ['RECYCLING_PARTNER', 'ADMIN'] },
  },
  {
    path: 'admin',
    component: AdminDashboardComponent,
    canActivate: [roleGuard],
    data: { roles: ['ADMIN'] },
  },
  { path: 'ai-evaluation', component: AiEvaluationComponent },
  { path: '**', redirectTo: '' },
];
