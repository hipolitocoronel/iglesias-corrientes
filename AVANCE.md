# 📍 Iglesias Corrientes — Estado del Proyecto

> App móvil (PWA) para relevar y hacer seguimiento de las visitas a iglesias de Corrientes Capital.
> Documento de avance — actualizado el **26/07/2026**.

---

## 1. Resumen

Aplicación web mobile-first, pensada para usarse desde el celular de a dos personas, que permite:

- Ver las iglesias sobre un **mapa** de Google (pines verdes = visitadas, grises = pendientes).
- Recorrer una **lista** con buscador, filtros y estadísticas de avance.
- Ver el **detalle** de cada iglesia con foto, ubicación, notas e historial de visitas.
- **Registrar visitas** con fecha, notas y varias fotos.
- **Alta/edición** de iglesias con foto, autocompletado de dirección (Google Places) y captura de GPS.

El backend es **PocketBase** (Backend-as-a-Service) hosteado en PocketHost; la app no tiene servidor propio.

---

## 2. Stack tecnológico

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Framework | Vue 3 (`<script setup>`, Composition API) | ^3.5.0 |
| Build tool | Vite | ^5.4.0 |
| Estado | Pinia (stores composables) | ^2.2.0 |
| Ruteo | Vue Router (lazy loading + guard de auth) | ^4.4.0 |
| UI | PrimeVue 4 + `@primeuix/themes` (tema Aura) | ^4.2.0 |
| Iconos | PrimeIcons | ^7.0.0 |
| Mapas | `@fawmi/vue-google-maps` | ^0.9.79 |
| Backend | PocketBase JS SDK → PocketHost | ^0.21.0 |

---

## 3. Arquitectura

```
src/
├── main.js              # Bootstrap: Pinia, Router, PrimeVue (tema custom), Maps
├── App.vue              # RouterView + Toast global + ConfirmDialog
├── lib/
│   └── pb.js            # Instancia única de PocketBase
├── router/
│   └── index.js         # Rutas + guard requiresAuth
├── stores/
│   ├── auth.js          # Login / logout / estado de sesión
│   ├── iglesias.js      # CRUD iglesias + toggleVisitada + URLs de imágenes
│   └── visitas.js       # Visitas por iglesia + fotos
└── views/
    ├── LoginView.vue        # Pantalla de acceso (diseño con vitral SVG)
    ├── AppLayout.vue        # Header + bottom-nav + transiciones
    ├── MapaView.vue         # Mapa con pines y card flotante
    ├── ListaView.vue        # Lista con stats, buscador y filtros
    ├── DetalleView.vue      # Detalle + historial de visitas + lightbox
    ├── IglesiaFormView.vue  # Alta/edición de iglesia
    └── VisitaFormView.vue   # Registro de visita
scripts/
└── seed.mjs            # Carga inicial de 16 iglesias reales
```

### Modelo de datos (PocketBase)

**Colección `iglesias`**
| Campo | Tipo | Notas |
|-------|------|-------|
| nombre | Text | requerido |
| denominacion | Text | |
| direccion | Text | |
| lat / lng | Number | coordenadas |
| notas | Text | |
| visitada | Bool | default false |
| foto | File | 1 imagen |

**Colección `visitas`**
| Campo | Tipo | Notas |
|-------|------|-------|
| iglesia | Relation → iglesias | requerido |
| fecha | Date | requerido |
| notas | Text | |
| fotos | File | múltiples |

**Reglas de acceso:** solo usuarios autenticados (`@request.auth.id != ""`) para List/View/Create/Update/Delete en ambas colecciones.

---

## 4. Funcionalidades implementadas ✅

### Autenticación
- Login con email/contraseña contra la colección `users` de PocketBase.
- Guard de ruta: todo requiere sesión salvo `/login`; si ya estás logueado te redirige al mapa.
- Logout desde el header.
- Pantalla de login con diseño propio (gradiente violeta, vitral ojival en SVG, panel deslizable).

### Mapa (`/mapa`)
- Centrado en Corrientes Capital (`-27.4806, -58.8341`), zoom 14.
- Pines SVG personalizados: verde (visitada) / gris (pendiente).
- Filtros: Todas / Visitadas / Pendientes.
- Card flotante al tocar un pin, con foto, denominación y estado → lleva al detalle.
- Estilo de mapa limpio (POI de negocios y transporte ocultos).

### Lista (`/lista`)
- 4 tarjetas de estadísticas: Total, Visitadas, Pendientes, % de Avance.
- Barra de progreso animada.
- Buscador por nombre o denominación.
- Filtros por estado.
- Skeletons de carga y estado vacío.

### Detalle (`/iglesia/:id`)
- Hero con foto (o placeholder con gradiente).
- Denominación, dirección con link a Google Maps, notas.
- Botón para marcar/desmarcar como visitada.
- Historial de visitas con fecha formateada (es-AR), notas y fotos.
- Lightbox para ampliar fotos.
- Eliminar visitas con confirmación.

### Alta / Edición de iglesia (`/iglesia/nueva`, `/iglesia/:id/editar`)
- Subida de foto con preview.
- Denominación con `Select` editable (lista predefinida + libre).
- Dirección con **autocompletado de Google Places** (restringido a Argentina).
- Captura de **coordenadas por GPS** (`navigator.geolocation`).
- Validación de nombre obligatorio.
- Zona de peligro: eliminar iglesia (borra sus visitas) con confirmación.

