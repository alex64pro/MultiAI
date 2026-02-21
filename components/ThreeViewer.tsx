
import React, { useEffect, useRef } from 'react';
import * as THREE from 'https://esm.sh/three@0.160.0';
import { OrbitControls } from 'https://esm.sh/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { OBJExporter } from 'https://esm.sh/three@0.160.0/examples/jsm/exporters/OBJExporter.js';

interface ThreeViewerProps {
  sceneData: {
    objects: Array<{
      type: 'box' | 'sphere' | 'cylinder' | 'plane' | 'torus' | 'cone';
      color: string;
      position: [number, number, number];
      rotation?: [number, number, number];
      scale?: [number, number, number];
    }>;
  };
}

const ThreeViewer: React.FC<ThreeViewerProps> = ({ sceneData }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneGroupRef = useRef<THREE.Group>(new THREE.Group());

  const handleExport = () => {
    if (!sceneGroupRef.current) return;
    const exporter = new OBJExporter();
    const result = exporter.parse(sceneGroupRef.current);
    
    const blob = new Blob([result], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MultiAI_Model_${Date.now()}.obj`;
    link.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = 400;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0f1d);

    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(8, 8, 8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    containerRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    // Lights - Improved for better visualization
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
    mainLight.position.set(10, 20, 10);
    mainLight.castShadow = true;
    scene.add(mainLight);

    const fillLight = new THREE.PointLight(0x4f46e5, 0.8);
    fillLight.position.set(-10, 5, -5);
    scene.add(fillLight);

    const gridHelper = new THREE.GridHelper(20, 20, 0x1e293b, 0x0f172a);
    scene.add(gridHelper);

    // AI Scene Construction
    const group = new THREE.Group();
    sceneGroupRef.current = group;

    sceneData.objects.forEach((obj) => {
      let geometry;
      switch (obj.type) {
        case 'box': geometry = new THREE.BoxGeometry(1, 1, 1); break;
        case 'sphere': geometry = new THREE.SphereGeometry(0.5, 32, 32); break;
        case 'cylinder': geometry = new THREE.CylinderGeometry(0.5, 0.5, 1, 32); break;
        case 'torus': geometry = new THREE.TorusGeometry(0.5, 0.2, 16, 100); break;
        case 'cone': geometry = new THREE.ConeGeometry(0.5, 1, 32); break;
        case 'plane': geometry = new THREE.PlaneGeometry(2, 2); break;
        default: geometry = new THREE.BoxGeometry(1, 1, 1);
      }

      const material = new THREE.MeshStandardMaterial({ 
        color: obj.color || 0x4f46e5,
        roughness: 0.2,
        metalness: 0.6,
        flatShading: false
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(...obj.position);
      if (obj.rotation) mesh.rotation.set(...obj.rotation);
      if (obj.scale) mesh.scale.set(...obj.scale);
      
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    });

    scene.add(group);

    // Animation Loop
    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      const newWidth = containerRef.current.clientWidth;
      renderer.setSize(newWidth, height);
      camera.aspect = newWidth / height;
      camera.updateProjectionMatrix();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, [sceneData]);

  return (
    <div className="relative group rounded-3xl overflow-hidden border border-slate-700/50 shadow-2xl bg-slate-950/40">
      <div ref={containerRef} className="w-full h-[400px] cursor-move" />
      
      <div className="absolute top-6 left-6 flex flex-col space-y-2 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-300 transform -translate-x-2 group-hover:translate-x-0">
        <div className="bg-indigo-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">
          Dimensional Engine V2
        </div>
        <div className="bg-slate-800/80 backdrop-blur-md px-3 py-1 rounded-full border border-slate-700/50 text-[9px] font-bold text-slate-300 uppercase tracking-widest">
          {sceneData.objects.length} Meshes Generated
        </div>
      </div>

      <div className="absolute bottom-6 right-6 flex items-center space-x-3 transform translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
        <button 
          onClick={handleExport}
          className="px-6 py-3 bg-white text-slate-900 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-indigo-50 transition-all shadow-xl active:scale-95 flex items-center space-x-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span>Export OBJ</span>
        </button>
      </div>
    </div>
  );
};

export default ThreeViewer;
