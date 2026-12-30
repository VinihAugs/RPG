const fs = require("node:fs");
const path = require("node:path");
module.exports = function messages(locale) {
  const dir = path.resolve(__dirname, "../apps/frontend/src/locales", locale);
  return Object.fromEntries(
    fs
      .readdirSync(dir)
      .flatMap((file) =>
        Object.entries(
          JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")),
        ).map(([key, value]) => [
          path.basename(file, ".json") + "." + key,
          value,
        ]),
      ),
  );
};
