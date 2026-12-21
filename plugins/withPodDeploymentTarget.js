// Hebt das iOS-Mindestziel aller CocoaPods-Abhängigkeiten auf 15.1 an.
// Einige Pods (TensorFlow Lite, SDWebImage, ReachabilitySwift, RNSVG) geben
// noch iOS 9-12 an; neuere Xcode-Versionen unterstützen nur noch ab 15.0
// und brechen den Build sonst ab.
const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const MIN_TARGET = '15.1';
const MARKER = '# memo-me: pod deployment target';

const SNIPPET = `
    ${MARKER}
    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |build_config|
        current = build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET']
        if current.nil? || current.to_f < ${MIN_TARGET}
          build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '${MIN_TARGET}'
        end
      end
    end
`;

module.exports = function withPodDeploymentTarget(config) {
  return withDangerousMod(config, [
    'ios',
    async (modConfig) => {
      const podfilePath = path.join(modConfig.modRequest.platformProjectRoot, 'Podfile');
      let podfile = fs.readFileSync(podfilePath, 'utf8');
      if (!podfile.includes(MARKER)) {
        // Nach react_native_post_install einfügen, damit dessen Einstellungen
        // nicht wieder überschrieben werden.
        const afterReactNative = /react_native_post_install\([\s\S]*?\n\s*\)\n/;
        const postInstall = /post_install do \|installer\|\n/;
        if (afterReactNative.test(podfile)) {
          podfile = podfile.replace(afterReactNative, (match) => match + SNIPPET);
        } else if (postInstall.test(podfile)) {
          podfile = podfile.replace(postInstall, (match) => match + SNIPPET);
        } else {
          throw new Error('withPodDeploymentTarget: post_install-Block im Podfile nicht gefunden');
        }
        fs.writeFileSync(podfilePath, podfile);
      }
      return modConfig;
    },
  ]);
};
