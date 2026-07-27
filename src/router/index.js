import { createRouter, createWebHistory } from 'vue-router'
import pb from '@/lib/pb'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { public: true },
  },
  {
    path: '/',
    redirect: '/mapa',
    component: () => import('@/views/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: 'mapa',
        name: 'mapa',
        component: () => import('@/views/MapaView.vue'),
      },
      {
        path: 'lista',
        name: 'lista',
        component: () => import('@/views/ListaView.vue'),
      },
      {
        path: 'ajustes',
        name: 'ajustes',
        component: () => import('@/views/AjustesView.vue'),
      },
      {
        path: 'iglesia/nueva',
        name: 'iglesia-nueva',
        component: () => import('@/views/IglesiaFormView.vue'),
      },
      {
        path: 'iglesia/:id',
        name: 'iglesia-detalle',
        component: () => import('@/views/DetalleView.vue'),
      },
      {
        path: 'iglesia/:id/editar',
        name: 'iglesia-editar',
        component: () => import('@/views/IglesiaFormView.vue'),
      },
      {
        path: 'iglesia/:id/visita',
        name: 'visita-nueva',
        component: () => import('@/views/VisitaFormView.vue'),
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const isLoggedIn = pb.authStore.isValid
  if (!to.meta.public && !isLoggedIn) return { name: 'login' }
  if (to.name === 'login' && isLoggedIn) return { name: 'mapa' }
})

export default router
