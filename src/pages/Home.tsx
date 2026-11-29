import { Nav } from '../components/Nav';
import { Hero } from '../components/Hero';
import { Features } from '../components/Features';
import { Invariants } from '../components/Invariants';
import { Install, Requirements } from '../components/Install';
import { Footer } from '../components/Footer';
import { useLang } from '../lib/useLang';
import { useEffect } from 'react';

export function Home() {
  const { lang, dict } = useLang();

  useDocumentMeta(dict.meta.title, dict.meta.description, lang);

  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Features />
        <Invariants />
        <Install />
        <Requirements />
      </main>
      <Footer />
    </>
  );
}

/** Title, description and the html lang attribute, per locale. */
export function useDocumentMeta(title: string, description: string, lang: string) {
  useEffect(() => {
    document.title = title;
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang === 'ja' ? 'ja' : 'en';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', description);
  }, [title, description, lang]);
}
