
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { AnimationType } from '../types';

interface MascotProps {
  animation: AnimationType;
}

const Mascot: React.FC<MascotProps> = ({ animation }) => {
  const [currentAnim, setCurrentAnim] = useState<AnimationType>(animation);

  useEffect(() => {
    setCurrentAnim(animation);
    if (animation !== 'idle') {
      const timer = setTimeout(() => setCurrentAnim('idle'), 3000);
      return () => clearTimeout(timer);
    }
  }, [animation]);

  const variants: Variants = {
    idle: { y: [0, -5, 0], transition: { repeat: Infinity, duration: 3 } },
    wave: { rotate: [0, 15, -15, 15, 0], transition: { duration: 1 } },
    thinking: { rotateY: [0, 360], transition: { duration: 1.5 } },
    dance: { y: [0, -20, 0, -20, 0], rotate: [0, 10, -10, 0], transition: { duration: 1 } },
    disappointment: { x: [0, -5, 5, 0], transition: { duration: 0.5 } },
    comfort: { scale: [1, 1.1, 1], transition: { duration: 1 } }
  };

  return (
    <div className="w-32 h-32 relative">
      <motion.div animate={currentAnim} variants={variants} className="w-full h-full">
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
          <circle cx="50" cy="55" r="35" fill="#FFD166" stroke="#F4A261" strokeWidth="2" />
          <circle cx="40" cy="50" r="4" fill="#264653" />
          <circle cx="60" cy="50" r="4" fill="#264653" />
          <path d="M40,65 Q50,75 60,65" fill="none" stroke="#264653" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </motion.div>
    </div>
  );
};

export default Mascot;
