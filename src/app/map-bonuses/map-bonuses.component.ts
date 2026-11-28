import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { tap } from 'rxjs';
import { countries } from '../countries';
import { Resource, ResourcesResponse } from '../models';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-map-bonuses',
  templateUrl: './map-bonuses.component.html',
  styleUrls: ['./map-bonuses.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule]
})
export class MapBonusesComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly apiBase = environment.apiBase;

  resources: Resource[] = [];
  resourceType = 'weapon';
  resourceRarity = true;

  resourceTypes: Record<string, string[]> = {
    food: ["Salt", "Grain", "Fruit", "Seafood", "Meat"],
    weapon: ["Steel", "Petrol", "Rubber", "Aluminum", "Saltpeter"],
    house: ["Wood", "Clay", "Cement", "Bitumen", "Stone"]
  };
  rareResourceTypes: Record<string, string[]> = {
    food: ["Meat"],
    weapon: ["Petrol"],
    house: ["Clay"]
  };
  ngOnInit(): void {
    this.fetchMapResourcesData();
  }

  fetchMapResourcesData(){
    this.http.get<ResourcesResponse>(`${this.apiBase}/map/1`).pipe(
      tap((resources) => {
        for (let resourceKey in resources) {
          resources[resourceKey].regionID = resourceKey;
          const country = countries.find( country => country.id === resources[resourceKey].owner_current_id)
          resources[resourceKey].owner_current_name = country ? country.name : '';
          resources[resourceKey].owner_current_value = country ? country.value : '';

          const originalCountry = countries.find( country => country.id === resources[resourceKey].owner_original_id)
          resources[resourceKey].owner_original_name = originalCountry ? originalCountry.name : '';
          resources[resourceKey].owner_original_value = originalCountry ? originalCountry.value : '';
          this.resources.push(resources[resourceKey])
        }
      }),
    ).subscribe()
  }

  openRegion(resource: Resource){
    window.open(
      `https://edominations.com/en/country/region/${resource.owner_current_id}/${resource.owner_current_value}/${resource.regionID}`,
      '_blank'
    )
  }

  get filteredResources(){
    return !this.resourceRarity ? this.resources.filter(resource => this.resourceTypes[this.resourceType].includes(resource.resource)) :
      this.resources.filter(resource => this.rareResourceTypes[this.resourceType].includes(resource.resource))
  }
}
