import type { Dict } from './dict';

export const zh: Dict = {
  meta: {
    title: 'XenonSU',
    description:
      'XenonSU 完整兼容上游 KernelSU supercall ABI 与模块生态，内核侧内置可选 Stealth v2 隐身引擎，所有界面由 ColorOS 17 COUI 重建。',
  },

  nav: {
    product: '产品',
    docs: '文档',
    download: '下载',
    github: 'GitHub',
    language: '语言',
    theme: '外观',
    themeLight: '浅色',
    themeDark: '深色',
    themeAuto: '跟随系统',
    menu: '菜单',
    close: '关闭',
  },

  hero: {
    eyebrow: 'KernelSU · ColorOS 17',
    title: 'Root|也是彩色的',
    lead:
      '一个该长在 ColorOS 手机上的管理器。同一套内核接口、同一种模块格式、同一个 su——变的只是你看到的表面，而它现在由 ColorOS 自己那套组件库绘制。',
    primary: '获取 XenonSU',
    secondary: '读文档',
    legacy: '旧官网',
    legacyHref: 'https://mineacex.github.io/XenonSU/zh/',
    facts: [
      { k: '8', v: '个内置内核模块' },
      { k: '5', v: '种语言' },
      { k: 'GPL-3.0', v: '与上游一致' },
    ],
    meta: 'GPL-3.0 · arm64-v8a · Android 13+',
  },

  stage: { scroll: '滚动' },

  features: {
    kicker: '架构与体验',
    title: '上游契约不变，隐身与表面全面进化',
    lead:
      '完整保留 KernelSU 的授权语义与模块生态，在稳定公开 ABI 之上叠加内核级 Stealth v2 隐身引擎，并用 COUI 彻底重塑每一块玻璃与动效。',
    items: [
      {
        title: '内核级，不是外壳',
        body:
          'root 由内核模块授予，不靠改系统分区。磁盘上不留修改痕迹，/system 保持出厂原样。',
      },
      {
        title: 'Stealth v2 · 隐身引擎',
        body:
          '内核层拦下指定 App 的探测：路径与 root 痕迹返回 -ENOENT，属性区换成洗白副本，分区材质报成原厂只读，@magisk / @ksu 这类 socket 直接拒连。只对勾选的 UID 生效，init 与已授权应用全程旁路。',
      },
      {
        title: 'G2，无处不在',
        body:
          '卡片使用连续曲率圆角：超椭圆在直边与角相接处的曲率归零，所以没有可见的折痕。胶囊用采样出的裁剪路径做同样处理。',
      },
      {
        title: '卡片工坊',
        body:
          '主页 Bento 可拖拽排序、四档尺寸互换。另有四个自定义卡片槽位：标题、四套样式、四种布局、十二个图标，点击可以跑一段 Root Shell 并回显输出。',
      },
      {
        title: '凝光，不是色块',
        body:
          '栏体不是一块固定透明的底板。高光跟着滚动走，表面因此读起来像玻璃底下有光在移动。',
      },
      {
        title: '浅色、深色、AMOLED、莫奈',
        body:
          '四种模式，加上从壁纸取色的莫奈动态取色、可自定的主题色、跟随桌面图标的强调色，以及可以换成自己图片的英雄卡背景。',
      },
      {
        title: 'LKM 覆盖 Android 12–17',
        body:
          '八个 KMI 的预编译内核模块全部内置在 APK 里，从 android12-5.10 到 android17-6.18。装一个包就能直接修补，不必改动系统分区。',
      },
      {
        title: 'AI 实验室',
        body:
          '自带免费模型通道，不填 key 就能用。读你装的模块指出谁和谁抢同一个属性，或者把模块脚本讲成人话。供应商可换，工具调用按白名单只读。',
      },
    ],
  },

  invariant: {
    kicker: '没变的部分',
    title: '能在 KernelSU 上跑的模块，这里也能跑',
    lead: 'Stealth v2 仅在公开稳定 ABI 上按需叠加且默认关闭；下面每一条上游核心契约都完整保留，一字未改。',
    rows: [
      { k: '内核接口', v: '上游 KernelSU supercall ABI（UAPI-1 对齐）' },
      { k: '守护进程', v: 'ksud，同一份契约' },
      { k: '模块', v: '/data/adb/modules，同一种格式' },
      { k: '应用配置', v: '未改动' },
      { k: '授权列表', v: '未改动（与隐身名单硬隔离）' },
      { k: 'su 兼容', v: '未改动' },
      { k: 'SELinux', v: '未改动' },
      { k: '协议', v: 'GPL-3.0，与上游一致' },
    ],
  },

  install: {
    kicker: '安装',
    title: '四步，一次修补',
    lead: '管理器修补原厂 boot 镜像，你把结果刷回去。先备份——那是整条流程里唯一不可逆的一步。',
    steps: [
      { n: '01', t: '备份', d: '导出当前的 boot 与 init_boot，别留在设备上。' },
      { n: '02', t: '修补', d: '打开应用 → 安装 → 选择文件并修补，选中你的原厂镜像。' },
      { n: '03', t: '刷入', d: '用 fastboot 把修补后的镜像写回去，重启。' },
      { n: '04', t: '验证', d: '主页卡片应显示已安装，ksud kernel supported-kmi 应列出八个 KMI。' },
    ],
  },

  requirements: {
    kicker: '环境要求',
    title: '刷之前先对一遍',
    items: [
      { k: 'Android', v: '管理器需 13+，内核侧需 12+' },
      { k: '架构', v: 'arm64-v8a' },
      { k: '内核', v: 'GKI android12-5.10 → android17-6.18' },
      { k: 'Bootloader', v: '必须解锁' },
    ],
    note: '未解锁的 bootloader 刷不进修补镜像。解锁会清空设备——先解锁，再安装。',
  },

  download: {
    kicker: '下载',
    title: '拿到管理器',
    lead: 'APK 由本仓库的 GitHub Actions 构建，每个 release 都附带 SHA-256。',
    latest: '最新版本',
    loading: '正在读取最新 tag…',
    unavailable: '连不上 GitHub，请直接打开 releases 页面。',
    version: '版本',
    size: '大小',
    published: '发布于',
    source: '来源',
    mirror: '镜像',
    noMirror: '不使用镜像',
    mirrorNote: '如果 github.com 在你的网络下很慢，走镜像。',
    direct: 'GitHub Releases',
    sha: 'SHA-256',
    shaSums: '校验文件 (SHA256SUMS)',
    signingKey: '官方 V2 签名证书 SHA-256',
    kmiBundled: 'APK 已内置全部 8 个 GKI 内核模块',
    copy: '复制',
    copied: '已复制',
    checksum: '校验下载',
    checksumBody: '把你下载到文件的摘要与下面的值对比。Windows 下：certutil -hashfile <文件> SHA256。',
  },

  mock: {
    time: '21:36',
    title: 'XenonSU',
    working: '工作中',
    version: '版本：10200-1',
    lkm: 'LKM',
    superuser: '超级用户',
    modules: '模块',
    managerVersion: '管理器版本',
    managerValue: 'v1.2.0 (10200-1)',
    kernelVersion: '内核版本',
    kernelValue: '6.6.118-android15-8-lunarkernel',
    device: '设备型号',
    deviceValue: 'REDMI K90',
    selinux: 'SELinux 状态',
    selinuxValue: '强制 · 严格',
    tabHome: '主页',
    tabSuperuser: '超级用户',
    tabModules: '模块',
    tabSettings: '设置',
    stealthTitle: 'Stealth v2',
    stealthSubtitle: '内核隐身 · 仅对勾选 UID 生效',
    stealthProtected: '受保护应用',
    stealthPaths: '自定义路径',
    stealthBlocked: '累计拦截',
    stealthRadar: '探针雷达 · 实时命中',
  },

  footer: {
    tagline: '一个用 ColorOS 17 组件库重写的 KernelSU 管理器。',
    product: '产品',
    resources: '资源',
    project: '项目',
    docs: '文档',
    download: '下载',
    releases: '发行版',
    source: '源码',
    issues: '问题反馈',
    community: '社区',
    licence: '协议',
    built: 'GPL-3.0。由它所记录的那个仓库构建。',
    credits: '构建于 KernelSU 与 COUI 之上。',
  },

  docs: {
    title: '文档',
    onThisPage: '本页内容',
    prev: '上一篇',
    next: '下一篇',
    backHome: '返回 xenonsu.cn',
    edit: '源文件',
    notFound: '这一页不存在。',
    notFoundBody: '地址可能已经变了。从索引开始吧。',
    sectionGuide: '指南',
    sectionProject: '项目',
    legacy: '旧官网',
    search: '搜索文档…',
    searchEmpty: '未找到匹配的文档。',
    copy: '复制',
    copied: '已复制',
  },

  announcement: {
    kicker: '公告',
    close: '关闭',
    confirm: '知道了',
    changelog: 'v1.2.0 更新日志',
  },
};
