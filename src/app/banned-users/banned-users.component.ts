import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { map } from 'rxjs';
import { User } from '../models';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-banned-users',
  templateUrl: './banned-users.component.html',
  styleUrls: ['./banned-users.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AsyncPipe, DatePipe]
})
export class BannedUsersComponent {
  private readonly userService = inject(UserService);

  readonly loading$ = this.userService.loading$;
  readonly error$ = this.userService.error$;
  readonly updatedAt$ = this.userService.updatedAt$;
  readonly progress$ = this.userService.progress$;
  readonly completedRequests$ = this.userService.completedRequests$;
  readonly totalRequests = this.userService.totalRequests;
  readonly recentMonths = 6;
  private readonly gameDateStart = new Date('2017-04-25');
  readonly currentEdomDay = Math.floor((Date.now() - this.gameDateStart.getTime()) / (1000 * 60 * 60 * 24));
  readonly lastSeenCutoffEdomDay = this.calculateCutoffEdomDay(this.recentMonths);
  readonly bannedUsers$ = this.userService.users$.pipe(
    map((users) =>
      users
        .filter((user) => user.Banned === "Yes" && user.LastSeen >= this.lastSeenCutoffEdomDay)
        .sort((a, b) => (b.LastSeen !== a.LastSeen ? b.LastSeen - a.LastSeen : b.Level - a.Level))
    )
  );

  trackByUserId(_: number, user: User): number {
    return user.ID;
  }

  openProfile(userId: number): void {
    window.open(`https://edominations.com/en/profile/${userId}`, '_blank', 'noopener,noreferrer');
  }

  parseDateFromLastSeen(lastSeen: number): string {
    const lastSeenDate = new Date(this.gameDateStart.getTime() + lastSeen * 24 * 60 * 60 * 1000);
    const formattedDate = lastSeenDate.toISOString().split('T')[0];
    const [year, month, day] = formattedDate.split('-');
    return `${day}-${month}-${year}`;
  }

  private calculateCutoffEdomDay(monthsAgo: number): number {
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - monthsAgo);
    return Math.floor((cutoff.getTime() - this.gameDateStart.getTime()) / (1000 * 60 * 60 * 24));
  }
}
