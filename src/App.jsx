import TechnicianDashboard from './pages/technician/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login from './pages/Login';
import StudentDashboard from './pages/student/Dashboard';
import ComplaintDetail from './pages/student/ComplaintDetail';
import SubmitComplaint from './pages/student/SubmitComplaint';

// ✅ FIX: Define PrivateRoute here
const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: '40vh' }}>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/login" />;
  }

  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
         <Route path="/admin" element={
  <PrivateRoute role="admin">
    <AdminDashboard />
  </PrivateRoute>
}/>
          <Route path="/login" element={<Login />} />

          <Route path="/student" element={
            <PrivateRoute role="student">
              <StudentDashboard />
            </PrivateRoute>
          } />

          <Route path="/student/submit" element={
            <PrivateRoute role="student">
              <SubmitComplaint />
            </PrivateRoute>
          } />

          <Route path="/student/complaint/:id" element={
            <PrivateRoute role="student">
              <ComplaintDetail />
            </PrivateRoute>
          } />

          <Route path="*" element={<Navigate to="/login" />} />
<Route path="/technician" element={
  <PrivateRoute role="technician">
    <TechnicianDashboard />
  </PrivateRoute>
}/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
