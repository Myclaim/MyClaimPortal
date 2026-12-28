import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useParams, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Layout from './components/layout/Layout';
import { ThemeProvider } from './contexts/ThemeContext';

const ClientDashboard = lazy(() => import('./pages/dashboards/client/ClientDashboard'));
const Login = lazy(() => import('./pages/auth/Login'));
const Dashboard = lazy(() => import('./pages/home/Dashboard'));
const Claims = lazy(() => import('./pages/claims/Claims'));
const ClaimDetail = lazy(() => import('./pages/claims/ClaimDetail'));
const Leads = lazy(() => import('./pages/crm/Leads'));
const Catalog = lazy(() => import('./pages/catalog/Catalog'));
const Users = lazy(() => import('./pages/hr/Users'));
const Activity = lazy(() => import('./pages/activity/Activity'));
const Clients = lazy(() => import('./pages/clients/Clients'));
const ClientProfile = lazy(() => import('./pages/clients/ClientProfile'));
const ClientForm = lazy(() => import('./pages/user-lists/ClientForm'));
const Proposals = lazy(() => import('./pages/crm/Proposals'));
const Employees = lazy(() => import('./pages/hr/Employees'));
const SuperAdmin = lazy(() => import('./pages/super-admin/Overview'));
const Tickets = lazy(() => import('./pages/super-admin/Tickets'));
const MyClaimAI = lazy(() => import('./pages/super-admin/MyClaimAI'));
const AdminList = lazy(() => import('./pages/user-lists/AdminList'));
const PartnerList = lazy(() => import('./pages/user-lists/PartnerList'));
const PartnerProfile = lazy(() => import('./pages/user-lists/PartnerProfile'));
const SuperPartnerList = lazy(() => import('./pages/user-lists/SuperPartnerList'));
const SuperPartnerProfile = lazy(() => import('./pages/user-lists/SuperPartnerProfile'));
const TaskBoard = lazy(() => import('./pages/tasks/TaskBoard'));
const HubPage = lazy(() => import('./pages/hubs/HubPage'));
const StoreMarketplace = lazy(() => import('./pages/store/StoreMarketplace'));
const ClaimStore = lazy(() => import('./pages/store/ClaimStore'));
const ServiceStore = lazy(() => import('./pages/store/ServiceStore'));
const PreIpoStore = lazy(() => import('./pages/store/PreIpoStore'));
const WealthManagementStore = lazy(() => import('./pages/store/WealthManagementStore'));
const OperationsHub = lazy(() => import('./pages/operations/OperationsHub'));
const KYCHub = lazy(() => import('./pages/operations/KYCHub'));
const StubPage = lazy(() => import('./pages/stubs/StubPage'));
const EnterpriseDashboard = lazy(() => import('./pages/dashboards/EnterpriseDashboard'));
const UserAddForm = lazy(() => import('./pages/user-lists/UserAddForm'));
const AdvancedAnalytics = lazy(() => import('./pages/analytics/AdvancedAnalytics'));
const DepartmentBoard = lazy(() => import('./pages/departments/DepartmentBoard'));
const AdminTicketManagement = lazy(() => import('./pages/admin/AdminTicketManagement'));
const AdminDocumentVerification = lazy(() => import('./pages/admin/AdminDocumentVerification'));
const AdminReports = lazy(() => import('./pages/admin/AdminReports'));

// The home page loads with the app; every other page is split into its own file and
// loaded the first time someone opens it, so the first visit downloads far less code.
import LandingPage from './pages/landing/LandingPage';
import SiteLanguage from './pages/landing/i18n/SiteLanguage';
// fixes for the animated illustrations shared by several public pages
import './pages/landing/shared/scenes.css';
const ReviewsPage = lazy(() => import('./pages/landing/ReviewsPage'));
const AboutPage = lazy(() => import('./pages/landing/AboutPage'));
const ServicesPage = lazy(() => import('./pages/landing/ServicesPage'));
const ProcessPage = lazy(() => import('./pages/landing/ProcessPage'));
const SolutionsPage = lazy(() => import('./pages/landing/SolutionsPage'));
const NriPage = lazy(() => import('./pages/landing/NriPage'));
const ResourcesPage = lazy(() => import('./pages/landing/ResourcesPage'));
const ArticlePage = lazy(() => import('./pages/landing/ArticlePage'));
const MediaPage = lazy(() => import('./pages/landing/MediaPage'));
const MediaArticlePage = lazy(() => import('./pages/landing/MediaArticlePage'));
const ContactPage = lazy(() => import('./pages/landing/ContactPage'));
const WebsiteContent = lazy(() => import('./pages/super-admin/WebsiteContent'));
const WebsiteBlogs = lazy(() => import('./pages/super-admin/WebsiteBlogs'));
const WebsiteMedia = lazy(() => import('./pages/super-admin/WebsiteMedia'));
const WebsiteEnquiries = lazy(() => import('./pages/super-admin/WebsiteEnquiries'));
const BecomeAssociatePage = lazy(() => import('./pages/landing/BecomeAssociatePage'));
import ChatBot from './components/landing/ChatBot';
import ErrorBoundary from './components/layout/ErrorBoundary';
import LoginModal from './components/landing/LoginModal';

// Old service detail links (/services/iepf-claims ...) now open the matching part of the new Services page.
const SERVICE_ANCHORS = {
  'iepf-claims': '/services#iepf-claim',
  'duplicate-share-certificates': '/services#duplicate-shares',
  'demat-physical-shares': '/services#transmission',
  'share-transfer-transmission': '/services#transmission',
  'legal-heir-probate-support': '/services#legal-services',
  'hereditary-claims': '/services#legal-services',
  'nri-shareholder-assistance': '/nri',
  'unclaimed-deposits-property': '/services#all',
};
function ServiceRedirect() {
  const { slug } = useParams();
  return <Navigate to={SERVICE_ANCHORS[slug] || '/services'} replace />;
}

