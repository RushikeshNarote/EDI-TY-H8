from abc import ABC, abstractmethod
from typing import Dict, Any

class BaseDetector(ABC):
    """
    Abstract Base Class for deepfake/manipulation detection models.
    All future PyTorch model integrations must inherit from this class
    and implement these methods.
    """
    
    @abstractmethod
    def is_configured(self) -> bool:
        """
        Check if model weights are loaded and the detector is fully operational.
        """
        pass

    @abstractmethod
    def get_status(self) -> str:
        """
        Return the model status ("configured" or "unavailable").
        """
        pass

    @abstractmethod
    def predict(self, file_path: str) -> Dict[str, Any]:
        """
        Run inference on the given file path.
        Should return a dictionary containing model classification predictions.
        If weights are not configured, should return standard empty contract.
        """
        pass

    @abstractmethod
    def get_gradcam(self, file_path: str, target_layer: str = None) -> str:
        """
        Generate Grad-CAM activation heatmap overlay for the specified file.
        Should return the file path or URL of the generated heatmap image.
        If weights are not configured, returns None or raises an error.
        """
        pass


class EmptyImageDetector(BaseDetector):
    """
    Phase 1 Image Detector. Returns model unavailable details
    without fake simulated scores or randomly initialized predictions.
    """
    
    def is_configured(self) -> bool:
        return False

    def get_status(self) -> str:
        return "unavailable"

    def predict(self, file_path: str) -> Dict[str, Any]:
        return {
            "model_status": self.get_status(),
            "classifier_name": "ImageDeepfakeCNN",
            "message": "Deepfake AI model not configured.",
            "predictions": {}
        }

    def get_gradcam(self, file_path: str, target_layer: str = None) -> str:
        # Strict rule: No fake GradCAM outputs.
        return None
