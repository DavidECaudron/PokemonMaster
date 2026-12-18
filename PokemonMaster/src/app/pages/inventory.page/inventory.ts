import { DecimalPipe } from '@angular/common';
import { afterNextRender, Component, computed, ElementRef, inject, Injector, input, output, signal, viewChild } from '@angular/core';
import { Card } from '../../components/card.component/card.component';
import { CollectedCard } from '../../components/catalogue.component/catalogue';
import { cardValue, rarityLabel } from '../../components/catalogue.component/rarity';
import { ShopIcon } from '../../shop-icon';

@Component({
  selector: 'app-inventory',
  imports: [Card, DecimalPipe, ShopIcon],
  template: `
    <section aria-labelledby="collection-title" class="min-h-[55vh] py-10 sm:py-14">
      <p class="text-sm font-extrabold tracking-[.13em] text-[#925024] uppercase">Your binder</p>
      <h1 #heading tabindex="-1" id="collection-title" class="mt-1 font-display text-6xl leading-none font-extrabold uppercase">My collection</h1>
      <p class="mt-3 text-[#63564c]">{{ cards().length }} unique · {{ total() }} total {{ total() === 1 ? 'card' : 'cards' }}</p>
      @if (cards().length) {
        <div class="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          @for (card of cards(); track card.id) {
            <button type="button" aria-haspopup="dialog" (click)="open(card, $event)"
              [attr.aria-label]="'View ' + card.name + (card.quantity > 1 ? ', ' + card.quantity + ' owned' : '')"
              class="block rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#26211e] motion-safe:transition-transform motion-safe:hover:-translate-y-1">
              <app-card class="block h-full" [card]="card" [quantity]="card.quantity" />
            </button>
          }
        </div>
      } @else {
        <div class="mt-7 grid justify-items-center gap-3 rounded-2xl border border-dashed border-[#b4a694] bg-[#fffdf7] px-5 py-12 text-center">
          <span class="grid size-12 place-items-center rounded-xl bg-[#ffe5b7]"><app-shop-icon name="cards" /></span>
          <h2 class="font-display text-3xl font-extrabold uppercase">An empty binder</h2>
          <p class="text-[#63564c]">Open your first pack to start collecting.</p>
          <button type="button" class="mt-2 min-h-11 rounded-lg bg-[#26211e] px-4 font-bold text-white hover:bg-[#47352b]" (click)="browse.emit()">Browse packs</button>
        </div>
      }

      <dialog #viewer aria-labelledby="viewer-title" (close)="onClosed()" (keydown)="onKey($event)"
        class="inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-auto bg-[#1c1411]/55 text-[#f8f2e7] backdrop-blur-md backdrop:bg-transparent">
        @if (selected(); as card) {
          <div class="relative grid min-h-full place-items-center px-4 py-16" (click)="onBackdropClick($event)">
            <button type="button" aria-label="Close card view" (click)="close()"
              class="absolute top-4 right-4 grid size-11 place-items-center rounded-full border border-white/20 bg-[#171717] text-[#ededed] hover:bg-[#303030] focus-visible:outline-2 focus-visible:outline-white sm:top-6 sm:right-6">
              <app-shop-icon name="close" />
            </button>

            <div class="flex flex-col items-center gap-6 md:flex-row md:gap-12">
              <div class="w-[min(72vw,calc(52dvh*.714))] max-w-[380px] drop-shadow-[0_24px_40px_rgba(0,0,0,.55)]">
                <app-card [card]="card" [artworkOnly]="true" />
              </div>

              <div class="grid w-full max-w-sm justify-items-center gap-4 text-center md:justify-items-start md:text-left">
                <div>
                  <p class="font-bold text-[#ffce1f]">{{ rarityLabel(card.rarity) }}</p>
                  <h2 id="viewer-title" class="mt-1 font-display text-5xl leading-none font-extrabold uppercase">{{ card.name }}</h2>
                  <p class="mt-2 text-[#d9cfc2]">{{ card.set }}</p>
                </div>

                <dl class="grid grid-cols-2 gap-x-8 gap-y-1 text-sm">
                  <dt class="text-[#d9cfc2]">Owned</dt>
                  <dd class="font-bold">{{ card.quantity }}</dd>
                  <dt class="text-[#d9cfc2]">Sell value</dt>
                  <dd class="font-bold">{{ value() | number }} credits</dd>
                </dl>

                <button type="button" (click)="sellSelected()"
                  class="inline-flex min-h-12 items-center gap-2.5 rounded-lg bg-[#ffce1f] px-5 font-extrabold text-[#26211e] hover:bg-[#ffe27a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  <app-shop-icon name="coin" />
                  {{ card.quantity > 1 ? 'Sell one copy' : 'Sell card' }} for {{ value() | number }}
                </button>

                <div class="flex gap-2">
                  <button type="button" (click)="step(-1)" [disabled]="cards().length < 2"
                    class="min-h-11 rounded-lg border border-white/25 px-4 font-bold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40">
                    <span aria-hidden="true">‹</span> Previous
                  </button>
                  <button type="button" (click)="step(1)" [disabled]="cards().length < 2"
                    class="min-h-11 rounded-lg border border-white/25 px-4 font-bold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40">
                    Next <span aria-hidden="true">›</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        }
      </dialog>
    </section>
  `,
})
export class Inventory {
  readonly cards = input.required<CollectedCard[]>();
  readonly browse = output<void>();
  /** Emits the id of a card when one copy is sold. The parent updates credits and the collection. */
  readonly sold = output<string>();

