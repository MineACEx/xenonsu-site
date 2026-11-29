import { Nav } from '../components/Nav';
import { Footer } from '../components/Footer';
import { DocPage } from '../components/DocsLayout';

export function DocsRoute() {
  return (
    <>
      <Nav />
      <main>
        <DocPage />
      </main>
      <Footer />
    </>
  );
}
