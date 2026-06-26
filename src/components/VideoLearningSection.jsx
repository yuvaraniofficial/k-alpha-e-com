import React, { useRef, useEffect } from 'react';
import { Play } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './VideoLearningSection.css';

gsap.registerPlugin(ScrollTrigger);

const categories = [
  {
    id: 1,
    title: 'School Students',
    description: 'Foundational courses on creativity and logical reasoning.',
    image: '/images/school.png',
    color: '#A8D5A2'
  },
  {
    id: 2,
    title: 'College Students',
    description: 'Advanced innovation, leadership, and emotional intelligence.',
    image: '/images/college.png',
    color: '#4CAF50'
  },
  {
    id: 3,
    title: 'Healthcare Administrators',
    description: 'Specialized communication and empathy training.',
    image: '/images/healthcare.png',
    color: '#2E7D32'
  }
];

const VideoCategoryPanel = ({ category, index }) => {
  const panelRef = useRef(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.fromTo(panelRef.current,
        { opacity: 0, y: 50, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: panelRef.current,
            start: 'top 85%',
          }
        }
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <div ref={panelRef} className="video-panel glass-panel interactive" style={{ '--panel-color': category.color }}>
      <div className="video-thumbnail-container">
        <img src={category.image} alt={category.title} className="video-thumbnail" />
        <div className="video-overlay">
          <button className="play-btn interactive">
            <Play size={24} fill="currentColor" />
          </button>
        </div>
      </div>
      <div className="video-info">
        <h3 className="video-title">{category.title}</h3>
        <p className="video-description">{category.description}</p>
        <button className="btn-secondary watch-preview-btn interactive">
          Watch Preview
        </button>
      </div>
    </div>
  );
};

const VideoLearningSection = () => {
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
    <section className="video-learning-section" id="videos">
      <div className="container">
        <div ref={headerRef} className="section-header">
          <h2 className="section-title">
            Immersive <span className="text-gradient">Video Learning</span>
          </h2>
          <p className="section-subtitle">
            Cinematic educational content tailored for different stages of growth and professional development.
          </p>
        </div>

        <div className="video-panels-grid">
          {categories.map((category, index) => (
            <VideoCategoryPanel key={category.id} category={category} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default VideoLearningSection;
