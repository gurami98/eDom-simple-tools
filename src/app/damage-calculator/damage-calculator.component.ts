import { HttpClient } from '@angular/common/http';
import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize, Subscription, timeout } from 'rxjs';
import { User } from '../models';
import { UiDropdownComponent } from '../shared/ui/ui-dropdown.component';
import { UiDropdownOption } from '../shared/ui/ui-dropdown.types';
import { militaryRanks } from './military-ranks.data';
import {
  battleError, calculateDamage, defaultBattle, examplePlayer, inventoryHits,
  estimateLevelFromXp, estimateXpFromLevel, Player, playerError, Round, WeaponId, weapons
} from './damage-formula';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-damage-calculator',
  templateUrl: './damage-calculator.component.html',
  styleUrls: ['./damage-calculator.component.scss', './damage-controls.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DecimalPipe, UiDropdownComponent]
})
export class DamageCalculatorComponent implements OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly weapons = weapons;
  readonly weaponIds = Object.keys(weapons) as WeaponId[];
  readonly militaryRanks = militaryRanks;
  readonly militaryRankOptions: UiDropdownOption[] = militaryRanks.map((rank) => ({
    value: String(rank.id),
    label: `#${rank.id} · ${rank.name} · ${rank.points.toLocaleString()} RP`,
    iconUrl: this.getRankIconUrl(rank.id)!,
    iconAlt: rank.name
  }));
  readonly rounds: { id: Round; label: string }[] = [
    { id: 1, label: 'Urban' }, { id: 2, label: 'Land' }, { id: 3, label: 'Air' }
  ];
  readonly qualities = [1, 2, 3, 4, 5, 6];
  readonly boosterQualities = [1, 2, 3, 4, 5];

  player = { ...examplePlayer };
  battle = { ...defaultBattle };
  pool: number | null = 3000;
  bars: number | null = 0;
  adrenaline: (number | null)[] = [0, 0, 0, 0, 0];

  importOpen = false;
  modifiersOpen = false;
  inventoryOpen = false;
  profileId = '';
  importing = false;
  profileMessage = '';
  private request?: Subscription;
  private syncingStats = false;

  get damage() { return calculateDamage(this.player, this.battle); }
  get error() { return playerError(this.player) || battleError(this.battle); }
  get supplyHits() { return inventoryHits(this.pool, this.bars, this.adrenaline); }
  get weapon() { return weapons[this.battle.weapon]; }
  get attacking() { return this.battle.side === 'attack' || this.battle.side === 'resistance'; }
  get selectedRankValue(): string {
    return String(this.player.rank ?? '');
  }

  setXp(value: number | null): void {
    this.player.xp = value;
    if (this.syncingStats || value == null || !Number.isSafeInteger(value) || value < 0) return;
    this.syncingStats = true;
    this.player.level = estimateLevelFromXp(value);
    this.syncingStats = false;
  }

  setLevel(value: number | null): void {
    this.player.level = value;
    if (this.syncingStats || value == null || !Number.isSafeInteger(value) || value < 1) return;
    this.syncingStats = true;
    this.player.xp = estimateXpFromLevel(value);
    this.syncingStats = false;
  }

  setRank(value: number | null): void {
    this.player.rank = value;
  }

  setRankFromDropdown(value: string): void {
    const rank = Number(value);
    this.setRank(Number.isInteger(rank) ? rank : null);
  }

  getRankIconUrl(rank: number | null): string | null {
    if (rank == null || !Number.isInteger(rank) || rank < 1 || rank > 96) return null;
    return `https://edominations.com/public/game/ranks/${rank}.webp`;
  }

  setRound(round: Round) {
    this.battle.round = Number(round) as Round;
    this.syncWeaponAndQuality();
  }

  setWeapon(weapon: WeaponId) {
    this.battle.weapon = weapon;
    this.syncWeaponAndQuality();
  }

  private syncWeaponAndQuality() {
    const round = this.battle.round;
    const currentWeapon = weapons[this.battle.weapon];
    if (currentWeapon.round[round - 1] == null) {
      this.battle.weapon = round === 2 ? 'tank' : 'weapon';
    }

    const availableQualities = weapons[this.battle.weapon].power.length;
    if (availableQualities === 1) {
      this.battle.quality = 1;
      return;
    }

    const currentQuality = this.battle.quality ?? 1;
    this.battle.quality = Math.max(1, Math.min(currentQuality, availableQualities));
  }

  toggleImport() {
    this.importOpen = !this.importOpen;
    this.request?.unsubscribe();
    this.importing = false;
    this.profileMessage = '';
  }

  toggleModifiers(): void {
    this.modifiersOpen = !this.modifiersOpen;
  }

  toggleInventory(): void {
    this.inventoryOpen = !this.inventoryOpen;
  }

  importProfile() {
    const id = this.profileId.trim();
    if (this.importing || !/^[1-9]\d*$/.test(id)) return;
    this.importing = true;
    this.profileMessage = '';
    this.request = this.http.get<Record<string, User> | User[]>(`${environment.apiBase}/citizen/${id}`)
      .pipe(
        timeout(12000),
        finalize(() => {
          this.importing = false;
          this.request = undefined;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: response => {
          const citizen = Array.isArray(response)
            ? response[0]
            : response?.[id] ?? Object.values(response ?? {})[0];
          if (!citizen) {
            this.profileMessage = 'Profile not found. Check the ID or enter your stats below.';
            this.cdr.detectChanges();
            return;
          }
          const player: Player = {
            xp: this.stat(citizen.XP), strength: this.stat(citizen.Strength),
            rank: this.stat(citizen.MilitaryRank), level: this.stat(citizen.Level)
          };
          if (playerError(player)) {
            this.profileMessage = 'This profile has incomplete stats. Enter your stats below.';
            this.cdr.detectChanges();
            return;
          }
          this.player = player;
          if (player.xp != null) this.setXp(player.xp);
          else if (player.level != null) this.setLevel(player.level);
          this.profileMessage = `Imported stats for ${citizen.Name || 'profile ' + id}.`;
          this.cdr.detectChanges();
        },
        error: () => {
          this.profileMessage = 'Couldn’t load this profile. Try again or enter your stats below.';
          this.cdr.detectChanges();
        }
      });
  }

  private stat(value: unknown): number | null {
    if (typeof value === 'number' || (typeof value === 'string' && value.trim())) return Number(value);
    return null;
  }

  ngOnDestroy() { this.request?.unsubscribe(); }
}
