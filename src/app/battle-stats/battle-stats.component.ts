import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { BattleStatsResponse, UserStats } from '../models';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-battle-stats',
  templateUrl: './battle-stats.component.html',
  styleUrls: ['./battle-stats.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule]
})
export class BattleStatsComponent {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBase}/battle-damage`;

  readonly battleIdFormControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/^[1-9]\d*$/)]
  });
  readonly userStats = signal<UserStats[]>([]);
  readonly attackingSide = computed(() => this.userStats().filter((user) => user.SIDE === 'attack').sort((a, b) => b.DMG - a.DMG));
  readonly defendingSide = computed(() => this.userStats().filter((user) => user.SIDE === 'defense').sort((a, b) => b.DMG - a.DMG));

  openProfile(userId: number): void {
    window.open(`https://edominations.com/en/profile/${userId}`, '_blank', 'noopener,noreferrer');
  }

  getBattleStats(): void {
    const battleId = this.battleIdFormControl.value.trim();
    if (!battleId) {
      this.userStats.set([]);
      return;
    }

    this.http.get<BattleStatsResponse>(`${this.baseUrl}/${battleId}`).subscribe({
      next: (users) => this.userStats.set(Object.values(users)),
      error: () => this.userStats.set([])
    });
  }
}