  protected readonly total = computed(() => this.cards().reduce((sum, card) => sum + card.quantity, 0));
  protected readonly selectedId = signal<string | null>(null);
  protected readonly selected = computed(() => this.cards().find(card => card.id === this.selectedId()) ?? null);
  protected readonly value = computed(() => {
    const card = this.selected();
    return card ? cardValue(card) : 0;
  });
  protected readonly rarityLabel = rarityLabel;

  private readonly viewer = viewChild.required<ElementRef<HTMLDialogElement>>('viewer');
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private readonly injector = inject(Injector);
  private opener: HTMLElement | null = null;

  protected open(card: CollectedCard, event: Event): void {
    this.opener = event.currentTarget as HTMLElement;
    this.selectedId.set(card.id);
    // Wait for the dialog content to render so focus lands on the first button inside it.
    afterNextRender(() => {
      const dialog = this.viewer().nativeElement;
      if (!dialog.open) dialog.showModal();
    }, { injector: this.injector });
  }

  protected close(): void {
    this.viewer().nativeElement.close();
  }

  protected onClosed(): void {
    this.selectedId.set(null);
    const opener = this.opener;
    this.opener = null;
    // If the card that opened the viewer was sold out, its button is gone, so move focus somewhere sensible.
    afterNextRender(() => {
      if (!opener?.isConnected) this.heading().nativeElement.focus();
    }, { injector: this.injector });
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.close();
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    this.step(event.key === 'ArrowRight' ? 1 : -1);
  }

  protected step(delta: number): void {
    const list = this.cards();
    const index = list.findIndex(card => card.id === this.selectedId());
    if (index < 0 || list.length < 2) return;
    this.selectedId.set(list[(index + delta + list.length) % list.length].id);
  }

  protected sellSelected(): void {
    const card = this.selected();
    if (!card) return;
    if (card.quantity === 1) {
      // The last copy is about to disappear, so show a neighbouring card or close the viewer.
      const list = this.cards();
      const index = list.findIndex(item => item.id === card.id);
      const next = list[index + 1] ?? list[index - 1];
      if (next) this.selectedId.set(next.id);
      else this.close();
    }
    this.sold.emit(card.id);
  }
}
