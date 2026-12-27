import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';
import {
  checkAndStageNativeOtaUpdate,
  isNativeCapacitorApp,
  notifyNativeAppReady,
  unregisterServiceWorkersForNativeCapacitor,
} from './utils/otaUpdater.ts';
import {
  checkForAppUpdateNow,
  notifyPwaNeedRefresh,
  notifyPwaOfflineReady,
  setPwaServiceWorkerController,
} from './utils/pwa.ts';

const isNativeApp = isNativeCapacitorApp();

if (isNativeApp) {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.add('capacitor-native');
  }
  // Confirm healthy boot immediately so CapacitorUpdater never rolls back
  void notifyNativeAppReady();
  // Remove Workbox SW inside APK so local disk OTA bundles always take precedence
  void unregisterServiceWorkersForNativeCapacitor();
  notifyPwaOfflineReady();

  const runSilentOtaCheck = () => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    void checkAndStageNativeOtaUpdate({ force: false }).then((result) => {
      if (result.status === 'updated_ready') {
        notifyPwaNeedRefresh(result.message);
      }
    });
  };

  if (typeof window !== 'undefined') {
    window.setTimeout(runSilentOtaCheck, 1500);
    window.setInterval(runSilentOtaCheck, 30 * 60 * 1000);
    window.addEventListener('online', runSilentOtaCheck);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        runSilentOtaCheck();
      }
    });
  }
} else {
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      notifyPwaNeedRefresh();
    },
    onOfflineReady() {
      notifyPwaOfflineReady();
    },
    onRegisteredSW(_swUrl, registration) {
      setPwaServiceWorkerController(registration, updateSW);
      if (registration && typeof window !== 'undefined') {
        // Check updates periodically (30 min) and whenever user returns or reconnects
        window.setInterval(() => {
          if (navigator.onLine) {
            void registration.update().catch(() => {});
          }
        }, 30 * 60 * 1000);
      }
    },
  });

  setPwaServiceWorkerController(undefined, updateSW);

  if (typeof window !== 'undefined' && window.location.protocol !== 'file:') {
    window.addEventListener('online', () => {
      void checkForAppUpdateNow();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        void checkForAppUpdateNow();
      }
    });
  }
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
