import { Nav } from '../components/Nav';
import { Hero } from '../components/Hero';
import { StoryChapters, ClosingCta } from '../components/StoryChapters';
import { Invariants } from '../components/Invariants';
import { Install, Requirements } from '../components/Install';
import { Footer } from '../components/Footer';
import { useLang } from '../lib/useLang';
import { useEffect } from 'react';

export function Home() {
  const { lang, dict } = useLang();

  useDocumentMeta(dict.meta.title, dict.meta.description, lang);

  // Sync the background stage's atmospheric mood to whichever story chapter is in view.
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-story]'));
    if (!sections.length) return;

    document.documentElement.dataset.chapter = 'hero';

    const obs = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0]?.target as HTMLElement | undefined;
        if (top?.dataset.story) {
          document.documentElement.dataset.chapter = top.dataset.story;
        }
      },
      { rootMargin: '-28% 0px -28% 0px', threshold: [0.1, 0.35, 0.6] },
    );

    sections.forEach(s => obs.observe(s));
    return () => {
      obs.disconnect();
      document.documentElement.dataset.chapter = 'hero';
    };
  }, []);

  return (
    <>
      <Nav />
      <main>
        <Hero />
        <StoryChapters />
        <Invariants />
        <Install />
        <Requirements />
        <ClosingCta />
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
