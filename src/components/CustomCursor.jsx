import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import './CustomCursor.css';

const CustomCursor = () => {
  const [mousePosition, setMousePosition] = useState({
    x: 0,
    y: 0
  });
  
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const mouseMove = e => {
      setMousePosition({
        x: e.clientX,
        y: e.clientY
      });
    };

    const handleMouseOver = (e) => {
      // Find closest interactive element
      const interactiveElements = ['A', 'BUTTON', 'INPUT', 'TEXTAREA'];
      const isInteractive = interactiveElements.includes(e.target.tagName) || e.target.closest('a') || e.target.closest('button') || e.target.classList.contains('interactive');
      
      setIsHovering(!!isInteractive);
    };

    window.addEventListener("mousemove", mouseMove);
    window.addEventListener("mouseover", handleMouseOver);

    return () => {
      window.removeEventListener("mousemove", mouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, []);

  const variants = {
    default: {
      x: mousePosition.x - 8,
      y: mousePosition.y - 8,
      height: 16,
      width: 16,
      backgroundColor: 'rgba(168, 213, 162, 0.8)',
      boxShadow: '0 0 10px rgba(168, 213, 162, 0.5)',
      border: '0px solid transparent',
      transition: {
        type: 'spring',
        mass: 0.1,
        stiffness: 800,
        damping: 40
      }
    },
    hover: {
      x: mousePosition.x - 24,
      y: mousePosition.y - 24,
      height: 48,
      width: 48,
      backgroundColor: 'rgba(168, 213, 162, 0.1)',
      border: '1px solid rgba(168, 213, 162, 0.6)',
      boxShadow: '0 0 20px rgba(168, 213, 162, 0.4)',
      transition: {
        type: 'spring',
        mass: 0.1,
        stiffness: 800,
        damping: 40
      }
    }
  };

  return (
    <motion.div
      className="custom-cursor"
      variants={variants}
      animate={isHovering ? "hover" : "default"}
    />
  );
};

export default CustomCursor;
