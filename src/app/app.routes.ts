import { Routes } from '@angular/router';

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
    loadComponent: () =>
      import('./banned-users/banned-users.component').then((m) => m.BannedUsersComponent)
  },
  {
    path: 'map-resources',
    loadComponent: () =>
      import('./map-bonuses/map-bonuses.component').then((m) => m.MapBonusesComponent)
  },
  {
    path: 'battle-stats',
    loadComponent: () =>
      import('./battle-stats/battle-stats.component').then((m) => m.BattleStatsComponent)
  },
  {
    path: 'monthly-stats',
    loadComponent: () =>
      import('./monthly-stats/monthly-stats.component').then((m) => m.MonthlyStatsComponent)
  },
  {
    path: 'weekly-stats',
    loadComponent: () =>
      import('./weekly-stats/weekly-stats.component').then((m) => m.WeeklyStatsComponent)
  },
  {
    path: '**',
    redirectTo: 'damage-calculator'
  }
];
