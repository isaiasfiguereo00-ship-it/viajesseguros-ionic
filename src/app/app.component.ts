import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonApp, IonSplitPane, IonMenu, IonHeader, IonToolbar, IonContent, IonList, IonListHeader,
  IonMenuToggle, IonItem, IonIcon, IonLabel, IonBadge, IonFooter, IonRouterLink, IonRouterOutlet,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  carSportOutline, carSport, timeOutline, time, peopleOutline, people,
  personCircleOutline, settingsOutline, logOutOutline,
} from 'ionicons/icons';

interface OpcionMenu {
  titulo: string;
  url: string;
  icono: string;
  aviso?: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  imports: [
    RouterLink, RouterLinkActive,
    IonApp, IonSplitPane, IonMenu, IonHeader, IonToolbar, IonContent, IonList, IonListHeader,
    IonMenuToggle, IonItem, IonIcon, IonLabel, IonBadge, IonFooter, IonRouterLink, IonRouterOutlet,
  ],
})
export class AppComponent {
  paginas: OpcionMenu[] = [
    { titulo: 'Pedir viaje', url: '/inicio', icono: 'car-sport-outline' },
    { titulo: 'Mis viajes', url: '/mis-viajes', icono: 'time-outline' },
    { titulo: 'Contactos de confianza', url: '/contactos', icono: 'people-outline', aviso: 3 },
  ];

  constructor(private toastCtrl: ToastController) {
    // Registrar los íconos que usa el menú (Ionic standalone)
    addIcons({
      carSportOutline, carSport, timeOutline, time, peopleOutline, people,
      personCircleOutline, settingsOutline, logOutOutline,
    });
  }

  async mostrarAviso(mensaje: string) {
    const toast = await this.toastCtrl.create({ message: mensaje, duration: 1800, position: 'bottom' });
    await toast.present();
  }
}
