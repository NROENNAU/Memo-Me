require 'json'

package = JSON.parse(File.read(File.join(__dir__, '..', 'package.json')))

Pod::Spec.new do |s|
  s.name           = 'LanguageAI'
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

  # Beide Frameworks gibt es erst ab iOS 18 bzw. 26 - schwach gelinkt, damit
  # die App auf älteren Geräten trotzdem startet (Funktionen sind dort per
  # #available abgeschaltet).
  s.weak_frameworks = 'Translation', 'FoundationModels'

  s.swift_version  = '5.9'
  s.source_files   = '*.swift'
end
