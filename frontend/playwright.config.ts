import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@playwright/test";

// End-to-end tests: a real browser plays against the real backend, which also serves the built frontend.
// Run with: npm run e2e

const chemin = (relatif: string) => fileURLToPath(new URL(relatif, import.meta.url));

// Python of the backend's virtual environment if there is one, otherwise the one of the system
const venv = [chemin("../backend/.venv/Scripts/python.exe"), chemin("../backend/.venv/bin/python")].find(existsSync);
const python = venv ? `"${venv}"` : "python";

// Not 8000, so the tests never touch a game running on the developer's machine
export const PORT = 8100;
export const PORT_CHRONO_COURT = 8101; // same backend with a timer of a few seconds, to test the defeat

const serveur = {
  cwd: chemin("./e2e"), // the backend reads its fake USB key from here (e2e/fake_usb)
  env: { PYTHONPATH: chemin("../backend"), PYTHONDONTWRITEBYTECODE: "1" },
  reuseExistingServer: false,
};

export default defineConfig({
  testDir: "./e2e",
  // The backend holds a single game: the tests run one after the other
  workers: 1,
  timeout: 90_000,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    browserName: "chromium",
    baseURL: `http://127.0.0.1:${PORT}`,
    viewport: { width: 1024, height: 600 }, // screen of the deck
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: [
    {
      ...serveur,
      command: `${python} -m uvicorn main:app --port ${PORT} --log-level warning`,
      url: `http://127.0.0.1:${PORT}/api/game/state`,
    },
    {
      ...serveur,
      command: `${python} -c "import config; config.TIMER_SECONDS = 5; import uvicorn; uvicorn.run('main:app', port=${PORT_CHRONO_COURT}, log_level='warning')"`,
      url: `http://127.0.0.1:${PORT_CHRONO_COURT}/api/game/state`,
    },
  ],
});
