import type { ClientItem } from '../types';

interface BranchLocation {
  city?: string;
  country?: string;
}

const defaultBranchLocations: Record<string, Required<BranchLocation>> = {
  'Pumo Technovation Gandhipuram': { city: 'Coimbatore', country: 'India' },
  'Pumo Technovation Race Course': { city: 'Coimbatore', country: 'India' },
  'Pumo Technovation Malumichampatti': { city: 'Coimbatore', country: 'India' },
  'Pumo Technovation Saravanampatti': { city: 'Coimbatore', country: 'India' },
  'Pumo Technovation Thudiyalur': { city: 'Coimbatore', country: 'India' },
  'Pumo Technovation Vadapalani': { city: 'Chennai', country: 'India' },
  'Pumo Technovation Velacherry': { city: 'Chennai', country: 'India' },
};

export function getBranchLocation(
  branch: Pick<ClientItem, 'name' | 'city' | 'country'>
): BranchLocation | undefined {
  const defaults = defaultBranchLocations[branch.name];
  const city = branch.city?.trim() || defaults?.city;
  const country = branch.country?.trim() || defaults?.country;
  return city || country ? { city, country } : undefined;
}

export function getBranchOptionLabel(
  branch: Pick<ClientItem, 'name' | 'clientCode' | 'city' | 'country'>
) {
  const location = getBranchLocation(branch);
  const locationLabel = [location?.city, location?.country].filter(Boolean).join(', ');
  return locationLabel ? `${branch.name} — ${locationLabel}` : `${branch.name} (${branch.clientCode})`;
}
