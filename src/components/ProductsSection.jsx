import React, { useRef, useEffect } from 'react';
import { ShoppingCart } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment } from '@react-three/drei';
import './ProductsSection.css';

gsap.registerPlugin(ScrollTrigger);

const products = [
  {
    id: 1,
    title: '"I Am An Author" Cards',
    suggestedFor: 'Class 5',
    purpose: 'Stimulate creative thinking, imagination, storytelling, communication, and confidence.',
    color: '#A8D5A2',
    price: '₹1,299'
  },
  {
    id: 2,
    title: '"What If" Cards',
    suggestedFor: 'Class VI',
    purpose: 'Develop creativity, communication, problem solving, think-on-feet ability, and people skills.',
    color: '#4CAF50',
    price: '₹1,499'
  },
  {
    id: 3,
    title: 'SCAMPER Cards',
    suggestedFor: 'Class VIII',
    purpose: 'Develop innovation, out-of-the-box thinking, critical thinking, logical reasoning, and problem solving skills.',
    color: '#2E7D32',
    price: '₹1,699'
  },
  {
    id: 4,
    title: 'Soft Skills Cards',
    suggestedFor: 'Class VIII',
    purpose: 'Develop emotional management, communication, leadership, empathy, creativity, teamwork, and critical thinking.',
    color: '#FFFFFF',
    price: '₹1,999'
  }
];

const Product3DVisual = ({ color }) => {
  const meshRef = useRef();
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.2;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <mesh ref={meshRef}>
        <boxGeometry args={[2.5, 3.5, 0.2]} />
        <meshPhysicalMaterial 
          color={color}
          transmission={0.7}
          opacity={1}
          metalness={0.5}
          roughness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.1}
          envMapIntensity={2}
        />
      </mesh>
    </Float>
  );
};

const ProductCard = ({ product }) => {
  const cardRef = useRef(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.fromTo(cardRef.current, 
        { y: 100, opacity: 0, rotateX: -20 },
        { 
          y: 0, 
          opacity: 1, 
          rotateX: 0,
          duration: 1, 
          ease: 'power3.out',
          scrollTrigger: {
            trigger: cardRef.current,
            start: 'top 85%',
          }
        }
      );
    });
    return () => ctx.revert();
  }, []);

  const handleMouseMove = (e) => {
    if(!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;
    
    gsap.to(cardRef.current, {
      rotateX,
      rotateY,
      transformPerspective: 1000,
      ease: 'power2.out',
      duration: 0.5
    });
  };

  const handleMouseLeave = () => {
    if(!cardRef.current) return;
    gsap.to(cardRef.current, {
      rotateX: 0,
      rotateY: 0,
      ease: 'power2.out',
      duration: 0.5
    });
  };

  return (
    <div 
      ref={cardRef} 
      className="product-card glass-panel interactive"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="product-3d-container">
        <Canvas camera={{ position: [0, 0, 6], fov: 50 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1} color={product.color} />
          <Product3DVisual color={product.color} />
          <Environment preset="city" />
        </Canvas>
        <div className="product-badge glass">
          {product.suggestedFor}
        </div>
      </div>
      
      <div className="product-info">
        <h3 className="product-title">{product.title}</h3>
        <p className="product-purpose">{product.purpose}</p>
        
        <div className="product-footer">
          <span className="product-price">{product.price}</span>
          <button className="btn-primary product-buy-btn interactive">
            <ShoppingCart size={18} />
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
};

const ProductsSection = () => {
  const headerRef = useRef(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.fromTo(headerRef.current,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          scrollTrigger: {
            trigger: headerRef.current,
            start: 'top 80%'
          }
        }
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <section className="products-section" id="cards">
      <div className="container">
        <div ref={headerRef} className="section-header">
          <h2 className="section-title">
            Transform Learning <br/><span className="text-gradient">Through Innovation</span>
          </h2>
          <p className="section-subtitle">
            Premium educational cards designed to stimulate creative thinking, imagination, and problem-solving skills for future leaders.
          </p>
        </div>

        <div className="products-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;
