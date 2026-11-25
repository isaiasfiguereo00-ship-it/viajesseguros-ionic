import { ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent,
  IonRefresher, IonRefresherContent, IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle,
  IonCardContent, IonIcon, IonList, IonItemSliding, IonItemOptions, IonItemOption, IonItem,
  IonAvatar, IonLabel, IonNote, IonFab, IonFabButton,
  ActionSheetController, ToastController,
} from '@ionic/angular';
import type { RefresherCustomEvent } from '@ionic/core';
import { addIcons } from 'ionicons';
import {
  chevronDownCircleOutline, informationCircleOutline, refresh, trash, bicycle, carSport, add,
  receiptOutline, warningOutline, shareSocialOutline, close,
} from 'ionicons/icons';

import { DatosService, Viaje } from '../../services/datos.service';
import { LongPressDirective } from '../../gestos/long-press.directive';

@Component({
  selector: 'app-mis-viajes',
  standalone: true,
  templateUrl: './mis-viajes.page.html',
  styleUrls: ['./mis-viajes.page.scss'],
  imports: [
    LongPressDirective,
    IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent,
    IonRefresher, IonRefresherContent, IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle,
    IonCardContent, IonIcon, IonList, IonItemSliding, IonItemOptions, IonItemOption, IonItem,
    IonAvatar, IonLabel, IonNote, IonFab, IonFabButton,
  ],
})
export class MisViajesPage {
  constructor(
    private datos: DatosService,
    private actionSheetCtrl: ActionSheetController,
    private toastCtrl: ToastController,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {
    addIcons({
      chevronDownCircleOutline, informationCircleOutline, refresh, trash, bicycle, carSport, add,
      receiptOutline, warningOutline, shareSocialOutline, close,
    });
  }

  get viajes(): Viaje[] {
    return this.datos.viajes;
  }

  get totalGastado(): number {
    return this.viajes.reduce((suma, v) => suma + v.monto, 0);
  }

  get promedioEstrellas(): string {
    if (!this.viajes.length) return '0.0';
    const prom = this.viajes.reduce((s, v) => s + v.estrellas, 0) / this.viajes.length;
    return prom.toFixed(1);
  }

  estrellasTexto(n: number): string {
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  }

  // ---------- GESTO 1: SWIPE PARA ELIMINAR ----------
  /** Se dispara cuando el usuario desliza la fila hasta el final (opción expandable). */
  alDeslizar(v: Viaje) {
    this.eliminar(v);
  }

  async eliminar(v: Viaje) {
    const posicion = this.datos.viajes.indexOf(v);
    if (posicion < 0) return;
    this.datos.viajes.splice(posicion, 1);
    this.cdr.markForCheck();

    const toast = await this.toastCtrl.create({
      message: `Viaje a ${v.destino} eliminado`,
      duration: 3000,
      position: 'bottom',
      buttons: [
        {
          text: 'Deshacer',
          handler: () => {
            this.datos.viajes.splice(posicion, 0, v);
            this.cdr.markForCheck();
          },
        },
      ],
    });
    await toast.present();
  }

  repetir(v: Viaje, deslizable: IonItemSliding) {
    deslizable.close();
    this.avisar(`Pidiendo otra vez un ${v.vehiculo.toLowerCase()} a ${v.destino}...`);
  }

  // ---------- GESTO 2: PULL-TO-REFRESH ----------
  refrescar(event: CustomEvent) {
    const refresher = (event as RefresherCustomEvent).target;
    setTimeout(() => {
      this.datos.viajes.unshift({
        id: this.datos.nuevoId(),
        destino: 'Parque Central de Santiago',
        fecha: 'Hace un momento',
        chofer: 'Ana L.',
        vehiculo: 'Carro',
        monto: 160,
        estrellas: 5,
      });
      refresher.complete();
      this.cdr.markForCheck();
    }, 1500);
  }

  // ---------- GESTO 4: LONG-PRESS → MENÚ CONTEXTUAL ----------
  async menuContextual(v: Viaje) {
    const hoja = await this.actionSheetCtrl.create({
      header: v.destino,
      subHeader: `${v.fecha} · RD$ ${v.monto}`,
      buttons: [
        { text: 'Repetir este viaje', icon: 'refresh', handler: () => this.avisar('Pidiendo el mismo viaje...') },
        { text: 'Ver recibo', icon: 'receipt-outline', handler: () => this.avisar('Abriendo recibo...') },
        { text: 'Compartir recibo', icon: 'share-social-outline', handler: () => this.avisar('Recibo listo para compartir') },
        { text: 'Reportar un problema', icon: 'warning-outline', handler: () => this.avisar('Reporte enviado a Soporte') },
        { text: 'Eliminar', icon: 'trash', role: 'destructive', handler: () => { this.eliminar(v); } },
        { text: 'Cancelar', icon: 'close', role: 'cancel' },
      ],
    });
    await hoja.present();
  }

  irAPedir() {
    this.router.navigateByUrl('/inicio');
  }

  private async avisar(mensaje: string) {
    const toast = await this.toastCtrl.create({ message: mensaje, duration: 1800, position: 'top' });
    await toast.present();
  }
}
