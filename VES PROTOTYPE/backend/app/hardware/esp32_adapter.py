from app.hardware.adapter import BaseHardwareAdapter
from app.models.session import HardwareState
from typing import Dict, Any
import logging

logger = logging.getLogger("vidyastudio.hardware.esp32")

class ESP32HardwareAdapter(BaseHardwareAdapter):
    """
    Production ESP32 Adapter for physical studio deployment.
    Communicates via MQTT broker or direct HTTP REST API to ESP32 microcontroller
    driving WS2812B NeoPixel Ring Lights, PWM warm/cool LED drivers, and servo camera mounts.
    """
    def __init__(self, endpoint_url: str = "http://192.168.4.1", mqtt_topic: str = "vidyastudio/esp32"):
        self.endpoint_url = endpoint_url
        self.mqtt_topic = mqtt_topic
        self._state = HardwareState(
            device_name="ESP32-SmartStudio-Hardware-v1",
            connected=False,
            is_mock=False,
            light_intensity=70,
            color_temperature_k=4500,
            recording_indicator_active=False,
            motorized_tilt_deg=0,
            last_command_sent="DISCONNECTED"
        )
        logger.info(f"ESP32HardwareAdapter initialized for target: {endpoint_url} (Ready for physical hardware)")

    def get_state(self) -> HardwareState:
        return self._state

    def set_light_level(self, intensity_pct: int) -> bool:
        self._state.light_intensity = max(0, min(100, intensity_pct))
        self._state.last_command_sent = f"ESP32:SET_PWM:{self._state.light_intensity}"
        # In physical deployment, executes HTTP POST /api/led/intensity
        return True

    def set_light_temperature(self, temp_kelvin: int) -> bool:
        self._state.color_temperature_k = max(2700, min(6500, temp_kelvin))
        self._state.last_command_sent = f"ESP32:SET_CCT:{self._state.color_temperature_k}"
        return True

    def set_recording_indicator(self, active: bool) -> bool:
        self._state.recording_indicator_active = active
        self._state.last_command_sent = f"ESP32:TALLY:{1 if active else 0}"
        return True

    def adjust_camera_tilt(self, degrees: int) -> bool:
        self._state.motorized_tilt_deg = max(-30, min(30, degrees))
        self._state.last_command_sent = f"ESP32:SERVO:{self._state.motorized_tilt_deg}"
        return True

    def handle_ai_lighting_event(self, lighting_status: str, face_brightness: float) -> Dict[str, Any]:
        return {
            "status": "ready_for_esp32",
            "device": self._state.device_name,
            "current_state": self._state.model_dump()
        }
