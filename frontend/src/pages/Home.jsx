import Navbar from "../components/layout/Navbar";
import Hero from "../components/landing/Hero";
import WhySipSanjaal from "../components/landing/WhySipSanjaal";
import Audiences from "../components/landing/Audiences";
import ProductPreview from "../components/landing/ProductPreview";
import HowItWorks from "../components/landing/HowItWorks";
import Verification from "../components/landing/Verification";
import Faq from "../components/landing/Faq";
import CtaBand from "../components/landing/CtaBand";
import Footer from "../components/layout/Footer";

export default function Home() {
  return <div className="landing-page"><Navbar /><main><Hero /><WhySipSanjaal /><Audiences /><ProductPreview /><HowItWorks /><Verification /><Faq /><CtaBand /></main><Footer /></div>;
}
