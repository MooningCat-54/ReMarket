import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { Auth } from './pages/Auth/Auth';
import { Admin } from './pages/Admin/Admin';
import { CorporateProfile } from './pages/CorporateProfile/CorporateProfile';
import { CreatePost } from './pages/CreateTabs/CreatePost';
import { Dashboard } from './pages/Dashboard/Dashboard';
import { Home } from './pages/Home/Home';
import { LiveAuction } from './pages/LiveAuction/LiveAuction';
import { Marketplace } from './pages/Marketplace/Marketplace';
import { Messages } from './pages/Messages/Messages';
import { ProductDetail } from './pages/ProductDetail/ProductDetail';
import { Settings } from './pages/Settings/Settings';
import { StoreManagement } from './pages/StoreManagement/StoreManagement';
import { UserProfile } from './pages/UserProfile/UserProfile';

import './styles/global.css';

function App() {
  return (
    <Router>
      <div className="app-wrapper">
        <Navbar />
        
        <Routes>
          <Route path="/" element={<Home />} />
          
          <Route path="/auth" element={<Auth />} />
          <Route path="/admin" element={<Admin />} />
          
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/create" element={<CreatePost />} />
          <Route path="/dashboard" element={<Dashboard />} />
          
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/profile/bireysel" element={<UserProfile />} />
          <Route path="/profile/kurumsal" element={<CorporateProfile />} />
          <Route path="/profile/:userId" element={<UserProfile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/store-management" element={<StoreManagement />} />
          
          <Route path="/product/:productId" element={<ProductDetail />} />
          <Route path="/auction/:productId" element={<LiveAuction />} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <Footer />
      </div>
    </Router>
  );
}

export default App;