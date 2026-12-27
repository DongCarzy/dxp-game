/*
 * DXP 游戏盒 —— App 自更新（仅 Android App 内生效，网页版自动跳过）
 *
 * 服务器约定：
 *   {UPDATE_BASE}/update/latest.json  版本清单
 *     { versionCode, versionName, url, fileName, size, sha256, notes, publishedAt }
 *   {UPDATE_BASE}/downloads/<fileName>  APK 文件
 */
(function (root) {
  'use strict';

  // ===== 唯一需要配置的地方：更新服务器地址 =====
  var UPDATE_BASE = 'http://8.146.206.196:8080';
  // ==========================================

  var MANIFEST_URL = UPDATE_BASE + '/update/latest.json';
  var $ = function (sel) { return document.querySelector(sel); };

  var Capacitor = root.Capacitor;
  var isAndroidApp = !!(Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android');
  if (!isAndroidApp) return; // 网页版：什么都不做

  // 注意:Capacitor 7 的安卓运行时(native-bridge.js)没有 registerPlugin,
  // 必须直接用 nativePromise 调用原生插件 @CapacitorPlugin(name = "AppUpdate")
  function call(method, options) {
    return Capacitor.nativePromise('AppUpdate', method, options || {});
  }
  var AppUpdate = {
    getInfo: function () { return call('getInfo'); },
    check: function (o) { return call('check', o); },
    canRequestInstall: function () { return call('canRequestInstall'); },
    requestInstallPermission: function () { return call('requestInstallPermission'); },
    downloadAndInstall: function (o) { return call('downloadAndInstall', o); }
  };
  var bar = $('#update-bar');
  var text = $('#update-text');
  var btn = $('#update-btn');
  var progress = $('#update-progress');
  var versionEl = $('#app-version');
  var manifest = null;
  var currentInfo = null;
  var lastStatus = '';      // 'latest' | 'update' | 'offline'

  /** 首页底部显示当前版本 + 更新状态(可点击手动检查) */
  function renderVersion() {
    if (!versionEl || !currentInfo) return;
    var v = currentInfo.versionName ? 'v' + currentInfo.versionName : '';
    var status = '';
    if (lastStatus === 'latest') status = ' · 已是最新';
    else if (lastStatus === 'update') status = ' · 有新版本 v' + manifest.versionName;
    else if (lastStatus === 'offline') status = ' · 暂无法检查更新';
    versionEl.hidden = false;
    versionEl.innerHTML = '';
    versionEl.appendChild(document.createTextNode('DXP 游戏盒 ' + v + status));
    var recheck = document.createElement('button');
    recheck.type = 'button';
    recheck.textContent = '检查更新';
    recheck.addEventListener('click', function () { run(); });
    versionEl.appendChild(recheck);
  }

  function show(msg, btnText, disabled) {
    if (!bar) return;
    text.textContent = msg;
    if (btnText) { btn.hidden = false; btn.textContent = btnText; } else { btn.hidden = true; }
    btn.disabled = !!disabled;
    bar.hidden = false;
  }
  function hide() { if (bar) bar.hidden = true; }
  function setProgress(loaded, total) {
    if (!progress) return;
    var pct = total > 0 ? Math.round(loaded / total * 100) : 0;
    progress.hidden = false;
    progress.value = total > 0 ? loaded / total : 0;
    show('正在下载新版本 ' + pct + '%', null, true);
  }

  function run() {
    // 先显示当前版本(即使没网也能看到)
    AppUpdate.getInfo().then(function (info) {
      currentInfo = info;
      renderVersion();
    }).catch(function (err) {
      showError('读取版本失败(' + (err && err.message ? err.message : err) + ')');
    });

    return Promise.all([AppUpdate.getInfo(), AppUpdate.check({ url: MANIFEST_URL })])
      .then(function (res) {
        var info = res[0];
        manifest = res[1];
        currentInfo = info;
        if (!(manifest && Number(manifest.versionCode) > Number(info.versionCode))) {
          lastStatus = 'latest';
          hide();
          renderVersion();
          return; // 已是最新
        }
        lastStatus = 'update';
        var label = manifest.versionName ? ' v' + manifest.versionName : '';
        var notes = manifest.notes ? '：' + manifest.notes : '';
        show('发现新版本' + label + notes, '立即更新', false);
        renderVersion();
      })
      .catch(function () {
        lastStatus = 'offline';
        hide(); // 无网络或服务器不可达:静默,不打扰
        renderVersion();
      });
  }

  function ensureInstallPermission() {
    return AppUpdate.canRequestInstall().then(function (r) {
      if (r && r.granted) return true;
      return AppUpdate.requestInstallPermission().then(function (p) { return !!(p && p.granted); });
    });
  }

  function startUpdate() {
    if (!manifest) return;
    btn.disabled = true;
    btn.textContent = '准备中…';
    ensureInstallPermission()
      .then(function (granted) {
        if (!granted) {
          show('需要先允许「安装未知应用」才能更新', '去授权', false);
          throw new Error('permission');
        }
        show('正在下载新版本…', null, true);
        return AppUpdate.downloadAndInstall({
          url: manifest.url,
          fileName: manifest.fileName || 'app-update.apk',
          sha256: manifest.sha256 || ''
        });
      })
      .then(function () {
        // 系统安装器已弹出,用户点"安装"即可
        lastStatus = '';
        show('已下载完成，请在弹出的窗口中安装', null, true);
        renderVersion();
      })
      .catch(function (err) {
        if (err && err.message === 'permission') return;
        show('下载失败，请稍后重试', '重试', false);
      });
  }

  /** 出错时显示在首页底部,便于排查(不再静默失败) */
  function showError(msg) {
    if (!versionEl) return;
    versionEl.hidden = false;
    versionEl.textContent = '更新模块异常: ' + msg;
  }

  if (btn) btn.addEventListener('click', startUpdate);
  try {
    Capacitor.addListener('AppUpdate', 'downloadProgress', function (e) {
      setProgress(Number(e.loaded) || 0, Number(e.total) || 0);
    });
  } catch (e) {
    showError('无法监听下载进度(' + e.message + ')');
  }

  // 启动后稍等片刻再检查，避免拖慢首屏
  setTimeout(function () {
    try { run(); } catch (e) { showError(e.message); }
  }, 1500);
})(window);
