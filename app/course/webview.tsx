// app/course/webview.tsx
import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { WebView, WebViewNavigation } from 'react-native-webview';
import type { WebViewErrorEvent, WebViewHttpErrorEvent } from 'react-native-webview/lib/WebViewTypes';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppSelector } from '@/hooks/useAppDispatch';
import { COLORS } from '@/constants';

// ─── HTML Template ──────────────────────────────────────────────────────────
const getCourseHTML = (
  title: string,
  instructor: string,
  category: string,
  description: string,
  price: string,
  thumbnail: string,
  token: string
) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0"/>
  <title>${title}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#0F0F1A;color:#fff;padding-bottom:40px}
    .hero{width:100%;height:200px;object-fit:cover;display:block}
    .badge{display:inline-block;background:rgba(108,99,255,.85);color:#fff;font-size:12px;font-weight:700;padding:4px 12px;border-radius:6px;text-transform:capitalize;margin:16px 0 0 16px}
    .content{padding:16px}
    h1{font-size:20px;font-weight:800;margin-bottom:8px;line-height:1.35}
    .meta{color:#A0A0C0;font-size:13px;margin-bottom:16px}
    .progress-bar{height:6px;background:#2A2A45;border-radius:3px;margin-bottom:4px;overflow:hidden}
    .progress-fill{height:100%;background:linear-gradient(90deg,#6C63FF,#43CBFF);border-radius:3px;width:35%}
    .progress-label{color:#A0A0C0;font-size:12px;margin-bottom:16px}
    .divider{height:1px;background:#2A2A45;margin:16px 0}
    h2{font-size:16px;font-weight:700;margin-bottom:12px}
    .desc{color:#A0A0C0;font-size:14px;line-height:1.6;margin-bottom:16px}
    .module{background:#1A1A2E;border:1px solid #2A2A45;border-radius:12px;padding:14px;margin-bottom:10px;display:flex;align-items:center;gap:12px}
    .module-icon{width:40px;height:40px;border-radius:10px;background:rgba(108,99,255,.15);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0}
    .module-info{flex:1}
    .module-title{font-size:14px;font-weight:600;margin-bottom:3px}
    .module-duration{color:#606080;font-size:12px}
    .locked{opacity:.5}
    .cta-btn{display:block;width:calc(100% - 32px);margin:16px;padding:16px;background:linear-gradient(135deg,#6C63FF,#43CBFF);color:#fff;text-align:center;font-size:16px;font-weight:700;border:none;border-radius:14px;cursor:pointer}
    .token-box{background:rgba(108,99,255,.08);border:1px solid rgba(108,99,255,.2);border-radius:10px;padding:12px;margin:0 16px 16px;font-size:12px;color:#A0A0C0;word-break:break-all}
  </style>
</head>
<body>
  <img class="hero" src="${thumbnail}" alt="${title}" onerror="this.src='https://picsum.photos/seed/${title.length}/400/200'"/>
  <span class="badge">${category}</span>
  <div class="content">
    <h1>${title}</h1>
    <p class="meta">By ${instructor} &middot; $${price}</p>
    <div class="progress-bar"><div class="progress-fill"></div></div>
    <p class="progress-label">35% Complete &middot; Module 2 of 8</p>
    <div class="divider"></div>
    <h2>Course Description</h2>
    <p class="desc">${description}</p>
    <div class="divider"></div>
    <h2>Course Modules</h2>
    ${['Introduction & Setup','Core Concepts','Intermediate Techniques','Advanced Topics','Real-world Projects','Testing & Debugging','Deployment','Final Assessment']
      .map((mod, i) => `
      <div class="module ${i > 2 ? 'locked' : ''}">
        <div class="module-icon">${i > 2 ? '🔒' : i < 2 ? '✅' : '▶️'}</div>
        <div class="module-info">
          <div class="module-title">Module ${i+1}: ${mod}</div>
          <div class="module-duration">${20+i*7} min &middot; ${3+i} lessons</div>
        </div>
      </div>`).join('')}
    <button class="cta-btn" onclick="notifyNative('start_learning')">Continue Learning →</button>
    <div class="token-box">🔐 Auth Token (injected from Native):<br/><strong>${token.substring(0,60)}...</strong></div>
  </div>
  <script>
    function notifyNative(action){
      window.ReactNativeWebView.postMessage(JSON.stringify({action,course:'${title}'}));
    }
    window.addEventListener('load',()=>{ notifyNative('webview_loaded'); });
  </script>
</body>
</html>`;

// ─── WebView Error Screen ───────────────────────────────────────────────────
const WebViewErrorScreen = ({
  errorMessage,
  onRetry,
  onGoBack,
}: {
  errorMessage: string;
  onRetry: () => void;
  onGoBack: () => void;
}) => (
  <View style={styles.errorContainer}>
    <LinearGradient colors={['#0F0F1A', '#1A1A2E']} style={StyleSheet.absoluteFillObject} />
    <Ionicons name="cloud-offline-outline" size={64} color={COLORS.error} />
    <Text style={styles.errorTitle}>Failed to load content</Text>
    <Text style={styles.errorMsg}>{errorMessage}</Text>
    <View style={styles.errorBtns}>
      <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
        <Ionicons name="refresh" size={16} color="#fff" />
        <Text style={styles.retryBtnText}>Retry</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.backBtn2} onPress={onGoBack}>
        <Ionicons name="arrow-back" size={16} color={COLORS.textSecondary} />
        <Text style={styles.backBtnText}>Go Back</Text>
      </TouchableOpacity>
    </View>
  </View>
);

// ─── Main Screen ────────────────────────────────────────────────────────────
export default function CourseWebViewScreen() {
  const { title } = useLocalSearchParams<{ courseId: string; title: string }>();
  const webViewRef = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [canGoBack, setCanGoBack] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const course = useAppSelector((s) => s.courses.selectedCourse);
  const token = useAppSelector((s) => s.auth.token) ?? '';

  const htmlContent = getCourseHTML(
    course?.title ?? title ?? 'Course',
    course?.instructor.name ?? 'Instructor',
    course?.category ?? 'General',
    course?.description ?? 'Course content loading...',
    course?.price?.toFixed(2) ?? '0.00',
    course?.thumbnail ?? '',
    token
  );

  // ── Handlers ──
  const handleRetry = useCallback(() => {
    setHasError(false);
    setErrorMessage('');
    setLoading(true);
    webViewRef.current?.reload();
  }, []);

  const handleGoBack = useCallback(() => {
    if (canGoBack) webViewRef.current?.goBack();
    else router.back();
  }, [canGoBack]);

  const handleMessage = useCallback(
    (event: { nativeEvent: { data: string } }) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);
        if (data.action === 'start_learning') {
          Alert.alert('🎓 Keep Learning!', `Continue your progress in "${data.course}"`);
        }
      } catch (e) {
        console.warn('WebView message parse error:', e);
      }
    },
    []
  );

  // 6.2 WebView Error Handling
  const handleError = useCallback((e: WebViewErrorEvent) => {
    const { description, code } = e.nativeEvent;
    console.error('[WebView] Load error:', code, description);
    setHasError(true);
    setLoading(false);
    setErrorMessage(
      code === -2
        ? 'No internet connection. Please check your network and try again.'
        : `Could not load page (${code}): ${description}`
    );
  }, []);

  const handleHttpError = useCallback((e: WebViewHttpErrorEvent) => {
    const { statusCode, description } = e.nativeEvent;
    console.error('[WebView] HTTP error:', statusCode, description);
    if (statusCode >= 500) {
      setHasError(true);
      setLoading(false);
      setErrorMessage(`Server error (${statusCode}). Please try again later.`);
    }
  }, []);

  const handleNavStateChange = useCallback((state: WebViewNavigation) => {
    setCanGoBack(state.canGoBack);
  }, []);

  return (
    <View style={styles.container}>
      {/* Nav Bar */}
      <SafeAreaView style={styles.headerSafe} edges={['top']}>
        <View style={styles.navBar}>
          <TouchableOpacity style={styles.navBtn} onPress={handleGoBack}>
            <Ionicons name="arrow-back" size={20} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.navTitle} numberOfLines={1}>
            {title ?? 'Course Content'}
          </Text>
          <View style={styles.navActions}>
            <TouchableOpacity style={styles.navBtn} onPress={handleRetry}>
              <Ionicons name="refresh-outline" size={20} color={COLORS.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.navBtn} onPress={() => router.back()}>
              <Ionicons name="close" size={20} color={COLORS.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Progress bar while loading */}
        {loading && !hasError && (
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${loadProgress * 100}%` }]} />
          </View>
        )}
      </SafeAreaView>

      {/* Error overlay */}
      {hasError ? (
        <WebViewErrorScreen
          errorMessage={errorMessage}
          onRetry={handleRetry}
          onGoBack={() => router.back()}
        />
      ) : (
        <WebView
          ref={webViewRef}
          source={{ html: htmlContent, baseUrl: '' }}
          style={styles.webView}
          onLoadStart={() => { setLoading(true); setHasError(false); }}
          onLoadEnd={() => setLoading(false)}
          onLoadProgress={({ nativeEvent }) => setLoadProgress(nativeEvent.progress)}
          onMessage={handleMessage}
          onNavigationStateChange={handleNavStateChange}
          onError={handleError}
          onHttpError={handleHttpError}
          injectedJavaScript={`
            window.appToken = "${token.substring(0, 20)}...";
            window.appVersion = "1.0.0";
            true;
          `}
          javaScriptEnabled
          domStorageEnabled
          originWhitelist={['*']}
          renderLoading={() => (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Loading course content...</Text>
            </View>
          )}
          startInLoadingState
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  headerSafe: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  navBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navTitle: {
    flex: 1,
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  navActions: { flexDirection: 'row', gap: 6 },
  progressTrack: {
    height: 2,
    backgroundColor: COLORS.border,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  webView: { flex: 1 },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: { color: COLORS.textSecondary, fontSize: 14 },
  // Error screen
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 14,
  },
  errorTitle: { color: COLORS.text, fontSize: 20, fontWeight: '800', textAlign: 'center' },
  errorMsg: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', lineHeight: 22 },
  errorBtns: { flexDirection: 'row', gap: 12, marginTop: 8 },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  backBtn2: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  backBtnText: { color: COLORS.textSecondary, fontSize: 15, fontWeight: '600' },
});
