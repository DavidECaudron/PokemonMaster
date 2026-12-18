import { NgOptimizedImage } from '@angular/common';
import { Component, input, signal } from '@angular/core';
import { Pack } from '../catalogue.component/catalogue';

@Component({
  selector: 'app-pack-art',
  imports: [NgOptimizedImage],
  host: { class: 'block [container-type:inline-size]' },
  template: `
    <div class="relative isolate aspect-[.66] w-full overflow-hidden rounded-[3%] border-2 border-[#231b17] shadow-[5px_8px_0_#231b17,10px_16px_23px_#341c3238]"
      [style.background]="'linear-gradient(155deg, ' + pack().dark + ', ' + pack().color + ' 57%, ' + pack().dark + ')'" aria-hidden="true">
      <div class="absolute inset-x-0 top-0 h-[7%] border-b border-black/70 bg-[repeating-linear-gradient(90deg,#ffffff45_0_1px,transparent_1px_4px),linear-gradient(#ffffff65,#17141544)]"></div>
      <div class="absolute inset-x-0 bottom-0 h-[7%] border-t border-black/70 bg-[repeating-linear-gradient(90deg,#ffffff45_0_1px,transparent_1px_4px),linear-gradient(#17141544,#ffffff65)]"></div>
      <svg class="absolute inset-x-0 top-[18%] h-[64%] w-full text-white/75" viewBox="0 0 120 120" fill="none">
        <circle cx="60" cy="60" r="38" stroke="currentColor" stroke-width="1"/>
        <circle cx="60" cy="60" r="49" stroke="currentColor" stroke-dasharray="2 3"/>
        <path d="M0 96 111 0M9 120 120 26M0 53 61 0M51 120l69-61M60 11v98M11 60h98" stroke="currentColor" stroke-width=".7"/>
        <path fill="currentColor" d="M23 20l2 6 6 2-6 2-2 6-2-6-6-2 6-2Zm71 66 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>
      </svg>
      <div class="absolute inset-x-0 top-[9%] z-10 text-center font-display leading-none font-extrabold text-[#ffdd4a] uppercase [-webkit-text-stroke:1px_#25275e] [paint-order:stroke_fill] [text-shadow:1px_2px_#25275e] [font-size:clamp(15px,19cqw,34px)]">Pokémon</div>
      @if (!artError()) {
        <img [ngSrc]="'/pokemon/' + pack().pokemon + '.png'" width="475" height="475" alt="" [priority]="priority()" (error)="artError.set(true)"
          class="absolute inset-x-[2%] top-[19%] w-[96%] drop-shadow-[2px_4px_3px_#301c4d65]" />
      } @else {
        <svg class="absolute inset-x-[20%] top-[29%] w-[60%] text-white" viewBox="0 0 100 100" fill="none">
          <circle cx="50" cy="50" r="42" stroke="currentColor" stroke-width="5"/><path d="M8 50h84" stroke="currentColor" stroke-width="5"/><circle cx="50" cy="50" r="12" fill="#27201c" stroke="currentColor" stroke-width="5"/>
        </svg>
      }
      <div class="absolute inset-x-[4%] bottom-[11%] bg-[#201b24] px-1 py-1 text-center font-display leading-[.88] font-bold text-white uppercase [font-size:clamp(12px,17cqw,32px)]">{{ pack().name }}</div>
    </div>
  `,
})
export class PackArt {
  readonly pack = input.required<Pack>();
  readonly priority = input(false);
  protected readonly artError = signal(false);
}
