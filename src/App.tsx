import { CursorGlow } from '@/components/CursorGlow';
import { HeroCurtain, HERO_PEEL_VH } from '@/components/HeroCurtain';
import { Impressions } from '@/components/Impressions';
import { GlobalFollowers } from '@/components/GlobalFollowers';
import { Tokenomics } from '@/components/Tokenomics';
import { HowToBuy } from '@/components/HowToBuy';
import { Community, Footer } from '@/components/Community';
import { FAQ } from '@/components/FAQ';
import { useLenis } from '@/hooks/useLenis';

function App() {
  useLenis();

  return (
    <div className="bg-black min-h-screen">
      <CursorGlow />
      <HeroCurtain />
      {/*
        Pulled up by the hero's full peel distance so Impressions is
        already sitting in place — just hidden behind the still-pinned,
        shrinking hero (which has the higher z-index) — instead of
        scrolling up from below after the hero is gone. As the hero
        shrinks down to a small rounded card, Impressions shows through
        the gaps around it, then the shrunk card scrolls away to reveal
        it fully. This is what makes the "hero shrinks to reveal the
        next section behind it" effect work.
      */}
      <div style={{ marginTop: `-${HERO_PEEL_VH}vh` }}>
        <Impressions />
      </div>
      <GlobalFollowers />
      <Tokenomics />
      <HowToBuy />
      <Community />
      <FAQ />
      <Footer />
    </div>
  );
}

export default App;
