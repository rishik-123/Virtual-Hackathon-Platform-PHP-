from abc import ABC, abstractmethod
from typing import Dict, Any
from app.models.session import HardwareState

class BaseHardwareAdapter(ABC):
    """
    Abstract Hardware Adapter for VidyāStudio AI.
    Decouples core AI processing from physical IoT/ESP32 devices.
    """
    @abstractmethod
    def get_state(self) -> HardwareState:
        """Returns the current hardware state."""
        pass

    @abstractmethod
    def set_light_level(self, intensity_pct: int) -> bool:
        """Sets ring light intensity (0-100%)."""
        pass

    @abstractmethod
    def set_light_temperature(self, temp_kelvin: int) -> bool:
        """Sets color temperature (2700K - 6500K)."""
        pass

    @abstractmethod
    def set_recording_indicator(self, active: bool) -> bool:
        """Toggles the on-air tally / recording LED indicator."""
        pass

    @abstractmethod
    def adjust_camera_tilt(self, degrees: int) -> bool:
        """Commands motorized camera mount to adjust pitch tilt angle."""
        pass

    @abstractmethod
    def handle_ai_lighting_event(self, lighting_status: str, face_brightness: float) -> Dict[str, Any]:
        """Automatically optimizes studio hardware based on real-time computer vision analysis."""
        pass
