from sqlalchemy import Column, String, Integer, Boolean, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import declarative_base, relationship
import enum

Base = declarative_base()

class RouteStepType(str, enum.Enum):
    stop = "stop"
    bus = "bus"

class SegmentType(str, enum.Enum):
    walk = "walk"
    bus = "bus"

class BusStop(Base):
    __tablename__ = "bus_stops"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    distance = Column(String, nullable=False)
    location = Column(String, nullable=False)
    next_bus = Column(String, nullable=False)
    # We store routes as a comma-separated string for simplicity, or use JSON in Postgres
    # Here we use String for SQLite compatibility if we fallback, but since Supabase is Postgres, JSON/ARRAY is better.
    # We will use String and parse it in the repository/schema to keep it simple.
    routes_raw = Column("routes", String, nullable=False) 

class RouteStep(Base):
    __tablename__ = "route_steps"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    time = Column(String, nullable=False)
    status = Column(String, nullable=False)
    is_current = Column(Boolean, default=False)
    is_destination = Column(Boolean, default=False)
    type = Column(String, nullable=False)

class SuggestedRoute(Base):
    __tablename__ = "suggested_routes"

    id = Column(String, primary_key=True, index=True)
    duration = Column(Integer, nullable=False)
    start_time = Column(String, nullable=False)
    end_time = Column(String, nullable=False)
    tag = Column(String, nullable=True)

    segments = relationship("RouteSegment", back_populates="route")

class RouteSegment(Base):
    __tablename__ = "route_segments"

    id = Column(String, primary_key=True, index=True)
    suggested_route_id = Column(String, ForeignKey("suggested_routes.id"))
    type = Column(String, nullable=False)
    value = Column(String, nullable=False)
    duration = Column(String, nullable=False)

    route = relationship("SuggestedRoute", back_populates="segments")
