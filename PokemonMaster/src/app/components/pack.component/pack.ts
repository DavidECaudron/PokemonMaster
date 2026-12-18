import { DecimalPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { Pack as PackData } from '../catalogue.component/catalogue';
import { PackArt } from './pack-art';
import { ShopIcon } from '../../shop-icon';

@Component({
  selector: 'app-pack',
  imports: [DecimalPipe, PackArt, ShopIcon],
  template: `
    <article class="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e0d9cc] bg-[#fffdf7] transition-colors hover:border-[#9d8b75]">
      <div class="relative grid h-44 place-items-center overflow-hidden border-b border-[#27201c]/10 lg:h-49" [style.backgroundColor]="pack().paper">
        <div class="absolute inset-0 bg-[radial-gradient(#38201d29_1px,transparent_1px)] [background-size:9px_9px]"></div>
        <div class="absolute size-37 rounded-full border border-[#32221d]/20"></div>
        <div class="absolute size-45 rounded-full border border-[#32221d]/12"></div>
        <span class="absolute top-3 left-3 rounded-md border border-[#362820]/20 bg-[#fffdf7] px-2 py-1 font-mono text-xs font-bold">{{ pack().code }}</span>
        <app-pack-art [pack]="pack()" class="relative w-22 rotate-[-8deg] motion-safe:transition-transform motion-safe:group-hover:rotate-[-2deg] lg:w-24" />
        <span class="absolute right-[16%] bottom-[20%] text-[#3a2a22]/70"><app-shop-icon name="spark" /></span>
      </div>
      <div class="flex flex-1 flex-col p-4">
        <p class="text-sm font-semibold text-[#63564c]">{{ pack().era }}</p>
        <h3 class="mt-0.5 font-display text-[1.65rem] leading-none font-extrabold uppercase">{{ pack().name }}</h3>
        <p class="mt-2 mb-4 text-sm text-[#63564c]">5 cards per pack</p>
        <button type="button" (click)="choose.emit()" [attr.aria-label]="'Buy and open ' + pack().name + ' for ' + pack().price + ' credits'"
          class="mt-auto flex min-h-11 w-full items-center justify-between gap-2 rounded-lg bg-[#26211e] px-3 text-sm font-bold text-[#fffaf0] hover:bg-[#47352b]">
          <span>Buy &amp; open</span>
          <span class="flex items-center gap-1.5 text-[#ffcd68]"><app-shop-icon name="coin" /> {{ pack().price | number }}</span>
        </button>
      </div>
    </article>
  `,
})
export class Pack {
  readonly pack = input.required<PackData>();
  readonly choose = output<void>();
}
