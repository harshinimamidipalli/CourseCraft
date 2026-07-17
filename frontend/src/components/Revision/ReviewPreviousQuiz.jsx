import React from 'react';
import { motion } from 'framer-motion';

const ReviewPreviousQuiz = ({ previousScore, quizFeedback, sourceQuiz, handleContinueToWeakAreas }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      style={{ padding: '32px' }}
    >
      <div style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '0.16em', color: '#4F8FC0', textTransform: 'uppercase' }}>Previous attempt</div>
      <h3 style={{ margin: '6px 0 12px', fontSize: '24px', fontWeight: '800', color: '#0B3954' }}>What you worked on before</h3>

      <div style={{ display: 'grid', gap: '12px', marginBottom: '20px' }}>
        <div style={{ padding: '16px', borderRadius: '14px', background: '#F5FAFF', border: '1px solid #C7DDF0' }}>
          <div style={{ fontSize: '12px', fontWeight: '800', color: '#4F8FC0', textTransform: 'uppercase' }}>Previous score</div>
          <div style={{ marginTop: '6px', fontSize: '22px', fontWeight: '800', color: '#0B3954' }}>{previousScore || 0}%</div>
        </div>
        <div style={{ padding: '16px', borderRadius: '14px', background: '#ffffff', border: '1px solid #C7DDF0' }}>
          <div style={{ fontSize: '12px', fontWeight: '800', color: '#4F8FC0', textTransform: 'uppercase' }}>Last feedback</div>
          <div style={{ marginTop: '6px', color: '#5F7285', fontSize: '14px', lineHeight: 1.6 }}>{quizFeedback || 'Your previous attempt is ready to be revisited with fresh eyes.'}</div>
        </div>
      </div>

      {sourceQuiz.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {sourceQuiz.slice(0, 3).map((question, index) => (
            <div key={question.id || index} style={{ padding: '14px', borderRadius: '12px', border: '1px solid #C7DDF0', background: '#F5FAFF' }}>
              <div style={{ fontSize: '13px', fontWeight: '700', color: '#0B3954', marginBottom: '4px' }}>{question.question}</div>
              <div style={{ fontSize: '13px', color: '#5F7285' }}>
                <strong>Correct answer:</strong> {question.options?.[question.correctAnswer] || '—'}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ padding: '16px', borderRadius: '12px', background: '#F5FAFF', border: '1px solid #C7DDF0', color: '#5F7285' }}>
          Your previous quiz details will appear here once your last attempt is available.
        </div>
      )}

      <button onClick={handleContinueToWeakAreas} style={{ marginTop: '22px', width: '100%', border: 'none', borderRadius: '14px', padding: '14px 16px', background: 'linear-gradient(135deg, #0B3954, #1F5F8B)', color: '#ffffff', fontWeight: '800', fontSize: '14px', cursor: 'pointer' }}>Review your weak areas</button>
    </motion.div>
  );
};

export default ReviewPreviousQuiz;