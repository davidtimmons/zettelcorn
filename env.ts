import pkg from "./package.json" with { type: "json" };

export default Object.freeze({
  ZETTELCORN_APP_NAME: pkg.name,
  ZETTELCORN_VERSION: pkg.version,
});
