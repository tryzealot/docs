const redocusaurus = require("redocusaurus").default;

module.exports = async function redocusaurusI18n(context, opts = {}) {
  const { specsByLocale = {}, route = "/api/v1", ...rest } = opts;
  const locale = context.i18n?.currentLocale || "en";
  const spec = specsByLocale[locale] || specsByLocale.en;

  return redocusaurus(context, {
    ...rest,
    specs: [
      {
        id: "api-v1",
        spec,
        route,
      },
    ],
  });
};
