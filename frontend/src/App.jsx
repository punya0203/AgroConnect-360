import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";


// Public pages
import { getUser, ROLE_HOME } from "./utils/auth";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CompleteProfile from "./pages/CompleteProfile";
import RoleSelection from "./pages/RoleSelection";
import NotFound from "./pages/NotFound";

// Protection
import ProtectedRoute from "./components/ProtectedRoute";

// Farmer
import FarmerLayout from "./layouts/FarmerLayout";
import FarmerDashboard from "./dashboards/farmer/FarmerDashboard";
import MyCrops from "./dashboards/farmer/MyCrops";
import AddCrop from "./dashboards/farmer/AddCrop";
import EditCrop from "./dashboards/farmer/EditCrop";
import ViewCrop from "./dashboards/farmer/ViewCrop";
import Orders from "./dashboards/farmer/Orders";
import Income from "./dashboards/farmer/Income";
import Weather from "./dashboards/farmer/Weather";
import MarketTrends from "./pages/MarketTrends";
import BuyInputs from "./dashboards/farmer/BuyInputs";
import AIAssistant from "./dashboards/farmer/AIAssistant";
import FarmerProfile from "./dashboards/farmer/FarmerProfile";
import SmartFarmPlanner from "./dashboards/farmer/SmartFarmPlanner";
import MyFarm from "./dashboards/farmer/MyFarm";
import SavedFarmPlans from "./dashboards/farmer/SavedFarmPlans";
import FarmerNotifications from "./dashboards/farmer/FarmerNotifications";
import MarketComparison from "./dashboards/farmer/MarketComparison";


// User / Buyer
import UserLayout from "./layouts/UserLayout";
import UserDashboard from "./dashboards/user/UserDashboard";
import BrowseProducts from "./dashboards/user/BrowseProducts";
import UserOrders from "./dashboards/user/UserOrders";
import UserWishlist from "./dashboards/user/UserWishlist";
import UserCart from "./dashboards/user/UserCart";
import UserSubscriptions from "./dashboards/user/UserSubscriptions";
import UserInquiries from "./dashboards/user/UserInquiries";
import UserAlerts from "./dashboards/user/UserAlerts";
import BuyerProfile from "./dashboards/user/BuyerProfile";


import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./dashboards/admin/AdminDashboard";
import AdminUsers from "./dashboards/admin/AdminUsers";
import AdminCrops from "./dashboards/admin/AdminCrops";
import AdminFinance from "./dashboards/admin/AdminFinance";
import AdminDisputes from "./dashboards/admin/AdminDisputes";
import AdminSystem from "./dashboards/admin/AdminSystem";
import AdminAuditLogs from "./dashboards/admin/AdminAuditLogs";
import AdminBroadcast from "./dashboards/admin/AdminBroadcast";
import AdminOrders from "./dashboards/admin/AdminOrders";
import AdminAIModels from "./dashboards/admin/AdminAIModels";
import AdminProfile from "./dashboards/admin/AdminProfile";
import AdminListings from "./dashboards/admin/AdminListings";
import AdminSettings from "./dashboards/admin/AdminSettings";


// "/" has no landing page: go straight to login, or to the dashboard if already signed in
function RootRedirect() {
  const user = getUser();
  const signedIn = !!localStorage.getItem("agroconnect_token") && user?.role;
  return <Navigate to={signedIn ? ROLE_HOME[user.role] || "/login" : "/login"} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* =========================
            PUBLIC ROUTES
        ========================== */}

        <Route
          path="/"
          element={<RootRedirect />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/verify-otp"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/complete-profile"
          element={<CompleteProfile />}
        />

        <Route
          path="/select-role"
          element={<RoleSelection />}
        />

        {/* =========================
    FARMER ROUTES
========================== */}

<Route
  path="/farmer"
  element={
    <ProtectedRoute allowedRole="farmer">
      <FarmerLayout />
    </ProtectedRoute>
  }
>
  {/* Farmer Dashboard */}
  <Route index element={<Navigate to="dashboard" replace />} />
  <Route
    path="dashboard"
    element={<FarmerDashboard />}
  />

  {/* My Crops */}
  <Route
    path="crops"
    element={<MyCrops />}
  />

  {/* Add Crop */}
  <Route
    path="crops/add"
    element={<AddCrop />}
  />

  {/* Edit Crop */}
  <Route
    path="crops/:id/edit"
    element={<EditCrop />}
  />

  <Route
  path="crops/:id"
  element={<ViewCrop />}
/>

<Route
  path="orders"
  element={<Orders />}
/>
<Route
  path="income"
  element={<Income />}
/>
<Route
  path="weather"
  element={<Weather />}
/>
<Route path="price-prediction" element={<Navigate to="/farmer/market-trends" replace />} />

<Route
  path="market-trends"
  element={<MarketTrends />}
/>

<Route
  path="inputs"
  element={<BuyInputs />}
/>

<Route
  path="assistant"
  element={<AIAssistant />}
/>

<Route
  path="smart-farm-planner"
  element={<SmartFarmPlanner />}
/>

<Route path="profile" element={<FarmerProfile />} />

  {/* New Farmer Pages */}
  <Route path="my-farm"             element={<MyFarm />} />
  <Route path="saved-plans"         element={<SavedFarmPlans />} />
  <Route path="notifications"       element={<FarmerNotifications />} />
  <Route path="market-comparison"   element={<MarketComparison />} />

</Route>



        {/* =========================
            USER / BUYER ROUTES
        ========================== */}
        <Route
          path="/user"
          element={
            <ProtectedRoute allowedRole="user">
              <UserLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard"     element={<UserDashboard />} />
          <Route path="browse"        element={<BrowseProducts />} />
          <Route path="orders"        element={<UserOrders />} />
          <Route path="wishlist"      element={<UserWishlist />} />
          <Route path="cart"          element={<UserCart />} />
          <Route path="subscriptions" element={<UserSubscriptions />} />
          <Route path="inquiries"     element={<UserInquiries />} />
          <Route path="alerts"        element={<UserAlerts />} />
          <Route path="assistant"     element={<AIAssistant />} />
          <Route path="market-trends" element={<MarketTrends />} />
          <Route path="profile"       element={<BuyerProfile />} />
        </Route>


        {/* =========================
            ADMIN ROUTES
        ========================== */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users"     element={<AdminUsers />} />
          <Route path="crops"     element={<AdminCrops />} />
          <Route path="broadcast" element={<AdminBroadcast />} />
          <Route path="audit-logs"element={<AdminAuditLogs />} />
          <Route path="finance"   element={<AdminFinance />} />
          <Route path="disputes"  element={<AdminDisputes />} />
          <Route path="system"    element={<AdminSystem />} />
          <Route path="orders"    element={<AdminOrders />} />
          <Route path="ai-models" element={<AdminAIModels />} />
          <Route path="profile"   element={<AdminProfile />} />
          <Route path="listings"  element={<AdminListings />} />
          <Route path="settings"  element={<AdminSettings />} />
        </Route>


        {/* =========================
            404
        ========================== */}

        <Route
          path="*"
          element={<NotFound />}
        />

      </Routes>
    </BrowserRouter>
  );
}