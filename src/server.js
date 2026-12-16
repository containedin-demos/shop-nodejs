import { createApp } from "./app.js";

const port = Number(process.env.PORT) || 3000;
// 0.0.0.0, so the shop is reachable from outside a container or sandbox.
createApp().listen(port, "0.0.0.0", () => console.log(`shop listening on http://0.0.0.0:${port}`));
