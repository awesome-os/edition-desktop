/**
 * @file src/capability.mts
 * @description Awesome-OS Capability entrypoint (`io.github.awesome-os.edition-desktop`).
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DESKTOP_PROFILE,
  getDesktopBootConfig,
  getDesktopProfile,
  getDesktopShellPreset,
} from './index.mts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const capabilityManifest = JSON.parse(
  readFileSync(join(root, 'manifest.json'), 'utf8'),
) as Record<string, unknown>;

export {
  DESKTOP_PROFILE,
  getDesktopBootConfig,
  getDesktopProfile,
  getDesktopShellPreset,
};

export function createDesktopEditionCapability() {
  return {
    'edition.desktop': () => getDesktopProfile(),
    'edition.desktop.profile': () => getDesktopProfile(),
    'edition.desktop.bootConfig': () => getDesktopBootConfig(),
    'edition.desktop.shellPreset': () => getDesktopShellPreset(),
  };
}
