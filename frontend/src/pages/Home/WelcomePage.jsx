import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Logo from '../../components/Common/Logo';
<<<<<<< HEAD
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";
=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15

const WelcomePage = () => {
  const [stage, setStage] = useState('intro');
  const [scrollMode, setScrollMode] = useState('focus');
  const [fontIndex, setFontIndex] = useState(0);
  const navigate = useNavigate();
<<<<<<< HEAD
  const { language } = useTheme();
  const t = translations[language];
=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
  
  const fonts = [
    "'Cormorant Garamond', serif",
    "'Montserrat', sans-serif",
    "'Playfair Display', serif",
    "'Space Mono', monospace",
    "'Dancing Script', cursive",
  ];

  useEffect(() => {
    const fontInterval = setInterval(() => {
      setFontIndex((prev) => (prev + 1) % fonts.length);
    }, 450);

    const timer = setTimeout(() => {
      setStage('main');
      clearInterval(fontInterval);
    }, 2800);

    return () => {
      clearTimeout(timer);
      clearInterval(fontInterval);
    };
  }, [fonts.length]);

  const features = [
<<<<<<< HEAD
    { title: t.courseCurator, desc: t.courseCuratorDesc },
    { title: t.quizGenerator, desc: t.quizGeneratorDesc },
    { title: t.notesGenerator, desc: t.notesGeneratorDesc },
    { title: t.revisionScheduler, desc: t.revisionSchedulerDesc },
    { title: t.updateAcknowledger, desc: t.updateAcknowledgerDesc },
    { title: t.premiumFeatures, desc: t.premiumFeaturesDesc },
=======
    { title: 'Course Curator', desc: 'AI picks the single best video for your learning path.' },
    { title: 'Quiz Generator', desc: 'Adaptive questions with instant feedback and explanations.' },
    { title: 'Notes Generator', desc: 'Live summaries and key concepts extracted automatically.' },
    { title: 'Revision Scheduler', desc: 'Smart reminders designed for maximum retention.' },
    { title: 'Update Acknowledger', desc: 'Stay updated with the latest trends within 48 hours.' },
    { title: 'Premium Features', desc: 'Unlock the full power of AI-driven learning.' },
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
  ];

  const sentence = "Welcome to CourseCraft";
  
  return (
    <div className="bg-[#FAFAFA] min-h-screen selection:bg-[#0B3954] selection:text-white overflow-x-hidden">
      <AnimatePresence mode="wait">
        {stage === 'intro' ? (
          <motion.div
            key="intro-screen"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-white"
            exit={{ opacity: 0, transition: { duration: 0.5 } }}
          >
            <div className="relative h-40 flex items-center justify-center w-full">
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={fontIndex}
                  initial={{ opacity: 0, filter: "blur(10px)", y: 10 }}
                  animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                  exit={{ opacity: 0, filter: "blur(10px)", y: -10 }}
                  transition={{ duration: 0.35 }}
                  className="text-7xl md:text-9xl font-bold text-[#0B3954] absolute"
                  style={{ fontFamily: fonts[fontIndex] }}
                >
                  CourseCraft
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative">
            <div className="fixed inset-0 pointer-events-none z-0">
               <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[#0B3954]/5 blur-[140px]" />
               <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[#0B3954]/5 blur-[140px]" />
            </div>

            {/* UPDATED HEADER: Increased height to h-28 and logo to h-14 */}
            <header className="fixed top-0 left-0 right-0 h-28 flex items-center justify-between px-8 md:px-12 z-50 bg-white/40 backdrop-blur-xl border-b border-gray-100/50">
              <Logo />
              <div className="flex items-center space-x-4 md:space-x-8">
                {/* Dashboard button removed for auth enforcement */}
<<<<<<< HEAD
                <button onClick={() => navigate("/signin")} className="text-[10px] font-bold tracking-[0.2em] text-[#0B3954] uppercase">{t.logIn}</button>
                <button onClick={() => navigate("/signup")} className="px-6 py-2.5 bg-[#0B3954] text-white rounded-full text-[10px] font-bold tracking-[0.2em] uppercase shadow-md">{t.signUp3}</button>
=======
                <button onClick={() => navigate("/signin")} className="text-[10px] font-bold tracking-[0.2em] text-[#0B3954] uppercase">LOG IN</button>
                <button onClick={() => navigate("/signup")} className="px-6 py-2.5 bg-[#0B3954] text-white rounded-full text-[10px] font-bold tracking-[0.2em] uppercase shadow-md">SIGN UP</button>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
              </div>
            </header>

            <section className="h-screen flex flex-col items-center justify-center text-center px-6">
              <motion.h1 
                initial="hidden" 
                animate="visible" 
                variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
                className="text-6xl md:text-[120px] font-serif leading-tight mb-8 text-[#0B3954] tracking-tight"
              >
                {sentence.split("").map((char, index) => (
                  <motion.span key={index} variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="inline-block">
                    {char === " " ? "\u00A0" : char}
                  </motion.span>
                ))}
              </motion.h1>
              <p className="text-gray-400 tracking-[0.5em] uppercase text-[9px] md:text-[11px]">
<<<<<<< HEAD
                {t.skipTheScroll} <span className="text-[#0B3954] font-black">{t.learnTheGoal}</span>
=======
                Skip the scroll. <span className="text-[#0B3954] font-black">Learn the goal</span>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
              </p>
            </section>

            <section className="relative z-10 bg-[#0B3954] rounded-t-[40px] md:rounded-t-[80px]">
              {scrollMode === 'focus' ? (
                <div className="flex flex-col items-center">
                  {features.map((feature, i) => (
                    <FeatureCard key={i} feature={feature} index={i} />
                  ))}
                </div>
              ) : (
                <div className="py-40 md:py-60 overflow-hidden">
                   <motion.div 
                    className="flex space-x-8 md:space-x-12 px-12"
                    animate={{ x: [0, -2000] }}
                    transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
                  >
                    {[...features, ...features, ...features].map((f, idx) => (
                      <div key={idx} className="min-w-[320px] md:min-w-[450px] p-10 md:p-16 bg-white/5 border border-white/10 rounded-[40px] backdrop-blur-md">
                        <span className="text-white/10 text-6xl font-serif mb-6 block">0{(idx % 6) + 1}</span>
                        <h3 className="text-2xl md:text-3xl font-serif mb-6 text-white">{f.title}</h3>
                        <p className="text-white/40 leading-relaxed font-light text-sm md:text-base">{f.desc}</p>
                      </div>
                    ))}
                  </motion.div>
                </div>
              )}
            </section>

            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[60] flex items-center bg-[#0B3954]/90 backdrop-blur-2xl p-1.5 rounded-full border border-white/10 shadow-2xl">
<<<<<<< HEAD
              <button onClick={() => setScrollMode('focus')} className={`px-6 py-2.5 rounded-full text-[9px] font-bold tracking-widest transition-all duration-300 ${scrollMode === 'focus' ? 'bg-white text-[#0B3954]' : 'text-white/50'}`}>{t.story}</button>
              <button onClick={() => setScrollMode('marquee')} className={`px-6 py-2.5 rounded-full text-[9px] font-bold tracking-widest transition-all duration-300 ${scrollMode === 'marquee' ? 'bg-white text-[#0B3954]' : 'text-white/50'}`}>{t.marquee}</button>
=======
              <button onClick={() => setScrollMode('focus')} className={`px-6 py-2.5 rounded-full text-[9px] font-bold tracking-widest transition-all duration-300 ${scrollMode === 'focus' ? 'bg-white text-[#0B3954]' : 'text-white/50'}`}>STORY</button>
              <button onClick={() => setScrollMode('marquee')} className={`px-6 py-2.5 rounded-full text-[9px] font-bold tracking-widest transition-all duration-300 ${scrollMode === 'marquee' ? 'bg-white text-[#0B3954]' : 'text-white/50'}`}>MARQUEE</button>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const FeatureCard = ({ feature, index }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center", "end start"]
  });

  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.85, 1, 0.85]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]);

  return (
    <div ref={ref} className="h-screen w-full flex items-center justify-center sticky top-0">
      <motion.div 
        style={{ 
          scale, 
          opacity, 
          transformZ: 0, 
          willChange: "transform, opacity" 
        }}
        className="w-[90%] max-w-4xl p-12 md:p-24 bg-white/5 border border-white/10 rounded-[40px] md:rounded-[80px] backdrop-blur-3xl text-center"
      >
        <span className="text-white/5 text-8xl md:text-[150px] font-serif leading-none block mb-4">0{index + 1}</span>
        <h2 className="text-4xl md:text-7xl font-serif mb-8 text-white tracking-tight">{feature.title}</h2>
        <p className="text-base md:text-xl text-white/50 font-light leading-relaxed max-w-lg mx-auto">{feature.desc}</p>
      </motion.div>
    </div>
  );
};

export default WelcomePage;