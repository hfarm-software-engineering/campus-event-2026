import fs from "node:fs";
import path from "node:path";

export function recordConfirmation(instancePath, email, eventId) {
  fs.mkdirSync(instancePath, { recursive: true });
  fs.appendFileSync(
    path.join(instancePath, "outbox.log"),
    `confirmation email=${email} event=${eventId}\n`,
  );
}

