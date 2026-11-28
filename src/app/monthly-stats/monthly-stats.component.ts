import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {BattleStatsResponse, User, UserStats} from "../models";
import {
  concatMap,
  delay,
  firstValueFrom,
  from,
  Observable,
  tap,
  toArray
} from "rxjs";
import { HttpClient } from "@angular/common/http";
import { FormsModule } from '@angular/forms';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-monthly-stats',
  templateUrl: './monthly-stats.component.html',
  styleUrls: ['./monthly-stats.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule]
})
export class MonthlyStatsComponent {
  private readonly http = inject(HttpClient);

  country = ''
  baseUrl = `${environment.apiBase}/battle-damage`

  firstBattleIdApril: number = 79843;
  lastBattleIdApril: number = 81133;

  firstBattleIdMay: number = 81134;
  lastBattleIdWar: number = 81673; // 16 May - the day of NAP
  lastBattleIdMay: number = 82207;

  firstBattleIdJune: number = 82208;
  lastBattleIdJune: number = 83163;

  firstBattleIdMUEvent: number = 82680; // 17 June, Day 2975

  firstBattleIdJuly: number = 83164;
  lastBattleIdJuly: number = 84376;

  firstBattleIdSummerSpirit: number = 84377;
  lastBattleIdSummerSpirit: number = 84982;

  firstBattleIdAugust: number = 84377;
  lastBattleIdAugust: number = 85352;

  firstBattleIdSeptember: number = 85353;
  lastBattleIdSeptember: number = 86150;

  firstBattleIdOctober: number = 86151;
  lastBattleIdOctober: number = 87140;

  firstBattleIdHalloween: number = 86151;
  lastBattleIdHalloween: number = 86656;

  firstBattleIdNovember: number = 87141;
  lastBattleIdNovember: number = 88079;

  firstBattleIdChristmasSpirit: number = 87960;
  lastBattleIdChristmasSpirit: number = 88900;

  firstBattleIdDecember: number = 88080;
  lastBattleIdDecember: number = 88971;

  firstBattleId2026January: number = 88972;
  lastBattleId2026January: number = 89904;

  firstBattleId2026JFebruary: number = 88972;
  lastBattleId2026February: number = 89904;

  firstBattleId2026JMarch: number = 88972;
  lastBattleId2026March: number = 91606;

  firstBattleId2026April: number = 91607;
  lastBattleId2026April: number = 92412;

  firstBattleId2026May: number = 92412;
  lastBattleId2026May: number = 93411;

  firstBattleId2026June: number = 93412;
  lastBattleId2026June: number = 94323;

  firstBattleId2026MaySpirit: number = 92932;
  lastBattleId2026MaySpirit: number = 93411;

  firstBattleId2026July: number = 94324;
  lastBattleId2026July: number = 95416;

  firstBattleId2026August: number = 95417;
  lastBattleId2026August: number = 96501;

  firstBattleId2026AugustSpirit: number = 96060;
  lastBattleId2026AugustSpirit: number = 96692;

  firstBattleId2026September: number = 96502;
  lastBattleId2026September: number = 97532;

  firstBattleId2026October: number = 97533;
  lastBattleId2026October: number = 98075;

  firstBattleId2026November: number = 98076;
  turkishWipeBattleNumber: number = 98479;
  lastBattleId2026November: number = 98837;


  ranking: { [playerId: number]: UserStats } = {};
  rankingArray: Array<UserStats> = [];
  filteredRankingArray: Array<UserStats> = [];
  countryRanking: { [country: string]: { DMG: number; Hits: number; PotentialPower: number } } = {};
  countryRankingArray: Array<{ Country: string, DMG: number, Hits: number; PotentialPower: number }> = [];
  loading: boolean = false;

  showPlayerLeaderboard: boolean = true;

  filterByCountry(value: string) {
    const query = value.trim().toLowerCase();
    this.filteredRankingArray = query.length > 2
      ? this.rankingArray.filter(player => player.CS.toLowerCase().includes(query))
      : [...this.rankingArray];
  }

  get todayDate(){
    const date = new Date();

    const day = date.getDate();
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const month = monthNames[date.getMonth()];

    return `${day} ${month}`;
  }

