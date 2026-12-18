import {useEffect, useRef, useState} from 'react';
import type {DetailedHTMLProps, HTMLAttributes} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import '@google/model-viewer';
import type {ModelViewerElement} from '@google/model-viewer';
import {getMenu} from './api';

type ViewerProps = DetailedHTMLProps<HTMLAttributes<ModelViewerElement>, ModelViewerElement> & {
  src: string; alt: string; ar?: boolean; 'ar-modes'?: string; 'camera-controls'?: boolean;
  'touch-action'?: string; 'shadow-intensity'?: string; 'camera-orbit'?: string;
};
declare module 'react' {
  namespace JSX { interface IntrinsicElements { 'model-viewer': ViewerProps; } }
}

export default function PreviewPage() {
  const [params] = useSearchParams();
  const dishId = params.get('dish') || null;
  return <ModelPreview key={dishId} dishId={dishId}/>;
}

function ModelPreview({dishId}: {dishId: string | null}) {
  const isScan = dishId === null;
  const cameraOrbit = isScan ? '23deg 49deg auto' : '30deg 70deg 0.35m';
  const viewer = useRef<ModelViewerElement>(null);
  const [status, setStatus] = useState<'loading'|'ready'|'error'>('loading');
  const [canAR, setCanAR] = useState(false);
  const [message, setMessage] = useState('');
  const [dishName, setDishName] = useState('');
  useEffect(() => {
    setDishName('');
    if (!dishId) return;
    const controller = new AbortController();
    getMenu('', '', 0, controller.signal, [dishId]).then(data => setDishName(data.dishes[0]?.name || '')).catch(() => {});
    return () => controller.abort();
  }, [dishId]);
  useEffect(() => {
    const model = viewer.current;
    if (!model) return;
    const loaded = () => {setStatus('ready'); setCanAR(model.canActivateAR);};
    const failed = () => setStatus('error');
    const arStatus = (event: Event) => {
      if ((event as CustomEvent).detail.status === 'failed') setMessage('Table placement could not start. You can still explore the 3D sample here.');
    };
    model.addEventListener('load', loaded); model.addEventListener('error', failed); model.addEventListener('ar-status', arStatus);
    if (model.loaded) loaded();
    return () => {model.removeEventListener('load', loaded); model.removeEventListener('error', failed); model.removeEventListener('ar-status', arStatus);};
  }, []);
  return <main id="main-content" className="preview-page"><header className="page-heading"><p className="eyebrow">A CLOSER LOOK</p><h1>A place at your table.</h1><p>Turn it around. Look a little closer. Explore what a future menu preview can feel like.</p></header>
    <div className="preview-workspace"><section className="model-stage" aria-label="Interactive 3D model"><div className="model-caption"><span>LIVE 3D DEMO</span><span>{isScan ? 'DISH SCAN' : 'AVOCADO SAMPLE'}</span></div>
      <model-viewer ref={viewer} src={isScan ? '/models/dish-scan.glb' : '/models/avocado-mobile.glb'} alt={isScan ? '3D scan of a plated appetizer with dipping sauce' : 'Interactive cut avocado sample, not a Coconut Grove menu item'} camera-controls ar={!isScan} ar-modes="webxr scene-viewer quick-look" touch-action="pan-y" shadow-intensity="1" camera-orbit={cameraOrbit}><span slot="ar-button" hidden /></model-viewer>
      <p className="model-instruction" role="status">{status === 'loading' ? 'Loading the 3D model…' : status === 'error' ? '3D preview unavailable. Check your connection and WebGL support, then reload.' : 'Drag to rotate · Pinch or scroll to zoom'}</p>
      <button className="text-button reset-model" disabled={status !== 'ready'} onClick={() => {if (viewer.current) {viewer.current.cameraOrbit=cameraOrbit; viewer.current.jumpCameraToGoal();}}}>Reset view ↺</button>
    </section><aside className="preview-guide"><h2>{isScan ? 'A closer look at the plate.' : <>From screen<br/>to your space.</>}</h2><p>{isScan ? 'Rotate the scan to see the plate from different angles.' : 'This avocado demo is not a model of the selected dish.'}</p>
      <div className="preview-status"><span className="sample-label">{status === 'ready' ? 'Interactive 3D · Ready' : 'Interactive 3D · '+status}</span><p>{isScan ? 'This scan is for on-screen viewing. Its serving size has not been verified for AR table placement.' : canAR ? 'Use the button below and follow your device’s placement instructions.' : 'Table placement appears on compatible phones and browsers; camera access needs a secure connection.'}</p></div>
      {!isScan && canAR && status === 'ready' && <button className="button" onClick={() => {setMessage(''); viewer.current?.activateAR().catch(() => setMessage('AR could not open on this device. The 3D viewer remains available.'));}}>View sample in your space ↗</button>}
      {message && <p role="status">{message}</p>}
      <div className="dish-pending">{!isScan && <><h3>{dishName || 'Selected dish'}</h3><p>No 3D model is linked to this dish yet.</p></>}<Link to="/menu">Back to the menu →</Link></div>
    </aside></div>{!isScan && <p className="model-credit">Sample: Avocado, Microsoft · CC0, via <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Avocado" target="_blank" rel="noopener noreferrer">Khronos glTF Sample Assets</a>. Textures resized for mobile. Camera access is requested only when starting supported AR; the website does not record video.</p>}
  </main>;
}
