require 'json'

package = JSON.parse(File.read(File.join(__dir__, '..', 'package.json')))

Pod::Spec.new do |s|
  s.name           = 'ImageClassifier'
  s.version        = package['version']
  s.summary        = package['description']
  s.description    = package['description']
  s.license        = package['license']
  s.author         = 'Memo-Me'
  s.homepage       = 'https://github.com/NROENNAU/Memo-Me'
  s.platforms      = { :ios => '15.1' }
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  # TensorFlow Lite für die beiden mitgelieferten Modelle (Objekterkennung
  # und Segmentierung) - dieselbe Laufzeit wie auf Android.
  s.dependency 'TensorFlowLiteSwift', '~> 2.17.0'

  s.swift_version  = '5.9'
  s.source_files   = '*.swift'
  # Kostenlose Modelle von Google (Apache-2.0), siehe ImageClassifierModule.swift:
  # EfficientDet-Lite2 (Objekterkennung, COCO) und DeepLabV3+ (Segmentierung,
  # ADE20K).
  s.resources      = ['efficientdet_lite2.tflite', 'efficientdet_labels.txt', 'ade20k_segmentation.tflite']
end
