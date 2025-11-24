
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { motion } from 'framer-motion';

export const RakshaLogo = () => {
  return (
    <div className="relative w-48 h-48 flex items-center justify-center">
      {/* 1. Outer Glow / Shockwave */}
      <motion.div
        className="absolute inset-0 rounded-[40px] bg-[#ff9a9e] opacity-20 blur-2xl"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      {/* 2. Main SVG Logo */}
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl relative z-10">
        <defs>
          <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fad0c4" />
            <stop offset="100%" stopColor="#ffd1ff" />
          </linearGradient>
          <linearGradient id="hairGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff9a9e" />
            <stop offset="100%" stopColor="#fecfef" />
          </linearGradient>
          <filter id="inner-glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background Squircle (Peach) */}
        <motion.rect
          x="10" y="10" width="180" height="180" rx="45"
          fill="url(#bgGradient)"
          initial={{ scale: 0, rotate: -180, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ 
            type: "spring", 
            stiffness: 260, 
            damping: 20, 
            duration: 1.5 
          }}
        />

        {/* Stylized Hair (Pink Wave) */}
        <motion.path
          d="M100 190 C 160 190, 190 150, 190 80 C 190 30, 150 10, 100 10 C 60 10, 40 30, 40 60 C 40 120, 100 120, 100 190 Z"
          fill="url(#hairGradient)"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut", delay: 0.5 }}
        />

        {/* Face Profile (White Negative Space) */}
        <motion.path
          d="M 80 190 L 80 100 Q 80 60 120 60 L 120 90 Q 100 90 100 120 L 100 190 Z"
          fill="#ffffff"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 1 }}
        />
        
        {/* The "Netra" (Eye) - Symbolic */}
        <motion.g
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 1.5, type: "spring" }}
        >
            <circle cx="130" cy="110" r="8" fill="#333" />
            <circle cx="132" cy="108" r="3" fill="#fff" />
        </motion.g>

      </svg>
      
      {/* 3. Scanning Line Effect (Cybernetic Overlay) */}
      <div className="absolute inset-0 rounded-[40px] overflow-hidden pointer-events-none">
          <motion.div 
            className="w-full h-2 bg-white/50 blur-md shadow-[0_0_10px_white]"
            animate={{ top: ['-10%', '110%'] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "linear", repeatDelay: 1 }}
          />
      </div>
    </div>
  );
};