### Registro de visita (`/iglesia/:id/visita`)
- Selector de fecha (máximo hoy).
- Notas.
- **Fotos múltiples** con preview y remoción individual.
- Al registrar, marca automáticamente la iglesia como visitada.

### Datos iniciales
- `seed.mjs` carga **16 iglesias reales** de Corrientes (circuito histórico católico + evangélicas/pentecostales) con coordenadas y notas.

---

## 5. Diseño / UX

- **Mobile-first**, pensado como app instalable (metas PWA en `index.html`, `theme-color`, safe-area-insets).
- Tema custom sobre PrimeVue Aura: paleta **violeta** (primary) + **tierra/ocre** (accent).
- Tipografías: *Cormorant Garamond* (títulos) + *Nunito* (cuerpo).
- Navegación inferior con botón "+" flotante central.
- Transiciones fade entre vistas, toasts y diálogos de confirmación globales.

---

## 6. Configuración y ejecución

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de producción a /dist
npm run preview  # previsualizar el build
```

**Variables de entorno** (`.env`):
```
VITE_GOOGLE_MAPS_KEY=<api-key-de-google-maps>
```

**Backend:** ver [POCKETHOST_SETUP.md](POCKETHOST_SETUP.md) para crear las colecciones y usuarios en `https://iglesias.pockethost.io/`.

---

## 7. Estado actual

| Área | Estado |
|------|--------|
| Autenticación | ✅ Completo |
| CRUD iglesias | ✅ Completo |
| Visitas + fotos | ✅ Completo |
| Mapa | ✅ Completo |
| Lista + stats | ✅ Completo |
| Seed de datos | ✅ Completo |
| Diseño/UX | ✅ Completo + mejoras aplicadas |
| Modo oscuro | ✅ Completo |
| PWA (instalable/offline) | ✅ Completo |
| Accesibilidad | ✅ Mejorada (aria, foco, reduced-motion) |
| Deploy productivo | ⏳ Pendiente |
| Tests / CI | ❌ No hay |

**En resumen:** la app está **funcionalmente completa** para su uso previsto. Lo que resta es endurecimiento (seguridad) y publicación.

---

## 8. Pendientes y mejoras sugeridas

### 🔴 Seguridad
- ✅ **`.gitignore` creado** (`.env`, `node_modules`, `dist`, etc.) — ver [.gitignore](.gitignore).
- ✅ **Credenciales del seed movidas a variables de entorno** (`SEED_EMAIL`, `SEED_PASSWORD`) en [scripts/seed.mjs](scripts/seed.mjs). Ya no hay secretos en el código.
- ✅ **`.env.example` creado** como plantilla versionable — ver [.env.example](.env.example).
- ⚠️ **Rotar la contraseña** del usuario `hipolitocoronel1522@gmail.com`: quedó expuesta en el historial del archivo, hay que cambiarla desde el admin de PocketBase.
- ⚠️ **Restringir la API key de Google Maps** en Google Cloud Console (por HTTP referrer y APIs habilitadas) para evitar uso indebido / costos.

### 🟡 Calidad / mantenimiento
- Usar parámetros del SDK (`{:id}`) en vez de interpolar strings en el filtro de visitas ([stores/visitas.js](src/stores/visitas.js)).
- `pb.authStore.model` está deprecado en versiones nuevas de PocketBase (usar `record`); funciona con la 0.21 actual.
- Agregar manejo de errores más granular en las cargas (hoy varios `catch` genéricos).

### 🟢 Producto
- ✅ **Modo oscuro** con toggle en Ajustes (respeta `prefers-color-scheme`).
- ✅ **PWA instalable + offline** (`vite-plugin-pwa`, manifest, service worker, íconos).
- ✅ **Compartir** iglesia (Web Share API / portapapeles).
- ⏳ Deploy (Netlify / Vercel / Cloudflare Pages) — pendiente.
- ⏳ Exportar el recorrido — idea futura.

### ✨ Mejoras UI/UX aplicadas (26/07/2026)
- **Fase 1:** `100dvh` en login, `loading="lazy"`, `aria-label` + foco por teclado, `Católica` en denominaciones, contadores de resultados, carga con caché consistente.
- **Fase 2:** compresión/redimensionado de imágenes antes de subir, manejo de errores con toasts, estado "no encontrado" en detalle, update optimista al marcar visitada, botón refrescar.
- **Fase 3:** clustering de marcadores, botón "centrar en mi ubicación" + `fitBounds`, ordenar lista (nombre/cercanía/recientes), filtros persistidos en la URL, componente `IglesiaCard` reutilizable.
- **Fase 4:** modo oscuro, PWA instalable, pantalla de Ajustes/perfil.
- **Fase 5:** aviso de cambios sin guardar en formularios, selector de punto en mini-mapa, botón compartir, feedback háptico y `prefers-reduced-motion`.

---

## 9. Accesos

- **App PocketBase:** https://iglesias.pockethost.io/
- **Admin PocketBase:** https://iglesias.pockethost.io/_/
- **Local:** http://localhost:5173
</content>
</invoke>
