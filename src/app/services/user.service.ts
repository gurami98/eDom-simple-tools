import { Injectable } from '@angular/core';
import {User} from "../models";
import { HttpClient } from "@angular/common/http";
import {countries} from "../countries";
import {BehaviorSubject, catchError, concatMap, finalize, from, map, of, switchMap, throwError, toArray} from "rxjs";
import { environment } from '../../environments/environment';

interface UsersSnapshot {
  generatedAt: string;
  countriesTotal: number;
  totalUsers: number;
  users: User[];
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private static readonly SNAPSHOT_URL = 'assets/data/users-snapshot.json';

  readonly totalRequests = countries.length;
  allUsers: User[] = [];
  private readonly usersSubject = new BehaviorSubject<User[]>([]);
  readonly users$ = this.usersSubject.asObservable();
  private readonly loadingSubject = new BehaviorSubject<boolean>(false);
  readonly loading$ = this.loadingSubject.asObservable();
  private readonly errorSubject = new BehaviorSubject<string | null>(null);
  readonly error$ = this.errorSubject.asObservable();
  private readonly updatedAtSubject = new BehaviorSubject<number | null>(null);
  readonly updatedAt$ = this.updatedAtSubject.asObservable();
  private readonly progressSubject = new BehaviorSubject<number>(0);
  readonly progress$ = this.progressSubject.asObservable();
  private readonly completedRequestsSubject = new BehaviorSubject<number>(0);
  readonly completedRequests$ = this.completedRequestsSubject.asObservable();
  private fetchStarted = false;

  constructor(private http: HttpClient) {
    this.bootstrap();
  }

  fetchAllUsers(force = false): void {
    if (this.loadingSubject.value) {
      return;
    }
    if (!force && this.allUsers.length) {
      return;
    }
    this.loadingSubject.next(true);
    this.errorSubject.next(null);
    this.completedRequestsSubject.next(0);
    this.progressSubject.next(0);

    this.loadFromSnapshotOrFallback()
      .pipe(finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: ({users, updatedAt}) => {
          this.applyUsers(users, updatedAt);
        },
        error: (err) => {
          console.error('Error fetching users data:', err);
          this.errorSubject.next('Could not load users data right now.');
        }
      });
  }

  private bootstrap(): void {
    if (this.fetchStarted) {
      return;
    }
    this.fetchStarted = true;

    this.fetchAllUsers(true);
  }

  private applyUsers(users: User[], updatedAt: number): void {
    this.allUsers = users;
    this.usersSubject.next(users);
    this.updatedAtSubject.next(updatedAt);
  }

  private parseGeneratedAt(generatedAt: string): number {
    const parsed = Date.parse(generatedAt);
    return Number.isFinite(parsed) ? parsed : Date.now();
  }

  private snapshotUrl(): string {
    const dayToken = new Date().toISOString().slice(0, 10);
    return `${UserService.SNAPSHOT_URL}?v=${dayToken}`;
  }

  private loadFromSnapshotOrFallback() {
    return this.http.get<UsersSnapshot>(this.snapshotUrl()).pipe(
      switchMap((snapshot) => {
        if (Array.isArray(snapshot.users) && snapshot.users.length > 0) {
          this.progressSubject.next(100);
          this.completedRequestsSubject.next(this.totalRequests);
          return of({
            users: snapshot.users,
            updatedAt: this.parseGeneratedAt(snapshot.generatedAt)
          });
        }
        return throwError(() => new Error('Snapshot was empty'));
      }),
      catchError((snapshotError) => {
        console.warn('Snapshot unavailable, falling back to live API fetch.', snapshotError);
        return this.fetchFromLiveApi();
      })
    );
  }

  private fetchFromLiveApi() {
    const baseUrl = `${environment.apiBase}/citizenship`;
    return from(countries).pipe(
      concatMap((country) =>
        this.http.get<Record<string, User>>(`${baseUrl}/${country.id}`).pipe(
          map((usersMap) => this.decorateCountryUsers(usersMap, country.id, country.value, country.name)),
          catchError((error) => {
            console.warn(`Failed to fetch users for country ${country.id}`, error);
            return of([]);
          }),
          switchMap((users) => {
            this.bumpProgress();
            return of(users);
          })
        )
      ),
      toArray(),
      map((chunks) => chunks.flat()),
      map((users) => ({users, updatedAt: Date.now()}))
    );
  }

  private decorateCountryUsers(usersMap: Record<string, User>, countryID: number, countryValue: string, countryName: string): User[] {
    const users: User[] = [];
    for (const key in usersMap) {
      if (!Object.prototype.hasOwnProperty.call(usersMap, key)) {
        continue;
      }
      const user = usersMap[key];
      user.CountryID = countryID;
      user.CountryValue = countryValue;
      user.CountryName = countryName;
      users.push(user);
    }
    return users;
  }

  private bumpProgress(): void {
    const completed = Math.min(this.completedRequestsSubject.value + 1, this.totalRequests);
    this.completedRequestsSubject.next(completed);
    this.progressSubject.next(Math.round((completed / this.totalRequests) * 100));
  }
}
