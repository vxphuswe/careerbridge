import ClientOnly from '../../src/client/ClientOnly';

// One catch-all page: react-router (inside the client app) decides which screen to show.
export default function Page() {
  return <ClientOnly />;
}
