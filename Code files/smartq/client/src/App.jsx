import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { getRoleHomePath } from './services/api';
import ProtectedRoute from './components/ProtectedRoute';

// Public & Shared Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

// Patient Module
import PatientDashboard from './pages/patient/PatientDashboard';
import FindHospitals from './pages/patient/FindHospitals';
import HospitalBooking from './pages/patient/HospitalBooking';
import PatientAppointments from './pages/patient/PatientAppointments';
import LiveQueueTracker from './pages/patient/LiveQueueTracker';

// Staff Module
import StaffDashboard from './pages/staff/StaffDashboard';
import StaffAppointments from './pages/staff/StaffAppointments';
import StaffQRCheckIn from './pages/staff/StaffQRCheckIn';

// Hospital Admin Module
import HospitalAdminDashboard from './pages/hospitalAdmin/HospitalAdminDashboard';
import DepartmentsServices from './pages/hospitalAdmin/DepartmentsServices';
import DoctorsStaffManagement from './pages/hospitalAdmin/DoctorsStaffManagement';
import HospitalOperations from './pages/hospitalAdmin/HospitalOperations';
import HospitalReports from './pages/hospitalAdmin/HospitalReports';
import HospitalSettings from './pages/hospitalAdmin/HospitalSettings';

// Super Admin Module
import SuperAdminDashboard from './pages/superAdmin/SuperAdminDashboard';
import ManageHospitals from './pages/superAdmin/ManageHospitals';
import ManageUsers from './pages/superAdmin/ManageUsers';
import PlatformActivity from './pages/superAdmin/PlatformActivity';

const RoleDashboardRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getRoleHomePath(user.role)} replace />;
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Generic Dashboard Redirect */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <RoleDashboardRedirect />
                </ProtectedRoute>
              }
            />

            {/* Shared Profile */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* Patient Routes */}
            <Route
              path="/patient/dashboard"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <PatientDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/hospitals"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <FindHospitals />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/hospitals/:id"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <HospitalBooking />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/appointments"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <PatientAppointments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/queue"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <LiveQueueTracker />
                </ProtectedRoute>
              }
            />

            {/* Hospital Staff Routes */}
            <Route
              path="/staff/dashboard"
              element={
                <ProtectedRoute allowedRoles={['staff']}>
                  <StaffDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff/appointments"
              element={
                <ProtectedRoute allowedRoles={['staff']}>
                  <StaffAppointments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff/checkin"
              element={
                <ProtectedRoute allowedRoles={['staff']}>
                  <StaffQRCheckIn />
                </ProtectedRoute>
              }
            />

            {/* Hospital Admin Routes */}
            <Route
              path="/hospital-admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['hospital_admin']}>
                  <HospitalAdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospital-admin/departments"
              element={
                <ProtectedRoute allowedRoles={['hospital_admin']}>
                  <DepartmentsServices />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospital-admin/team"
              element={
                <ProtectedRoute allowedRoles={['hospital_admin']}>
                  <DoctorsStaffManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospital-admin/operations"
              element={
                <ProtectedRoute allowedRoles={['hospital_admin']}>
                  <HospitalOperations />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospital-admin/reports"
              element={
                <ProtectedRoute allowedRoles={['hospital_admin']}>
                  <HospitalReports />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospital-admin/settings"
              element={
                <ProtectedRoute allowedRoles={['hospital_admin']}>
                  <HospitalSettings />
                </ProtectedRoute>
              }
            />

            {/* Super Admin Routes */}
            <Route
              path="/super-admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <SuperAdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/super-admin/hospitals"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <ManageHospitals />
                </ProtectedRoute>
              }
            />
            <Route
              path="/super-admin/users"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <ManageUsers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/super-admin/activity"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <PlatformActivity />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
