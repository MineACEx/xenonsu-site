import type { Dict } from './dict';

export const en: Dict = {
  meta: {
    title: 'XenonSU',
    description:
      'XenonSU keeps upstream KernelSU supercall ABI and module compatibility, adds an optional Stealth v2 kernel-hiding engine, and rebuilds every screen on ColorOS 17 COUI.',
  },

  nav: {
    product: 'Product',
    docs: 'Docs',
    download: 'Download',
    github: 'GitHub',
    language: 'Language',
    theme: 'Appearance',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeAuto: 'System',
    menu: 'Menu',
    close: 'Close',
  },

  hero: {
    eyebrow: 'KernelSU · ColorOS 17',
    title: 'Root, drawn in colour',
    lead:
      'A manager that belongs on a ColorOS phone. Same kernel interface, same module format, same su — the whole surface rebuilt on the component library ColorOS itself is drawn with.',
    primary: 'Get XenonSU',
    secondary: 'Read the docs',
    legacy: 'Legacy site',
    legacyHref: 'https://mineacex.github.io/XenonSU/',
    facts: [
      { k: '8', v: 'kernel modules bundled' },
      { k: '5', v: 'languages' },
      { k: 'GPL-3.0', v: 'same as upstream' },
    ],
    meta: 'GPL-3.0 · arm64-v8a · Android 13+',
  },

  stage: {
    scroll: 'Scroll',
  },

  features: {
    kicker: 'Architecture & craft',
    title: 'Upstream contracts intact. Stealth & surface evolved',
    lead:
      'XenonSU preserves KernelSU\'s allowlist and module contracts, layers an optional Stealth v2 engine on the stable public ABI, and rebuilds every screen on COUI.',
    items: [
      {
        title: 'Kernel-level, not a wrapper',
        body:
          'Root is granted by the kernel module, not by editing a system partition. Nothing is written to disk, and /system stays as the vendor shipped it.',
      },
      {
        title: 'Stealth v2',
        body:
          'The kernel answers a chosen app\'s probes itself: paths and root traces return -ENOENT, the property area is served a sanitised copy, partitions report as stock read-only, and @magisk / @ksu sockets refuse the connection. Only the UIDs you tick are affected — init and already-authorised apps bypass the whole path.',
      },
      {
        title: 'G2, everywhere',
        body:
          'Cards use continuous-curvature corners: the superellipse curvature falls to zero where the edge meets the corner, so there is no visible kink. Pills get the same treatment through a sampled clip path.',
      },
      {
        title: 'Card workshop',
        body:
          'The home Bento grid reorders by drag and swaps between four sizes. Four custom slots go further: a title, four visual styles, four internal layouts, twelve icons, and a tap that can run a root shell and echo the output back.',
      },
      {
        title: 'Radiance, not a slab',
        body:
          'Bars do not sit on a fixed translucent plate. The highlight follows the scroll, so the surface reads as glass with light moving under it.',
      },
      {
        title: 'Light, dark, AMOLED, Monet',
        body:
          'Four schemes, a wallpaper-seeded Monet palette, a custom key colour, an accent that can follow your launcher icon, and a hero card you can replace with your own photo.',
      },
      {
        title: 'LKM across Android 12–17',
        body:
          'Every prebuilt module for eight KMIs ships inside the APK, from android12-5.10 through android17-6.18. One package patches directly; no system partition is touched.',
      },
      {
        title: 'AI lab',
        body:
          'A free model channel is built in, so it works with no key. Point it at your modules and it names the two that fight over the same property, or explains what a script actually does. Providers are swappable and tool calls stay read-only behind an allowlist.',
      },
    ],
  },

  invariant: {
    kicker: 'What stays the same',
    title: 'If a module runs on KernelSU, it runs here',
    lead: 'Stealth v2 layers optionally on top of the stable public ABI and starts disabled. Every upstream contract below stays intact.',
    rows: [
      { k: 'Kernel interface', v: 'Upstream KernelSU supercall ABI (UAPI-1 aligned)' },
      { k: 'Daemon', v: 'ksud, same contract' },
      { k: 'Modules', v: '/data/adb/modules, same format' },
      { k: 'App profiles', v: 'Unmodified' },
      { k: 'Allowlist', v: 'Unmodified (hard-isolated from Stealth targets)' },
      { k: 'su compat', v: 'Unmodified' },
      { k: 'SELinux', v: 'Unmodified' },
      { k: 'Licence', v: 'GPL-3.0, same as upstream' },
    ],
  },

  install: {
    kicker: 'Install',
    title: 'Four steps, one patch',
    lead: 'The manager patches a stock boot image and you flash the result. Back up first — that is the only irreversible part.',
    steps: [
      { n: '01', t: 'Back up', d: 'Dump your current boot and init_boot. Keep them off the device.' },
      { n: '02', t: 'Patch', d: 'Open the manager → Install → Select file and patch, and pick your stock image.' },
      { n: '03', t: 'Flash', d: 'Write the patched image back with fastboot and reboot.' },
      { n: '04', t: 'Verify', d: 'The home card should read installed, and ksud kernel supported-kmi should list eight KMIs.' },
    ],
  },

  requirements: {
    kicker: 'Requirements',
    title: 'Check before you flash',
    items: [
      { k: 'Android', v: '13+ for the manager, 12+ for the kernel side' },
      { k: 'Architecture', v: 'arm64-v8a' },
      { k: 'Kernel', v: 'GKI android12-5.10 → android17-6.18' },
      { k: 'Bootloader', v: 'Must be unlocked' },
    ],
    note:
      'A locked bootloader cannot flash a patched image. Unlocking wipes the device — do that first, then install.',
  },

  download: {
    kicker: 'Download',
    title: 'Get the manager',
    lead: 'The APK is built from this repository by GitHub Actions. Every release ships its SHA-256.',
    latest: 'Latest release',
    loading: 'Reading the latest tag…',
    unavailable: 'Could not reach GitHub. Open the releases page directly.',
    version: 'Version',
    size: 'Size',
    published: 'Published',
    source: 'Source',
    mirror: 'Mirror',
    noMirror: 'Direct (no mirror)',
    mirrorNote: 'Use the mirror if github.com is slow from your network.',
    direct: 'GitHub Releases',
    sha: 'SHA-256',
    shaSums: 'Checksums (SHA256SUMS)',
    signingKey: 'Official V2 Signing Cert SHA-256',
    kmiBundled: 'All 8 GKI kernel modules bundled inside the APK',
    copy: 'Copy',
    copied: 'Copied',
    checksum: 'Verify the download',
    checksumBody: 'Compare the digest of the file you downloaded against the value below. On Windows: certutil -hashfile <file> SHA256.',
  },

  mock: {
    time: '21:36',
    title: 'XenonSU',
    working: 'Working',
    version: 'Version 10200-1',
    lkm: 'LKM',
    superuser: 'Superuser',
    modules: 'Modules',
    managerVersion: 'Manager',
    managerValue: 'v1.2.0 (10200-1)',
    kernelVersion: 'Kernel',
    kernelValue: '6.6.118-android15-8-lunarkernel',
    device: 'Device',
    deviceValue: 'REDMI K90',
    selinux: 'SELinux',
    selinuxValue: 'Enforcing · Strict',
    tabHome: 'Home',
    tabSuperuser: 'Superuser',
    tabModules: 'Modules',
    tabSettings: 'Settings',
    stealthTitle: 'Stealth v2',
    stealthSubtitle: 'Kernel hiding · Selected UIDs only',
    stealthProtected: 'Protected',
    stealthPaths: 'Custom paths',
    stealthBlocked: 'Intercepted',
    stealthRadar: 'Probe radar · Live hits',
  },

  footer: {
    tagline: 'A KernelSU manager rebuilt on the ColorOS 17 component library.',
    product: 'Product',
    resources: 'Resources',
    project: 'Project',
    docs: 'Documentation',
    download: 'Download',
    releases: 'Releases',
    source: 'Source code',
    issues: 'Issues',
    community: 'Community',
    licence: 'Licence',
    built: 'GPL-3.0. Built from the repository it documents.',
    credits: 'Built on KernelSU and COUI.',
  },

  docs: {
    title: 'Documentation',
    onThisPage: 'On this page',
    prev: 'Previous',
    next: 'Next',
    backHome: 'Back to xenonsu.cn',
    edit: 'Source',
    notFound: 'That page does not exist.',
    notFoundBody: 'The address may have changed. Start from the index.',
    sectionGuide: 'Guide',
    sectionProject: 'Project',
    legacy: 'Legacy site',
    search: 'Search docs…',
    searchEmpty: 'No matching pages.',
    copy: 'Copy',
    copied: 'Copied',
  },

  announcement: {
    kicker: 'Announcement',
    close: 'Close',
    confirm: 'Got it',
    changelog: 'v1.2.0 Changelog',
  },
};
