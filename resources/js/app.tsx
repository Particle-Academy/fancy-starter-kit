import { createInertiaApp } from '@inertiajs/react';
import { setupFancyApp } from '@particle-academy/fancy-inertia';
import { initTheme, Toast } from '@particle-academy/react-fancy';
import type { ComponentType, ReactNode } from 'react';
import '@particle-academy/react-fancy/styles.css';
import { pageTitle } from './title';

// The inline script in app.blade.php has already painted the right theme; this
// is what keeps it right afterwards, by following the OS while the preference is
// "system". The key matches that script -- change both together or a saved
// choice is silently ignored.
initTheme({ storageKey: 'fancy.theme' });

/**
 * App-wide providers mounted above the Inertia outlet — they survive page
 * swaps (toasts, etc. don't reset on navigation). Add `FancyDataRoot` from
 * `@particle-academy/fancy-query` here once you wire Laravel Echo for
 * realtime server-state invalidation.
 */
const providers = (outlet: ReactNode): ReactNode => (
    <Toast.Provider position="bottom-right">{outlet}</Toast.Provider>
);

createInertiaApp({
    title: pageTitle,
    resolve: (name) => {
        const pages = import.meta.glob<{ default: ComponentType }>('./Pages/**/*.tsx');
        const page = pages[`./Pages/${name}.tsx`];
        if (!page) {
            return Promise.reject(new Error(`Inertia page not found: ${name}`));
        }
        return page().then((module) => module.default);
    },
    // setupFancyApp builds the page-transition + provider tree and auto-detects
    // hydrateRoot vs createRoot. `appRoot: false` keeps the root lean (just our
    // providers; charts load and register on demand in components/Chart.tsx); set it to `{}` to
    // mount the full FancyAppRoot (Toast + ScreenSystem) instead.
    //
    // `appUpdate` asks people who have the app open to refresh after you deploy
    // a new build. Off in dev, where Vite reloads the page itself.
    //
    // Optional: `npm install @particle-academy/fancy-whats-new` works with it and
    // shows your new features once after that refresh. Mount `WhatsNew` from
    // `@particle-academy/fancy-inertia/whats-new`; README, "New versions".
    setup: ({ App, props, el }) =>
        setupFancyApp({
            el,
            App,
            props,
            providers,
            appRoot: false,
            appUpdate: { enabled: import.meta.env.PROD },
        }),
});
