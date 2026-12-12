// Server only: reads the approved facts the chat assistant answers from.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export function readProfile() {
  const raw = readFileSync(join(process.cwd(), "data", "profile.md"), "utf8");
  const facts = raw
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^status:.*$/m, "")
    .trim();
  const approved = /^status:\s*approved\s*$/m.test(raw) && !facts.includes("[UNSURE");

  // A draft can be tried with `npm run dev`, but never goes out in a production build.
  return { facts, live: approved || process.env.NODE_ENV === "development" };
}
