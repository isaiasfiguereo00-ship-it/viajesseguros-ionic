import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent,
  IonRefresher, IonRefresherContent, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle,
  IonCardContent, IonIcon, IonList, IonListHeader, IonItemSliding, IonItemOptions, IonItemOption,
  IonItem, IonAvatar, IonLabel, IonToggle, IonFab, IonFabButton,
  AlertController, ActionSheetController, ToastController,
} from '@ionic/angular';
import type { RefresherCustomEvent } from '@ionic/core';
import { addIcons } from 'ionicons';
import {
  chevronDownCircleOutline, shieldCheckmark, create, trash, personAdd, call,
  chatbubbleEllipsesOutline, close,
} from 'ionicons/icons';

import { Contacto, DatosService } from '../../services/datos.service';
import { LongPressDirective } from '../../gestos/long-press.directive';

@Component({
  selector: 'app-contactos',
  standalone: true,
  templateUrl: './contactos.page.html',
  styleUrls: ['./contactos.page.scss'],
  imports: [
    FormsModule, LongPressDirective,
    IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent,
    IonRefresher, IonRefresherContent, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle,
    IonCardContent, IonIcon, IonList, IonListHeader, IonItemSliding, IonItemOptions, IonItemOption,
    IonItem, IonAvatar, IonLabel, IonToggle, IonFab, IonFabButton,
  ],
})
export class ContactosPage {
  constructor(
    private datos: DatosService,
    private alertCtrl: AlertController,
    private actionSheetCtrl: ActionSheetController,
    private toastCtrl: ToastController,
    private cdr: ChangeDetectorRef,
  ) {
    addIcons({
      chevronDownCircleOutline, shieldCheckmark, create, trash, personAdd, call,
      chatbubbleEllipsesOutline, close,
    });
  }

  get contactos(): Contacto[] {
    return this.datos.contactos;
  }

  get activos(): number {
    return this.contactos.filter((c) => c.avisoAutomatico).length;
  }

  refrescar(event: CustomEvent) {
    const refresher = (event as RefresherCustomEvent).target;
    setTimeout(() => {
      refresher.complete();
      this.avisar('Contactos sincronizados');
    }, 1200);
  }

  async agregar() {
    const alerta = await this.alertCtrl.create({
      header: 'Nuevo contacto de confianza',
      inputs: [
        { name: 'nombre', type: 'text', placeholder: 'Nombre' },
        { name: 'relacion', type: 'text', placeholder: 'Relación (ej. Familia)' },
        { name: 'telefono', type: 'tel', placeholder: 'Teléfono (809-000-0000)' },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (d: { nombre: string; relacion: string; telefono: string }) => {
            if (!d.nombre?.trim() || !d.telefono?.trim()) {
              this.avisar('Escribe el nombre y el teléfono');
              return false; // no cierra la alerta
            }
            this.datos.contactos.push({
              id: this.datos.nuevoId(),
              nombre: d.nombre.trim(),
              relacion: d.relacion?.trim() || 'Contacto',
              telefono: d.telefono.trim(),
              avisoAutomatico: true,
            });
            this.cdr.markForCheck();
            return true;
          },
        },
      ],
    });
    await alerta.present();
  }

  async editar(c: Contacto, deslizable?: IonItemSliding) {
    deslizable?.close();
    const alerta = await this.alertCtrl.create({
      header: 'Editar contacto',
      inputs: [
        { name: 'nombre', type: 'text', value: c.nombre, placeholder: 'Nombre' },
        { name: 'telefono', type: 'tel', value: c.telefono, placeholder: 'Teléfono' },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (d: { nombre: string; telefono: string }) => {
            c.nombre = d.nombre?.trim() || c.nombre;
            c.telefono = d.telefono?.trim() || c.telefono;
            this.cdr.markForCheck();
          },
        },
      ],
    });
    await alerta.present();
  }

  async eliminar(c: Contacto) {
    const posicion = this.datos.contactos.indexOf(c);
    if (posicion < 0) return;
    this.datos.contactos.splice(posicion, 1);
    this.cdr.markForCheck();
    const toast = await this.toastCtrl.create({
      message: `${c.nombre} ya no recibirá tus alertas`,
      duration: 3000,
      buttons: [{ text: 'Deshacer', handler: () => { this.datos.contactos.splice(posicion, 0, c); this.cdr.markForCheck(); } }],
    });
    await toast.present();
  }

  /** GESTO 4: long-press sobre un contacto. */
  async menuContextual(c: Contacto) {
    const hoja = await this.actionSheetCtrl.create({
      header: c.nombre,
      subHeader: c.telefono,
      buttons: [
        { text: 'Llamar', icon: 'call', handler: () => { window.open(`tel:${c.telefono}`, '_system'); } },
        { text: 'Enviar mensaje de prueba', icon: 'chatbubble-ellipses-outline', handler: () => this.avisar(`Mensaje de prueba enviado a ${c.nombre}`) },
        { text: 'Editar', icon: 'create', handler: () => { this.editar(c); } },
        { text: 'Eliminar', icon: 'trash', role: 'destructive', handler: () => { this.eliminar(c); } },
        { text: 'Cancelar', icon: 'close', role: 'cancel' },
      ],
    });
    await hoja.present();
  }

  private async avisar(mensaje: string) {
    const toast = await this.toastCtrl.create({ message: mensaje, duration: 1800, position: 'top' });
    await toast.present();
  }
}
