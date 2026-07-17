import React from 'react';
import { motion } from 'framer-motion';

const RevisionOverview = ({ revisionLabel, pageTitle, handleStartRevision }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      style={{ padding: '32px' }}
    >
      <div style={{ fontSize: '13px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.16em', color: '#4F8FC0', marginBottom: '10px' }}>{revisionLabel} revision</div>
      <h3 style={{ margin: 0, color: '#0B3954', fontSize: '32px', fontWeight: '800' }}>{pageTitle}</h3>
      <p style={{ margin: '12px 0 0', color: '#5F7285', fontSize: '15px', lineHeight: 1.6 }}>A calm, guided review designed to strengthen what you learned without feeling like a heavy test.</p>

      <div style={{ marginTop: '24px', padding: '18px 20px', borderRadius: '16px', background: '#F5FAFF', border: '1px solid #C7DDF0' }}>
        <div style={{ fontSize: '13px', fontWeight: '800', color: '#0B3954', marginBottom: '8px' }}>Estimated time</div>
        <div style={{ fontSize: '18px', fontWeight: '700', color: '#0B3954' }}>5 minutes</div>
      </div>

      <div style={{ marginTop: '22px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ fontSize: '15px', fontWeight: '700', color: '#0B3954' }}>Today's goal</div>
        <div style={{ color: '#5F7285', fontSize: '14px', lineHeight: 1.7 }}>
          • Refresh your memory<br />
          • Review your previous attempt<br />
          • Strengthen the core idea with a fresh quiz
        </div>
      </div>

      <button onClick={handleStartRevision} style={{ marginTop: '26px', width: '100%', border: 'none', borderRadius: '14px', padding: '14px 16px', background: 'linear-gradient(135deg, #0B3954, #1F5F8B)', color: '#ffffff', fontWeight: '800', fontSize: '14px', cursor: 'pointer' }}>Start revising</button>
    </motion.div>
  );
};

export default RevisionOverview;