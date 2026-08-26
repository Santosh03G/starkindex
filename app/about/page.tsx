'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Loader2, Terminal, Code2, Heart, ArrowLeft, Database, Cloud, Languages, LayoutGrid, BrainCircuit, ShieldAlert, Cpu, Eye } from 'lucide-react';

interface ComicPanelData {
  id: number;
  title: string;
  sub: string;
  icon: any;
  hint: string;
  angle: string;
}

export default function AboutPage() {
  const [decrypting, setDecrypting] = useState(true);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [activeSection, setActiveSection] = useState<'about' | 'ml' | 'cloud' | 'skills'>('about');
  const [allUnlocked, setAllUnlocked] = useState(false);

  const panels: ComicPanelData[] = [
    {
      id: 1,
      title: 'DATABASE SHARDS',
      sub: 'RESTORING SCHEMAS...',
      icon: Database,
      hint: 'MS SQL SERVER, DYNAMODB & MONGODB CHIPS DECRYPTED',
      angle: 'rotate-1 hover:rotate-2',
    },
    {
      id: 2,
      title: 'CLOUD INFRASTRUCTURE',
      sub: 'SYNCHRONIZING DOCKER...',
      icon: Cloud,
      hint: 'AWS SAGEMAKER, AZURE & KUBERNETES ONLINE',
      angle: '-rotate-1 hover:-rotate-2',
    },
    {
      id: 3,
      title: 'AI CORE ENGINE',
      sub: 'DECODING TENSORFLOW...',
      icon: BrainCircuit,
      hint: 'PYTORCH MODEL & DATA PIPELINES STABILIZED',
      angle: 'rotate-2 hover:rotate-1',
    },
    {
      id: 4,
      title: 'SOURCE DECK',
      sub: 'INITIALIZING COMPILING...',
      icon: Code2,
      hint: 'PYTHON, JAVASCRIPT & SCALA LOGIC DEPLOYED',
      angle: '-rotate-2 hover:-rotate-1',
    },
  ];

  useEffect(() => {
    // Check if decrypted in query parameters to bypass duplicate loaders
    const isAlreadyDecrypted = typeof window !== 'undefined' && window.location.search.includes('decrypted=true');
    if (isAlreadyDecrypted) {
      setDecrypting(false);
    }
  }, []);

  const handlePanelClick = (id: number) => {
    if (flipped.includes(id)) return;
    const nextFlipped = [...flipped, id];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 4) {
      setTimeout(() => {
        setAllUnlocked(true);
        setTimeout(() => {
          setDecrypting(false);
        }, 1000);
      }, 600);
    }
  };

  const progressPercent = flipped.length * 25;

  if (decrypting) {
    return (
      <div className="fixed inset-0 z-[110] bg-comic-bg flex flex-col items-center justify-center p-4 select-none">
        <div className="absolute inset-0 manga-screentone opacity-10 pointer-events-none" />

        <div className="max-w-2xl w-full flex flex-col gap-6 text-center z-50">
          <div className="flex flex-col gap-2">
            <h2 className="font-header text-4xl md:text-5xl uppercase tracking-wider text-comic-ink leading-none">
              Dossier Decryption Game
            </h2>
            <p className="font-mono text-[9px] font-bold text-comic-ink/60 uppercase tracking-widest">
              TAP OR CLICK ALL 4 COMIC SHARDS TO DECRYPT THE DEVELOPER DOSSIER
            </p>
          </div>

          {/* Comic panels grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-2">
            {panels.map((p) => {
              const isFlipped = flipped.includes(p.id);
              const PanelIcon = p.icon;

              return (
                <div
                  key={p.id}
                  onClick={() => handlePanelClick(p.id)}
                  className={`h-40 perspective-1000 cursor-pointer transition-transform duration-200 ${p.angle}`}
                >
                  <div
                    className={`relative w-full h-full duration-500 transform-style-3d ${
                      isFlipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    {/* Front side (Locked) */}
                    <div className="absolute inset-0 bg-white border-3 border-comic-ink p-4 flex flex-col justify-between shadow-[4px_4px_0px_#111111] backface-hidden">
                      <div className="absolute inset-0 manga-screentone opacity-20 pointer-events-none" />
                      <div className="flex justify-between items-start">
                        <span className="font-mono text-[8px] font-bold border border-comic-ink bg-comic-bg px-1 uppercase text-comic-ink">
                          SECURE PANEL 0{p.id}
                        </span>
                        <ShieldAlert className="w-4 h-4 text-comic-red animate-pulse" />
                      </div>
                      <div className="text-left">
                        <h4 className="font-title text-base uppercase text-comic-ink">
                          {p.title}
                        </h4>
                        <p className="font-mono text-[9px] font-bold text-comic-ink/50 mt-1">
                          {p.sub}
                        </p>
                      </div>
                      <div className="font-mono text-[8px] font-bold text-comic-red tracking-wider text-right uppercase animate-pulse">
                        TAP TO DECRYPT &rarr;
                      </div>
                    </div>

                    {/* Back side (Unlocked) */}
                    <div className="absolute inset-0 bg-white border-3 border-comic-red p-4 flex flex-col justify-between shadow-[4px_4px_0px_#cc2927] backface-hidden rotate-y-180">
                      <div className="flex justify-between items-start">
                        <span className="font-mono text-[8px] font-bold border border-comic-red bg-comic-bg text-comic-red px-1 uppercase">
                          PANEL 0{p.id} ACCESS
                        </span>
                        <PanelIcon className="w-5 h-5 text-comic-red" />
                      </div>
                      <div className="text-left flex flex-col gap-1">
                        <span className="font-mono text-[8px] font-bold text-comic-red/60 uppercase">
                          DECRYPTED STREAM:
                        </span>
                        <p className="font-mono text-[10px] font-bold text-comic-ink leading-tight">
                          {p.hint}
                        </p>
                      </div>
                      <div className="font-mono text-[7px] font-bold text-green-600 tracking-wider text-right uppercase">
                        ✓ INTEGRITY VERIFIED
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Central decrypt progress meter */}
          <div className="manga-card p-5 bg-white shadow-[6px_6px_0px_#111111] max-w-md w-full mx-auto flex flex-col gap-3 relative mt-2">
            <div className="flex justify-between font-mono text-[8px] font-bold text-comic-ink">
              <span>DECRYPTION PROGRESS</span>
              <span className={allUnlocked ? 'text-green-600 font-bold' : ''}>
                {allUnlocked ? 'ACCESS GRANTED' : `${progressPercent}% COMPLETED`}
              </span>
            </div>
            <div className="w-full h-3.5 border-3 border-comic-ink bg-white overflow-hidden p-0.5 relative">
              <div
                style={{ width: `${progressPercent}%` }}
                className={`h-full transition-all duration-300 ${
                  allUnlocked ? 'bg-green-500' : 'bg-comic-red'
                }`}
              />
            </div>
            {allUnlocked && (
              <div className="font-mono text-[8px] font-bold text-green-600 tracking-widest animate-bounce">
                DOSSIER DECLASSIFIED! LOADING PROFILE SCREEN...
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'ROLE', value: 'CLOUD ARCHITECT' },
    { label: 'ENGINEERING', value: 'DATABASE' },
    { label: 'DOMAINS', value: 'AI / ML' },
    { label: 'LOCATION', value: 'INDIA' },
  ];

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto w-full py-4">
      {/* Back button */}
      <div>
        <Link
          href="/dashboard"
          className="manga-chip cursor-pointer text-xs font-bold uppercase hover:bg-comic-bg transition-all flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> <span>Return to Terminal</span>
        </Link>
      </div>

      {/* Dossier Card Container */}
      <div className="manga-card bg-white p-6 md:p-8 relative overflow-hidden shadow-[8px_8px_0px_#111111] flex flex-col gap-6">
        {/* Halftone texture background */}
        <div className="absolute right-0 top-0 w-32 h-32 manga-screentone opacity-10 pointer-events-none" />

        {/* Folder tab folder effect at top left */}
        <div className="absolute top-0 left-0 bg-comic-ink text-white font-mono text-[9px] font-bold px-3 py-1 uppercase tracking-widest">
          RESTRICTED // DECRYPTED DOSSIER
        </div>

        {/* Header Profile */}
        <div className="flex flex-col md:flex-row gap-6 mt-4 items-center md:items-start border-b border-comic-ink/10 pb-6">
          <div className="w-32 h-32 border-3 border-comic-ink bg-comic-tone shadow-neo-sm relative flex-shrink-0 flex items-center justify-center overflow-hidden">
            <img src="/profile.jpg" alt="Santosh G Profile" className="w-full h-full object-cover z-10" />
            <div className="absolute inset-0 manga-screentone opacity-25 z-20 pointer-events-none" />
          </div>

          <div className="flex flex-col gap-2 text-center md:text-left justify-center h-full">
            <span className="font-mono text-[10px] font-bold text-comic-red uppercase tracking-wider">
              DEVELOPER FILE #001
            </span>
            <h1 className="font-header text-5xl uppercase tracking-wider text-comic-ink leading-none">
              SANTOSH G
            </h1>
            <p className="text-sm font-semibold text-comic-ink/80 uppercase tracking-wide">
              Senior Software Developer · Database Engineer · Cloud Architect · AI/ML Enthusiast
            </p>
            <div className="flex gap-2 justify-center md:justify-start mt-2">
              <a
                href="https://www.linkedin.com/in/santosh-g-03/"
                target="_blank"
                rel="noopener noreferrer"
                className="manga-chip active !py-1 !px-3 hover:brightness-110 transition-all text-[9px] font-bold"
              >
                <span>LinkedIn</span>
              </a>
              <a
                href="https://instagram.com/_.arthur_shelby.__"
                target="_blank"
                rel="noopener noreferrer"
                className="manga-chip !py-1 !px-3 hover:bg-comic-ink hover:text-comic-surface transition-all text-[9px] font-bold"
              >
                <span>Instagram</span>
              </a>
              <a
                href="https://github.com/Santosh03G"
                target="_blank"
                rel="noopener noreferrer"
                className="manga-chip !py-1 !px-3 hover:bg-comic-ink hover:text-comic-surface transition-all text-[9px] font-bold"
              >
                <span>GitHub</span>
              </a>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((st) => (
            <div key={st.label} className="p-3 border-2 border-comic-ink bg-comic-bg text-center">
              <div className="font-mono text-[9px] font-bold text-comic-ink/50 uppercase">
                {st.label}
              </div>
              <div className="font-title text-sm uppercase mt-1 text-comic-ink truncate">
                {st.value}
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Sections Switcher */}
        <div className="flex gap-2 border-b-2 border-comic-ink pb-1 overflow-x-auto">
          <button
            onClick={() => setActiveSection('about')}
            className={`manga-chip cursor-pointer text-[10px] font-semibold transition-all ${
              activeSection === 'about' ? 'active' : ''
            }`}
          >
            <span>Dossier Specs</span>
          </button>
          <button
            onClick={() => setActiveSection('ml')}
            className={`manga-chip cursor-pointer text-[10px] font-semibold transition-all ${
              activeSection === 'ml' ? 'active' : ''
            }`}
          >
            <span>AI & Machine Learning</span>
          </button>
          <button
            onClick={() => setActiveSection('cloud')}
            className={`manga-chip cursor-pointer text-[10px] font-semibold transition-all ${
              activeSection === 'cloud' ? 'active' : ''
            }`}
          >
            <span>Cloud & Databases</span>
          </button>
          <button
            onClick={() => setActiveSection('skills')}
            className={`manga-chip cursor-pointer text-[10px] font-semibold transition-all ${
              activeSection === 'skills' ? 'active' : ''
            }`}
          >
            <span>Languages & Tools</span>
          </button>
        </div>

        {/* Section Contents */}
        <div className="min-h-[220px]">
          {activeSection === 'about' && (
            <div className="flex flex-col gap-4 animate-fadeIn">
              <p className="text-xs text-comic-ink/80 leading-relaxed font-semibold italic">
                "Building scalable systems at the intersection of cloud infrastructure and intelligent data. Currently deep in database performance tuning and AWS architecture — with a growing focus on machine learning pipelines and AI-powered data solutions."
              </p>
              <pre className="bg-comic-ink text-white p-4 font-mono text-xs overflow-x-auto border-3 border-comic-ink whitespace-pre-wrap">
{`santosh = {
  "name"       : "Santosh G",
  "role"       : "Database Engineer & Cloud Architect",
  "location"   : "India",
  "currently"  : ["Database Performance Tuning", "AWS Cloud Computing"],
  "learning"   : ["MLOps", "LLM Fine-tuning", "AI-powered Data Pipelines"],
  "ask_me"     : ["AWS", "Azure", "PowerShell", "SQL Server", "ML workflows"],
  "fun_fact"   : "The same pattern recognition that makes a good engineer makes a good gamer 🎮"
}`}
              </pre>
            </div>
          )}

          {activeSection === 'ml' && (
            <div className="flex flex-col gap-4 animate-fadeIn">
              <h4 className="font-title text-sm uppercase text-comic-red flex items-center gap-1.5">
                <BrainCircuit className="w-4 h-4" /> Frameworks, Libraries & Focus Areas
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {['TensorFlow', 'PyTorch', 'Keras', 'scikit-learn', 'OpenCV', 'Pandas', 'NumPy', 'Anaconda', 'LlamaIndex', 'LangChain', 'vLLM', 'Hugging Face', 'Ollama', 'LoRA / QLoRA', 'PEFT'].map((lib) => (
                  <span key={lib} className="font-mono text-[9px] border border-comic-ink bg-comic-bg px-2 py-0.5 font-bold text-comic-ink uppercase shadow-[1px_1px_0px_var(--comic-ink)]">
                    {lib}
                  </span>
                ))}
              </div>

              <div className="border-2 border-comic-ink overflow-hidden mt-2">
                <table className="w-full text-left font-mono text-[10px]">
                  <thead>
                    <tr className="bg-comic-bg border-b-2 border-comic-ink">
                      <th className="p-2.5 font-bold border-r border-comic-ink">Domain</th>
                      <th className="p-2.5 font-bold border-r border-comic-ink">Tools</th>
                      <th className="p-2.5 font-bold">Focus</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-comic-ink/20">
                      <td className="p-2 border-r border-comic-ink/20 font-bold uppercase text-comic-red">LLM Tuning & Training</td>
                      <td className="p-2 border-r border-comic-ink/20">Hugging Face PEFT, PyTorch, LoRA, QLoRA, DeepSpeed</td>
                      <td className="p-2">Parameter-efficient fine-tuning (PEFT), model quantization, training pipeline compilation</td>
                    </tr>
                    <tr className="border-b border-comic-ink/20">
                      <td className="p-2 border-r border-comic-ink/20 font-bold uppercase text-comic-red">AI Tools & RAG</td>
                      <td className="p-2 border-r border-comic-ink/20">LangChain, LlamaIndex, vLLM, PGVector, Ollama</td>
                      <td className="p-2">Vector database integration, semantic search structures, prompt engineering sandbox setup</td>
                    </tr>
                    <tr className="border-b border-comic-ink/20">
                      <td className="p-2 border-r border-comic-ink/20 font-bold uppercase text-comic-red">Deep Learning</td>
                      <td className="p-2 border-r border-comic-ink/20">TensorFlow, PyTorch, Keras</td>
                      <td className="p-2">Neural networks, model training & optimization</td>
                    </tr>
                    <tr className="border-b border-comic-ink/20">
                      <td className="p-2 border-r border-comic-ink/20 font-bold uppercase text-comic-red">Classical ML</td>
                      <td className="p-2 border-r border-comic-ink/20">scikit-learn, R</td>
                      <td className="p-2">Regression, classification, clustering pipelines</td>
                    </tr>
                    <tr className="border-b border-comic-ink/20">
                      <td className="p-2 border-r border-comic-ink/20 font-bold uppercase text-comic-red">Computer Vision</td>
                      <td className="p-2 border-r border-comic-ink/20">OpenCV</td>
                      <td className="p-2">Image processing, object detection workflows</td>
                    </tr>
                    <tr className="border-b border-comic-ink/20">
                      <td className="p-2 border-r border-comic-ink/20 font-bold uppercase text-comic-red">Data Science</td>
                      <td className="p-2 border-r border-comic-ink/20">Pandas, NumPy, R</td>
                      <td className="p-2">EDA, feature engineering, statistical analysis</td>
                    </tr>
                    <tr>
                      <td className="p-2 border-r border-comic-ink/20 font-bold uppercase text-comic-red">MLOps</td>
                      <td className="p-2 border-r border-comic-ink/20">Docker, Jenkins, AWS SageMaker</td>
                      <td className="p-2">Model deployment & CI/CD for ML pipelines</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSection === 'cloud' && (
            <div className="flex flex-col gap-4 animate-fadeIn">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Cloud & Infra */}
                <div className="border-2 border-comic-ink p-4 bg-comic-bg flex flex-col gap-2 relative">
                  <h4 className="font-title text-sm uppercase text-comic-red flex items-center gap-1.5">
                    <Cloud className="w-4 h-4" /> Cloud & Infrastructure
                  </h4>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {['AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'AWS EKS', 'Ansible', 'Terraform', 'Jenkins', 'Cloudflare', 'Firebase', 'Netlify', 'Oracle'].map((c) => (
                      <span key={c} className="font-mono text-[9px] bg-white border border-comic-ink px-2 py-0.5 font-bold uppercase text-comic-ink shadow-[1px_1px_0px_var(--comic-ink)]">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Databases */}
                <div className="border-2 border-comic-ink p-4 bg-comic-bg flex flex-col gap-2 relative">
                  <h4 className="font-title text-sm uppercase text-comic-red flex items-center gap-1.5">
                    <Database className="w-4 h-4" /> Database Systems
                  </h4>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {['Microsoft SQL Server', 'PostgreSQL', 'MongoDB', 'Amazon DynamoDB', 'ElasticSearch', 'Redis', 'PGVector'].map((db) => (
                      <span key={db} className="font-mono text-[9px] bg-white border border-comic-ink px-2 py-0.5 font-bold uppercase text-comic-ink shadow-[1px_1px_0px_var(--comic-ink)]">
                        {db}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Performance Tuning & Server Orchestration Specifications */}
              <div className="border-2 border-comic-ink p-4 bg-comic-bg flex flex-col gap-2 relative mt-1">
                <h4 className="font-title text-sm uppercase text-comic-red flex items-center gap-1.5">
                  <Database className="w-4 h-4" /> Optimization & Orchestration Audits
                </h4>
                <table className="w-full text-left font-mono text-[9px] mt-2 border border-comic-ink/20">
                  <thead>
                    <tr className="bg-comic-bg border-b border-comic-ink/30">
                      <th className="p-2 font-bold border-r border-comic-ink/20">Target Area</th>
                      <th className="p-2 font-bold border-r border-comic-ink/20">Instruments & Techniques</th>
                      <th className="p-2 font-bold">Auditing Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-comic-ink/10">
                      <td className="p-2 border-r border-comic-ink/20 font-bold uppercase text-comic-red">DB Perf Tuning</td>
                      <td className="p-2 border-r border-comic-ink/20">Query Execution Plans, Indexes, Locks, Partitioning, DMV Queries</td>
                      <td className="p-2">Profiler audits, deadlock mitigation, buffer pool sizing, dynamic index alignment.</td>
                    </tr>
                    <tr>
                      <td className="p-2 border-r border-comic-ink/20 font-bold uppercase text-comic-red">Server Orchestrator</td>
                      <td className="p-2 border-r border-comic-ink/20">Kubernetes Clusters, EKS Auto-scaling, Ansible, Terraform IaC</td>
                      <td className="p-2">Automated scaling policies, container lifecycle audits, multi-stage Docker builds, configuration management.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSection === 'skills' && (
            <div className="flex flex-col gap-4 animate-fadeIn">
              {/* Languages */}
              <div className="border-2 border-comic-ink p-4 bg-comic-bg flex flex-col gap-2">
                <h4 className="font-title text-sm uppercase text-comic-red flex items-center gap-1.5">
                  <Languages className="w-4 h-4" /> Programming Languages
                </h4>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {['Python', 'JavaScript', 'Go', 'R', 'Scala', 'PHP', 'Shell Script', 'Solidity', 'HTML5', 'CSS3'].map((lang) => (
                    <span key={lang} className="font-mono text-[9px] bg-white border border-comic-ink px-2 py-0.5 font-bold uppercase text-comic-ink shadow-[1px_1px_0px_#111111]">
                      {lang}
                    </span>
                  ))}
                </div>
              </div>

              {/* Frameworks & Tools */}
              <div className="border-2 border-comic-ink p-4 bg-comic-bg flex flex-col gap-2">
                <h4 className="font-title text-sm uppercase text-comic-red flex items-center gap-1.5">
                  <LayoutGrid className="w-4 h-4" /> Frameworks & Tools
                </h4>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {['Django', 'Django REST', 'Flask', 'React', 'React Native', 'Flutter', 'Node.js', 'Expo', 'jQuery', 'Apache', 'Apache Maven', 'Unity', 'Blender', 'Raspberry Pi', 'Arduino', 'Linux', 'Git', 'GitHub', 'Jira', 'Canva'].map((tool) => (
                    <span key={tool} className="font-mono text-[9px] bg-white border border-comic-ink px-2 py-0.5 font-bold uppercase text-comic-ink shadow-[1px_1px_0px_#111111]">
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3 items-center justify-between text-xs font-mono font-bold text-comic-ink/60 pt-4 border-t border-comic-ink/10">
          <div className="flex items-center gap-1.5">
            <Code2 className="w-4 h-4 text-comic-red" />
            <span>Open to AI/ML, Cloud & DB optimization collabs.</span>
          </div>
          <div className="flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 text-comic-red fill-comic-red animate-pulse" />
            <span>BUILT WITH PASSION</span>
          </div>
        </div>
      </div>
    </div>
  );
}
