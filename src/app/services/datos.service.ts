import { Injectable } from '@angular/core';

export interface Destino {
  id: number;
  nombre: string;
  direccion: string;
  precio: number;
}

export interface Viaje {
  id: number;
  destino: string;
  fecha: string;
  chofer: string;
  vehiculo: 'Carro' | 'Moto';
  monto: number;
  estrellas: number;
}

export interface Contacto {
  id: number;
  nombre: string;
  relacion: string;
  telefono: string;
  avisoAutomatico: boolean;
}

/** Datos de prueba de ViajesSeguros (sin servidor, para la práctica). */
@Injectable({ providedIn: 'root' })
export class DatosService {
  destinos: Destino[] = [
    { id: 1, nombre: 'UAPA Santiago', direccion: 'Av. Hispanoamericana, Santiago', precio: 250 },
    { id: 2, nombre: 'Monumento a los Héroes', direccion: 'Av. Monumental, Santiago', precio: 180 },
    { id: 3, nombre: 'Aeropuerto Cibao (STI)', direccion: 'Autopista Duarte, Santiago', precio: 650 },
    { id: 4, nombre: 'Plaza Bella Terra', direccion: 'Av. Juan Pablo Duarte, Santiago', precio: 220 },
  ];

  viajes: Viaje[] = [
    { id: 101, destino: 'UAPA Santiago', fecha: 'Hoy, 8:15 a. m.', chofer: 'Carlos M.', vehiculo: 'Carro', monto: 250, estrellas: 5 },
    { id: 102, destino: 'Plaza Bella Terra', fecha: 'Ayer, 6:40 p. m.', chofer: 'Luis R.', vehiculo: 'Moto', monto: 140, estrellas: 4 },
    { id: 103, destino: 'Aeropuerto Cibao (STI)', fecha: '20 nov., 4:05 a. m.', chofer: 'María P.', vehiculo: 'Carro', monto: 650, estrellas: 5 },
    { id: 104, destino: 'Monumento a los Héroes', fecha: '18 nov., 9:30 p. m.', chofer: 'José A.', vehiculo: 'Carro', monto: 180, estrellas: 4 },
    { id: 105, destino: 'Hospital Metropolitano', fecha: '15 nov., 11:10 a. m.', chofer: 'Pedro G.', vehiculo: 'Moto', monto: 120, estrellas: 5 },
  ];

  contactos: Contacto[] = [
    { id: 1, nombre: 'Mamá', relacion: 'Familia', telefono: '809-555-0101', avisoAutomatico: true },
    { id: 2, nombre: 'Laura Gómez', relacion: 'Amiga', telefono: '829-555-0202', avisoAutomatico: true },
    { id: 3, nombre: 'Rafael Peña', relacion: 'Hermano', telefono: '849-555-0303', avisoAutomatico: false },
  ];

  private siguienteId = 1000;

  nuevoId(): number {
    return this.siguienteId++;
  }
}
