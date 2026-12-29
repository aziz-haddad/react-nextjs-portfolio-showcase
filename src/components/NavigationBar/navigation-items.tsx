import type { ComponentType, SVGProps } from 'react';

import FilmsIcon from '@/assets/darth-vader.svg?react';
import PeopleIcon from '@/assets/people.svg?react';
import PlanetsIcon from '@/assets/planets.svg?react';
import SpaceshipsIcon from '@/assets/spaceship.svg?react';
import SpeciesIcon from '@/assets/species.svg?react';
import VehiclesIcon from '@/assets/vehicle.svg?react';
import type { ResourceType } from '@/types/resource-type';

export interface NavigationItem {
  key: ResourceType;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

/** Single source of truth for the sidebar and the home page tiles. */
export const navigationItems: NavigationItem[] = [
  { key: 'films', label: 'Films', icon: FilmsIcon },
  { key: 'people', label: 'People', icon: PeopleIcon },
  { key: 'planets', label: 'Planets', icon: PlanetsIcon },
  { key: 'starships', label: 'Starships', icon: SpaceshipsIcon },
  { key: 'species', label: 'Species', icon: SpeciesIcon },
  { key: 'vehicles', label: 'Vehicles', icon: VehiclesIcon },
];

export const getNavigationIcon = (resource: ResourceType) =>
  navigationItems.find((item) => item.key === resource)?.icon;
