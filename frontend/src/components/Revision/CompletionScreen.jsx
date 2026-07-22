import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const CompletionScreen = ({
  revisionLabel, courseId, feedbackSummary, reflectionFeedback, journeyFilled
}) => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      style={{ padding: '32px' }}
    >
      <div style={{ textAlign: 'center', padding: '8px 0 16px' }}>
        <div style={{ fontSize: '44px' }}>🎉</div>
        <div style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '0.16em', color: '#4F8FC0', textTransform: 'uppercase' }}>Revision complete</div>
        <h3 style={{ margin: '8px 0 10px', fontSize: '26px', fontWeight: '800', color: '#0B3954' }}>{revisionLabel} revision complete</h3>
        <p style={{ color: '#5F7285', lineHeight: 1.6, margin: '0 auto', maxWidth: '560px' }}>
          Excellent work. Your memory journey has advanced and this concept is a little stronger now.
        </p>
      </div>

      <div style={{ marginTop: '20px', padding: '16px', borderRadius: '14px', background: '#F5FAFF', border: '1px solid #C7DDF0' }}>
        <div style={{ fontSize: '13px', fontWeight: '800', color: '#0B3954', marginBottom: '8px' }}>Memory snapshot</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', color: '#5F7285', fontSize: '14px', lineHeight: 1.6 }}>
          <div>Current retention</div>
          <div style={{ fontWeight: '800', color: '#0B3954' }}>{Math.max(60, Math.min(95, 70 + feedbackSummary?.percent || 0))}%</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', color: '#5F7285', fontSize: '14px', lineHeight: 1.6, marginTop: '6px' }}>
          <div>Revision stage</div>
          <div style={{ fontWeight: '800', color: '#0B3954' }}>{revisionLabel}</div>
        </div>
      </div>

      <div style={{ marginTop: '22px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ fontSize: '12px', fontWeight: '800', color: '#4F8FC0', textTransform: 'uppercase', letterSpacing: '0.16em' }}>Learning journey</div>
        <div style={{ position: 'relative', width: '100%', marginTop: '6px', marginBottom: '6px' }}>
          {/* Progress Line Background */}
          <div style={{
            position: 'absolute',
            top: '4px',
            left: '12%',
            right: '12%',
            height: '2px',
            background: '#DCEFFD',
            zIndex: 1
          }} />
          {/* Active Progress Line */}
          <div style={{
            position: 'absolute',
            top: '4px',
            left: '12%',
            width: journeyFilled >= 3 ? '76%' : journeyFilled === 2 ? '38%' : '0%',
            height: '2px',
            background: '#1F5F8B',
            zIndex: 2,
            transition: 'width 0.3s ease'
          }} />

          {/* Circles and Labels */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            position: 'relative',
            zIndex: 3,
            padding: '0 10%'
          }}>
            {[1, 2, 3].map((stepValue) => {
              const filled = journeyFilled > stepValue;
              return (
                <div key={stepValue} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: filled ? '#1F5F8B' : '#DCEFFD',
                    boxShadow: filled ? '0 0 0 3px rgba(79,143,192,0.18)' : 'none',
                    marginBottom: '6px',
                    transition: 'background-color 0.3s ease'
                  }} />
                  <span style={{ fontSize: '11px', color: '#5F7285', fontWeight: '600' }}>
                    {stepValue === 1 ? 'd1' : stepValue === 2 ? 'd3' : 'd7'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {reflectionFeedback && (
        <div style={{ marginTop: '18px', padding: '16px', borderRadius: '14px', background: '#F5FAFF', border: '1px solid #C7DDF0' }}>
          <div style={{ fontSize: '13px', fontWeight: '800', color: '#0B3954', marginBottom: '6px' }}>{reflectionFeedback.title}</div>
          <div style={{ color: '#5F7285', lineHeight: 1.6 }}>{reflectionFeedback.body}</div>
        </div>
      )}

      <button onClick={() => navigate(`/course/${courseId}`)} style={{ marginTop: '20px', width: '100%', border: 'none', borderRadius: '14px', padding: '14px 16px', background: 'linear-gradient(135deg, #0B3954, #1F5F8B)', color: 'white', fontWeight: '800', fontSize: '14px', cursor: 'pointer' }}>Return to course</button>
    </motion.div>
  );
};

export default CompletionScreen;