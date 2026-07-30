import React from 'react';
import { motion } from 'framer-motion';

const FreshQuiz = ({
  currentQuestion, currentQuestionIndex, revisionQuiz, getMotivation, stage,
  handleOptionClick, selectedOption, isAnswered, handleNextQuestion
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      style={{ padding: '32px' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        <div>
          <div style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '0.16em', color: '#4F8FC0', textTransform: 'uppercase' }}>Fresh revision quiz</div>
          <h3 style={{ margin: '6px 0 0', fontSize: '24px', fontWeight: '800', color: '#0B3954' }}>Question {currentQuestionIndex + 1} of {revisionQuiz.length}</h3>
        </div>
        <div style={{ padding: '8px 12px', borderRadius: '999px', background: '#DCEFFD', color: '#0B3954', fontWeight: '800', fontSize: '12px' }}>{getMotivation(stage)}</div>
      </div>

      <div style={{ marginBottom: '18px', color: '#0B3954', fontSize: '17px', fontWeight: '700', lineHeight: 1.6 }}>{currentQuestion.question}</div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {currentQuestion.options.map((option, index) => {
          const isSelected = selectedOption === index;
          const isCorrect = index === currentQuestion.correctAnswer;
          const showCorrect = isAnswered && isCorrect;
          const showWrong = isAnswered && isSelected && !isCorrect;

          return (
            <button
              key={option}
              onClick={() => handleOptionClick(index)}
              style={{
                textAlign: 'left',
                border: `1px solid ${showCorrect ? '#4F8FC0' : showWrong ? '#5F7285' : '#C7DDF0'}`,
                borderRadius: '12px',
                padding: '14px 16px',
                background: showCorrect ? '#F5FAFF' : showWrong ? '#F5FAFF' : '#ffffff',
                color: '#0B3954',
                fontWeight: '700',
                cursor: isAnswered ? 'default' : 'pointer'
              }}
            >
              {option}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div style={{ marginTop: '18px', padding: '16px', borderRadius: '14px', background: '#F5FAFF', border: '1px solid #C7DDF0', color: '#5F7285', lineHeight: 1.6 }}>
          <div style={{ fontSize: '13px', fontWeight: '800', color: '#0B3954', marginBottom: '6px' }}>Why this matters</div>
          {currentQuestion.explanation}
        </div>
      )}

      <button onClick={handleNextQuestion} style={{ marginTop: '20px', width: '100%', border: 'none', borderRadius: '14px', padding: '14px 16px', background: 'linear-gradient(135deg, #0B3954, #1F5F8B)', color: '#ffffff', fontWeight: '800', fontSize: '14px', cursor: 'pointer' }}>
        {currentQuestionIndex < revisionQuiz.length - 1 ? 'Next question' : 'See your feedback'}
      </button>
    </motion.div>
  );
};

export default FreshQuiz;