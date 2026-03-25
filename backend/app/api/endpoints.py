from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.schema import schemas
from app.repository.db import get_db
from app.service.transit_service import TransitService

router = APIRouter()

def get_transit_service(db: AsyncSession = Depends(get_db)) -> TransitService:
    return TransitService(db)

@router.get("/stops", response_model=List[schemas.BusStop])
async def read_nearby_stops(service: TransitService = Depends(get_transit_service)):
    """获取附近的公交站点"""
    return await service.get_nearby_stops()

@router.get("/route-steps", response_model=List[schemas.RouteStep])
async def read_route_steps(service: TransitService = Depends(get_transit_service)):
    """获取当前公交路径的步骤状态"""
    return await service.get_route_steps()

@router.get("/suggested-routes", response_model=List[schemas.SuggestedRoute])
async def read_suggested_routes(service: TransitService = Depends(get_transit_service)):
    """获取推荐路线"""
    return await service.get_suggested_routes()
