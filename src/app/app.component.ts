import { ChangeDetectionStrategy, Component, ElementRef, HostListener, OnInit, ViewChild, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { environment } from '../environments/environment';
import { UiDropdownComponent } from './shared/ui/ui-dropdown.component';
import { UiToggleComponent } from './shared/ui/ui-toggle.component';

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
  imports: [RouterLink, RouterLinkActive, RouterOutlet, UiDropdownComponent, UiToggleComponent]
})
export class AppComponent implements OnInit {
  @ViewChild('appShell') appShellRef?: ElementRef<HTMLElement>;

  readonly themeOptions: ThemeOption[] = [
    {key: 'ember', label: 'Crimson Night'},
    {key: 'combat', label: 'Combat Green'},
    {key: 'royal', label: 'Royal Blue'},
    {key: 'contrast', label: 'High Contrast'}
  ];
  readonly themeDropdownOptions = this.themeOptions.map((option) => ({
    value: option.key,
    label: option.label
  }));
  readonly navItems: NavItem[] = this.buildNavItems();

  readonly theme = signal<ThemeKey>('ember');
  readonly darkMode = signal(true);
  readonly mobileMenuOpen = signal(false);

  ngOnInit(): void {
    const savedTheme = localStorage.getItem('app-theme');
    const savedMode = localStorage.getItem('app-dark-mode');

    if (this.isThemeKey(savedTheme)) {
      this.theme.set(savedTheme);
    }

    this.darkMode.set(savedMode === null ? true : savedMode === '1');
    this.applyTheme();
  }

  setTheme(theme: ThemeKey): void {
    this.theme.set(theme);
    localStorage.setItem('app-theme', theme);
    this.applyTheme();
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  onThemeChange(theme: string): void {
    if (this.isThemeKey(theme)) {
      this.setTheme(theme);
    }
  }

  onDarkModeChange(enabled: boolean): void {
    this.darkMode.set(enabled);
    this.persistDarkMode();
    this.applyTheme();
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

    if (this.mobileMenuOpen() && this.appShellRef && !this.appShellRef.nativeElement.contains(target)) {
      this.closeMobileMenu();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.closeMobileMenu();
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (window.innerWidth > 640 && this.mobileMenuOpen()) {
      this.closeMobileMenu();
    }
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
