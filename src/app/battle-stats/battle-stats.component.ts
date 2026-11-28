import { HttpClient } from '@angular/common/http';
import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { BattleStatsResponse, UserStats } from '../models';
import { environment } from '../../environments/environment';
import { UiButtonComponent } from '../shared/ui/ui-button.component';

@Component({
  selector: 'app-battle-stats',
  templateUrl: './battle-stats.component.html',
  styleUrls: ['./battle-stats.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, DecimalPipe, UiButtonComponent]
})
export class BattleStatsComponent {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBase}/battle-damage`;
  private readonly avatarFallback = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" fill="%2333424e"/><circle cx="24" cy="19" r="8" fill="%23d7dee6"/><path d="M10 41c2-8 9-12 14-12s12 4 14 12" stroke="%23d7dee6" stroke-width="3" fill="none"/></svg>';

  readonly battleIdFormControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/^[1-9]\d*$/)]
  });
  readonly userStats = signal<UserStats[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly submittedBattleId = signal<string | null>(null);

  readonly attackingSide = computed(() => this.userStats().filter((user) => user.SIDE === 'attack').sort((a, b) => b.DMG - a.DMG));
  readonly defendingSide = computed(() => this.userStats().filter((user) => user.SIDE === 'defense').sort((a, b) => b.DMG - a.DMG));
  readonly hasResults = computed(() => this.userStats().length > 0);
  readonly totalDamage = computed(() => this.userStats().reduce((acc, user) => acc + user.DMG, 0));

  openProfile(userId: number): void {
    window.open(`https://edominations.com/en/profile/${userId}`, '_blank', 'noopener,noreferrer');
  }

  avatarUrl(userId: number): string {
    return `https://edominations.com/public/upload/citizen/${userId}.webp`;
  }

  onAvatarError(event: Event): void {
    const target = event.target as HTMLImageElement | null;
    if (!target) {
      return;
    }
    target.onerror = null;
    target.src = this.avatarFallback;
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.getBattleStats();
  }

  getBattleStats(): void {
    const battleId = this.battleIdFormControl.value.trim();
    if (!battleId) {
      this.userStats.set([]);
      this.submittedBattleId.set(null);
      this.error.set('Enter a valid battle ID.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.submittedBattleId.set(battleId);
    this.http.get<BattleStatsResponse>(`${this.baseUrl}/${battleId}`)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (users) => {
          const values = Object.values(users ?? {});
          this.userStats.set(values);
          if (!values.length) {
            this.error.set('No battle data found for this ID.');
          }
        },
        error: () => {
          this.userStats.set([]);
          this.error.set('Could not load battle data right now.');
        }
      });
  }
}
