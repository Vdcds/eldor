const {
  withAndroidManifest,
  withGradleProperties,
} = require('expo/config-plugins');

const SUPPORTED_VIEW_MIMES = [
  'application/pdf',
  'application/epub+zip',
  'application/vnd.comicbook+zip',
  'application/vnd.comicbook-rar',
  'application/x-cbz',
  'application/x-cbr',
  'application/x-cb7',
  'application/x-cbt',
  'application/x-rar-compressed',
  'application/vnd.rar',
  'application/x-7z-compressed',
  'application/zip',
  'text/plain',
  'text/markdown',
  'audio/*',
];

const SUPPORTED_SEND_MIMES = [
  ...SUPPORTED_VIEW_MIMES,
  'application/octet-stream',
];

const EXTENSIONS = [
  'cbz',
  'cbr',
  'cb7',
  'cbt',
  'epub',
  'pdf',
  'rar',
  '7z',
  'm4b',
];

function dottedPatterns(ext) {
  const lower = ext.toLowerCase();
  const upper = ext.toUpperCase();
  // Android's pathPattern wildcard is quirky around multiple dots in filenames
  // (e.g. "Batman.vs.Superman.01.cbr"), so declare explicit dot-depth patterns.
  const prefixes = ['.*', '.*\\..*', '.*\\..*\\..*', '.*\\..*\\..*\\..*', '.*\\..*\\..*\\..*\\..*'];
  const out = [];
  for (const prefix of prefixes) {
    out.push(`${prefix}\\.${lower}`);
    if (upper !== lower) out.push(`${prefix}\\.${upper}`);
  }
  return out;
}

function ensurePermission(manifest, name, extra = {}) {
  manifest['uses-permission'] = manifest['uses-permission'] || [];
  const exists = manifest['uses-permission'].some(
    (entry) => entry.$?.['android:name'] === name,
  );
  if (!exists) {
    manifest['uses-permission'].push({
      $: { 'android:name': name, ...extra },
    });
  }
}

function setGradleProperty(props, key, value) {
  const existing = props.find(
    (item) => item.type === 'property' && item.key === key,
  );
  if (existing) {
    existing.value = value;
  } else {
    props.push({ type: 'property', key, value });
  }
}

function withEldorGradleOptimizations(config) {
  return withGradleProperties(config, (mod) => {
    // Ship a lean arm64-v8a phone APK (cuts ~74 MB of emulator/32-bit ABIs),
    // compress native .so libs, and drop unused PDFBox post-quantum tables.
    setGradleProperty(mod.modResults, 'reactNativeArchitectures', 'arm64-v8a');
    setGradleProperty(mod.modResults, 'expo.useLegacyPackaging', 'true');
    setGradleProperty(
      mod.modResults,
      'android.packagingOptions.excludes',
      'org/bouncycastle/pqc/**',
    );
    return mod;
  });
}

function withEldorAndroid(config) {
  config = withEldorGradleOptimizations(config);
  return withAndroidManifest(config, (mod) => {
    const manifest = mod.modResults.manifest;

    ensurePermission(manifest, 'android.permission.MANAGE_EXTERNAL_STORAGE');
    ensurePermission(manifest, 'android.permission.POST_NOTIFICATIONS');
    ensurePermission(manifest, 'android.permission.READ_EXTERNAL_STORAGE', {
      'android:maxSdkVersion': '32',
    });

    const application = manifest.application?.[0];
    const mainActivity = application?.activity?.find(
      (activity) =>
        activity.$?.['android:name'] === '.MainActivity' ||
        activity.$?.['android:name']?.endsWith('.MainActivity'),
    );

    if (mainActivity) {
      mainActivity['intent-filter'] = (
        mainActivity['intent-filter'] || []
      ).filter((filter) => filter.$?.['android:label'] !== 'Eldor Document');

      // 1. Open with Eldor by MIME type (content:// and file://)
      mainActivity['intent-filter'].push({
        $: { 'android:label': 'Eldor Document' },
        action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
        category: [
          { $: { 'android:name': 'android.intent.category.DEFAULT' } },
          { $: { 'android:name': 'android.intent.category.BROWSABLE' } },
        ],
        data: [
          { $: { 'android:scheme': 'content' } },
          { $: { 'android:scheme': 'file' } },
          ...SUPPORTED_VIEW_MIMES.map((mime) => ({
            $: { 'android:mimeType': mime },
          })),
        ],
      });

      // 2. Open with Eldor by file extension (handles octet-stream from Files/Telegram/Chrome)
      mainActivity['intent-filter'].push({
        $: { 'android:label': 'Eldor Document' },
        action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
        category: [
          { $: { 'android:name': 'android.intent.category.DEFAULT' } },
          { $: { 'android:name': 'android.intent.category.BROWSABLE' } },
        ],
        data: [
          { $: { 'android:scheme': 'content' } },
          { $: { 'android:scheme': 'file' } },
          { $: { 'android:host': '*' } },
          { $: { 'android:mimeType': '*/*' } },
          ...EXTENSIONS.flatMap((ext) =>
            dottedPatterns(ext).map((pattern) => ({
              $: { 'android:pathPattern': pattern },
            })),
          ),
        ],
      });

      // 3. Share to Eldor (Telegram, WhatsApp, Files, Drive)
      mainActivity['intent-filter'].push({
        $: { 'android:label': 'Eldor Document' },
        action: [{ $: { 'android:name': 'android.intent.action.SEND' } }],
        category: [{ $: { 'android:name': 'android.intent.category.DEFAULT' } }],
        data: SUPPORTED_SEND_MIMES.map((mime) => ({
          $: { 'android:mimeType': mime },
        })),
      });
    }

    return mod;
  });
}

module.exports = withEldorAndroid;
