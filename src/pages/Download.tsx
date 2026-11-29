import { Nav } from '../components/Nav';
import { Footer } from '../components/Footer';
import { DownloadSection } from '../components/Download';
import { Requirements } from '../components/Install';
import { useLang } from '../lib/useLang';
import { useDocumentMeta } from './Home';

export function DownloadPage() {
  const { lang, dict } = useLang();
  useDocumentMeta(`${dict.download.title} · XenonSU`, dict.meta.description, lang);

  return (
    <>
      <Nav />
      <main className="page-pad">
        <DownloadSection />
        <Requirements />
      </main>
      <Footer />
    </>
  );
}
