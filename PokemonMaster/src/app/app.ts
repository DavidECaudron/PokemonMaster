import { DecimalPipe } from '@angular/common';
import { afterNextRender, Component, computed, ElementRef, inject, Injector, signal, viewChild } from '@angular/core';
import { CollectedCard, Pack as PackData, packs, pullCards, TradingCard } from './components/catalogue.component/catalogue';
import { cardValue } from './components/catalogue.component/rarity';
import { Inventory } from './pages/inventory.page/inventory';
import { Pack } from './components/pack.component/pack';
import { PackArt } from './components/pack.component/pack-art';
import { PackShuffle } from './components/pack.component/pack-shuffle';
import { ShopIcon } from './shop-icon';

@Component({
  imports: [DecimalPipe, Inventory, Pack, PackArt, PackShuffle, ShopIcon],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly featured = packs[0];
  protected readonly balance = signal(2500);
  protected readonly inventory = signal<CollectedCard[]>([]);
  protected readonly view = signal<'shop' | 'inventory'>('shop');
  protected readonly filters = ['All packs', 'Scarlet & Violet', 'Sword & Shield'] as const;
  protected readonly filter = signal<(typeof this.filters)[number]>('All packs');
  protected readonly visiblePacks = computed(() =>
    packs.filter(pack => this.filter() === 'All packs' || pack.era === this.filter()),
  );
  protected readonly selected = signal<PackData | null>(null);
  protected readonly drawn = signal<TradingCard[]>([]);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('opening');
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly shuffle = viewChild(PackShuffle);
  private readonly injector = inject(Injector);

  protected switchView(view: 'shop' | 'inventory'): void {
    if (view === this.view()) return;
    this.view.set(view);
    this.main().nativeElement.focus();
  }

  protected selectPack(pack: PackData): void {
    this.selected.set(pack);
    this.drawn.set([]);
    this.error.set('');
    this.dialog().nativeElement.showModal();
  }

  protected closeOpening(): void {
    if (!this.busy()) this.dialog().nativeElement.close();
  }

  protected cancelOpening(event: Event): void {
    if (this.busy()) event.preventDefault();
  }

  protected addCredits(amount: number): void {
    this.balance.update(currentBalance => currentBalance + amount);
  }

  protected async openPack(): Promise<void> {
    const pack = this.selected();
    if (!pack || this.busy() || this.drawn().length || this.balance() < pack.price) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const cards = await pullCards(pack);
      this.balance.update(balance => balance - pack.price);
      this.inventory.update(inventory => {
        const updated = new Map(inventory.map(card => [card.id, card]));
        for (const card of cards) {
          updated.set(card.id, { ...card, quantity: (updated.get(card.id)?.quantity ?? 0) + 1 });
        }
        return [...updated.values()];
      });
      this.drawn.set(cards);
      afterNextRender(() => this.shuffle()?.focusHeading(), { injector: this.injector });
    } catch {
      this.error.set('Could not load cards from TCGdex. No credits were spent. Try again.');
    } finally {
      this.busy.set(false);
    }
  }

  protected sellCard(id: string): void {
    const card = this.inventory().find(item => item.id === id);
    if (!card) return;
    this.balance.update(balance => balance + cardValue(card));
    this.inventory.update(inventory => card.quantity > 1
      ? inventory.map(item => item.id === id ? { ...item, quantity: item.quantity - 1 } : item)
      : inventory.filter(item => item.id !== id));
  }

  protected showCollection(): void {
    this.closeOpening();
    this.switchView('inventory');
  }
}
