from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.model.models import BusStop, RouteStep, SuggestedRoute, RouteSegment
from app.schema import schemas

class TransitService:
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_nearby_stops(self) -> list[schemas.BusStop]:
        result = await self.db.execute(select(BusStop))
        stops = result.scalars().all()
        # Parse comma-separated routes back to list
        resp = []
        for stop in stops:
            resp.append(schemas.BusStop(
                id=stop.id,
                name=stop.name,
                distance=stop.distance,
                location=stop.location,
                next_bus=stop.next_bus,
                routes=stop.routes_raw.split(',') if stop.routes_raw else []
            ))
        return resp

    async def get_route_steps(self) -> list[schemas.RouteStep]:
        result = await self.db.execute(select(RouteStep))
        steps = result.scalars().all()
        return [schemas.RouteStep.model_validate(step) for step in steps]

    async def get_suggested_routes(self) -> list[schemas.SuggestedRoute]:
        # Need to eagerly load segments
        result = await self.db.execute(select(SuggestedRoute).options(selectinload(SuggestedRoute.segments)))
        routes = result.scalars().all()
        return [schemas.SuggestedRoute.model_validate(route) for route in routes]
