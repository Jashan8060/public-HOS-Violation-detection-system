from enum import Enum
from typing import Optional, Dict, List, Any
from datetime import datetime
from pydantic import BaseModel, Field, UUID4


class HOSEventType(str, Enum):
    """
    Standard Logic Event Types.
    Directly affects the Compliance State Machine.
    """
    OFF_DUTY = "OFF"
    SLEEPER_BERTH = "SB"
    DRIVING = "DR"
    ON_DUTY_NOT_DRIVING = "ON"

    # Session Management (Rule 5)
    LOGIN = "LOGIN"
    LOGOUT = "LOGOUT"

    # Engine Telemetry (Rule 5)
    ENGINE_ON = "ENGINE_ON"
    ENGINE_OFF = "ENGINE_OFF"

    # Automated
    INTERMEDIATE_LOG = "INT_LOG"

    # Special
    MALFUNCTION = "MALFUNCTION"
    DIAGNOSTIC = "DIAGNOSTIC"
    CERTIFICATION = "CERTIFICATION"


class Jurisdiction(str, Enum):
    US = "US"
    CANADA_SOUTH = "CAN_SOUTH"


class GeoLocation(BaseModel):
    lat: float
    lon: float
    description: Optional[str] = None


class CanonicalHOSEvent(BaseModel):
    """
    The Single Source of Truth for an HOS Event.
    """
    event_id: str
    driver_id: str
    tenant_id: str
    timestamp: datetime
    type: HOSEventType

    location: Optional[GeoLocation] = None
    odometer_miles: Optional[float] = None
    engine_hours: Optional[float] = None

    # Duration (Pre-calculated by Ingestion Look-Ahead)
    calculated_duration_sec: Optional[float] = None

    # Lineage
    origin_provider: str
    origin_id: str

    # Form & Manner / Context (Rules 9, 11)
    shipping_id: Optional[str] = None
    co_driver_id: Optional[str] = None

    meta: Dict[str, Any] = Field(default_factory=dict)
    jurisdiction: Jurisdiction = Field(default=Jurisdiction.US)


class DriverState(BaseModel):
    """
    Redis-persisted 'Hot State' of a driver.
    """
    driver_id: str
    full_name: Optional[str] = None  # Added for Dashboard Display
    current_status: HOSEventType
    last_status_change: datetime

    # Daily Counters
    # Note: These should ideally reset at Driver's Home Terminal Midnight
    drive_time_today_sec: float = 0
    on_duty_today_sec: float = 0

    # Shift Context (14h / 11h Rules)
    # The Shift resets after 10+ consecutive hours of OFF/SB
    shift_start_time: Optional[datetime] = None  # Marks start of 14h window
    shift_drive_time_sec: float = 0  # Driving within this shift (Limit: 11h)
    shift_on_duty_sec: float = 0  # On-Duty within this shift
    shift_pre_trip_completed: bool = False  # Rule 3: Must be TRUE before Driving
    # For Debugging 14h violations
    shift_start_location: Optional[GeoLocation] = None

    # Session Context (Rule 5)
    is_logged_in: bool = False
    is_engine_on: bool = False

    # Form Context (Rule 9)
    current_shipping_id: Optional[str] = None

    # Cycle Context (Rule 6: 70h/8day)
    # Map of "YYYY-MM-DD" -> Seconds worked that day.
    # Used to verify if rolling 8-day sum > 70 hours.
    cycle_on_duty_history: Dict[str, float] = Field(default_factory=dict)

    # Timers & Integrity Pointers (Refinement: "Last Valid" state logic)
    last_30m_break_end_time: Optional[datetime] = None
    drive_time_since_break_sec: float = 0

    last_odometer: Optional[float] = None
    last_engine_hours: Optional[float] = None
    last_event_type: Optional[HOSEventType] = None

    last_location: Optional[GeoLocation] = None

    # Violation Suppression (Track flagged rules per shift to avoid noise)
    # Rules like Session/Form/Pretrip should only flag once per shift.
    suppressed_violations: set[str] = Field(default_factory=set)

    # Specific Daily Suppression for Shipping Docs (User Req: Once per Day)
    last_shipping_violation_date: Optional[str] = None  # YYYY-MM-DD

    # Daily DVIR Reminder (User Req: Once per Day)
    last_dvir_date: Optional[str] = None  # YYYY-MM-DD

    # Split Sleeper Context (Rule 1.6)
    # Store history of qualifying breaks (>2h) to detect valid split pairs.
    # Each entry: {
    #   "start": datetime, "end": datetime, "duration": float, "type": str,
    #   "drive_snapshot": float, "on_duty_snapshot": float
    # }
    qualifying_breaks: List[Dict[str, Any]] = Field(default_factory=list)
    # To track composite breaks (OFF->LOGOUT)
    consecutive_off_duty_start: Optional[datetime] = None

    # External HOS Data (Real-time from Provider via /api/eld/hos)
    external_drive_remaining_sec: Optional[float] = None
    external_shift_remaining_sec: Optional[float] = None
    external_cycle_remaining_sec: Optional[float] = None
    external_cycle_limit_sec: Optional[float] = None
    external_break_remaining_sec: Optional[float] = None
