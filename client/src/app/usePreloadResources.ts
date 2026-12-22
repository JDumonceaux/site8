import { useEffect, useEffectEvent } from 'react';
import { preconnect, prefetchDNS, preload } from 'react-dom';

/**
 * Hook that preloads critical resources using React 19 APIs.
 * Fonts are self-hosted (public/fonts) and declared in styles/main.css.
 */
export const usePreloadResources = () => {
  const preloadResourcesEvent = useEffectEvent(() => {
    prefetchDNS('https://player.vimeo.com');

    // API server (if different from app origin)
    const apiUrl = import.meta.env['VITE_API_URL'] as string | undefined;
    if (apiUrl && !apiUrl.startsWith(globalThis.location.origin)) {
      preconnect(apiUrl);
    }

    // Menu is loaded on app init via AppInitializer
    preload(`${apiUrl ?? 'http://localhost:3005/api'}/menus`, {
      as: 'fetch',
      crossOrigin: 'anonymous',
    });
  });

  useEffect(() => {
    preloadResourcesEvent();
  }, []);
};
