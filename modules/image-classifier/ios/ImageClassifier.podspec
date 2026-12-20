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

  s.swift_version  = '5.9'
  s.source_files   = '*.swift'
  # Apples offizielles, kostenloses YOLOv3Tiny-Objekterkennungsmodell (COCO,
  # 80 Klassen, Int8-quantisiert) für detectObjects - wird zur Laufzeit per
  # MLModel.compileModel(at:) kompiliert (siehe ImageClassifierModule.swift),
  # daher bewusst als rohe .mlmodel-Ressource statt auf Xcodes automatische
  # Build-Time-Kompilierung angewiesen zu sein.
  s.resources      = 'YOLOv3TinyInt8LUT.mlmodel'
end
