# Mitgelieferte Modelle

Beide Modelle laufen komplett auf dem Gerät (TensorFlow Lite), ohne Netzwerk und ohne laufende Kosten.

| Datei | Zweck | Herkunft | Lizenz |
|---|---|---|---|
| `efficientdet_lite2.tflite`, `efficientdet_labels.txt` | Objekterkennung (COCO, 80 Klassen) | EfficientDet-Lite2 aus dem TensorFlow-Lite-Task-Library-Modellkatalog (TF Hub), `lite-model_efficientdet_lite2_detection_metadata_1.tflite`; Labelliste aus den eingebetteten Modell-Metadaten | Apache License 2.0 |
| `ade20k_segmentation.tflite` | Semantische Segmentierung (ADE20K, 32 Klassen) | DeepLabV3+ mit MobileNet-EdgeTPUv2-XS von Google (TensorFlow Model Garden), quantisierte Fassung aus `nxp/deeplabv3-ade20k-imx` auf Hugging Face | Apache License 2.0 (Modellgewichte) |

Die Dateien liegen identisch unter `ios/` und `android/src/main/assets/`.
