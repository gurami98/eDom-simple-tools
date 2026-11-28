import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {countries} from "../countries";
import {User, UsersResponse} from "../models";
import {forkJoin, tap} from "rxjs";
import { HttpClient } from "@angular/common/http";
import {UserService} from "../services/user.service";

@Component({
    selector: 'app-weekly-stats',
    templateUrl: './weekly-stats.component.html',
    styleUrls: ['./weekly-stats.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WeeklyStatsComponent implements OnInit {
  get allUsers(){
    return this.userService.allUsers;
  }
  usersWithDmg: User[] = []
  countryRanking: { [country: string]: { Last7DaysDamage: number; Last7DaysHit: number } } = {};
  countryRankingArray: Array<{ Country: string, Last7DaysDamage: number, Last7DaysHit: number }> = [];

  showPlayerLeaderboard: boolean = true;
  loading = false;

  game_date_start = new Date('2017-04-25');
  game_date_today = new Date();

  diffMilliseconds = this.game_date_today.getTime() - this.game_date_start.getTime();
  currentEdomDay = Math.floor(this.diffMilliseconds / (1000 * 60 * 60 * 24));
  constructor(private http: HttpClient, private userService: UserService) { }

  ngOnInit(): void {
  }

  getWeeklyStats(){
    const filteredUsers = this.allUsers.filter(user => (user.Banned === "No" && user.LastSeen >= (this.currentEdomDay - 8)));
    console.log(filteredUsers);
  }

  getPlayerStats(){
    const baseUrl = `https://edominations.com/en/api/citizen`
    const requests: any[] = [];
    // this.countryRanking = {};
    const filteredUsers = this.allUsers.filter(user => (user.Banned === "No" && user.LastSeen >= (this.currentEdomDay - 8)));

    for (const user of filteredUsers) {
      requests.push(this.http.get(`${baseUrl}/${user.ID}`));
    }

    forkJoin(requests).subscribe((players: User[][]) => {
      for (const player of players) {
        this.usersWithDmg.push(player[0])
      }
      this.sortCountries();
      console.log(this.usersWithDmg.sort((a,b) => b.Last7DaysHit - a.Last7DaysHit));
      // console.log(this.usersWithDmg.sort((a,b) => a.Last7DaysDamage - b.Last7DaysDamage));
    });
  }

  sortCountries(){
    for (const player of this.usersWithDmg) {
      const country = player.CS;

      if (!this.countryRanking[country]) {
        this.countryRanking[country] = { Last7DaysDamage: 0, Last7DaysHit: 0 };
      }

      this.countryRanking[country].Last7DaysDamage += player.Last7DaysDamage;
      this.countryRanking[country].Last7DaysHit += player.Last7DaysHit;
    }

    this.countryRankingArray = Object.entries(this.countryRanking).map(([country, stats]) => ({
      Country: country,
      Last7DaysDamage: stats.Last7DaysDamage,
      Last7DaysHit: stats.Last7DaysHit
    })).sort((a, b) => b.Last7DaysHit - a.Last7DaysHit);
  }

  sortUsersByHits(){
    this.usersWithDmg =  this.usersWithDmg.sort((a,b) => b.Last7DaysHit - a.Last7DaysHit)
  }

  sortUsersByDmg(){
    this.usersWithDmg = this.usersWithDmg.sort((a,b) => b.Last7DaysDamage - a.Last7DaysDamage)
  }

  sortCountriesByDmgRanking(){
    this.countryRankingArray = this.countryRankingArray.sort((a, b) => b.Last7DaysDamage - a.Last7DaysDamage);
  }

  sortCountriesByHitRanking(){
    this.countryRankingArray = this.countryRankingArray.sort((a, b) => b.Last7DaysHit - a.Last7DaysHit);
  }

  openProfile(userId: number){
    window.open(`https://edominations.com/en/profile/${userId}`, '_blank')
  }

}