function PageErrors({ children }) {
  const { pathname, search } = useLocation();
  return <ErrorBoundary resetKey={pathname + search}>{children}</ErrorBoundary>;
}

function NotFound() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
      <div>
        <h1 style={{ fontSize: 26, fontWeight: 800, margin: '0 0 8px' }}>Page not found</h1>
        <p style={{ margin: '0 0 20px', opacity: 0.75 }}>The link may be old or mistyped.</p>
        <Link to="/" style={{ display: 'inline-block', background: '#16A34A', color: '#fff', borderRadius: 10, padding: '12px 22px', fontWeight: 700, textDecoration: 'none' }}>Go to the home page</Link>
      </div>
    </main>
  );
}

function PageLoader() {
  return (
    <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }} aria-busy="true" aria-label="Loading">
      <span style={{ width: 34, height: 34, borderRadius: '50%', border: '3px solid #d9e6dd', borderTopColor: '#16A34A', animation: 'mci-spin-loader .8s linear infinite' }} />
      <style>{'@keyframes mci-spin-loader{to{transform:rotate(360deg)}}'}</style>
    </div>
  );
}

function App() {
  const [loginOpen, setLoginOpen] = React.useState(false);

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ThemeProvider>
        <AuthProvider>
        <PageErrors>
        <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* ── Public Landing Pages (Updated UI) ────────── */}
          <Route element={<SiteLanguage />}>
            <Route path="/" element={<LandingPage onOpenLogin={() => setLoginOpen(true)} />} />
            <Route path="/services" element={<ServicesPage onOpenLogin={() => setLoginOpen(true)} />} />
            <Route path="/services/:slug" element={<ServiceRedirect />} />
            <Route path="/our-process" element={<ProcessPage onOpenLogin={() => setLoginOpen(true)} />} />
            <Route path="/solutions" element={<SolutionsPage onOpenLogin={() => setLoginOpen(true)} />} />
            <Route path="/nri" element={<NriPage onOpenLogin={() => setLoginOpen(true)} />} />
            <Route path="/nri-search" element={<NriPage onOpenLogin={() => setLoginOpen(true)} />} />
            <Route path="/resources" element={<ResourcesPage onOpenLogin={() => setLoginOpen(true)} />} />
            <Route path="/resources/:post" element={<ArticlePage onOpenLogin={() => setLoginOpen(true)} />} />
            <Route path="/media" element={<MediaPage onOpenLogin={() => setLoginOpen(true)} />} />
            <Route path="/media/:slug" element={<MediaArticlePage onOpenLogin={() => setLoginOpen(true)} />} />
            <Route path="/contact" element={<ContactPage onOpenLogin={() => setLoginOpen(true)} />} />
            <Route path="/reviews" element={<ReviewsPage onOpenLogin={() => setLoginOpen(true)} />} />
            <Route path="/about" element={<AboutPage onOpenLogin={() => setLoginOpen(true)} />} />
            <Route path="/who-we-are" element={<AboutPage onOpenLogin={() => setLoginOpen(true)} />} />
            <Route path="/become-associate" element={<BecomeAssociatePage onOpenLogin={() => setLoginOpen(true)} />} />
          </Route>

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
            <Route path="claims" element={<ProtectedRoute adminOnly={true}><Claims /></ProtectedRoute>} />
            <Route path="claims/:id" element={<ProtectedRoute adminOnly={true}><ClaimDetail /></ProtectedRoute>} />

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
            <Route path="super-admin/website-content" element={<ProtectedRoute superAdminOnly={true} contentEditorAllowed={true}><WebsiteContent /></ProtectedRoute>} />
            <Route path="super-admin/blogs" element={<ProtectedRoute superAdminOnly={true} contentEditorAllowed={true}><WebsiteBlogs /></ProtectedRoute>} />
            <Route path="super-admin/media" element={<ProtectedRoute superAdminOnly={true} contentEditorAllowed={true}><WebsiteMedia /></ProtectedRoute>} />
            <Route path="super-admin/website-enquiries" element={<ProtectedRoute superAdminOnly={true}><WebsiteEnquiries /></ProtectedRoute>} />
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
            <Route path="store/wealth" element={<ProtectedRoute adminOnly={true}><WealthManagementStore /></ProtectedRoute>} />
            <Route path="operations" element={<ProtectedRoute adminOnly={true}><OperationsHub /></ProtectedRoute>} />
            <Route path="operations/kyc" element={<ProtectedRoute adminOnly={true}><KYCHub /></ProtectedRoute>} />
            <Route path="operations/documents" element={<ProtectedRoute adminOnly={true}><AdminDocumentVerification /></ProtectedRoute>} />
            <Route path="operations/:tab" element={<ProtectedRoute adminOnly={true}><OperationsHub /></ProtectedRoute>} />
            <Route path="admin-tickets" element={<ProtectedRoute adminOnly={true}><AdminTicketManagement /></ProtectedRoute>} />
            <Route path="admin-documents" element={<ProtectedRoute adminOnly={true}><AdminDocumentVerification /></ProtectedRoute>} />
            <Route path="admin-reports" element={<ProtectedRoute adminOnly={true}><AdminReports /></ProtectedRoute>} />



          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
        </PageErrors>
        <ChatBot />
        <LoginModal isOpen={loginOpen} onClose={() => setLoginOpen(false)} />
      </AuthProvider>
    </ThemeProvider>
  </Router>
  );
}

export default App;
