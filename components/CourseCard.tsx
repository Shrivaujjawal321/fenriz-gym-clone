
import React from 'react';
import { Course } from '../types';
import { ArrowRight } from 'lucide-react';

const CourseCard: React.FC<{ course: Course }> = ({ course }) => {
  return (
    <div className="group relative aspect-[3.5/5] overflow-hidden bg-zinc-900 cursor-pointer border border-transparent hover:border-accent transition-colors duration-500">
      {/* Background Images */}
      <div className="absolute inset-0">
        {/* B&W Image (Default) */}
        <img 
          src={course.imageBw} 
          alt={course.title}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-0"
        />
        {/* Color Image (Hover) */}
        <img 
          src={course.imageColor} 
          alt={course.title}
          className="absolute inset-0 w-full h-full object-cover opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:scale-110"
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/20 to-transparent opacity-80 group-hover:opacity-40 transition-opacity"></div>
      </div>

      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 p-10 transform translate-y-6 group-hover:translate-y-0 transition-transform duration-500">
        <h3 className="text-4xl font-black tracking-tighter mb-4 leading-none uppercase">{course.title}</h3>
        <div className="h-px bg-accent w-12 mb-6 transform origin-left scale-x-50 group-hover:scale-x-100 transition-transform duration-500"></div>
        <p className="text-xs text-secondary opacity-0 group-hover:opacity-100 transition-opacity duration-500 mb-8 line-clamp-3 leading-relaxed max-w-xs">
          {course.description}
        </p>
        <div className="flex items-center space-x-3 text-accent font-black text-[10px] tracking-[0.2em] group-hover:text-white transition-colors uppercase">
          <span>Explore More</span>
          <ArrowRight size={14} className="group-hover:translate-x-2 transition-transform" />
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
