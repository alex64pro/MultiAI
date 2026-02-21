
import React, { useState } from 'react';
import pptxgen from "pptxgenjs";

interface Slide {
  title: string;
  content: string;
  layout: string;
  accentColor?: string;
}

interface PresentationPreviewProps {
  data: {
    slides: Slide[];
  };
}

const PresentationPreview: React.FC<PresentationPreviewProps> = ({ data }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const slides = data.slides;

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  const downloadPPTX = () => {
    const pres = new pptxgen();
    
    slides.forEach((slide) => {
      const s = pres.addSlide();
      s.background = { color: "FFFFFF" };
      
      // Title
      s.addText(slide.title, {
        x: 0.5, y: 0.5, w: "90%", h: 1,
        fontSize: 36,
        bold: true,
        color: slide.accentColor?.replace('#', '') || "333333",
        align: pres.AlignH.left,
        valign: pres.AlignV.middle
      });

      // Content
      s.addText(slide.content, {
        x: 0.5, y: 1.5, w: "90%", h: 3.5,
        fontSize: 18,
        color: "666666",
        align: pres.AlignH.left,
        valign: pres.AlignV.top,
        bullet: true
      });
    });

    pres.writeFile({ fileName: `Presentacion_${Date.now()}.pptx` });
  };

  const slide = slides[currentSlide];

  return (
    <div className="mt-6 rounded-3xl overflow-hidden border border-slate-700 bg-slate-900 shadow-2xl flex flex-col aspect-video group/pres">
      <div className="flex-1 relative overflow-hidden bg-white text-slate-900">
        {/* Professional Background Pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
        
        <div className="absolute inset-0 p-16 flex flex-col" style={{ borderLeft: `12px solid ${slide.accentColor || '#6366f1'}` }}>
          {slide.layout === 'centered' ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8">
              <h2 className="text-5xl font-black tracking-tight leading-tight text-slate-900">{slide.title}</h2>
              <div className="h-1 w-24 bg-slate-200 rounded-full"></div>
              <div className="text-2xl text-slate-500 max-w-3xl leading-relaxed font-medium">{slide.content}</div>
            </div>
          ) : slide.layout === 'split' ? (
            <div className="flex-1 grid grid-cols-2 gap-16 items-center">
              <div className="space-y-6">
                <h2 className="text-5xl font-black tracking-tight leading-tight text-slate-900">{slide.title}</h2>
                <div className="h-1.5 w-16 bg-indigo-500 rounded-full"></div>
              </div>
              <div className="text-xl text-slate-600 leading-relaxed font-medium bg-slate-50 p-8 rounded-3xl border border-slate-100">{slide.content}</div>
            </div>
          ) : (
            <div className="space-y-10">
              <div className="flex items-center space-x-6">
                <div className="w-2 h-12 rounded-full" style={{ backgroundColor: slide.accentColor || '#6366f1' }}></div>
                <h2 className="text-6xl font-black tracking-tight text-slate-900">{slide.title}</h2>
              </div>
              <div className="text-2xl text-slate-600 max-w-4xl leading-relaxed font-medium whitespace-pre-wrap pl-8">{slide.content}</div>
            </div>
          )}
          
          {/* Footer Info */}
          <div className="absolute bottom-8 left-16 right-16 flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">
            <span>Slide {currentSlide + 1} of {slides.length}</span>
            <span>MultiAI SlidesMaster Engine</span>
          </div>
        </div>
      </div>
      
      <div className="bg-slate-900 px-8 py-6 flex items-center justify-between border-t border-slate-800">
        <div className="flex items-center space-x-6">
          <div className="flex items-center bg-slate-800 rounded-2xl p-1">
            <button 
              onClick={prevSlide}
              className="p-3 hover:bg-slate-700 rounded-xl text-slate-400 hover:text-white transition-all active:scale-90"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div className="px-4 text-sm font-black text-white min-w-[3rem] text-center">
              {currentSlide + 1} / {slides.length}
            </div>
            <button 
              onClick={nextSlide}
              className="p-3 hover:bg-slate-700 rounded-xl text-slate-400 hover:text-white transition-all active:scale-90"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>

        <button 
          onClick={downloadPPTX}
          className="flex items-center space-x-3 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-sm transition-all active:scale-95 shadow-lg shadow-indigo-600/20"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          <span>Exportar PPTX</span>
        </button>
      </div>
    </div>
  );
};

export default PresentationPreview;
