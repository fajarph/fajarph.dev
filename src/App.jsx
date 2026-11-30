import React, { useCallback, useMemo, useRef, useState } from 'react';
import { STATEMENT_COPY } from './data/portfolioData.js';
import { useParticleEngine } from './hooks/useParticleEngine.js';
import { ParticleStage } from './components/canvas/ParticleStage.jsx';
import { Navbar } from './components/layout/Navbar.jsx';
import { Footer } from './components/layout/Footer.jsx';
import { HeroSection } from './components/sections/HeroSection.jsx';
import { StatementSection } from './components/sections/StatementSection.jsx';
import { ExperienceOrbit } from './components/sections/ExperienceOrbit.jsx';
import { MoreBuilds } from './components/sections/MoreBuilds.jsx';
import { StackConsole } from './components/sections/StackConsole.jsx';
import { EducationGrid } from './components/sections/EducationGrid.jsx';
import { ProjectModal } from './components/sections/ProjectModal.jsx';

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export default function App() {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const tagRefs = useRef([]);
  const heroOrbRef = useRef(null);
  const fieldOutRef = useRef(null);
  const heldOutRef = useRef(null);
  const stRef = useRef(null);
  const wordRefs = useRef([]);
  const howRef = useRef(null);
  const howPinRef = useRef(null);
  const howHeadRef = useRef(null);
  const stepRefs = useRef([]);
  const numRef = useRef(null);
  const numOrbRef = useRef(null);
  const footRef = useRef(null);
  const [activeProject, setActiveProject] = useState(null);
  const closeProject = useCallback(() => setActiveProject(null), []);

  const wordData = useMemo(() => {
    const hlSet = new Set(STATEMENT_COPY.highlights);
    return STATEMENT_COPY.text
      .trim()
      .split(/\s+/)
      .map((word, k) => ({
        word,
        highlight: hlSet.has(word),
        ox: hash(k) - 0.5,
        oy: hash(k + 50) - 0.5,
        or: (hash(k + 99) - 0.5) * 70,
      }));
  }, []);

  useParticleEngine({
    rootRef,
    canvasRef,
    tagRefs,
    heroOrbRef,
    fieldOutRef,
    heldOutRef,
    stRef,
    wordRefs,
    wordData,
    howRef,
    howPinRef,
    howHeadRef,
    stepRefs,
    numRef,
    numOrbRef,
    footRef,
  });

  return (
    <div className="ld" ref={rootRef}>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <ParticleStage canvasRef={canvasRef} tagRefs={tagRefs} />
      <Navbar />

      <main id="main" tabIndex={-1}>
        <HeroSection
          heroOrbRef={heroOrbRef}
          fieldOutRef={fieldOutRef}
          heldOutRef={heldOutRef}
        />
        <StatementSection stRef={stRef} wordRefs={wordRefs} wordData={wordData} />
        <ExperienceOrbit
          howRef={howRef}
          howPinRef={howPinRef}
          howHeadRef={howHeadRef}
          stepRefs={stepRefs}
          onSelectProject={setActiveProject}
        />
        <MoreBuilds onSelectProject={setActiveProject} />
        <StackConsole />
        <EducationGrid numRef={numRef} numOrbRef={numOrbRef} />
      </main>

      <Footer footRef={footRef} />

      <ProjectModal project={activeProject} onClose={closeProject} />
    </div>
  );
}
