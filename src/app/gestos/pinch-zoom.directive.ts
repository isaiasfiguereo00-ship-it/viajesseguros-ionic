import {
  AfterViewInit, Directive, ElementRef, EventEmitter, Input, OnDestroy, Output,
} from '@angular/core';
import { GestureController } from '@ionic/angular';
import type { Gesture } from '@ionic/core';

/**
 * GESTO 3: PINCH / ZOOM sobre la imagen del mapa.
 *
 * Uso en HTML:
 *   <div class="mapa" appPinchZoom (zoomCambio)="zoom = $event">
 *     <img src="assets/img/mapa.svg" />
 *   </div>
 *
 * - Pinch con 2 dedos: acerca o aleja el mapa (de 1x a 4x).
 * - Arrastrar con 1 dedo cuando hay zoom: mueve el mapa (pan). Este pan se hizo con
 *   GestureController de Ionic: gestureCtrl.create({...}) y luego gesture.enable().
 * - Doble toque: vuelve a 1x.
 * - En el navegador de la PC: la rueda del mouse sobre el mapa hace zoom (para probar).
 *
 * El pinch se lee con eventos táctiles de 2 dedos (distancia entre los dedos), porque el
 * GestureDetail de Ionic solo trae deltaX/deltaY y no trae la escala del pellizco.
 */
@Directive({
  selector: '[appPinchZoom]',
  standalone: true,
})
export class PinchZoomDirective implements AfterViewInit, OnDestroy {
  @Input() zoomMaximo = 4;
  @Output() zoomCambio = new EventEmitter<number>();

  private escala = 1;
  private x = 0;
  private y = 0;

  private pellizcando = false;
  private distanciaInicial = 0;
  private escalaInicial = 1;
  private ultimoToque = 0;

  private panX0 = 0;
  private panY0 = 0;
  private gestoPan?: Gesture;

  constructor(private el: ElementRef<HTMLElement>, private gestureCtrl: GestureController) {}

  private get host(): HTMLElement {
    return this.el.nativeElement;
  }

  /** Elemento que se agranda: la primera imagen dentro del contenedor. */
  private get objetivo(): HTMLElement {
    return (this.host.querySelector('img') as HTMLElement) ?? this.host;
  }

  ngAfterViewInit() {
    this.host.style.overflow = 'hidden';
    this.host.style.touchAction = 'pan-x pan-y';
    this.objetivo.style.transformOrigin = 'center center';
    this.objetivo.style.willChange = 'transform';

    this.host.addEventListener('touchstart', this.alTocar, { passive: false });
    this.host.addEventListener('touchmove', this.alMover, { passive: false });
    this.host.addEventListener('touchend', this.alSoltar);
    this.host.addEventListener('wheel', this.alRueda, { passive: false });
    this.host.addEventListener('dblclick', this.reiniciar);

    // Pan (arrastrar el mapa con zoom) usando el GestureController de Ionic
    this.gestoPan = this.gestureCtrl.create(
      {
        el: this.host,
        gestureName: 'mapa-pan',
        threshold: 5,
        canStart: () => this.escala > 1 && !this.pellizcando,
        onStart: () => {
          this.panX0 = this.x;
          this.panY0 = this.y;
        },
        onMove: (ev) => {
          this.x = this.panX0 + ev.deltaX;
          this.y = this.panY0 + ev.deltaY;
          this.aplicar(false);
        },
      },
      true,
    );
    this.gestoPan.enable();
  }

  // ---------- Pinch con dos dedos ----------
  private alTocar = (ev: TouchEvent) => {
    if (ev.touches.length === 2) {
      this.pellizcando = true;
      this.distanciaInicial = this.distancia(ev.touches[0], ev.touches[1]);
      this.escalaInicial = this.escala;
      ev.preventDefault();
    }
  };

  private alMover = (ev: TouchEvent) => {
    if (this.pellizcando && ev.touches.length === 2) {
      ev.preventDefault(); // que el navegador no haga su propio zoom
      const factor = this.distancia(ev.touches[0], ev.touches[1]) / this.distanciaInicial;
      this.escala = this.limitar(this.escalaInicial * factor, 1, this.zoomMaximo);
      this.aplicar(false);
    }
  };

  private alSoltar = (ev: TouchEvent) => {
    if (ev.touches.length < 2) {
      this.pellizcando = false;
    }
    // Doble toque con un dedo = volver a 1x
    if (ev.touches.length === 0 && ev.changedTouches.length === 1) {
      const ahora = Date.now();
      if (ahora - this.ultimoToque < 300) {
        this.reiniciar();
      }
      this.ultimoToque = ahora;
    }
  };

  // ---------- Rueda del mouse (para probar en la PC) ----------
  private alRueda = (ev: WheelEvent) => {
    ev.preventDefault();
    const paso = ev.deltaY < 0 ? 0.25 : -0.25;
    this.escala = this.limitar(this.escala + paso, 1, this.zoomMaximo);
    this.aplicar(true);
  };

  reiniciar = () => {
    this.escala = 1;
    this.x = 0;
    this.y = 0;
    this.aplicar(true);
  };

  private aplicar(conAnimacion: boolean) {
    // Que el mapa no se salga de su cuadro al moverlo
    const maxX = ((this.escala - 1) * this.host.clientWidth) / 2;
    const maxY = ((this.escala - 1) * this.host.clientHeight) / 2;
    this.x = this.limitar(this.x, -maxX, maxX);
    this.y = this.limitar(this.y, -maxY, maxY);

    const img = this.objetivo;
    img.style.transition = conAnimacion ? 'transform 200ms ease-out' : 'none';
    img.style.transform = `translate(${this.x}px, ${this.y}px) scale(${this.escala})`;

    // Con zoom, el dedo mueve el mapa; sin zoom, el dedo hace scroll de la página
    this.host.style.touchAction = this.escala > 1 ? 'none' : 'pan-x pan-y';
    this.zoomCambio.emit(Math.round(this.escala * 10) / 10);
  }

  private distancia(a: Touch, b: Touch): number {
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  }

  private limitar(valor: number, min: number, max: number): number {
    return Math.min(Math.max(valor, min), max);
  }

  ngOnDestroy() {
    this.gestoPan?.destroy();
    this.host.removeEventListener('touchstart', this.alTocar);
    this.host.removeEventListener('touchmove', this.alMover);
    this.host.removeEventListener('touchend', this.alSoltar);
    this.host.removeEventListener('wheel', this.alRueda);
    this.host.removeEventListener('dblclick', this.reiniciar);
  }
}
