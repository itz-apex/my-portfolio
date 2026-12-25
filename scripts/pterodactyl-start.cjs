"use strict";

const { spawn } = require("node:child_process");
const { resolve } = require("node:path");

const root = resolve(__dirname, "..");
const startupScript = resolve(__dirname, "pterodactyl-start.sh");
const child = spawn("bash", [startupScript], {
  cwd: root,
  env: process.env,
  stdio: "inherit",
});

let receivedSignal = null;
const signalExitCodes = { SIGINT: 130, SIGTERM: 143 };

for (const signal of Object.keys(signalExitCodes)) {
  process.on(signal, () => {
    receivedSignal = signal;
    if (child.exitCode === null && child.signalCode === null) child.kill(signal);
  });
}

child.on("error", (error) => {
  console.error(`Could not launch the Pterodactyl startup script: ${error.message}`);
  process.exitCode = 1;
});

child.on("exit", (code, signal) => {
  process.exitCode = receivedSignal
    ? signalExitCodes[receivedSignal]
    : signal
      ? signalExitCodes[signal] ?? 1
      : code ?? 1;
});
