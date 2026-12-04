import type { Lang } from './types';

export interface FeatureItem {
  title: string;
  body: string;
}

export interface Dict {
  meta: { title: string; description: string };
  nav: {
    product: string;
    docs: string;
    download: string;
    github: string;
    language: string;
    theme: string;
    themeLight: string;
    themeDark: string;
    themeAuto: string;
    menu: string;
    close: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    lead: string;
    primary: string;
    secondary: string;
    legacy: string;
    legacyHref: string;
    facts: { k: string; v: string }[];
    meta: string;
  };
  stage: { scroll: string };
  features: { kicker: string; title: string; lead: string; items: FeatureItem[] };
  invariant: { kicker: string; title: string; lead: string; rows: { k: string; v: string }[] };
  install: {
    kicker: string;
    title: string;
    lead: string;
    steps: { n: string; t: string; d: string }[];
  };
  requirements: {
    kicker: string;
    title: string;
    items: { k: string; v: string }[];
    note: string;
  };
  download: {
    kicker: string;
    title: string;
    lead: string;
    latest: string;
    loading: string;
    unavailable: string;
    version: string;
    size: string;
    published: string;
    source: string;
    mirror: string;
    noMirror: string;
    mirrorNote: string;
    direct: string;
    sha: string;
    shaSums: string;
    signingKey: string;
    kmiBundled: string;
    copy: string;
    copied: string;
    checksum: string;
    checksumBody: string;
  };
  mock: {
    time: string;
    title: string;
    working: string;
    version: string;
    lkm: string;
    superuser: string;
    modules: string;
    managerVersion: string;
    managerValue: string;
    kernelVersion: string;
    kernelValue: string;
    device: string;
    deviceValue: string;
    selinux: string;
    selinuxValue: string;
    tabHome: string;
    tabSuperuser: string;
    tabModules: string;
    tabSettings: string;
    stealthTitle: string;
    stealthSubtitle: string;
    stealthProtected: string;
    stealthPaths: string;
    stealthBlocked: string;
    stealthRadar: string;
  };
  footer: {
    tagline: string;
    product: string;
    resources: string;
    project: string;
    docs: string;
    download: string;
    releases: string;
    source: string;
    issues: string;
    community: string;
    licence: string;
    built: string;
    credits: string;
  };
  docs: {
    title: string;
    onThisPage: string;
    prev: string;
    next: string;
    backHome: string;
    edit: string;
    notFound: string;
    notFoundBody: string;
    sectionGuide: string;
    sectionProject: string;
    legacy: string;
    search: string;
    searchEmpty: string;
    copy: string;
    copied: string;
  };
  announcement: {
    kicker: string;
    close: string;
    confirm: string;
    changelog: string;
  };
}

export type DictFor = Record<Lang, Dict>;
