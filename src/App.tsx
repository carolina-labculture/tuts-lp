import { CookieBanner } from './components/CookieBanner';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { Beneficios } from './sections/Beneficios';
import { Cadastro } from './sections/Cadastro';
import { ComoFunciona } from './sections/ComoFunciona';
import { Depoimentos } from './sections/Depoimentos';
import { Dores } from './sections/Dores';
import { Hero } from './sections/Hero';
import { OQueE } from './sections/OQueE';
import { ParceirosFaq } from './sections/ParceirosFaq';

export function App() {
  return (
    <>
      <Header />
      <main id="conteudo" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <Dores />
        <OQueE />
        <Beneficios />
        <ComoFunciona />
        <Depoimentos />
        <ParceirosFaq />
        <Cadastro />
      </main>
      <Footer />
      <WhatsAppFloat />
      <CookieBanner />
    </>
  );
}
