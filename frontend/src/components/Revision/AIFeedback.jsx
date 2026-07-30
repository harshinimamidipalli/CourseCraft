import React from 'react';
import { motion } from 'framer-motion';

const AIFeedback = ({ feedbackSummary, handleContinueToReflection }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      style={{ padding: '32px' }}
    >
      <div style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '0.16em', color: '#4F8FC0', textTransform: 'uppercase' }}>AI feedback</div>
      <h3 style={{ margin: '6px 0 12px', fontSize: '24px', fontWeight: '800', color: '#0B3954' }}>Nice progress</h3>
      <p style={{ color: '#5F7285', lineHeight: 1.6, marginBottom: '18px' }}>
        You scored {feedbackSummary.percent}% and {feedbackSummary.improvement >= 0 ? `improved by ${feedbackSummary.improvement}%` : `are ${Math.abs(feedbackSummary.improvement)}% from your last attempt`}. 
      </p>

      <div style={{ display: 'grid', gap: '10px', marginBottom: '16px' }}>
        <div style={{ padding: '14px', borderRadius: '12px', background: '#F5FAFF', border: '1px solid #C7DDF0' }}>
          <div style={{ fontSize: '13px', fontWeight: '800', color: '#0B3954', marginBottom: '6px' }}>You are doing well</div>
          {feedbackSummary.strengths.map((item) => <div key={item} style={{ color: '#5F7285', fontSize: '14px' }}>• {item}</div>)}
        </div>
        <div style={{ padding: '14px', borderRadius: '12px', background: '#ffffff', border: '1px solid #C7DDF0' }}>
          <div style={{ fontSize: '13px', fontWeight: '800', color: '#0B3954', marginBottom: '6px' }}>Keep practising</div>
          {feedbackSummary.nextSteps.map((item) => <div key={item} style={{ color: '#5F7285', fontSize: '14px' }}>• {item}</div>)}
        </div>
      </div>

      <button onClick={handleContinueToReflection} style={{ width: '100%', border: 'none', borderRadius: '14px', padding: '14px 16px', background: 'linear-gradient(135deg, #0B3954, #1F5F8B)', color: '#ffffff', fontWeight: '800', fontSize: '14px', cursor: 'pointer' }}>Finish with a reflection</button>
    </motion.div>
  );
};

export default AIFeedback;