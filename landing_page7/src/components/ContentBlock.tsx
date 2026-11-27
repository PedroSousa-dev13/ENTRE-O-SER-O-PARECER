'use client';

import React from 'react';

interface ContentBlockProps {
  children: React.ReactNode;
  className?: string;
}

export const ContentBlock: React.FC<ContentBlockProps> = ({
  children,
  className = '',
}) => {
  return <div className={`content-block ${className}`}>{children}</div>;
};

export const Quote: React.FC<{ 
  text: string; 
  author: string; 
  className?: string 
}> = ({ text, author, className = '' }) => (
  <blockquote className={`quote ${className}`}>
    {text}
    <cite>— {author}</cite>
  </blockquote>
);

export const Fragment: React.FC<{ 
  children: React.ReactNode; 
  className?: string 
}> = ({ children, className = '' }) => (
  <p className={`fragment ${className}`}>
    {children}
  </p>
);

export const PhilosophicalFragment: React.FC<{ 
  children: React.ReactNode 
}> = ({ children }) => (
  <span className="philosophical-fragment">{children}</span>
);

export const SectionDivider: React.FC = () => (
  <div className="section-divider" role="separator" aria-label="Separador de secção" />
);