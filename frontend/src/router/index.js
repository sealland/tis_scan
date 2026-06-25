import { createRouter, createWebHistory } from 'vue-router';
import { useAuth } from '../stores/auth';

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { guest: true },
  },
  {
    path: '/',
    name: 'home',
    component: () => import('../views/HomeView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/inspections/new',
    name: 'start-inspection',
    component: () => import('../views/StartInspectionView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/inspections/:id/scan',
    name: 'scanner',
    component: () => import('../views/ScannerView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/inspections/:id/scans',
    name: 'scan-list',
    component: () => import('../views/ScanListView.vue'),
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach((to) => {
  const { isLoggedIn } = useAuth();
  if (to.meta.requiresAuth && !isLoggedIn.value) {
    return { name: 'login' };
  }
  if (to.meta.guest && isLoggedIn.value) {
    return { name: 'home' };
  }
  return true;
});

export default router;
