from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime


class UnifiedDriver(BaseModel):
    """
    Standardized Driver Profile across all providers.
    """
    id: str = Field(..., description="Provider-specific Driver ID")
    name: str = Field(..., description="Full Name")
    username: Optional[str] = None
    email: Optional[str] = None
    license_number: Optional[str] = None  # PII
    home_terminal_timezone: Optional[str] = None

    # Raw provider data for debugging/fallback
    meta: Dict[str, Any] = Field(default_factory=dict)


class UnifiedHOS(BaseModel):
    """
    Standardized Real-Time HOS Status.
    """
    driver_id: str
    drive_remaining_sec: Optional[float] = None
    shift_remaining_sec: Optional[float] = None
    cycle_remaining_sec: Optional[float] = None
    break_remaining_sec: Optional[float] = None

    cycle_limit_sec: Optional[float] = None  # e.g. 70h or 60h limit

    fetched_at: datetime = Field(default_factory=datetime.utcnow)

    # Computed status from provider (e.g. "active", "violation") if available
    provider_status: Optional[str] = None


class UnifiedLog(BaseModel):
    """
    Standardized HOS Log Event (for Phase 2).
    """
    event_id: str
    driver_id: str
    timestamp: datetime
    status: str  # OFF, SB, DR, ON
    location: Optional[str] = None
    vehicle_id: Optional[str] = None
    odometer: Optional[float] = None
    engine_hours: Optional[float] = None
