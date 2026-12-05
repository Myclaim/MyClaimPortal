import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Layout from './components/layout/Layout';
import { ThemeProvider } from './contexts/ThemeContext';

import ClientDashboard from './pages/dashboards/client/ClientDashboard';
import Login from './pages/auth/Login';
import Dashboard from './pages/home/Dashboard';
import Claims from './pages/claims/Claims';
import ClaimDetail from './pages/claims/ClaimDetail';
import Leads from './pages/crm/Leads';
import Catalog from './pages/catalog/Catalog';
import Users from './pages/hr/Users';
import Activity from './pages/activity/Activity';
import Clients from './pages/clients/Clients';
import ClientProfile from './pages/clients/ClientProfile';
import ClientForm from './pages/user-lists/ClientForm';
import Proposals from './pages/crm/Proposals';
import Employees from './pages/hr/Employees';
import SuperAdmin from './pages/super-admin/Overview';
import Tickets from './pages/super-admin/Tickets';
import MyClaimAI from './pages/super-admin/MyClaimAI';
import AdminList from './pages/user-lists/AdminList';
import PartnerList from './pages/user-lists/PartnerList';
import PartnerProfile from './pages/user-lists/PartnerProfile';
import SuperPartnerList from './pages/user-lists/SuperPartnerList';
import SuperPartnerProfile from './pages/user-lists/SuperPartnerProfile';
import TaskBoard from './pages/tasks/TaskBoard';
import HubPage from './pages/hubs/HubPage';
import StoreMarketplace from './pages/store/StoreMarketplace';
import ClaimStore from './pages/store/ClaimStore';
import ServiceStore from './pages/store/ServiceStore';
import PreIpoStore from './pages/store/PreIpoStore';
import WealthManagementStore from './pages/store/WealthManagementStore';
import OperationsHub from './pages/operations/OperationsHub';
import KYCHub from './pages/operations/KYCHub';
import StubPage from './pages/stubs/StubPage';
import EnterpriseDashboard from './pages/dashboards/EnterpriseDashboard';
import UserAddForm from './pages/user-lists/UserAddForm';
import AdvancedAnalytics from './pages/analytics/AdvancedAnalytics';
import DepartmentBoard from './pages/departments/DepartmentBoard';
import AdminTicketManagement from './pages/admin/AdminTicketManagement';
import AdminDocumentVerification from './pages/admin/AdminDocumentVerification';
import AdminReports from './pages/admin/AdminReports';

import LandingPage from './pages/landing/LandingPage';
import ServiceDetailPage from './pages/landing/ServiceDetailPage';
import ReviewsPage from './pages/landing/ReviewsPage';
import AboutPage from './pages/landing/AboutPage';
import ServicesPage from './pages/landing/ServicesPage';
import ProcessPage from './pages/landing/ProcessPage';
import SolutionsPage from './pages/landing/SolutionsPage';
import NriPage from './pages/landing/NriPage';
import ResourcesPage from './pages/landing/ResourcesPage';
import ArticlePage from './pages/landing/ArticlePage';
import ContactPage from './pages/landing/ContactPage';
import WebsiteContent from './pages/super-admin/WebsiteContent';
import BecomeAssociatePage from './pages/landing/BecomeAssociatePage';
import ChatBot from './components/landing/ChatBot';
import LoginModal from './components/landing/LoginModal';

