
import React, { useState } from 'react';

interface WebPreviewProps {
  data: {
    html: string;
    css?: string;
    title: string;
  };
}

const WebPreview: React.FC<WebPreviewProps> = ({ data }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const combinedHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${data.title}</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          ${data.css || ''}
          body { margin: 0; padding: 0; }
        </style>
        <script>
          // Prevent any navigation that might reload the parent
          window.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            if (link && (link.getAttribute('href') === '#' || link.getAttribute('href') === '/')) {
              e.preventDefault();
              console.log('Navegación bloqueada en previsualización');
            }
          }, true);
          
          window.addEventListener('submit', (e) => {
            e.preventDefault();
          }, true);
        </script>
      </head>
      <body>
        ${data.html}
      </body>
    </html>
  `;

  const downloadHtml = () => {
    const blob = new Blob([combinedHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.title.replace(/\s+/g, '_')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`mt-4 rounded-2xl overflow-hidden border border-slate-700 bg-white shadow-2xl transition-all ${isFullscreen ? 'fixed inset-4 z-[100]' : 'w-full h-[400px]'}`}>
      <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1">
            <div className="w-3 h-3 rounded-full bg-red-400"></div>
            <div className="w-3 h-3 rounded-full bg-amber-400"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-2">{data.title}</span>
        </div>
        <div className="flex items-center space-x-2">
          <button 
            onClick={downloadHtml}
            className="p-1.5 hover:bg-slate-200 rounded text-indigo-600 transition-colors flex items-center space-x-1"
            title="Descargar HTML"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            <span className="text-[9px] font-bold uppercase">Descargar</span>
          </button>
          <button 
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 hover:bg-slate-200 rounded text-slate-500 transition-colors"
          >
            {isFullscreen ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
            )}
          </button>
        </div>
      </div>
      <iframe 
        srcDoc={combinedHtml} 
        className="w-full h-full border-none"
        title={data.title}
        sandbox="allow-scripts allow-forms allow-modals"
      />
    </div>
  );
};

export default WebPreview;
