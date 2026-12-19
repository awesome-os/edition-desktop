import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  DESKTOP_PROFILE,
  getDesktopBootConfig,
  getDesktopProfile,
  getDesktopShellPreset,
} from '../src/index.mts';
import {
  capabilityManifest,
  createDesktopEditionCapability,
} from '../src/capability.mts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('DESKTOP_PROFILE configures default-bore kernel, zero telemetry, atomic updates, and core capabilities', () => {
  assert.equal(DESKTOP_PROFILE.id, 'io.github.awesome-os.edition-desktop');
  assert.equal(DESKTOP_PROFILE.edition, 'edition-desktop');
  assert.equal(DESKTOP_PROFILE.kernelCapability, 'io.github.awesome-os.kernel-linux');
  assert.equal(DESKTOP_PROFILE.kernelProfile, 'default-bore');

  assert.equal(DESKTOP_PROFILE.telemetry.enabled, false);
  assert.equal(DESKTOP_PROFILE.telemetry.crashReports, false);
  assert.equal(DESKTOP_PROFILE.telemetry.usageMetrics, false);

  assert.equal(DESKTOP_PROFILE.updates.provider, 'io.github.awesome-os.cap-updater');
  assert.equal(DESKTOP_PROFILE.updates.atomic, true);
  assert.equal(DESKTOP_PROFILE.updates.rollbackEnabled, true);
  assert.equal(DESKTOP_PROFILE.updates.recoveryProvider, 'io.github.awesome-os.cap-recovery');

  const expectedCapabilities = [
    'io.github.awesome-os.cap-wm',
    'io.github.awesome-os.cap-desktop',
    'io.github.awesome-os.cap-notebook',
    'io.github.awesome-os.cap-labels',
    'io.github.awesome-os.cap-noqtis',
    'io.github.awesome-os.cap-updater',
    'io.github.awesome-os.cap-recovery',
  ];
  assert.deepEqual(DESKTOP_PROFILE.includedCapabilities, expectedCapabilities);
  assert.equal(getDesktopProfile(), DESKTOP_PROFILE);
  assert.ok(Object.isFrozen(DESKTOP_PROFILE));
});

test('getDesktopBootConfig returns deterministic default-bore kernel cmdline flags', () => {
  const first = getDesktopBootConfig();
  const second = getDesktopBootConfig();

  assert.equal(first.kernelCapability, 'io.github.awesome-os.kernel-linux');
  assert.equal(first.kernelProfile, 'default-bore');
  assert.deepEqual(first.cmdlineFlags, second.cmdlineFlags);
  assert.equal(first.cmdline, second.cmdline);
  assert.equal(first.cmdline, first.cmdlineFlags.join(' '));

  for (const flag of ['quiet', 'splash', 'nowatchdog', 'threadirqs', 'preempt=full']) {
    assert.ok(first.cmdlineFlags.includes(flag), `Missing expected kernel flag: ${flag}`);
  }
});

test('getDesktopShellPreset defaults to win311 parity with win311-classic theme and Liquid Glass path', () => {
  const preset = getDesktopShellPreset();
  assert.equal(preset.shellMode, 'win311');
  assert.equal(preset.theme, 'win311-classic');
  assert.equal(preset.windowManager, 'io.github.awesome-os.cap-wm');
  assert.equal(preset.desktopShell, 'io.github.awesome-os.cap-desktop');
  assert.deepEqual(preset.supportedShellModes, ['win311', 'liquid-glass']);
  assert.ok(preset.pinnedApps.length > 0);
  assert.ok(preset.pinnedApps.includes('program-manager'));
  assert.ok(preset.pinnedApps.includes('file-manager'));
  assert.ok(preset.pinnedApps.includes('notebook'));
  assert.ok(Object.isFrozen(preset));
  assert.ok(Object.isFrozen(preset.pinnedApps));
});

test('Capability manifest, runtime entrypoint, and prebuilt/manifest conform to SemVer-Triplet Algebra', () => {
  assert.equal(capabilityManifest.id, 'io.github.awesome-os.edition-desktop');
  assert.equal(capabilityManifest.license, 'Apache-2.0');
  assert.equal(capabilityManifest.isolation, 'section');
  assert.equal(capabilityManifest.kernelProfile, 'default-bore');
  assert.deepEqual(capabilityManifest.kinds, ['edition']);
  assert.deepEqual(capabilityManifest.requires, [
    'io.github.awesome-os.kernel-linux',
    'io.github.awesome-os.cap-wm',
    'io.github.awesome-os.cap-desktop',
    'io.github.awesome-os.cap-notebook',
    'io.github.awesome-os.cap-labels',
    'io.github.awesome-os.cap-noqtis',
    'io.github.awesome-os.cap-updater',
    'io.github.awesome-os.cap-recovery',
  ]);
  assert.deepEqual(capabilityManifest.provides, [
    'edition.desktop',
    'edition.desktop.profile',
    'edition.desktop.bootConfig',
    'edition.desktop.shellPreset',
  ]);
  assert.match(
    String(capabilityManifest.version),
    /^0\.0\.0-t[a-f0-9]{8}\.[a-f0-9]{8}\.[a-f0-9]{8}\.0$/,
  );

  const cap = createDesktopEditionCapability();
  assert.equal(cap['edition.desktop'](), DESKTOP_PROFILE);
  assert.equal(cap['edition.desktop.profile'](), DESKTOP_PROFILE);
  assert.deepEqual(cap['edition.desktop.bootConfig'](), getDesktopBootConfig());
  assert.equal(cap['edition.desktop.shellPreset'](), getDesktopShellPreset());

  const prebuiltText = readFileSync(join(root, 'prebuilt', 'manifest'), 'utf8');
  assert.match(prebuiltText, /^abi=[a-f0-9]{8}$/m);
  assert.match(prebuiltText, /^signature=[a-f0-9]{8}$/m);
  assert.match(prebuiltText, /^impl=[a-f0-9]{8}$/m);
});
