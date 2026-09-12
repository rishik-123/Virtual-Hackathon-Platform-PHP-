from app.hardware.adapter import BaseHardwareAdapter
from app.models.session import HardwareState
from typing import Dict, Any
import logging

logger = logging.getLogger("vidyastudio.hardware.mock")

class MockHardwareAdapter(BaseHardwareAdapter):
    """
    Stateful in-memory mock adapter simulating ESP32 Smart Studio hardware.
    Provides visual feedback and automated lighting compensation in the software UI.
    """
    def __init__(self):
        self._state = HardwareState(
            device_name="Virtual-ESP32-SmartStudio-Hub",
            connected=True,
            is_mock=True,
            light_intensity=75,
            color_temperature_k=4800,
            recording_indicator_active=False,
            motorized_tilt_deg=0,
            last_command_sent="SYSTEM_READY"
        )
        logger.info("MockHardwareAdapter initialized in simulation mode.")

    def get_state(self) -> HardwareState:
        return self._state

    def set_light_level(self, intensity_pct: int) -> bool:
        clamped = max(0, min(100, intensity_pct))
        self._state.light_intensity = clamped
        self._state.last_command_sent = f"SET_INTENSITY:{clamped}%"
        logger.info(f"[MOCK HARDWARE] Ring Light Intensity set to {clamped}%")
        return True

    def set_light_temperature(self, temp_kelvin: int) -> bool:
        clamped = max(2700, min(6500, temp_kelvin))
        self._state.color_temperature_k = clamped
        self._state.last_command_sent = f"SET_COLOR_TEMP:{clamped}K"
        logger.info(f"[MOCK HARDWARE] Ring Light Color Temperature set to {clamped}K")
        return True

    def set_recording_indicator(self, active: bool) -> bool:
        self._state.recording_indicator_active = active
        self._state.last_command_sent = f"RECORDING_INDICATOR:{'ON' if active else 'OFF'}"
        logger.info(f"[MOCK HARDWARE] Tally Indicator {'ON (RED)' if active else 'OFF'}")
        return True

    def adjust_camera_tilt(self, degrees: int) -> bool:
        clamped = max(-30, min(30, degrees))
        self._state.motorized_tilt_deg = clamped
        self._state.last_command_sent = f"SERVO_TILT:{clamped}deg"
        logger.info(f"[MOCK HARDWARE] Motorized Stand tilted to {clamped} degrees")
        return True

    def handle_ai_lighting_event(self, lighting_status: str, face_brightness: float) -> Dict[str, Any]:
        action_taken = "NO_CHANGE"
        if lighting_status == "LOW_LIGHT":
            new_val = min(100, self._state.light_intensity + 15)
            self.set_light_level(new_val)
            action_taken = f"AUTO_BOOST_LIGHT_TO_{new_val}%"
        elif lighting_status == "OVEREXPOSED":
            new_val = max(10, self._state.light_intensity - 20)
            self.set_light_level(new_val)
            action_taken = f"AUTO_DIM_LIGHT_TO_{new_val}%"
        
        return {
            "status": "success",
            "action": action_taken,
            "current_state": self._state.model_dump()
        }

# Global singleton hardware adapter
hardware_adapter = MockHardwareAdapter()
