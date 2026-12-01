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