  getAprilStats(){
    this.getStats(this.firstBattleIdApril, this.lastBattleIdApril);
  }

  getMayStats(){
    this.getStats(this.firstBattleIdMay, this.lastBattleIdMay);
  }

  getJuneStats(){
    this.getStats(this.firstBattleIdJune, this.lastBattleIdJune);
  }

  getMUEventStats(){
    this.getStats(this.firstBattleIdMUEvent, this.lastBattleIdJune);
  }

  getCombinedStats(firstId: number, lastId: number){
    this.getStats(firstId, lastId);
  }

  getJulyStats(){
    this.getStats(this.firstBattleIdJuly, this.lastBattleIdJuly);
  }

  getAugustStats(){
    this.getStats(this.firstBattleIdAugust, this.lastBattleIdAugust);
  }

  getSeptemberStats(){
    this.getStats(this.firstBattleIdSeptember, this.lastBattleIdSeptember);
  }

  getSpiritEventStats(){
    this.getStats(this.firstBattleIdSummerSpirit, this.lastBattleIdSummerSpirit);
  }

  getHalloweenStats(){
    this.getStats(this.firstBattleIdHalloween, this.lastBattleIdHalloween);
  }

  getOctoberStats(){
    this.getStats(this.firstBattleIdOctober, this.lastBattleIdOctober);
  }

  getNovemberStats(){
    this.getStats(this.firstBattleIdNovember, this.lastBattleIdNovember);
  }

  getDecemberStats(){
    this.getStats(this.firstBattleIdDecember, this.lastBattleIdDecember);
  }

  getChristmasSpiritStats(){
    this.getStats(this.firstBattleIdChristmasSpirit, this.lastBattleIdChristmasSpirit);
  }

  January2026Stats(){
    this.getStats(this.firstBattleId2026January, this.lastBattleId2026January);
  }

  April2026Stats(){
    this.getStats(this.firstBattleId2026April, this.lastBattleId2026April);
  }

  May2026Stats(){
    this.getStats(this.firstBattleId2026May, this.lastBattleId2026May);
  }

  June2026Stats(){
    this.getStats(this.firstBattleId2026June, this.lastBattleId2026June);
  }

  July2026Stats(){
    this.getStats(this.firstBattleId2026July, this.lastBattleId2026July);
  }

  August2026Stats(){
    this.getStats(this.firstBattleId2026August, this.lastBattleId2026August);
  }

  September2026Stats(){
    this.getStats(this.firstBattleId2026September, this.lastBattleId2026September);
  }

  LeagueOfNations2026Stats(){
    this.getStats(this.firstBattleId2026October, this.lastBattleId2026October);
  }

  November2026Stats(){
    this.getStats(this.firstBattleId2026November, this.lastBattleId2026November);
  }

  openProfile(userId: number){
    window.open(`https://edominations.com/en/profile/${userId}`, '_blank')
  }

  getStats(firstBattleId: number, lastBattleId: number) {
    this.loading = true;
    this.ranking = {};

    const ids = Array.from(
      { length: lastBattleId - firstBattleId + 1 },
      (_, i) => firstBattleId + i
    );

    const requests = ids.map(id => () => this.http.get<BattleStatsResponse>(`${this.baseUrl}/${id}`));

    // Limit: 120 requests / minute ≈ 1 request every 500 (0.5s)
    const delayBetweenRequests = 500;

    from(requests)
      .pipe(
        concatMap((reqFn, index) =>
          reqFn().pipe(
            delay(delayBetweenRequests),
            tap(() => console.log(`Fetched ${index + 1}/${requests.length}`))
          )
        ),
        toArray() // collect all results once done
      )
      .subscribe({
        next: (battlesStats) => {
          this.mergeStats(battlesStats);
          setTimeout(() => this.getCountryStats(), 2000);
        },
        error: (err) => {
          console.error('Error fetching stats', err);
          this.loading = false;
        },
        complete: () => {
          console.log('All stats fetched safely');
          this.loading = false;
        }
      });
  }

