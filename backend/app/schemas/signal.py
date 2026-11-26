from pydantic import BaseModel, Field

class SignalRecommendationRequest(BaseModel):
    north_demand: int = Field(25, ge=0, le=200, description="Estimated vehicle count or queue in Northbound approach")
    south_demand: int = Field(35, ge=0, le=200, description="Estimated vehicle count or queue in Southbound approach")
    east_demand: int = Field(15, ge=0, le=200, description="Estimated vehicle count or queue in Eastbound approach")
    west_demand: int = Field(20, ge=0, le=200, description="Estimated vehicle count or queue in Westbound approach")
    
    min_green: int = Field(15, ge=5, le=60)
    max_green: int = Field(60, ge=20, le=120)
    yellow_duration: int = Field(4, ge=2, le=8)
    all_red_duration: int = Field(2, ge=1, le=5)

class SignalPhaseInfo(BaseModel):
    phase_id: int
    name: str
    directions_allowed: list[str]
    green_duration: int
    yellow_duration: int
    all_red_duration: int
    total_phase_duration: int

class SignalRecommendationResponse(BaseModel):
    phases: list[SignalPhaseInfo]
    cycle_length_adaptive: int
    cycle_length_fixed: int
    recommended_durations: dict[str, int]
    estimated_wait_reduction_pct: float
    throughput_gain_pct: float
    explanation: str
    active_bottleneck: str
