import { CanMatchFn, Router, Routes } from '@angular/router';
import { inject } from '@angular/core';
import { environment } from '../environments/environment';

type FeatureKey = keyof typeof environment.nav;

const featureEnabled = (key: FeatureKey): CanMatchFn => {
  return () => (environment.nav[key] ? true : inject(Router).createUrlTree(['/damage-calculator']));
};

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'damage-calculator'
  },
  {
    path: 'damage-calculator',
    loadComponent: () =>
      import('./damage-calculator/damage-calculator.component').then((m) => m.DamageCalculatorComponent)
  },
  {
    path: 'banned-users',
    canMatch: [featureEnabled('bannedUsers')],
    loadComponent: () =>
      import('./banned-users/banned-users.component').then((m) => m.BannedUsersComponent)
  },
  {
    path: 'map-resources',
    canMatch: [featureEnabled('mapParser')],
    loadComponent: () =>
      import('./map-bonuses/map-bonuses.component').then((m) => m.MapBonusesComponent)
  },
  {
    path: 'battle-stats',
    canMatch: [featureEnabled('battleStats')],
    loadComponent: () =>
      import('./battle-stats/battle-stats.component').then((m) => m.BattleStatsComponent)
  },
  {
    path: 'monthly-stats',
    canMatch: [featureEnabled('monthlyStats')],
    loadComponent: () =>
      import('./monthly-stats/monthly-stats.component').then((m) => m.MonthlyStatsComponent)
  },
  {
    path: 'weekly-stats',
    canMatch: [featureEnabled('weeklyStats')],
    loadComponent: () =>
      import('./weekly-stats/weekly-stats.component').then((m) => m.WeeklyStatsComponent)
  },
  {
    path: '**',
    redirectTo: 'damage-calculator'
  }
];