  private mergeStats(battlesStats: BattleStatsResponse[]) {
    for (const battle of battlesStats) {
      for (const playerId in battle) {
        const player = battle[playerId];
        const id = player.ID;

        if (!this.ranking[id]) {
          this.ranking[id] = { ...player };
        } else {
          this.ranking[id].DMG += player.DMG;
          this.ranking[id].Hits += player.Hits;
        }
      }
    }
    console.log(this.rankingArray);
  }

  // getStats(firstBattleId: number, lastBattleId: number) {
  //   this.loading = true;
  //   this.ranking = {};
  //
  //   const ids = Array.from({ length: lastBattleId - firstBattleId + 1 }, (_, i) => firstBattleId + i);
  //   const batchSize = 30; // Adjust this based on your backend/browser limits
  //   const batches = [];
  //
  //   for (let i = 0; i < ids.length; i += batchSize) {
  //     const batch = ids.slice(i, i + batchSize).map(id => this.http.get(`${this.baseUrl}/${id}`));
  //     batches.push(() => forkJoin(batch).pipe(delay(2500))); // Add slight delay between batches if needed
  //   }
  //
  //   this.runBatchesSequentially(batches).then((allResults) => {
  //     const battlesStats = allResults.flat() as BattleStatsResponse[];
  //
  //     for (const battle of battlesStats) {
  //       for (const playerId in battle) {
  //         const player = battle[playerId];
  //         const id = player.ID;
  //
  //         if (!this.ranking[id]) {
  //           this.ranking[id] = { ...player };
  //         } else {
  //           this.ranking[id].DMG += player.DMG;
  //           this.ranking[id].Hits += player.Hits;
  //         }
  //       }
  //     }
  //
  //     setTimeout(()=> {
  //       this.getCountryStats();
  //     }, 2000)
  //     console.log(this.rankingArray)
  //   });
  // }

  private async runBatchesSequentially(batches: (() => Observable<any[]>)[]): Promise<any[][]> {
    // const results: any[][] = [];
    //
    // return batches.reduce((prev, batch) => {
    //   return prev.then(() =>
    //     batch().toPromise().then((res: any) => {
    //       results.push(res);
    //     })
    //   );
    // }, Promise.resolve()).then(() => results);
    const results: any[][] = [];

    for (const batch of batches) {
      try {
        const res = await firstValueFrom(batch());
        results.push(res);
      } catch (error) {
        console.warn('Batch failed, skipping:', error);
        results.push([]); // or skip pushing entirely if you want fewer results
      }
    }

    return results;
  }



  // getStats(firstBattleId: number, lastBattleId: number){
  //   this.loading = true;
  //   const requests = [];
  //   this.ranking = {};
  //
  //   for (let id = firstBattleId; id <= lastBattleId; id++) {
  //     requests.push(this.http.get(`${this.baseUrl}/${id}`));
  //   }
  //
  //   forkJoin(requests).subscribe((stats: any) => {
  //     const battlesStats: BattleStatsResponse[] = stats;
  //
  //     for (const battle of battlesStats) {
  //       for (const playerId in battle) {
  //         const player = battle[playerId];
  //         const id = player.ID;
  //
  //         if (!this.ranking[id]) {
  //           this.ranking[id] = { ...player };
  //         } else {
  //           this.ranking[id].DMG += player.DMG;
  //           this.ranking[id].Hits += player.Hits;
  //         }
  //       }
  //     }
  //
  //     setTimeout(()=> {
  //       this.getCountryStats();
  //     }, 3000)
  //     console.log(this.rankingArray)
  //   });
  // }

