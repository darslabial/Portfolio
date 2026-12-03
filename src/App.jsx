import './App.css';
import { ThemeProvider } from './context/ThemeContext';
import ScrollProgressBar from './components/common/ScrollProgressBar';
import Navbar from './components/layout/Navbar';
import Hero from './components/sections/Hero';
import Projects from './components/sections/Projects';
import TechStackBand from './components/motion/TechStackBand';
import Skills from './components/sections/Skills';
import Experience from './components/sections/Experience';
import Contact from './components/sections/Contact';
import Footer from './components/layout/Footer';
import { useScrollReveal } from './hooks/useScrollReveal';

export default function App() {
  useScrollReveal();

  return (
    <ThemeProvider>
      <div className="portfolio-root">
        <a className="skip-link" href="#main-content">Skip to content</a>
        <ScrollProgressBar />
        <Navbar />
        <main id="main-content" tabIndex={-1}>
          <Hero />
          <TechStackBand />
          <Projects />
          <Skills />
          <Experience />
          <Contact />
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  );
}
