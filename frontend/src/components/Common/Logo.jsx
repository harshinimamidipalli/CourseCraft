import React from 'react';
import { useNavigate } from 'react-router-dom';

const Logo = ({ size = 40, showText = true, color = "var(--text-color)" }) => {
  const navigate = useNavigate();

  return (
    <div 
      onClick={() => navigate('/dashboard')}
      style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '12px', 
        cursor: 'pointer',
        userSelect: 'none'
      }}
    >
      {/* DRAWN SVG LOGO */}
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer Glow / Circle */}
        <circle cx="50" cy="50" r="45" stroke={color} strokeWidth="2" strokeDasharray="5 5" opacity="0.3" />
        
        {/* Brain/Circuit Shape */}
        <path 
          d="M50 25C36.1929 25 25 36.1929 25 50C25 63.8071 36.1929 75 50 75C63.8071 75 75 63.8071 75 50C75 36.1929 63.8071 25 50 25Z" 
          stroke={color} 
          strokeWidth="6" 
          strokeLinecap="round" 
        />
        
        {/* Play Button Inside */}
        <path 
          d="M45 40L60 50L45 60V40Z" 
          fill={color} 
        />
        
        {/* Brain Waves/Nodes */}
        <circle cx="50" cy="25" r="4" fill={color} />
        <circle cx="75" cy="50" r="4" fill={color} />
        <circle cx="50" cy="75" r="4" fill={color} />
        <circle cx="25" cy="50" r="4" fill={color} />
      </svg>

      {/* TEXT LOGO */}
      {showText && (
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          lineHeight: '1'
        }}>
          <span style={{ 
            fontSize: `${size * 0.45}px`, 
            fontWeight: '900', 
            color: color,
            letterSpacing: '-0.5px'
          }}>
            Course<span style={{ color: '#0B3954' }}>Craft</span>
          </span>
          <span style={{ 
            fontSize: `${size * 0.22}px`, 
            fontWeight: '700', 
            color: color, 
            opacity: 0.5,
            letterSpacing: '2px',
            marginTop: '2px'
          }}>
            LEARN SMARTER
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;
