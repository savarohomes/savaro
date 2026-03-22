import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import Home from "@/pages/Home";
import Shop from "@/pages/Shop";
import ProductDetail from "@/pages/Product";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import OrderConfirmation from "@/pages/OrderConfirmation";
import NotFound from "@/pages/not-found";
import BlogPage from "@/pages/Blog";
import BlogPostPage from "@/pages/BlogPost";
import ExperiencesPage from "@/pages/Experiences";
import ExperienceDetailPage from "@/pages/ExperienceDetail";

import AdminLogin from "@/pages/admin/AdminLogin";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminProducts from "@/pages/admin/AdminProducts";
import AdminOrders from "@/pages/admin/AdminOrders";
import AdminSlides from "@/pages/admin/AdminSlides";
import AdminBlogs from "@/pages/admin/AdminBlogs";
import AdminExperiences from "@/pages/admin/AdminExperiences";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AdminAuthProvider, useAdminAuth } from "@/hooks/use-admin-auth";

const queryClient = new QueryClient();

function AdminGuard({ component: Component }: { component: () => JSX.Element }) {
  const { token } = useAdminAuth();
  if (!token) return <Redirect to="/admin/login" />;
  return <Component />;
}

function AdminIndex() {
  const { token } = useAdminAuth();
  return <Redirect to={token ? "/admin/dashboard" : "/admin/login"} />;
}

function Router() {
  const [location] = useLocation();
  const isAdmin = location.startsWith("/admin");

  if (isAdmin) {
    return (
      <Switch>
        <Route path="/admin/login" component={AdminLogin} />
        <Route path="/admin/dashboard" component={() => <AdminGuard component={AdminDashboard} />} />
        <Route path="/admin/products" component={() => <AdminGuard component={AdminProducts} />} />
        <Route path="/admin/orders" component={() => <AdminGuard component={AdminOrders} />} />
        <Route path="/admin/slides" component={() => <AdminGuard component={AdminSlides} />} />
        <Route path="/admin/blogs" component={() => <AdminGuard component={AdminBlogs} />} />
        <Route path="/admin/experiences" component={() => <AdminGuard component={AdminExperiences} />} />
        <Route path="/admin" component={AdminIndex} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Header />
      <main className="flex-1 w-full relative z-0">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/shop" component={Shop} />
          <Route path="/shop/:category" component={Shop} />
          <Route path="/product/:id" component={ProductDetail} />
          <Route path="/cart" component={Cart} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/order-confirmation/:orderNumber" component={OrderConfirmation} />
          <Route path="/blog" component={BlogPage} />
          <Route path="/blog/:slug" component={BlogPostPage} />
          <Route path="/experiences" component={ExperiencesPage} />
          <Route path="/experiences/:slug" component={ExperienceDetailPage} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AdminAuthProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
      </AdminAuthProvider>
    </QueryClientProvider>
  );
}

export default App;
