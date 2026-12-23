/**
 * Dynamic Expo config. GitHub Pages project sites are hosted at
 * https://<user>.github.io/<repo>/ so a Pages export must set EXPO_BASE_URL
 * (for this repo: /move_habibi). Root hosts leave it unset.
 */
module.exports = ({ config }) => {
  const baseUrl = process.env.EXPO_BASE_URL?.trim();
  if (!baseUrl) {
    return config;
  }

  return {
    ...config,
    experiments: {
      ...config.experiments,
      baseUrl,
    },
  };
};
