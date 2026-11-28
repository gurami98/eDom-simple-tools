import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { countries } from '../countries';
import { Resource, ResourcesResponse } from '../models';
import { environment } from '../../environments/environment';
import { UiDropdownComponent } from '../shared/ui/ui-dropdown.component';
import { UiToggleComponent } from '../shared/ui/ui-toggle.component';

type ResourceType = 'food' | 'weapon' | 'house';

interface ResourceViewModel extends Resource {
  owner_current_name: string;
  owner_current_value: string;
  owner_original_name: string;
  owner_original_value: string;
}

@Component({
  selector: 'app-map-bonuses',
  templateUrl: './map-bonuses.component.html',
  styleUrls: ['./map-bonuses.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [UiDropdownComponent, UiToggleComponent]
})
export class MapBonusesComponent {
  private readonly http = inject(HttpClient);
  private readonly apiBase = environment.apiBase;
  private readonly fallbackFlag = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="24"><rect width="32" height="24" fill="%2333424e"/><path d="M6 16L11 11L14 14L20 8L26 14" stroke="%23d7dee6" stroke-width="2" fill="none"/></svg>';
  private readonly fallbackResource = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><rect width="28" height="28" rx="4" fill="%2333424e"/><circle cx="14" cy="14" r="6" fill="%23d7dee6"/></svg>';

  private readonly countryById = new Map(countries.map((country) => [country.id, country]));
  private readonly resources = signal<ResourceViewModel[]>([]);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly selectedType = signal<ResourceType>('weapon');
  readonly rareOnly = signal(true);

  readonly resourceTypes: Record<ResourceType, string[]> = {
    food: ['Salt', 'Grain', 'Fruit', 'Seafood', 'Meat'],
    weapon: ['Steel', 'Petrol', 'Rubber', 'Aluminum', 'Saltpeter'],
    house: ['Wood', 'Clay', 'Cement', 'Bitumen', 'Stone']
  };
  readonly rareResourceTypes: Record<ResourceType, string[]> = {
    food: ['Meat'],
    weapon: ['Petrol'],
    house: ['Clay']
  };

  readonly typeOptions: Array<{ value: ResourceType; label: string }> = [
    { value: 'weapon', label: 'Weapon' },
    { value: 'food', label: 'Food' },
    { value: 'house', label: 'House' }
  ];

  readonly filteredResources = computed(() => {
    const type = this.selectedType();
    const allowed = this.rareOnly() ? this.rareResourceTypes[type] : this.resourceTypes[type];
    return this.resources().filter((resource) => allowed.includes(resource.resource));
  });

  constructor() {
    this.fetchMapResourcesData();
  }

  setResourceType(value: string): void {
    if (value === 'food' || value === 'weapon' || value === 'house') {
      this.selectedType.set(value);
    }
  }

  setRareOnly(value: boolean): void {
    this.rareOnly.set(value);
  }

  private fetchMapResourcesData(): void {
    this.loading.set(true);
    this.error.set(null);
    this.http.get<ResourcesResponse>(`${this.apiBase}/map/1`).subscribe({
      next: (resourcesResponse) => {
        const normalizedResources = Object.entries(resourcesResponse).map(([regionId, resource]) => {
          const currentCountry = this.countryById.get(resource.owner_current_id);
          const originalCountry = this.countryById.get(resource.owner_original_id);
          return {
            ...resource,
            regionID: regionId,
            owner_current_name: currentCountry?.name ?? '',
            owner_current_value: resource.owner_current_value || currentCountry?.value || '',
            owner_original_name: originalCountry?.name ?? '',
            owner_original_value: resource.owner_original_value || originalCountry?.value || ''
          };
        });

        this.resources.set(normalizedResources);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load map resources right now.');
        this.resources.set([]);
        this.loading.set(false);
      }
    });
  }

  openRegion(resource: Resource){
    window.open(
      `https://edominations.com/en/country/region/${resource.owner_current_id}/${resource.owner_current_value}/${resource.regionID}`,
      '_blank'
    )
  }

  resourceImageUrl(resourceName: string): string {
    return `https://edominations.com/public/game/resource/${encodeURIComponent(resourceName)}.png`;
  }

  flagImageUrl(flagValue: string | undefined): string {
    return flagValue
      ? `https://edominations.com/public/game/flags/shiny/32/${encodeURIComponent(flagValue)}.webp`
      : this.fallbackFlag;
  }

  onImageError(event: Event, type: 'resource'): void {
    const target = event.target as HTMLImageElement | null;
    if (!target) {
      return;
    }
    target.onerror = null;
    target.src = this.fallbackResource;
  }

  onFlagImageError(event: Event, flagValue?: string): void {
    const target = event.target as HTMLImageElement | null;
    if (!target) {
      return;
    }

    const attemptedFallback = target.dataset['fallbackAttempted'] === '1';
    if (!attemptedFallback && flagValue) {
      target.dataset['fallbackAttempted'] = '1';
      target.src = `https://edominations.com/public/game/flags/flat/32/${encodeURIComponent(flagValue)}.png`;
      return;
    }

    target.onerror = null;
    target.src = this.fallbackFlag;
  }
}
