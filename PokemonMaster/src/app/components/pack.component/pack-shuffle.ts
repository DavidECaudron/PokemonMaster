import { Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { Card } from '../card.component/card.component';
import { TradingCard } from '../catalogue.component/catalogue';

const base = '/assets/riff-28/';
const light = {
  inner: '7de3b5f2ac1c59a5.svg', outer: '61125a26c655ec3f.svg',
  button: 'd22788e46a591080.svg', arrow: '6428a6706ec441c3.svg',
};
const dark = {
  inner: 'e2a61384ebec9859.svg', outer: 'ccb3e761e8114c46.svg',
  button: 'bafad381273d6eae.svg', arrow: 'ca4585b97e9ba054.svg',
};
const faces = [
  { start: '#8b6cf0', end: '#5b3fd0', ink: '#ededed', assets: light },
  { start: '#ffce1f', end: '#f5a524', ink: '#0a0a0a', assets: dark },
  { start: '#3ddc84', end: '#9cc2ff', ink: '#0a0a0a', assets: dark },
  { start: '#b9a6ff', end: '#8b6cf0', ink: '#0a0a0a', assets: dark },
  { start: '#ffe27a', end: '#b9a6ff', ink: '#0a0a0a', assets: dark },
];
const depth = [
  { y: '0%', turn: '0deg', scale: 1, blur: '0px', tint: 0.01, opacity: 1 },
  { y: '-8%', turn: '-1.6deg', scale: 0.93, blur: '0px', tint: 0.12, opacity: 1 },
  { y: '-14.67%', turn: '2.2deg', scale: 0.86, blur: '1.5px', tint: 0.24, opacity: 1 },
  { y: '-20.89%', turn: '-2.4deg', scale: 0.79, blur: '3px', tint: 0.36, opacity: 1 },
  { y: '-26.67%', turn: '2.8deg', scale: 0.72, blur: '5px', tint: 0.5, opacity: 0.55 },
];

@Component({
  selector: 'app-pack-shuffle',
  imports: [Card],
  templateUrl: './pack-shuffle.html',
})
export class PackShuffle {
  readonly cards = input.required<TradingCard[]>();
  readonly collection = output<void>();
  protected readonly index = signal(0);
  protected readonly outgoing = signal(-1);
  protected readonly last = computed(() => this.index() === this.cards().length - 1);
  protected readonly activeCard = computed(() => this.cards()[this.index()]);
  protected readonly slides = computed(() => this.cards().map((card, index) => ({
    card,
    number: `${index + 1}`.padStart(2, '0'),
    face: faces[index % faces.length],
    pose: depth[Math.min(Math.abs(index - this.index()), depth.length - 1)],
  })));
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private swipeStart: { x: number; y: number; id: number } | null = null;

  focusHeading(): void {
    this.heading().nativeElement.focus();
  }

  protected artwork(file: string): string {
    return `url("${base}${file}")`;
  }

  protected select(index: number): void {
    if (index === this.index() || index < 0 || index >= this.cards().length) return;
    this.outgoing.set(this.index());
    this.index.set(index);
  }

  protected advance(): void {
    if (this.last()) this.collection.emit();
    else this.select(this.index() + 1);
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    this.select(this.index() + (event.key === 'ArrowRight' ? 1 : -1));
  }

  protected startSwipe(event: PointerEvent): void {
    if (!event.isPrimary || event.button !== 0 || (event.target instanceof Element && event.target.closest('button'))) return;
    this.swipeStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
  }

  protected endSwipe(event: PointerEvent): void {
    const start = this.swipeStart;
    this.swipeStart = null;
    if (!start || start.id !== event.pointerId) return;
    const x = event.clientX - start.x;
    if (Math.abs(x) >= 42 && Math.abs(x) > Math.abs(event.clientY - start.y) * 1.4) {
      this.select(this.index() + (x < 0 ? 1 : -1));
    }
  }

  protected cancelSwipe(): void {
    this.swipeStart = null;
  }
}
