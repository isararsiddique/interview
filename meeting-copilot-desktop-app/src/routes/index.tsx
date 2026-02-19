import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import {
  App,
  Settings,
  DevSpace,
  Shortcuts,
  Audio,
  Screenshot,
  Responses,
} from "@/pages";
import { DashboardLayout } from "@/layouts";

export default function AppRoutes() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/" element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Navigate to="/settings" replace />} />
          <Route path="/chats" element={<Navigate to="/settings" replace />} />
          <Route path="/chats/view/:id" element={<Navigate to="/settings" replace />} />
          <Route path="/system-prompts" element={<Navigate to="/settings" replace />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/dev-space" element={<DevSpace />} />
          <Route path="/shortcuts" element={<Shortcuts />} />
          <Route path="/audio" element={<Audio />} />
          <Route path="/screenshot" element={<Screenshot />} />
          <Route path="/responses" element={<Responses />} />
        </Route>
      </Routes>
    </Router>
  );
}
