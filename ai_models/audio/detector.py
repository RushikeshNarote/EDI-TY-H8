from typing import Dict, Any
from ai_models.image.detector import BaseDetector

class EmptyAudioDetector(BaseDetector):
    """
    Phase 1 Audio Detector. Returns model unavailable details
    without fake simulated scores or predictions.
    """
    
    def is_configured(self) -> bool:
        return False

    def get_status(self) -> str:
        return "unavailable"

    def predict(self, file_path: str) -> Dict[str, Any]:
        return {
            "model_status": self.get_status(),
            "classifier_name": "AudioSpectrogramResNet",
            "message": "Deepfake AI model not configured.",
            "predictions": {}
        }

    def get_gradcam(self, file_path: str, target_layer: str = None) -> str:
        return None
