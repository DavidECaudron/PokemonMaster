import { Component, input } from '@angular/core';

@Component({
  selector: 'app-shop-icon',
  host: { class: 'inline-flex shrink-0 items-center justify-center', 'aria-hidden': 'true' },
  template: `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      @switch (name()) {
        @case ('bolt') { <path fill="currentColor" stroke="none" d="M13.7 2 4.5 13.4h6.2L9.6 22l9.9-12.2h-6.4z"/> }
        @case ('coin') { <circle cx="12" cy="12" r="9"/><path d="m13 7-4 6h3l-1 4 4-6h-3z" fill="currentColor" stroke="none"/> }
        @case ('cards') { <rect x="8" y="3" width="12" height="16" rx="2"/><path d="M5 7H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h10"/><path d="m14 7 1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="currentColor" stroke="none"/> }
        @case ('arrow') { <path d="M4 12h15m-6-6 6 6-6 6"/> }
        @case ('down') { <path d="M12 5v14m-6-6 6 6 6-6"/> }
        @case ('close') { <path d="m6 6 12 12M18 6 6 18"/> }
        @case ('spark') { <path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z" fill="currentColor" stroke="none"/> }
      }
    </svg>
  `,
})
export class ShopIcon {
  readonly name = input.required<string>();
}
