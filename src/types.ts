export type Screen = 'map' | 'planner' | 'favorites' | 'settings' | 'route-details' | 'stop-details';

export interface BusStop {
  id: string;
  name: string;
  distance: string;
  location: string;
  nextBus: string;
  routes: string[];
}

export interface RouteStep {
  id: string;
  name: string;
  time: string;
  status: string;
  isCurrent?: boolean;
  isDestination?: boolean;
  type: 'stop' | 'bus';
}

export interface SuggestedRoute {
  id: string;
  duration: number;
  startTime: string;
  endTime: string;
  tag?: 'FASTEST' | 'LEAST WALKING';
  segments: {
    type: 'walk' | 'bus';
    value: string;
    duration: string;
  }[];
}
