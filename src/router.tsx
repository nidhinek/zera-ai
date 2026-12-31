import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router';
import { StorefrontHomePage } from './pages/store/StorefrontHomePage';
import { ProductDetailPage } from './pages/store/ProductDetailPage';
import { AdminLayout } from './components/AdminLayout';
import { OverviewPage } from './pages/OverviewPage';
import { AddProductPage } from './pages/AddProductPage';
import { ProductsPage } from './pages/ProductsPage';
import { OrdersPage } from './pages/OrdersPage';
import { BannersPage } from './pages/BannersPage';
import { MarketingPage } from './pages/MarketingPage';

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const storefrontHomeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: (search: Record<string, unknown>): { category?: string; q?: string } => ({
    ...(typeof search.category === 'string' ? { category: search.category } : {}),
    ...(typeof search.q === 'string' ? { q: search.q } : {}),
  }),
  component: StorefrontHomePage,
});

const productDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/product/$productId',
  component: ProductDetailPage,
});

const adminLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: () => (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  ),
});

const adminOverviewRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/',
  component: OverviewPage,
});

const addProductRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/add-product',
  component: AddProductPage,
});

const productsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/products',
  component: ProductsPage,
});

const ordersRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/orders',
  component: OrdersPage,
});

const bannersRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/banners',
  component: BannersPage,
});

const marketingRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/marketing',
  component: MarketingPage,
});

const routeTree = rootRoute.addChildren([
  storefrontHomeRoute,
  productDetailRoute,
  adminLayoutRoute.addChildren([
    adminOverviewRoute,
    addProductRoute,
    productsRoute,
    ordersRoute,
    bannersRoute,
    marketingRoute,
  ]),
]);

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
