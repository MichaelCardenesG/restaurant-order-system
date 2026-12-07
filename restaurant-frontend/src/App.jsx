import { Routes, Route, Navigate } from 'react-router-dom';
import Cocina from "./pages/Cocina";
import Mesa from './pages/Mesa';
import Camarero from './pages/Camarero';
import Admin from './pages/Admin';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
      <Routes>
          {/* Public: customer table screen */}
          <Route path="/mesa" element={<Mesa />} />

          {/* Logins */}
          <Route path="/admin/login" element={
              <Login titulo="⚙️ Admin" destino="/admin" rolesPermitidos={["ADMIN"]} />
          } />
          <Route path="/camarero/login" element={
              <Login titulo="🧾 Camarero" destino="/camarero" rolesPermitidos={["CAMARERO", "ADMIN"]} />
          } />
          <Route path="/cocina/login" element={
              <Login titulo="🍳 Cocina" destino="/cocina" rolesPermitidos={["COCINA", "ADMIN"]} />
          } />

          {/* Protected screens */}
          <Route path="/admin" element={
              <ProtectedRoute roles={["ADMIN"]}><Admin /></ProtectedRoute>
          } />
          <Route path="/camarero" element={
              <ProtectedRoute roles={["CAMARERO", "ADMIN"]}><Camarero /></ProtectedRoute>
          } />
          <Route path="/cocina" element={
              <ProtectedRoute roles={["COCINA", "ADMIN"]}><Cocina /></ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/mesa" replace />} />
      </Routes>
  )
}

export default App;
