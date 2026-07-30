import React from 'react';
import { motion } from 'framer-motion';

const WeakAreasSummary = ({ notes, previousScore, handleContinueToQuiz, getWeakAreas }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      style={{ padding: '32px' }}
    >
      <div style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '0.16em', color: '#4F8FC0', textTransform: 'uppercase' }}>Weak areas</div>
      <h3 style={{ margin: '6px 0 10px', fontSize: '24px', fontWeight: '800', color: '#0B3954' }}>A quick reminder before the fresh quiz</h3>
      <p style={{ color: '#5F7285', lineHeight: 1.6, marginBottom: '16px' }}>You may want to spend a minute on these concepts before you begin.</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {getWeakAreas(notes, previousScore).map((item) => (
          <div key={item} style={{ border: '1px solid #C7DDF0', background: '#F5FAFF', borderRadius: '12px', padding: '14px 16px', color: '#0B3954', fontWeight: '700' }}>
            • {item}
          </div>
        ))}
      </div>

      <button onClick={handleContinueToQuiz} style={{ marginTop: '22px', width: '100%', border: 'none', borderRadius: '14px', padding: '14px 16px', background: 'linear-gradient(135deg, #0B3954, #1F5F8B)', color: '#ffffff', fontWeight: '800', fontSize: '14px', cursor: 'pointer' }}>Start fresh quiz</button>
    </motion.div>
  );
};

export default WeakAreasSummary;