import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { RequireAdmin, RequireAuth, RequireMember, RequireVerified } from './components/ui.jsx';
import Browse from './pages/Browse.jsx';
import Home from './pages/Home.jsx';
import Board from './pages/Board.jsx';
import ListingDetail from './pages/ListingDetail.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';

// Pages most visitors never open (admin, chat, forms) are split into their
// own files and only downloaded when first visited. The loading fallback is
// in Layout.jsx so the header stays visible meanwhile.
const NewListing = lazy(() => import('./pages/NewListing.jsx'));
const MyListings = lazy(() => import('./pages/MyListings.jsx'));
const Inbox = lazy(() => import('./pages/Inbox.jsx'));
const Conversation = lazy(() => import('./pages/Conversation.jsx'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword.jsx'));
const ResetPassword = lazy(() => import('./pages/ResetPassword.jsx'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail.jsx'));
const Verification = lazy(() => import('./pages/Verification.jsx'));
const Account = lazy(() => import('./pages/Account.jsx'));
const Welcome = lazy(() => import('./pages/Welcome.jsx'));
const Notifications = lazy(() => import('./pages/Notifications.jsx'));
const Alerts = lazy(() => import('./pages/Alerts.jsx'));
const Demand = lazy(() => import('./pages/Demand.jsx'));
const Terms = lazy(() => import('./pages/Terms.jsx'));
const Credits = lazy(() => import('./pages/Credits.jsx'));
const PaymentCard = lazy(() => import('./pages/PaymentCard.jsx'));
const Orders = lazy(() => import('./pages/Orders.jsx'));
const Wallet = lazy(() => import('./pages/Wallet.jsx'));
const Invite = lazy(() => import('./pages/Invite.jsx'));
const Help = lazy(() => import('./pages/Help.jsx'));
const Categories = lazy(() => import('./pages/Categories.jsx'));
const Shops = lazy(() => import('./pages/Shops.jsx'));
const AdList = lazy(() => import('./pages/AdList.jsx'));
const Business = lazy(() => import('./pages/Business.jsx'));
const Receipt = lazy(() => import('./pages/Business.jsx').then((m) => ({ default: m.Receipt })));
const TeamPage = lazy(() => import('./pages/Team.jsx'));
const Saved = lazy(() => import('./pages/Saved.jsx'));
const MemberProfile = lazy(() => import('./pages/MemberProfile.jsx'));
const AdminHome = lazy(() => import('./pages/admin/AdminHome.jsx'));
const KycReview = lazy(() => import('./pages/admin/KycReview.jsx'));

// Everyone lands on the Craigslist-style front page (session 82); a
// member's own dashboard is at /me ("My Unc").

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Board />} />
        <Route path="me" element={<RequireAuth><Home /></RequireAuth>} />
        <Route path="business" element={<RequireAuth><RequireVerified action="business"><Business /></RequireVerified></RequireAuth>} />
        <Route path="business/receipts/:id" element={<RequireAuth><Receipt /></RequireAuth>} />
        <Route path="team" element={<RequireAuth><TeamPage /></RequireAuth>} />
        <Route path="housing" element={<AdList section="housing" />} />
        <Route path="jobs" element={<AdList section="jobs" />} />
        <Route path="for-sale" element={<AdList section="forsale" />} />
        <Route path="browse" element={<Browse />} />
        <Route path="requests/new" element={<RequireAuth><RequireMember action="post"><NewListing /></RequireMember></RequireAuth>} />
        <Route path="requests/:id" element={<ListingDetail />} />
        <Route path="requests/:id/edit" element={<RequireAuth><RequireMember action="edit"><NewListing /></RequireMember></RequireAuth>} />
        <Route path="my-requests" element={<RequireAuth><MyListings /></RequireAuth>} />
        <Route path="notifications" element={<RequireAuth><Notifications /></RequireAuth>} />
        <Route path="alerts" element={<RequireAuth><Alerts /></RequireAuth>} />
        <Route path="demand" element={<RequireAuth><Demand /></RequireAuth>} />
        <Route path="terms" element={<Terms page="terms" />} />
        <Route path="privacy" element={<Terms page="privacy" />} />
        <Route path="cookies" element={<Terms page="cookies" />} />
        <Route path="refunds" element={<Terms page="refunds" />} />
        <Route path="credits" element={<Credits />} />
        <Route path="help" element={<Help />} />
        <Route path="categories" element={<Categories />} />
        <Route path="shops" element={<Shops />} />
        <Route path="payment-card" element={<RequireAuth><PaymentCard /></RequireAuth>} />
        <Route path="orders" element={<RequireAuth><Orders /></RequireAuth>} />
        <Route path="wallet" element={<RequireAuth><Wallet /></RequireAuth>} />
        <Route path="invite" element={<RequireAuth><Invite /></RequireAuth>} />
        <Route path="saved" element={<RequireAuth><Saved /></RequireAuth>} />
        <Route path="messages" element={<RequireAuth><Inbox /></RequireAuth>} />
        <Route path="messages/:id" element={<RequireAuth><Conversation /></RequireAuth>} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="verify-email" element={<RequireAuth><VerifyEmail /></RequireAuth>} />
        <Route path="welcome" element={<RequireAuth><Welcome /></RequireAuth>} />
        <Route path="verification" element={<RequireAuth><Verification /></RequireAuth>} />
        <Route path="members/:id" element={<MemberProfile />} />
        <Route path="account" element={<RequireAuth><Account /></RequireAuth>} />
        <Route path="admin" element={<RequireAdmin><AdminHome /></RequireAdmin>} />
        <Route path="admin/kyc/:id" element={<RequireAdmin><KycReview /></RequireAdmin>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
