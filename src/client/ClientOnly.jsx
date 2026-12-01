'use client';

import dynamic from 'next/dynamic';

// The single-page app uses react-router and browser storage, so it only renders in the browser.
const App = dynamic(() => import('./App'), {
  ssr: false,
  loading: () => <div className="center-screen"><span className="brand-mark splash"><span className="spinner" /></span></div>
});

export default function ClientOnly() {
  return <App />;
}
