import { Component, computed, input, output } from '@angular/core';
import { Card } from '../../components/card.component/card.component';
import { CollectedCard } from '../../components/catalogue.component/catalogue';
import { ShopIcon } from '../../shop-icon';

@Component({
  selector: 'app-inventory',
  imports: [Card, ShopIcon],
  template: `
    <section aria-labelledby="collection-title" class="min-h-[55vh] py-10 sm:py-14">
      <p class="text-sm font-extrabold tracking-[.13em] text-[#925024] uppercase">Your binder</p>
      <h1 id="collection-title" class="mt-1 font-display text-6xl leading-none font-extrabold uppercase">My collection</h1>
      <p class="mt-3 text-[#63564c]">{{ cards().length }} unique · {{ total() }} total {{ total() === 1 ? 'card' : 'cards' }}</p>
      @if (cards().length) {
        <div class="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          @for (card of cards(); track card.id) {
            <app-card [card]="card" [quantity]="card.quantity" />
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
    </section>
  `,
})
export class Inventory {
  readonly cards = input.required<CollectedCard[]>();
  readonly browse = output<void>();
  protected readonly total = computed(() => this.cards().reduce((sum, card) => sum + card.quantity, 0));
}
