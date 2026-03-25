from pydantic import BaseModel, Field
from typing import List, Optional, Literal

class BusStopBase(BaseModel):
    name: str
    distance: str
    location: str
    next_bus: str
    routes: List[str]

class BusStop(BusStopBase):
    id: str

    class Config:
        from_attributes = True

class RouteStepBase(BaseModel):
    name: str
    time: str
    status: str
    is_current: bool = False
    is_destination: bool = False
    type: Literal['stop', 'bus']

class RouteStep(RouteStepBase):
    id: str

    class Config:
        from_attributes = True

class RouteSegmentBase(BaseModel):
    type: Literal['walk', 'bus']
    value: str
    duration: str

class RouteSegment(RouteSegmentBase):
    id: str
    suggested_route_id: str

    class Config:
        from_attributes = True

class SuggestedRouteBase(BaseModel):
    duration: int
    start_time: str
    end_time: str
    tag: Optional[Literal['FASTEST', 'LEAST WALKING']] = None

class SuggestedRoute(SuggestedRouteBase):
    id: str
    segments: List[RouteSegment] = []

    class Config:
        from_attributes = True
