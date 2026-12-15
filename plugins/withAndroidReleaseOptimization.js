const { withAppBuildGradle, withGradleProperties } = require('expo/config-plugins');

/**
 * Expo Config Plugin enforcing Android release APK optimizations:
 * - ProGuard/R8 minification (enableProguardInReleaseBuilds=true)
 * - Resource shrinking (enableShrinkResourcesInReleaseBuilds=true)
 * - Single arm64-v8a ABI split for minimal APK size
 */
function withAndroidReleaseOptimization(config) {
  config = withGradleProperties(config, (modConfig) => {
    const upsertProp = (key, value) => {
      const existing = modConfig.modResults.find(
        (item) => item.type === 'property' && item.key === key
      );
      if (existing) {
        existing.value = value;
      } else {
        modConfig.modResults.push({ type: 'property', key, value });
      }
    };

    upsertProp('android.enableProguardInReleaseBuilds', 'true');
    upsertProp('android.enableShrinkResourcesInReleaseBuilds', 'true');
    upsertProp('reactNativeArchitectures', 'arm64-v8a');

    return modConfig;
  });

  config = withAppBuildGradle(config, (modConfig) => {
    let contents = modConfig.modResults.contents;

    if (!contents.includes('enableShrinkResourcesInReleaseBuilds')) {
      contents = contents.replace(
        /def enableProguardInReleaseBuilds = .*/,
        'def enableProguardInReleaseBuilds = true\ndef enableShrinkResourcesInReleaseBuilds = true'
      );
    }

    if (!contents.includes('shrinkResources enableShrinkResourcesInReleaseBuilds')) {
      contents = contents.replace(
        /minifyEnabled enableProguardInReleaseBuilds/,
        'minifyEnabled enableProguardInReleaseBuilds\n            shrinkResources enableShrinkResourcesInReleaseBuilds'
      );
    }

    if (!contents.includes('include "arm64-v8a"')) {
      const abiSplitBlock = `
    splits {
        abi {
            enable true
            reset()
            include "arm64-v8a"
            universalApk false
        }
    }
`;
      contents = contents.replace(
        /android\s*\{/,
        `android {\n${abiSplitBlock}`
      );
    }

    modConfig.modResults.contents = contents;
    return modConfig;
  });

  return config;
}

module.exports = withAndroidReleaseOptimization;
