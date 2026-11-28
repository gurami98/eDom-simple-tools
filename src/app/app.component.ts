import { ChangeDetectionStrategy, Component, ElementRef, HostListener, OnInit, ViewChild, computed, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { environment } from '../environments/environment';

type ThemeKey = 'combat' | 'ember' | 'royal' | 'contrast';

interface ThemeOption {
  key: ThemeKey;
  label: string;
}

interface NavItem {
  path: string;
  label: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, RouterOutlet]
})
export class AppComponent implements OnInit {
  @ViewChild('appShell') appShellRef?: ElementRef<HTMLElement>;
  @ViewChild('themeMenu') themeMenuRef?: ElementRef<HTMLElement>;

  readonly themeOptions: ThemeOption[] = [
    {key: 'combat', label: 'Combat Green'},
    {key: 'ember', label: 'Black / Red / White'},
    {key: 'royal', label: 'Royal Blue'},
    {key: 'contrast', label: 'High Contrast'}
  ];
  readonly navItems: NavItem[] = this.buildNavItems();

  readonly theme = signal<ThemeKey>('combat');
  readonly darkMode = signal(false);
  readonly mobileMenuOpen = signal(false);
  readonly themeMenuOpen = signal(false);
  readonly focusedThemeIndex = signal(0);
  readonly selectedThemeLabel = computed(
    () => this.themeOptions.find((option) => option.key === this.theme())?.label ?? 'Theme'
  );

  ngOnInit(): void {
    const savedTheme = localStorage.getItem('app-theme');
    const savedMode = localStorage.getItem('app-dark-mode');

    if (this.isThemeKey(savedTheme)) {
      this.theme.set(savedTheme);
    }

    this.darkMode.set(savedMode === '1');
    this.applyTheme();
  }

  setTheme(theme: ThemeKey): void {
    this.theme.set(theme);
    localStorage.setItem('app-theme', theme);
    this.applyTheme();
  }

  toggleThemeMenu(): void {
    this.themeMenuOpen() ? this.closeThemeMenu() : this.openThemeMenu();
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
    if (!this.mobileMenuOpen()) {
      this.closeThemeMenu();
    }
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
    this.closeThemeMenu();
  }

  selectTheme(theme: ThemeKey): void {
    this.setTheme(theme);
    this.closeThemeMenu();
  }

  onThemeTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.openThemeMenu(event.key === 'ArrowUp');
    }
  }

  onThemeListKeydown(event: KeyboardEvent): void {
    if (!this.themeMenuOpen()) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusedThemeIndex.update((index) => (index + 1) % this.themeOptions.length);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.focusedThemeIndex.update((index) => (index - 1 + this.themeOptions.length) % this.themeOptions.length);
        break;
      case 'Home':
        event.preventDefault();
        this.focusedThemeIndex.set(0);
        break;
      case 'End':
        event.preventDefault();
        this.focusedThemeIndex.set(this.themeOptions.length - 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.selectTheme(this.themeOptions[this.focusedThemeIndex()].key);
        break;
      case 'Escape':
        event.preventDefault();
        this.closeThemeMenu();
        break;
      case 'Tab':
        this.closeThemeMenu();
        break;
      default:
        break;
    }
  }

  onDarkModeChange(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.darkMode.set(!!target?.checked);
    this.persistDarkMode();
    this.applyTheme();
  }

  setFocusedThemeIndex(index: number): void {
    this.focusedThemeIndex.set(index);
  }

  private persistDarkMode(): void {
    localStorage.setItem('app-dark-mode', this.darkMode() ? '1' : '0');
  }

  private isThemeKey(value: string | null): value is ThemeKey {
    return this.themeOptions.some((option) => option.key === value);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as Node;

    if (this.themeMenuOpen() && this.themeMenuRef && !this.themeMenuRef.nativeElement.contains(target)) {
      this.closeThemeMenu();
    }

    if (this.mobileMenuOpen() && this.appShellRef && !this.appShellRef.nativeElement.contains(target)) {
      this.closeMobileMenu();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.closeThemeMenu();
    this.closeMobileMenu();
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (window.innerWidth > 640 && this.mobileMenuOpen()) {
      this.closeMobileMenu();
    }
  }

  private openThemeMenu(fromEnd = false): void {
    this.themeMenuOpen.set(true);
    const selectedIndex = this.themeOptions.findIndex((option) => option.key === this.theme());
    this.focusedThemeIndex.set(
      fromEnd ? (selectedIndex > -1 ? selectedIndex : this.themeOptions.length - 1) : Math.max(selectedIndex, 0)
    );
  }

  private closeThemeMenu(): void {
    this.themeMenuOpen.set(false);
  }

  private applyTheme(): void {
    document.body.dataset['theme'] = this.theme();
    document.body.classList.toggle('dark-mode', this.darkMode());
  }

  private buildNavItems(): NavItem[] {
    const items: Array<NavItem & {enabled: boolean}> = [
      {path: 'damage-calculator', label: 'Damage Calculator', enabled: environment.nav.damageCalculator},
      {path: 'banned-users', label: 'Banned Users', enabled: environment.nav.bannedUsers},
      {path: 'map-resources', label: 'Map Parser', enabled: environment.nav.mapParser},
      {path: 'battle-stats', label: 'Battle Stats', enabled: environment.nav.battleStats},
      {path: 'monthly-stats', label: 'Monthly Stats', enabled: environment.nav.monthlyStats},
      {path: 'weekly-stats', label: 'Weekly Stats', enabled: environment.nav.weeklyStats}
    ];
    return items.filter((item) => item.enabled).map(({path, label}) => ({path, label}));
  }
}
