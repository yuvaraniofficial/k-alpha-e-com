import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, PerspectiveCamera, Environment, MeshDistortMaterial, Sphere, ContactShadows, Stars } from '@react-three/drei';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import './HeroSection.css';

const FloatingCard = ({ position, color, speed, distort }) => {
  const meshRef = useRef();
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * speed * 0.5;
      meshRef.current.rotation.y = state.clock.elapsedTime * speed * 0.5;
    }
  });

  return (
    <Float speed={2} rotationIntensity={1.5} floatIntensity={2}>
      <mesh ref={meshRef} position={position}>
        <boxGeometry args={[2, 2.8, 0.1]} />
        <MeshDistortMaterial 
          color={color} 
          envMapIntensity={2} 
          clearcoat={1} 
          clearcoatRoughness={0.1} 
          metalness={0.8}
          roughness={0.2}
          distort={distort} 
          speed={speed} 
          transparent
          opacity={0.7}
        />
      </mesh>
    </Float>
  );
};

const Scene = () => {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={50} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={1.5} color="#A8D5A2" />
      <directionalLight position={[-10, -10, -5]} intensity={1} color="#4CAF50" />
      <pointLight position={[0, 0, 0]} intensity={0.5} color="#2E7D32" />
      
      <FloatingCard position={[-4, 1, -2]} color="#A8D5A2" speed={0.5} distort={0.2} />
      <FloatingCard position={[4, -1, -1]} color="#4CAF50" speed={0.3} distort={0.3} />
      <FloatingCard position={[0, -2, -4]} color="#2E7D32" speed={0.2} distort={0.4} />
      
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      <Environment preset="city" />
      <ContactShadows position={[0, -4, 0]} opacity={0.4} scale={20} blur={2} far={4} color="#A8D5A2" />
    </>
  );
};

const HeroSection = () => {
  return (
    <section className="hero-section">
      <div className="hero-canvas-container">
        <Canvas dpr={[1, 2]}>
          <Scene />
        </Canvas>
      </div>

      <div className="container hero-content">
        <motion.div 
          className="hero-text-content"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
        >
          <motion.div 
            className="hero-badge glass interactive"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            Next-Generation Education Platform
          </motion.div>
          
          <h1 className="hero-title">
            Building <span className="text-gradient">Creative Thinkers</span> &<br />
            Future Innovators
          </h1>
          
          <p className="hero-subtitle">
            A premium educational ecosystem helping students develop creativity, communication, leadership, innovation, emotional intelligence, problem solving, and future-ready skills.
          </p>
          
          <div className="hero-actions">
            <button className="btn-primary interactive">
              Explore Cards
            </button>
            <button className="btn-secondary interactive">
              Watch Courses
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
