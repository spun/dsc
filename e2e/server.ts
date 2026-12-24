import config from "../dev.config.json" with { type: "json" };

export const DEV_SERVER = `http://localhost:${config.port}`;
