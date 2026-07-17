import React from 'react';
import { motion } from 'framer-motion';

const ReviewNotes = ({ progressPercent, noteSections, toggleSection, expandedSections, handleContinueFromNotes }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      style={{ padding: '32px' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
        <div>
          <div style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '0.16em', color: '#4F8FC0', textTransform: 'uppercase' }}>Smart notes review</div>
          <h3 style={{ margin: '6px 0 0', fontSize: '24px', fontWeight: '800', color: '#0B3954' }}>Review the essentials</h3>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '12px', color: '#5F7285', fontWeight: '700' }}>Notes progress</div>
          <div style={{ fontSize: '14px', color: '#0B3954', fontWeight: '800' }}>{progressPercent}%</div>
        </div>
      </div>

      <div style={{ marginBottom: '20px', height: '8px', background: '#EAF4FC', borderRadius: '999px', overflow: 'hidden' }}>
        <div style={{ width: `${progressPercent}%`, height: '100%', background: 'linear-gradient(90deg, #0B3954, #4F8FC0)', borderRadius: '999px' }} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {noteSections.map((section, index) => {
          const isOpen = Boolean(expandedSections[index]);
          return (
            <div key={index} style={{ border: '1px solid #C7DDF0', borderRadius: '14px', overflow: 'hidden', background: '#F5FAFF' }}>
              <button onClick={() => toggleSection(index)} style={{ width: '100%', textAlign: 'left', padding: '14px 16px', border: 'none', background: 'transparent', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', color: '#0B3954', fontWeight: '700' }}>
                <span>{section.title}</span>
                <span style={{ color: '#4F8FC0' }}>{isOpen ? '▾' : '▸'}</span>
              </button>
              {isOpen && (
                <div style={{ padding: '0 16px 16px', color: '#5F7285', lineHeight: 1.6, fontSize: '14px', whiteSpace: 'pre-wrap' }}>
                  {section.body}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button onClick={handleContinueFromNotes} style={{ marginTop: '22px', width: '100%', border: 'none', borderRadius: '14px', padding: '14px 16px', background: 'linear-gradient(135deg, #0B3954, #1F5F8B)', color: '#ffffff', fontWeight: '800', fontSize: '14px', cursor: 'pointer' }}>Continue to previous quiz review</button>
    </motion.div>
  );
};

export default ReviewNotes;