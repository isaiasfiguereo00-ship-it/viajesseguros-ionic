import { Directive, ElementRef, EventEmitter, HostListener, Input, OnDestroy, Output } from '@angular/core';

/**
 * GESTO 4: LONG-PRESS (mantener presionado) para abrir un menú contextual.
 *
 * Uso en HTML:  <ion-item appLongPress (longPress)="abrirMenu(item)"> ... </ion-item>
 *
 * Diferencia con un tap: el tap es tocar y soltar enseguida; el long-press exige
 * mantener el dedo quieto más de 600 ms. Si el dedo se mueve más de 10 px se cancela,
 * así no choca con el swipe de ion-item-sliding ni con el scroll de la lista.
 *
 * Se hizo con eventos "pointer" (sirven para dedo y mouse) en vez de GestureController,
 * porque un gesto de GestureController con threshold 0 captura el toque al instante y
 * bloquea el swipe de ion-item-sliding que está en la misma fila.
 */
@Directive({
  selector: '[appLongPress]',
  standalone: true,
})
export class LongPressDirective implements OnDestroy {
  /** Milisegundos que hay que mantener presionado. */
  @Input() duracionPress = 600;
  @Output() longPress = new EventEmitter<void>();

  private temporizador?: ReturnType<typeof setTimeout>;
  private inicioX = 0;
  private inicioY = 0;
  private disparado = false;

  constructor(private el: ElementRef<HTMLElement>) {}

  @HostListener('pointerdown', ['$event'])
  alPresionar(ev: PointerEvent) {
    this.disparado = false;
    this.inicioX = ev.clientX;
    this.inicioY = ev.clientY;
    this.el.nativeElement.classList.add('presionando');

    this.temporizador = setTimeout(() => {
      this.disparado = true;
      this.el.nativeElement.classList.remove('presionando');
      // Vibración corta como respuesta táctil (si el dispositivo lo permite)
      if ('vibrate' in navigator) {
        navigator.vibrate(40);
      }
      this.longPress.emit();
    }, this.duracionPress);
  }

  @HostListener('pointermove', ['$event'])
  alMover(ev: PointerEvent) {
    const movio = Math.abs(ev.clientX - this.inicioX) > 10 || Math.abs(ev.clientY - this.inicioY) > 10;
    if (movio) {
      this.cancelar(); // fue un swipe o un scroll, no un long-press
    }
  }

  @HostListener('pointerup')
  @HostListener('pointercancel')
  @HostListener('pointerleave')
  alSoltar() {
    this.cancelar();
  }

  /** Si hubo long-press, se evita que además se dispare el click normal. */
  @HostListener('click', ['$event'])
  alClick(ev: Event) {
    if (this.disparado) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      this.disparado = false;
    }
  }

  /** Evita el menú del navegador (clic derecho / mantener en Android). */
  @HostListener('contextmenu', ['$event'])
  alContextMenu(ev: Event) {
    ev.preventDefault();
  }

  private cancelar() {
    clearTimeout(this.temporizador);
    this.el.nativeElement.classList.remove('presionando');
  }

  ngOnDestroy() {
    this.cancelar();
  }
}
