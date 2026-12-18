import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('renders the pack shop and filters the packs by series', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('next pull.');
    expect(compiled.querySelectorAll('app-pack')).toHaveLength(4);
    const filter = [...compiled.querySelectorAll('button')].find(button => button.textContent?.trim() === 'Sword & Shield');
    filter?.click();
    await fixture.whenStable();
    expect(compiled.querySelectorAll('app-pack')).toHaveLength(1);
    expect(compiled.querySelector('app-pack h3')?.textContent).toBe('Silver Tempest');
  });

  it('opens the empty collection view', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    [...compiled.querySelectorAll<HTMLButtonElement>('nav button')].find(button => button.textContent?.includes('My collection'))?.click();
    await fixture.whenStable();
    expect(compiled.querySelector('h1')?.textContent).toBe('My collection');
    expect(compiled.querySelector('app-inventory h2')?.textContent).toBe('An empty binder');
  });

  it('charges only after a successful pull and adds the cards to the collection', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const dialog = compiled.querySelector('dialog')!;
    dialog.showModal = () => { dialog.open = true; };
    dialog.close = () => { dialog.open = false; };
    const cards = Array.from({ length: 5 }, (_, index) => ({
      id: `sv08-${index}`,
      name: `Card ${index}`,
      image: `https://assets.tcgdex.net/en/sv/sv08/${index}`,
    }));
    const request = vi.fn()
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ cards }) });
    vi.stubGlobal('fetch', request);
    try {
      compiled.querySelector('app-pack button')?.dispatchEvent(new MouseEvent('click'));
      await fixture.whenStable();
      const confirm = () => [...dialog.querySelectorAll('button')]
        .find(button => button.textContent?.includes('Confirm & open'))?.click();
      confirm();
      await fixture.whenStable();
      expect(dialog.querySelector('[role="alert"]')?.textContent).toContain('No credits were spent');
      expect(compiled.querySelector('header [role="status"]')?.textContent).toContain('2,500');
      confirm();
      await fixture.whenStable();
      expect(dialog.querySelectorAll('app-card')).toHaveLength(5);
      expect(dialog.querySelector('#shuffle-title')?.textContent).toBe('Card shuffle');
      expect(dialog.querySelector('[aria-current="true"]')?.getAttribute('aria-label')).toBe('Show card 1');
      dialog.querySelector<HTMLButtonElement>('button[aria-label="Next card"]')?.click();
      await fixture.whenStable();
      expect(dialog.querySelector('[aria-current="true"]')?.getAttribute('aria-label')).toBe('Show card 2');
      dialog.querySelector<HTMLButtonElement>('button[aria-label="Show card 5"]')?.click();
      await fixture.whenStable();
      expect(dialog.querySelector('[aria-current="true"]')?.getAttribute('aria-label')).toBe('Show card 5');
      expect(compiled.querySelector('header [role="status"]')?.textContent).toContain('2,150');
      dialog.querySelector<HTMLButtonElement>('button[aria-label="View collection"]')?.click();
      await fixture.whenStable();
      expect(compiled.querySelectorAll('app-inventory app-card')).toHaveLength(5);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
