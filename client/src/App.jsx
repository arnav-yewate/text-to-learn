import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';


function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="*" element={<div className="p-6 text-xl">404 - Not Found</div>} />
    </Routes>
  );
}

export default App
