/**
 * @file src/index.mts
 * @description Awesome-OS Desktop Edition Capability (`io.github.awesome-os.edition-desktop`).
 * Defines the standard end-user workstation profile (`default-bore` kernel),
 * deterministic boot configuration, and default shell preset starting with
 * Windows 3.11 parity (`cap-wm` + `cap-desktop`) and evolving to Liquid Glass.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export type DesktopShellMode = 'win311' | 'liquid-glass';

export interface DesktopTelemetryPolicy {
  readonly enabled: boolean;
  readonly crashReports: boolean;
  readonly usageMetrics: boolean;
}

export interface DesktopUpdatePolicy {
  readonly provider: string;
  readonly atomic: boolean;
  readonly rollbackEnabled: boolean;
  readonly recoveryProvider: string;
}

export interface DesktopShellPreset {
  readonly shellMode: DesktopShellMode;
  readonly theme: string;
  readonly windowManager: string;
  readonly desktopShell: string;
  readonly supportedShellModes: readonly DesktopShellMode[];
  readonly pinnedApps: readonly string[];
}

export interface DesktopProfile {
  readonly id: 'io.github.awesome-os.edition-desktop';
  readonly edition: 'edition-desktop';
  readonly kernelCapability: 'io.github.awesome-os.kernel-linux';
  readonly kernelProfile: 'default-bore';
  readonly telemetry: DesktopTelemetryPolicy;
  readonly updates: DesktopUpdatePolicy;
  readonly shellPreset: DesktopShellPreset;
  readonly includedCapabilities: readonly string[];
}

export interface DesktopBootConfig {
  readonly kernelCapability: 'io.github.awesome-os.kernel-linux';
  readonly kernelProfile: 'default-bore';
  readonly cmdlineFlags: readonly string[];
  readonly cmdline: string;
}

interface RawEditionCatalog {
  readonly schemaVersion: number;
  readonly edition: 'edition-desktop';
  readonly kernelProfile: 'default-bore';
  readonly telemetry: DesktopTelemetryPolicy;
  readonly updates: DesktopUpdatePolicy;
  readonly shellPreset: DesktopShellPreset;
  readonly capabilities: readonly string[];
  readonly bootCmdlineFlags: readonly string[];
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(
  readFileSync(join(root, 'edition.json'), 'utf8'),
) as RawEditionCatalog;

const freezeArray = <T,>(items: readonly T[]): readonly T[] => Object.freeze([...items]);

export const DESKTOP_PROFILE: DesktopProfile = Object.freeze({
  id: 'io.github.awesome-os.edition-desktop',
  edition: catalog.edition,
  kernelCapability: 'io.github.awesome-os.kernel-linux',
  kernelProfile: catalog.kernelProfile,
  telemetry: Object.freeze({ ...catalog.telemetry }),
  updates: Object.freeze({ ...catalog.updates }),
  shellPreset: Object.freeze({
    ...catalog.shellPreset,
    supportedShellModes: freezeArray(catalog.shellPreset.supportedShellModes),
    pinnedApps: freezeArray(catalog.shellPreset.pinnedApps),
  }),
  includedCapabilities: freezeArray(catalog.capabilities),
});

/**
 * Returns the complete immutable Desktop Edition profile.
 */
export function getDesktopProfile(): DesktopProfile {
  return DESKTOP_PROFILE;
}

/**
 * Returns deterministic `default-bore` kernel boot configuration and cmdline
 * flags for the Awesome-OS Desktop Edition.
 */
export function getDesktopBootConfig(): DesktopBootConfig {
  const cmdlineFlags = freezeArray(catalog.bootCmdlineFlags);
  return Object.freeze({
    kernelCapability: 'io.github.awesome-os.kernel-linux',
    kernelProfile: catalog.kernelProfile,
    cmdlineFlags,
    cmdline: cmdlineFlags.join(' '),
  });
}

/**
 * Returns the default shell preset (`win311` / `win311-classic`) and pinned
 * workstation applications for `cap-wm` + `cap-desktop`.
 */
export function getDesktopShellPreset(): DesktopShellPreset {
  return DESKTOP_PROFILE.shellPreset;
}
