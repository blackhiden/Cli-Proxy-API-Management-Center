import { useCallback, useEffect, useRef } from 'react';
import { Outlet, RouterProvider, createHashRouter } from 'react-router-dom';
import { LoginPage } from '@/pages/LoginPage';
import { NotificationContainer } from '@/components/common/NotificationContainer';
import { ConfirmationModal } from '@/components/common/ConfirmationModal';
import { LoginRevealVeil } from '@/components/common/LoginRevealVeil';
import { MainLayout } from '@/components/layout/MainLayout';
import { ProtectedRoute } from '@/router/ProtectedRoute';
import {
  useAuthStore,
  useLanguageStore,
  useNotificationStore,
  useThemeStore,
  useUpdateStore,
} from '@/stores';
import { versionApi } from '@/services/api';
import { UpdateModal } from '@/components/common/UpdateModal';
import { resolveUpdateAvailability, shouldCheckInitialUpdate } from '@/utils/updateNotification';

function RootShell() {
  const { updateInfo, updateModalOpen, setUpdateModalOpen, setUpdateInfo } = useUpdateStore();
  const auth = useAuthStore();
  const hasCheckedInitialUpdateRef = useRef(false);
  // Discard notification exit animations together with their session.
  const sessionRevision = useNotificationStore((state) => state.sessionRevision);

  const checkForUpdates = useCallback(async () => {
    try {
      const data = await versionApi.checkLatest();
      const latestVersion = data?.['latest-version'] ?? data?.latest_version ?? data?.latest ?? '';
      const latestCommit = data?.['latest-commit'] ?? data?.latest_commit ?? '';

      if (!latestVersion && !latestCommit) {
        return;
      }

      const latestVersionText = typeof latestVersion === 'string' ? latestVersion : null;
      const latestCommitText = typeof latestCommit === 'string' ? latestCommit : null;
      const currentCommit = auth.serverCommit;
      const { updateAvailable } = resolveUpdateAvailability({
        latestVersion: latestVersionText,
        currentVersion: auth.serverVersion,
      });

      setUpdateInfo({
        updateAvailable,
        latestVersion: latestVersionText,
        latestCommit: latestCommitText,
        currentCommit: typeof currentCommit === 'string' ? currentCommit : null,
      });

      // Only show the update notification modal when an update is actually available.
      // This runs on initial mount (first visit / hard refresh) only, so client-side
      // hash navigation (#/ai-providers -> #/auth-files) will never trigger it.
      if (updateAvailable) {
        setUpdateModalOpen(true);
      }
    } catch (error) {
      console.error('Update check failed:', error);
    }
  }, [auth.serverCommit, auth.serverVersion, setUpdateInfo, setUpdateModalOpen]);
  // A hash-route change keeps RootShell mounted. This ref therefore permits one automatic
  // check for the initial browser document only, after its first successful connection.
  useEffect(() => {
    if (
      !shouldCheckInitialUpdate({
        hasChecked: hasCheckedInitialUpdateRef.current,
        connectionStatus: auth.connectionStatus,
      })
    ) {
      return;
    }

    hasCheckedInitialUpdateRef.current = true;
    void checkForUpdates();
  }, [auth.connectionStatus, checkForUpdates]);

  return (
    <>
      <NotificationContainer key={sessionRevision} />
      <ConfirmationModal />
      <Outlet />
      {updateInfo && (
        <UpdateModal
          isOpen={updateModalOpen}
          onClose={() => setUpdateModalOpen(false)}
          latestVersion={updateInfo.latestVersion || ''}
          latestCommit={updateInfo.latestCommit || ''}
          onCheckUpdate={checkForUpdates}
        />
      )}
      <LoginRevealVeil />
    </>
  );
}

// DEV-only design previews: statically false in production builds, so the
// branch and its dynamic import are dropped from the single-file bundle.
const devPreviewRoutes = import.meta.env.DEV
  ? [
      {
        path: '/__preview/quota-tiers',
        HydrateFallback: () => null,
        lazy: async () => {
          const { QuotaTierPreview } = await import('@/features/quota/preview/QuotaTierPreview');
          return { Component: QuotaTierPreview };
        },
      },
    ]
  : [];

const router = createHashRouter([
  {
    element: <RootShell />,
    children: [
      ...devPreviewRoutes,
      { path: '/login', element: <LoginPage /> },
      {
        path: '/*',
        element: (
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);

function App() {
  const initializeTheme = useThemeStore((state) => state.initializeTheme);
  const language = useLanguageStore((state) => state.language);
  const setLanguage = useLanguageStore((state) => state.setLanguage);

  useEffect(() => {
    const cleanupTheme = initializeTheme();
    return cleanupTheme;
  }, [initializeTheme]);

  useEffect(() => {
    setLanguage(language);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // 仅用于首屏同步 i18n 语言

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return <RouterProvider router={router} />;
}

export default App;
