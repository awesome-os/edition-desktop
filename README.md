# awesome-os/edition-desktop

Awesome-OS Desktop Edition Capability (`io.github.awesome-os.edition-desktop`).

Clean end-user Awesome-OS workstation built on the `default-bore` flavor of `awesome-os/kernel-linux`, starting with Windows 3.11 parity (`cap-wm` + `cap-desktop`) and evolving to Liquid Glass:

- **`cap-wm`** & **`cap-desktop`** — Window manager and desktop shell (`win311` / `win311-classic` default, `modern-glass` supported)
- **`cap-notebook`** — Integrated note-taking and document workspace
- **`cap-labels`** — Semantic tagging and metadata organization
- **`cap-noqtis`** — Post-quantum cryptographic signing and verification
- **`cap-updater`** & **`cap-recovery`** — Atomic updates with rollback and verified recovery

## Defaults

- **Kernel profile:** `default-bore` (`quiet`, `splash`, `nowatchdog`, `zswap.enabled=0`, `threadirqs`, `preempt=full`)
- **Shell preset:** `shellMode: "win311"`, `theme: "win311-classic"` (evolves to `modern-glass`)
- **Pinned apps:** `program-manager`, `file-manager`, `notebook`, `control-panel`, `terminal`, `updater`
- **Telemetry:** Disabled (`enabled: false`, `crashReports: false`, `usageMetrics: false`)
- **Updates:** Atomic updates with rollback enabled

## Commands

```bash
npm run build:prebuilt
npm test
```

## License

Apache-2.0 (2027 AwesomeOs contributors)