  getCountryStats(){
    const baseUrl = `${environment.apiBase}/citizen`;
    const ids = Object.keys(this.ranking);
    this.countryRanking = {};

    // create request functions for each id
    const requests = ids.map(id => () => this.http.get<User[]>(`${baseUrl}/${id}`));

    // limit 40 req/min ⇒ about 1500ms delay between each
    const delayBetweenRequests = 500;

    from(requests)
      .pipe(
        concatMap((reqFn, index) =>
          reqFn().pipe(
            delay(delayBetweenRequests),
            tap(() => console.log(`Fetched citizen ${index + 1}/${requests.length}`))
          )
        ),
        toArray()
      )
      .subscribe({
        next: (players: User[][]) => {
          // merge player data
          for (const player of players) {
            if (player?.length) {
              const p = player[0];
              this.ranking[p.ID].CS = p.CS;
              this.ranking[p.ID].DMG1HIT = p.DMG1HIT;
            }
          }

          // sort by hits
          this.rankingArray = Object.values(this.ranking).sort((a, b) => b.Hits - a.Hits);
          this.filteredRankingArray = this.rankingArray;
          console.log(this.filteredRankingArray)

          // calculate country stats
          for (const player of this.rankingArray) {
            const country = player.CS;
            if (!this.countryRanking[country]) {
              this.countryRanking[country] = { DMG: 0, Hits: 0, PotentialPower: 0 };
            }

            this.countryRanking[country].DMG += player.DMG;
            this.countryRanking[country].Hits += player.Hits;
            this.countryRanking[country].PotentialPower += player.DMG1HIT;
          }

          // transform and sort by potential power
          this.countryRankingArray = Object.entries(this.countryRanking)
            .map(([country, stats]) => ({
              Country: country,
              DMG: stats.DMG,
              Hits: stats.Hits,
              PotentialPower: stats.PotentialPower
            }))
            .sort((a, b) => b.PotentialPower - a.PotentialPower);

          console.log(this.countryRankingArray);
        },
        error: (err) => {
          console.error('Error fetching country stats', err);
          this.loading = false;
        },
        complete: () => {
          console.log('All country stats fetched safely');
          this.loading = false;
        }
      });
  }

  // getCountryStats(){
  //   const baseUrl = `${environment.apiBase}/citizen`
  //   const requests: any[] = [];
  //   this.countryRanking = {};
  //
  //   for (const id in this.ranking) {
  //     requests.push(this.http.get(`${baseUrl}/${id}`));
  //   }
  //
  //   forkJoin(requests).subscribe((players: User[][]) => {
  //     for (const player of players) {
  //       if (player.length) {
  //         this.ranking[player[0].ID].CS = player[0].CS;
  //         this.ranking[player[0].ID].DMG1HIT = player[0].DMG1HIT;
  //       }
  //     }
  //     this.rankingArray = Object.values(this.ranking).sort((a, b) => b.Hits - a.Hits)
  //
  //     for (const player of this.rankingArray) {
  //       const country = player.CS;
  //
  //       if (!this.countryRanking[country]) {
  //         this.countryRanking[country] = { DMG: 0, Hits: 0, PotentialPower: 0 };
  //       }
  //
  //       this.countryRanking[country].DMG += player.DMG;
  //       this.countryRanking[country].Hits += player.Hits;
  //       this.countryRanking[country].PotentialPower += player.DMG1HIT;
  //       console.log(player)
  //     }
  //
  //     this.countryRankingArray = Object.entries(this.countryRanking).map(([country, stats]) => ({
  //       Country: country,
  //       DMG: stats.DMG,
  //       Hits: stats.Hits,
  //       PotentialPower: stats.PotentialPower
  //     })).sort((a, b) => b.PotentialPower - a.PotentialPower);
  //     console.log(this.countryRankingArray)
  //     this.loading = false;
  //   });
  //
  // }

  sortPlayersByDmgRanking(){
    console.log(this.country)
    this.filteredRankingArray = this.rankingArray
      .sort((a, b) => b.DMG - a.DMG)
      .filter(player =>
        player.CS.toLowerCase().includes(this.country.toLowerCase())
      );
    console.log(this.filteredRankingArray)
  }

  sortPlayersByHitRanking() {
    this.filteredRankingArray = this.rankingArray
      .sort((a, b) => b.Hits - a.Hits)
      .filter(player =>
        player.CS.toLowerCase().includes(this.country.toLowerCase())
      );
    console.log(this.filteredRankingArray)
  }

  sortCountriesByDmgRanking(){
    this.countryRankingArray = this.countryRankingArray.sort((a, b) => b.DMG - a.DMG);
  }

  sortCountriesByHitRanking(){
    this.countryRankingArray = this.countryRankingArray.sort((a, b) => b.Hits - a.Hits);
  }

}
