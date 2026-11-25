import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  {
    path: 'inicio',
    loadComponent: () => import('./pages/inicio/inicio.page').then((m) => m.InicioPage),
  },
  {
    path: 'mis-viajes',
    loadComponent: () => import('./pages/mis-viajes/mis-viajes.page').then((m) => m.MisViajesPage),
  },
  {
    path: 'contactos',
    loadComponent: () => import('./pages/contactos/contactos.page').then((m) => m.ContactosPage),
  },
  { path: '**', redirectTo: 'inicio' },
];
