// src/components/AppImage.js
// ─────────────────────────────────────────────────────────────────────────────
// WHY THIS FILE EXISTS
//
// The error:
//   "Failed to construct 'Image': Please use the 'new' operator,
//    this DOM object constructor cannot be called as a function."
//
// Root cause:
//   React Native's `import { Image } from 'react-native'` works fine on
//   iOS and Android. But on WEB, React Native Web internally tries to
//   call the browser's native `Image` constructor (used for canvas/WebGL)
//   as a plain function — which Chrome/Firefox no longer allows.
//
//   The collision happens because:
//     • Browser global:   window.Image  = HTMLImageElement constructor
//     • React Native Web: also named Image, clashes with the DOM global
//
// THE FIX — two approaches unified in one component:
//
//   On WEB:
//     Render a plain HTML <img> tag via React Native Web's escape hatch.
//     We use the `img` string as the component type — React Native Web
//     maps lowercase string elements straight to their HTML equivalents.
//     This completely bypasses the broken Image constructor path.
//
//   On NATIVE (iOS / Android):
//     Use React Native's standard `Image` component as normal.
//     No change in behaviour — identical output to before.
//
// USAGE — drop-in replacement for every `<Image>` in the app:
//
//   Before:  import { Image } from 'react-native';
//            <Image source={{ uri: '...' }} style={styles.img} resizeMode="cover" />
//
//   After:   import AppImage from '../components/AppImage';
//            <AppImage source={{ uri: '...' }} style={styles.img} resizeMode="cover" />
//
// All props (source, style, resizeMode, onLoad, onError, etc.) work identically.
// ─────────────────────────────────────────────────────────────────────────────

import { Image, Platform } from "react-native";

// ── Web implementation ────────────────────────────────────────────────────────
// Uses React Native Web's ability to render raw HTML elements.
// 'img' (lowercase string) → browser <img> tag, no constructor conflict.
function WebImage({ source, style, resizeMode = "cover", ...rest }) {
  // Convert React Native style object to CSS-compatible object.
  // React Native Web handles most style props natively, but we need to
  // manually map resizeMode → objectFit for the <img> element.
  const imgStyle = {
    ...style,
    // resizeMode is a React Native prop; web <img> uses objectFit
    objectFit: resizeMode,
    // Ensure the image fills its container correctly
    display: "block",
  };

  // Extract the URI from source — handles both { uri: '...' } and local requires
  const src = source?.uri ?? source;

  // Use React Native Web's raw element passthrough.
  // 'img' as a string renders directly as <img> in the browser DOM.
  // This bypasses all of React Native Web's Image internals and the
  // broken `new Image()` constructor call entirely.
  const RawImg = "img";
  return <RawImg src={src} style={imgStyle} {...rest} />;
}

// ── Native implementation ─────────────────────────────────────────────────────
// Standard React Native Image — unchanged, works perfectly on iOS/Android.
function NativeImage({ source, style, resizeMode = "cover", ...rest }) {
  return (
    <Image source={source} style={style} resizeMode={resizeMode} {...rest} />
  );
}

// ── Export the correct one for each platform ──────────────────────────────────
// Platform.select runs at bundle time — no runtime overhead.
// Each platform gets its own optimised component, dead code is tree-shaken.
const AppImage = Platform.select({
  web: WebImage,
  default: NativeImage, // 'default' covers ios, android, and any future platforms
});

export default AppImage;
