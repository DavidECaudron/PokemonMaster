import { NgOptimizedImage } from '@angular/common';
import { Component, input, signal } from '@angular/core';
import { TradingCard } from '../catalogue.component/catalogue';
import { ShopIcon } from '../../shop-icon';

@Component({
  selector: 'app-card',
  imports: [NgOptimizedImage, ShopIcon],
  template: `
    <figure class="relative h-full" [class]="artworkOnly() ? '' : 'rounded-xl border border-[#e0d9cc] bg-[#fffdf7] p-2'">
      <div class="relative grid aspect-[2.5/3.5] place-items-center overflow-hidden rounded-lg bg-[#eee5d8] text-[#63564c]">
        @if (card().image && !failed()) {
          <img [ngSrc]="card().image + '/high.webp'" fill [alt]="card().name + ' trading card'" (error)="failed.set(true)" class="object-contain" />
        } @else {
          <div class="grid justify-items-center gap-2 p-2 text-center text-sm"><app-shop-icon name="cards" /> Image unavailable</div>
        }
      </div>
      @if (quantity() > 1) {
        <span class="absolute top-4 right-4 rounded-full bg-[#26211e] px-2 py-1 text-xs font-bold text-white">×{{ quantity() }}</span>
      }
      @if (!artworkOnly()) {
        <figcaption class="px-1 pt-2">
          <p class="text-sm leading-tight font-bold">{{ card().name }}</p>
          <p class="mt-1 text-sm text-[#63564c]">{{ card().set }}</p>
        </figcaption>
      }
    </figure>
  `,
})
export class Card {
  readonly card = input.required<TradingCard>();
  readonly quantity = input(1);
  readonly artworkOnly = input(false);
  protected readonly failed = signal(false);
}
