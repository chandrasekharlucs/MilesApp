// plugins/withAutofillHighlight.js
//
// Android paints an amber/yellow overlay on any field filled by an autofill
// service (the "suggested phone number" chip above the keyboard). That overlay
// is a theme attribute, not something React Native can style per-input, so we
// set it to transparent in AppTheme.
//
// `android/` is generated (and gitignored), so this plugin applies the change
// during `expo prebuild` instead of editing the generated styles.xml by hand.
const { withAndroidStyles } = require("@expo/config-plugins");

const ATTR = "android:autofilledHighlight";

module.exports = function withAutofillHighlight(config) {
  return withAndroidStyles(config, (cfg) => {
    const resources = cfg.modResults.resources;
    const appTheme = (resources.style || []).find(
      (style) => style.$ && style.$.name === "AppTheme",
    );

    if (!appTheme) return cfg;

    appTheme.item = appTheme.item || [];

    const existing = appTheme.item.find(
      (item) => item.$ && item.$.name === ATTR,
    );

    if (existing) {
      existing._ = "@android:color/transparent";
    } else {
      appTheme.item.push({
        _: "@android:color/transparent",
        $: { name: ATTR },
      });
    }

    return cfg;
  });
};
