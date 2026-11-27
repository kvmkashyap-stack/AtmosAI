"""
Common Enums and Value Types for AtmosAI Schemas.
No hardcoded instances - strictly defines domain types and enumerations.
"""
from enum import Enum


class AQICategory(str, Enum):
    GOOD = "Good"
    MODERATE = "Moderate"
    UNHEALTHY_SENSITIVE = "Unhealthy for Sensitive Groups"
    UNHEALTHY = "Unhealthy"
    VERY_UNHEALTHY = "Very Unhealthy"
    HAZARDOUS = "Hazardous"
    SEVERE = "Severe"


class InversionRiskLevel(str, Enum):
    NONE = "None"
    LOW = "Low"
    MODERATE = "Moderate"
    HIGH = "High"
    SEVERE = "Severe"


class AgeGroup(str, Enum):
    INFANT = "infant"          # 0 - 2 years (Highest vulnerability)
    CHILD = "child"            # 3 - 12 years (Developing respiratory system)
    TEEN = "teen"              # 13 - 17 years (Active outdoor sports/commute)
    ADULT = "adult"            # 18 - 64 years
    SENIOR = "senior"          # 65+ years (High vulnerability)


class CommuteMode(str, Enum):
    WORK_FROM_HOME = "work_from_home"
    WALKING = "walking"
    CYCLING = "cycling"
    ELECTRIC_VEHICLE = "electric_vehicle"
    PUBLIC_TRANSIT = "public_transit"
    PETROL_DIESEL_CAR = "petrol_diesel_car"
    MOTORCYCLE = "motorcycle"


class HousingType(str, Enum):
    APARTMENT_HIGH_FLOOR = "apartment_high_floor"
    APARTMENT_LOW_FLOOR = "apartment_low_floor"
    INDEPENDENT_HOUSE = "independent_house"
    STUDIO = "studio"


class CookingFuel(str, Enum):
    INDUCTION = "induction"
    ELECTRIC = "electric"
    LPG = "lpg"
    PIPED_NATURAL_GAS = "piped_natural_gas"
    BIOMASS_WOOD = "biomass_wood"


class HackCategory(str, Enum):
    FILTRATION = "filtration"
    SEALING = "sealing"
    VENTILATION = "ventilation"
    SOURCE_CONTROL = "source_control"
    PLANT_BASED = "plant_based"


class EfficiencyRating(str, Enum):
    LOW = "Low"
    MODERATE = "Moderate"
    HIGH = "High"
    VERY_HIGH = "Very High"
