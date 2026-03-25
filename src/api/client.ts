import { BusStop, RouteStep, SuggestedRoute } from '../types';

const API_BASE_URL = '/api';

export const fetchNearbyStops = async (): Promise<BusStop[]> => {
  const response = await fetch(`${API_BASE_URL}/stops`);
  if (!response.ok) throw new Error('Failed to fetch stops');
  return response.json();
};

export const fetchRouteSteps = async (): Promise<RouteStep[]> => {
  const response = await fetch(`${API_BASE_URL}/route-steps`);
  if (!response.ok) throw new Error('Failed to fetch route steps');
  return response.json();
};

export const fetchSuggestedRoutes = async (): Promise<SuggestedRoute[]> => {
  const response = await fetch(`${API_BASE_URL}/suggested-routes`);
  if (!response.ok) throw new Error('Failed to fetch suggested routes');
  return response.json();
};
