import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { UserRole } from './core/models';

export const routes: Routes = [
    { path: '', loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent) },
    { path: 'login', loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },
    { path: 'register', loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent) },

    {
        path: 'spaces',
        children: [
            { path: '', loadComponent: () => import('./features/spaces/space-list/space-list.component').then(m => m.SpaceListComponent) },
            { path: ':id', loadComponent: () => import('./features/spaces/space-detail/listing-detail.component').then(m => m.ListingDetailComponent) }
        ]
    },

    {
        path: 'customer',
        canActivate: [authGuard, roleGuard],
        data: { roles: [UserRole.Customer] },
        children: [
            { path: 'dashboard', loadComponent: () => import('./features/customer/dashboard/dashboard.component').then(m => m.DashboardComponent) },
            { path: 'bookings', loadComponent: () => import('./features/customer/bookings/bookings.component').then(m => m.BookingsComponent) }
        ]
    },

    {
        path: 'vendor',
        canActivate: [authGuard, roleGuard],
        data: { roles: [UserRole.Vendor] },
        children: [
            { path: 'dashboard', loadComponent: () => import('./features/vendor/dashboard/dashboard.component').then(m => m.DashboardComponent) },
            { path: 'bookings', loadComponent: () => import('./features/vendor/bookings/bookings.component').then(m => m.VendorBookingsComponent) },
            { path: 'spaces', loadComponent: () => import('./features/vendor/space-management/space-list/space-list.component').then(m => m.VendorSpaceListComponent) },
            { path: 'spaces/add', loadComponent: () => import('./features/vendor/space-management/space-form/space-form.component').then(m => m.SpaceFormComponent) },
            { path: 'spaces/edit/:id', loadComponent: () => import('./features/vendor/space-management/space-form/space-form.component').then(m => m.SpaceFormComponent) }
        ]
    },

    {
        path: 'admin',
        canActivate: [authGuard, roleGuard],
        data: { roles: [UserRole.Admin] },
        children: [
            { path: 'dashboard', loadComponent: () => import('./features/admin/dashboard/dashboard.component').then(m => m.AdminDashboardComponent) },
            { path: 'users', loadComponent: () => import('./features/admin/users/users.component').then(m => m.AdminUsersComponent) },
            { path: 'vendors', loadComponent: () => import('./features/admin/vendors/vendors.component').then(m => m.AdminVendorsComponent) },
            { path: 'properties', loadComponent: () => import('./features/admin/properties/properties.component').then(m => m.AdminPropertiesComponent) },
            { path: 'bookings', loadComponent: () => import('./features/admin/bookings/bookings.component').then(m => m.AdminBookingsComponent) }
        ]
    },


    {
        path: 'profile',
        canActivate: [authGuard],
        loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent)
    },
    // TODO: Implement a dedicated 404 Not Found page for better user experience
    { path: '**', redirectTo: '' }
];
