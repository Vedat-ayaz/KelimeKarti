// iOS 27, UIScene yaşam döngüsünü benimsemeyen uygulamaları açılışta sonlandırır.
// Expo'nun sahne temsilcisini bildirir ve pencere oluşturmayı ona bırakır.
const { withAppDelegate, withInfoPlist } = require('expo/config-plugins');

const SCENE_DELEGATE = 'EXExpoAppSceneDelegate';

const withSceneManifest = (config) =>
  withInfoPlist(config, (cfg) => {
    cfg.modResults.UIApplicationSceneManifest = {
      UIApplicationSupportsMultipleScenes: false,
      UISceneConfigurations: {
        UIWindowSceneSessionRoleApplication: [
          {
            UISceneConfigurationName: 'Default Configuration',
            UISceneDelegateClassName: SCENE_DELEGATE,
          },
        ],
      },
    };
    return cfg;
  });

const WINDOW_START =
  /#if os\(iOS\) \|\| os\(tvOS\)\s*window = UIWindow\(frame: UIScreen\.main\.bounds\)\s*factory\.startReactNative\([\s\S]*?\)\s*#endif\s*/;

const withSceneAppDelegate = (config) =>
  withAppDelegate(config, (cfg) => {
    let source = cfg.modResults.contents;
    if (!source.includes('ExpoReactNativeFactoryProvider')) {
      source = source.replace(
        /class AppDelegate: ExpoAppDelegate \{/,
        'class AppDelegate: ExpoAppDelegate, ExpoReactNativeFactoryProvider {',
      );
    }
    source = source.replace(WINDOW_START, '');
    cfg.modResults.contents = source;
    return cfg;
  });

module.exports = (config) => withSceneAppDelegate(withSceneManifest(config));
