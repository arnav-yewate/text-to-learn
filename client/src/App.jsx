import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Courses from './pages/Courses';
import Course from './pages/Course';

function App()
{
  return (
    <Routes>

      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/courses" element={<Courses />} />
      <Route path="/courses/:courseId" element={<Course />} />
      <Route path="/courses/:courseId/lessons/:lessonId" element={<Course />} />
      <Route path="*" element={<div className="p-6 text-xl">404 - Not Found</div>} />
    </Routes>
  );
}

export default App