function App() {
  const [loginOpen, setLoginOpen] = React.useState(false);

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ThemeProvider>
        <AuthProvider>
        <Routes>
          {/* ── Public Landing Pages (Updated UI) ────────── */}
          <Route path="/" element={<LandingPage onOpenLogin={() => setLoginOpen(true)} />} />
          <Route path="/services" element={<ServicesPage onOpenLogin={() => setLoginOpen(true)} />} />
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/our-process" element={<ProcessPage onOpenLogin={() => setLoginOpen(true)} />} />
          <Route path="/solutions" element={<SolutionsPage onOpenLogin={() => setLoginOpen(true)} />} />
          <Route path="/nri" element={<NriPage onOpenLogin={() => setLoginOpen(true)} />} />
          <Route path="/nri-search" element={<NriPage onOpenLogin={() => setLoginOpen(true)} />} />
          <Route path="/resources" element={<ResourcesPage onOpenLogin={() => setLoginOpen(true)} />} />
          <Route path="/resources/:post" element={<ArticlePage onOpenLogin={() => setLoginOpen(true)} />} />
          <Route path="/contact" element={<ContactPage onOpenLogin={() => setLoginOpen(true)} />} />
          <Route path="/reviews" element={<ReviewsPage onOpenLogin={() => setLoginOpen(true)} />} />
          <Route path="/about" element={<AboutPage onOpenLogin={() => setLoginOpen(true)} />} />
          <Route path="/who-we-are" element={<AboutPage onOpenLogin={() => setLoginOpen(true)} />} />
          <Route path="/become-associate" element={<BecomeAssociatePage onOpenLogin={() => setLoginOpen(true)} />} />

          {/* ── Authentication ────────────────────────────── */}
          <Route path="/login" element={<Login />} />
          
          {/* ── Protected Portal App ──────────────────────── */}
          <Route element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>

            <Route path="home" element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="client" element={<ProtectedRoute><ClientDashboard /></ProtectedRoute>} />
            <Route path="claims" element={<Claims />} />
            <Route path="claims/:id" element={<ClaimDetail />} />

            {/* ── Super Admin only ──────────────────────────────────────── */}
            <Route path="leads" element={<ProtectedRoute superAdminOnly={true}><Leads /></ProtectedRoute>} />
            <Route path="lead-centre" element={<ProtectedRoute superAdminOnly={true}><Leads /></ProtectedRoute>} />
            <Route path="catalog" element={<ProtectedRoute superAdminOnly={true}><Catalog /></ProtectedRoute>} />
            <Route path="users" element={<ProtectedRoute superAdminOnly={true}><Users /></ProtectedRoute>} />
            <Route path="admin-list" element={<ProtectedRoute superAdminOnly={true}><AdminList /></ProtectedRoute>} />
            <Route path="client-list" element={<ProtectedRoute superAdminOnly={true}><Clients /></ProtectedRoute>} />
            <Route path="super-partner-list" element={<ProtectedRoute superAdminOnly={true}><SuperPartnerList /></ProtectedRoute>} />
            <Route path="super-partners/:id" element={<ProtectedRoute superAdminOnly={true} partnerAllowed={true}><SuperPartnerProfile /></ProtectedRoute>} />
            <Route path="partner-list" element={<ProtectedRoute superAdminOnly={true}><PartnerList /></ProtectedRoute>} />
            <Route path="partners/:id" element={<ProtectedRoute superAdminOnly={true} partnerAllowed={true}><PartnerProfile /></ProtectedRoute>} />
            <Route path="super-admin" element={<ProtectedRoute superAdminOnly={true}><SuperAdmin /></ProtectedRoute>} />
            <Route path="super-admin/users" element={<ProtectedRoute superAdminOnly={true}><Users /></ProtectedRoute>} />
            <Route path="super-admin/leads" element={<ProtectedRoute superAdminOnly={true}><Leads /></ProtectedRoute>} />
            <Route path="super-admin/clients" element={<ProtectedRoute superAdminOnly={true}><Clients /></ProtectedRoute>} />
            <Route path="super-admin/tickets" element={<ProtectedRoute superAdminOnly={true}><Tickets /></ProtectedRoute>} />
            <Route path="super-admin/services" element={<ProtectedRoute superAdminOnly={true}><Catalog /></ProtectedRoute>} />
            <Route path="super-admin/analytics" element={<ProtectedRoute superAdminOnly={true}><AdvancedAnalytics /></ProtectedRoute>} />
            <Route path="super-admin/activity" element={<ProtectedRoute superAdminOnly={true}><Activity /></ProtectedRoute>} />
            <Route path="super-admin/ai-workspace" element={<ProtectedRoute superAdminOnly={true}><MyClaimAI /></ProtectedRoute>} />
            <Route path="super-admin/website-content" element={<ProtectedRoute superAdminOnly={true}><WebsiteContent /></ProtectedRoute>} />
            <Route path="clients" element={<ProtectedRoute superAdminOnly={true}><Clients /></ProtectedRoute>} />
            <Route path="clients/add" element={<ProtectedRoute superAdminOnly={true}><ClientForm /></ProtectedRoute>} />
            <Route path="clients/:id" element={<ProtectedRoute superAdminOnly={true} partnerAllowed={true}><ClientProfile /></ProtectedRoute>} />
            <Route path="proposals" element={<ProtectedRoute superAdminOnly={true}><Proposals /></ProtectedRoute>} />
            <Route path="proposal-centre" element={<ProtectedRoute superAdminOnly={true}><Proposals /></ProtectedRoute>} />
            <Route path="employees" element={<ProtectedRoute superAdminOnly={true}><Employees /></ProtectedRoute>} />
            <Route path="enterprise-dashboard" element={<ProtectedRoute superAdminOnly={true}><EnterpriseDashboard /></ProtectedRoute>} />
            <Route path="dept-claim" element={<ProtectedRoute superAdminOnly={true}><DepartmentBoard initialTab="claim" /></ProtectedRoute>} />
            <Route path="dept-service" element={<ProtectedRoute superAdminOnly={true}><DepartmentBoard initialTab="service" /></ProtectedRoute>} />
            <Route path="dept-store" element={<ProtectedRoute superAdminOnly={true}><DepartmentBoard initialTab="store" /></ProtectedRoute>} />
            <Route path="dept-support" element={<ProtectedRoute superAdminOnly={true}><DepartmentBoard initialTab="support" /></ProtectedRoute>} />
            <Route path="stub-claim-store" element={<ProtectedRoute superAdminOnly={true}><StoreMarketplace vertical="claim" title="Claim Store" /></ProtectedRoute>} />
            <Route path="stub-service-store" element={<ProtectedRoute superAdminOnly={true}><StoreMarketplace vertical="service" title="Service Store" /></ProtectedRoute>} />

            {/* ── Admin + Super Admin ───────────────────────────────────── */}
            <Route path="users/add" element={<ProtectedRoute adminOnly={true}><UserAddForm /></ProtectedRoute>} />
            <Route path="employee-list" element={<ProtectedRoute adminOnly={true}><Employees /></ProtectedRoute>} />
            <Route path="activity" element={<ProtectedRoute adminOnly={true}><Activity /></ProtectedRoute>} />
            <Route path="activity-log" element={<ProtectedRoute adminOnly={true}><Activity /></ProtectedRoute>} />
            <Route path="task-board-main" element={<ProtectedRoute adminOnly={true}><TaskBoard /></ProtectedRoute>} />
            <Route path="task-claim-hub" element={<ProtectedRoute adminOnly={true}><HubPage vertical="claim" title="Claim Hub" subtitle="All IEPF and claim tickets" /></ProtectedRoute>} />
            <Route path="task-service-hub" element={<ProtectedRoute adminOnly={true}><HubPage vertical="service" title="Service Hub" subtitle="All service tickets and controls" /></ProtectedRoute>} />
            <Route path="task-store-hub" element={<ProtectedRoute adminOnly={true}><HubPage vertical="store" title="Store Hub" subtitle="Box & pricing controls" /></ProtectedRoute>} />
            <Route path="task-support-hub" element={<ProtectedRoute adminOnly={true}><HubPage vertical="support" title="Support Hub" subtitle="Support tickets from all users" /></ProtectedRoute>} />
            <Route path="store/claim" element={<ProtectedRoute adminOnly={true}><ClaimStore /></ProtectedRoute>} />
            <Route path="store/service" element={<ProtectedRoute adminOnly={true}><ServiceStore /></ProtectedRoute>} />
            <Route path="store/pre-ipo" element={<ProtectedRoute adminOnly={true}><PreIpoStore /></ProtectedRoute>} />
            <Route path="store/wealth" element={<WealthManagementStore />} />
            <Route path="operations" element={<ProtectedRoute adminOnly={true}><OperationsHub /></ProtectedRoute>} />
            <Route path="operations/kyc" element={<ProtectedRoute adminOnly={true}><KYCHub /></ProtectedRoute>} />
            <Route path="operations/documents" element={<ProtectedRoute adminOnly={true}><AdminDocumentVerification /></ProtectedRoute>} />
            <Route path="operations/:tab" element={<ProtectedRoute adminOnly={true}><OperationsHub /></ProtectedRoute>} />
            <Route path="admin-tickets" element={<ProtectedRoute adminOnly={true}><AdminTicketManagement /></ProtectedRoute>} />
            <Route path="admin-documents" element={<ProtectedRoute adminOnly={true}><AdminDocumentVerification /></ProtectedRoute>} />
            <Route path="admin-reports" element={<ProtectedRoute adminOnly={true}><AdminReports /></ProtectedRoute>} />



          </Route>
        </Routes>
        <ChatBot />
        <LoginModal isOpen={loginOpen} onClose={() => setLoginOpen(false)} />
      </AuthProvider>
    </ThemeProvider>
  </Router>
  );
}

export default App;
