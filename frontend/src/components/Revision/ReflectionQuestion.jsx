import React from 'react';
import { motion } from 'framer-motion';

const ReflectionQuestion = ({ reflectionText, setReflectionText, handleSubmitReflection }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      style={{ padding: '32px' }}
    >
      <div style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '0.16em', color: '#4F8FC0', textTransform: 'uppercase' }}>Reflection</div>
      <h3 style={{ margin: '6px 0 10px', fontSize: '24px', fontWeight: '800', color: '#0B3954' }}>Explain it in your own words</h3>
      <p style={{ color: '#5F7285', lineHeight: 1.6 }}>A short reflection helps the idea stick in memory.</p>

      <textarea
        value={reflectionText}
        onChange={(e) => setReflectionText(e.target.value)}
        placeholder="In one or two sentences, explain the main idea of this topic..."
        style={{ width: '100%', minHeight: '120px', border: '1px solid #C7DDF0', borderRadius: '14px', padding: '14px', fontSize: '14px', resize: 'vertical', color: '#0B3954', background: '#F5FAFF', marginTop: '12px' }}
      />

      <button onClick={handleSubmitReflection} style={{ marginTop: '16px', width: '100%', border: 'none', borderRadius: '14px', padding: '14px 16px', background: 'linear-gradient(135deg, #0B3954, #1F5F8B)', color: '#ffffff', fontWeight: '800', fontSize: '14px', cursor: 'pointer' }}>Submit reflection</button>
    </motion.div>
  );
};

export default ReflectionQuestion;