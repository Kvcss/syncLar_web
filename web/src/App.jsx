import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./auth/ProtectedRoute";
import Layout from "./components/Layout";

import Login from "./pages/Login";
import ChangePassword from "./pages/ChangePassword";
import Residents from "./pages/Residents";
import Users from "./pages/Users";
import Placeholder from "./pages/Placeholder";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/moradores" replace />} />

        {/* Menu “igual sistema portaria” */}
        <Route path="/visitas" element={<Placeholder title="Visitas" />} />
        <Route path="/correspondencias" element={<Placeholder title="Correspondências" />} />

        <Route path="/moradores" element={<Residents />} />
        <Route path="/residencias" element={<Placeholder title="Residências" />} />
        <Route path="/ocorrencias" element={<Placeholder title="Ocorrências" />} />
        <Route path="/funcionarios" element={<Placeholder title="Funcionários" />} />
        <Route path="/comunicados" element={<Placeholder title="Comunicados" />} />

        <Route path="/usuarios" element={<Users />} />
        <Route path="/trocar-senha" element={<ChangePassword />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
