import {useEffect, useRef, useState} from 'react';
import type {DetailedHTMLProps, HTMLAttributes} from 'react';
import type {ModelViewerElement} from '@google/model-viewer';

type ViewerProps = DetailedHTMLProps<HTMLAttributes<ModelViewerElement>, ModelViewerElement> & {
  src: string; alt: string; 'camera-controls'?: boolean; 'interaction-prompt': string; poster?: string; loading?: string;
  'touch-action': string; 'shadow-intensity': string; 'camera-orbit': string;
};
declare module 'react' {
  namespace JSX { interface IntrinsicElements { 'model-viewer': ViewerProps; } }
}

const distances = new Map([
  ['penne-arrabbiata', 114],
  ['fries', 109],
  ['vegetable-fried-rice', 104],
  ['chicken-strips', 112],
]);

export default function PreviewPage({name,file}: {name:string; file:string}) {
  // Bring the camera in so the dish fills the larger stage; less on phones, where width is the limit.
  const distance = Math.round((distances.get(file) ?? 91) * (matchMedia('(min-width: 851px)').matches ? .94 : .92));
  const orbit = '23deg 62deg ' + distance + '%'; // Low three-quarter view, like seeing the plate from your seat.
  const viewer = useRef<ModelViewerElement>(null);
  const [status,setStatus] = useState<'loading'|'ready'|'error'>('loading');
  useEffect(() => {
    const model = viewer.current!;
    const ready = () => setStatus('ready');
    const fail = () => setStatus('error');
    model.addEventListener('load',ready);
    model.addEventListener('error',fail);
    if (model.loaded) ready();
    import('@google/model-viewer').catch(fail);
    return () => {
      model.removeEventListener('load',ready);
      model.removeEventListener('error',fail);
    };
  }, []);
  function reset() {
    const model = viewer.current!;
    model.cameraOrbit = orbit;
    model.cameraTarget = 'auto auto auto';
    model.fieldOfView = 'auto';
    model.jumpCameraToGoal();
  }
  return <>
    <div className="dish-canvas">
      <model-viewer ref={viewer} src={'/models/'+file+'.glb'} alt={'3D preview of '+name}
        camera-controls touch-action="pan-y" shadow-intensity="0.65" camera-orbit={orbit} interaction-prompt="none"/>
      {status !== 'ready' && <img src={'/models/'+file+'.webp'} alt={name}/>}
    </div>
    <div className="view-tools" role="status">
      {status === 'ready' ? <>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14 3 17l4 3M3 17h9c6 0 10-2 10-5s-4-5-10-5S2 9 2 12"/></svg>
        Drag to rotate
        <button onClick={reset}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6M4 10a8 8 0 1 1 1 7"/></svg>Reset view</button>
      </> : status === 'loading' ? 'Loading 3D…' : <>Still preview only <button onClick={() => location.reload()}>Retry 3D</button></>}
    </div>
  </>;
}
