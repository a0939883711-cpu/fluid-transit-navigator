import asyncio
import os
import sys
import uuid

# Add current dir to python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.repository.db import async_session, engine
from app.model.models import Base, BusStop, RouteStep, SuggestedRoute, RouteSegment

NEARBY_STOPS = [
  {
    "id": "1",
    "name": "Bus Stop A",
    "distance": "300m away",
    "location": "Main Street",
    "next_bus": "4 min",
    "routes": "204,284,617"
  },
  {
    "id": "2",
    "name": "North Square",
    "distance": "550m away",
    "location": "Station Road",
    "next_bus": "12 min",
    "routes": "101,N44"
  }
]

ROUTE_STEPS = [
  { "id": "s1", "name": "Donghu Station", "time": "14:02", "status": "Departed 8 mins ago", "type": "stop" },
  { "id": "b1", "name": "H湖 Station", "time": "Arriving Now", "status": "Real-time tracking active", "type": "bus", "is_current": True },
  { "id": "s2", "name": "Neihu Sports Center", "time": "14:14", "status": "3 stops away", "type": "stop" },
  { "id": "s3", "name": "Gangqian Station", "time": "14:18", "status": "Estimated", "type": "stop" },
  { "id": "s4", "name": "Xihu Station", "time": "14:23", "status": "Moderate traffic predicted", "type": "stop" },
  { "id": "s5", "name": "Taipei Station", "time": "14:45", "status": "Final Stop • Terminal", "type": "stop", "is_destination": True },
]

SUGGESTED_ROUTES = [
  {
    "id": "r1",
    "duration": 25,
    "start_time": "10:15 AM",
    "end_time": "10:40 AM",
    "tag": "FASTEST",
    "segments": [
      { "type": "walk", "value": "4m", "duration": "4m" },
      { "type": "bus", "value": "Line 42", "duration": "15m" },
      { "type": "walk", "value": "2m", "duration": "2m" }
    ]
  },
  {
    "id": "r2",
    "duration": 32,
    "start_time": "10:12 AM",
    "end_time": "10:44 AM",
    "segments": [
      { "type": "walk", "value": "8m", "duration": "8m" },
      { "type": "bus", "value": "Route X", "duration": "20m" }
    ]
  },
  {
    "id": "r3",
    "duration": 38,
    "start_time": "10:20 AM",
    "end_time": "10:58 AM",
    "tag": "LEAST WALKING",
    "segments": [
      { "type": "bus", "value": "Express 10", "duration": "35m" },
      { "type": "walk", "value": "1m", "duration": "1m" }
    ]
  }
]

async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

async def seed():
    await init_db()
    async with async_session() as db:
        for s in NEARBY_STOPS:
            db.add(BusStop(
                id=s["id"], 
                name=s["name"], 
                distance=s["distance"],
                location=s["location"],
                next_bus=s["next_bus"],
                routes=s["routes"]
            ))
        
        for st in ROUTE_STEPS:
            db.add(RouteStep(
                id=st["id"],
                name=st["name"],
                time=st["time"],
                status=st["status"],
                type=st["type"],
                is_current=st.get("is_current", False),
                is_destination=st.get("is_destination", False)
            ))
        
        for r in SUGGESTED_ROUTES:
            route = SuggestedRoute(
                id=r["id"],
                duration=r["duration"],
                start_time=r["start_time"],
                end_time=r["end_time"],
                tag=r.get("tag")
            )
            db.add(route)
            for seg in r["segments"]:
                db.add(RouteSegment(
                    id=str(uuid.uuid4()),
                    suggested_route_id=route.id,
                    type=seg["type"],
                    value=seg["value"],
                    duration=seg["duration"]
                ))
        
        await db.commit()
    print("Database seeded completely!")

if __name__ == "__main__":
    asyncio.run(seed())
