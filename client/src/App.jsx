import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ExploreModels from './pages/ExploreModels.jsx';
import ModelDetails from './pages/ModelDetails.jsx';
import Compare from './pages/Compare.jsx';
import Simulator from './pages/Simulator.jsx';
import Providers from './pages/Providers.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/models" element={<ExploreModels />} />
        <Route path="/models/:id" element={<ModelDetails />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/simulator" element={<Simulator />} />
        <Route path="/providers" element={<Providers />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
