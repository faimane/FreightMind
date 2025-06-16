export default {
  expo: {
    name: "FreightMind Driver",
    slug: "freightmind-driver",
    version: "1.0.0",

    platforms: ["ios", "android", "web"],
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "automatic",
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#1E40AF"
    },
    assetBundlePatterns: [
      "**/*"
    ],
    ios: {
      supportsTablet: true,
      infoPlist: {
        NSCameraUsageDescription: "This app needs access to camera to capture proof of delivery photos.",
        NSLocationWhenInUseUsageDescription: "This app needs location access to track shipment routes and provide GPS updates.",
        NSLocationAlwaysAndWhenInUseUsageDescription: "This app needs location access to track shipment routes and provide GPS updates."
      }
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#1E40AF"
      },
      package: "com.freightmind.driver",
      versionCode: 1,
      permissions: [
        "android.permission.CAMERA",
        "android.permission.ACCESS_FINE_LOCATION",
        "android.permission.ACCESS_COARSE_LOCATION",
        "android.permission.WRITE_EXTERNAL_STORAGE",
        "android.permission.READ_EXTERNAL_STORAGE",
        "android.permission.INTERNET"
      ]
    },
    web: {
      favicon: "./assets/favicon.png"
    },
    plugins: [
      [
        "expo-camera",
        {
          cameraPermission: "Allow FreightMind to access your camera to capture proof of delivery photos."
        }
      ],
      [
        "expo-location",
        {
          locationAlwaysAndWhenInUsePermission: "Allow FreightMind to use your location to track shipments and provide GPS updates."
        }
      ]
    ],
    // Override package version checks for compatibility
    packagerOpts: {
      config: "metro.config.js"
    },
    // Force SDK 51 compatibility mode
    extra: {
      compatibilityMode: "sdk51",
      suppressVersionWarnings: true
    }
  }
};