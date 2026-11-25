import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent,
  IonRefresher, IonRefresherContent, IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle,
  IonCardContent, IonChip, IonIcon, IonLabel, IonSearchbar, IonSegment, IonSegmentButton,
  IonList, IonListHeader, IonItem, IonNote, IonFab, IonFabButton, IonFabList,
  AlertController, ToastController,
} from '@ionic/angular';
import type { RefresherCustomEvent } from '@ionic/core';
import { addIcons } from 'ionicons';
import {
  chevronDownCircleOutline, searchOutline, shieldCheckmark, carSportOutline, bicycleOutline,
  location, shieldHalfOutline, alertCircle, shareSocial, call,
} from 'ionicons/icons';

import { DatosService, Destino } from '../../services/datos.service';
import { PinchZoomDirective } from '../../gestos/pinch-zoom.directive';

@Component({
  selector: 'app-inicio',
  standalone: true,
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
  imports: [
    FormsModule, PinchZoomDirective,
    IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent,
    IonRefresher, IonRefresherContent, IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle,
    IonCardContent, IonChip, IonIcon, IonLabel, IonSearchbar, IonSegment, IonSegmentButton,
    IonList, IonListHeader, IonItem, IonNote, IonFab, IonFabButton, IonFabList,
  ],
})
export class InicioPage {
  zoom = 1;
  busqueda = '';
  vehiculo: 'Carro' | 'Moto' = 'Carro';
  choferesCerca = 6;
  actualizado = 'ahora';

  constructor(
    private datos: DatosService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private cdr: ChangeDetectorRef,
  ) {
    addIcons({
      chevronDownCircleOutline, searchOutline, shieldCheckmark, carSportOutline, bicycleOutline,
      location, shieldHalfOutline, alertCircle, shareSocial, call,
    });
  }

  get destinosFiltrados(): Destino[] {
    const texto = this.busqueda.trim().toLowerCase();
    return this.datos.destinos.filter(
      (d) => !texto || d.nombre.toLowerCase().includes(texto) || d.direccion.toLowerCase().includes(texto),
    );
  }

  /** La moto cuesta 40 % menos que el carro. */
  precio(d: Destino): number {
    return this.vehiculo === 'Moto' ? Math.round(d.precio * 0.6) : d.precio;
  }

  /** GESTO 2: pull-to-refresh. Simula pedir al servidor los choferes cercanos. */
  refrescar(event: CustomEvent) {
    const refresher = (event as RefresherCustomEvent).target;
    setTimeout(() => {
      this.choferesCerca = 3 + Math.floor(Math.random() * 8);
      const hora = new Date();
      this.actualizado = hora.toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit' });
      refresher.complete();
      this.cdr.markForCheck(); // Angular 22 (zoneless): avisar que hay datos nuevos
    }, 1500);
  }

  async pedirViaje(d: Destino) {
    const alerta = await this.alertCtrl.create({
      header: 'Confirmar viaje',
      subHeader: `${d.nombre} · ${this.vehiculo}`,
      message: `Precio estimado: RD$ ${this.precio(d)}. Tu chofer será verificado y tendrás un PIN de viaje.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Pedir', handler: () => this.avisar(`Buscando chofer hacia ${d.nombre}...`, 'primary') },
      ],
    });
    await alerta.present();
  }

  sos() {
    this.avisar('SOS enviado a tus contactos de confianza con tu ubicación', 'danger');
  }

  compartirUbicacion() {
    this.avisar('Enlace de viaje en vivo copiado para compartir', 'secondary');
  }

  llamar911() {
    window.open('tel:911', '_system');
  }

  private async avisar(mensaje: string, color: string) {
    const toast = await this.toastCtrl.create({ message: mensaje, duration: 2000, color, position: 'top' });
    await toast.present();
  }
}
