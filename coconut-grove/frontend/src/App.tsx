import {lazy, Suspense} from 'react';
import {BrowserRouter, Link, Route, Routes} from 'react-router-dom';
import MenuPage from './MenuPage';

const StaffPage = lazy(() => import('./StaffPage'));

export default function App() {
  return <BrowserRouter>
    <Routes>
      {['/', '/menu', '/preview'].map(path => <Route key={path} path={path} element={<MenuPage/>}/>)}
      <Route path="/staff" element={<Suspense fallback={<p role="status">Loading…</p>}><StaffPage/></Suspense>}/>
      <Route path="*" element={<main className="page-heading"><h1>Page not found</h1><Link to="/menu">Open the 3D menu</Link></main>}/>
    </Routes>
  </BrowserRouter>;
}
