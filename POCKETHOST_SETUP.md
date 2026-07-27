# Setup PocketHost

URL del proyecto: https://iglesias.pockethost.io/

## 1. Crear usuario admin

En https://iglesias.pockethost.io/_/ crear una cuenta de admin.

---

## 2. Colección `iglesias`

Crear colección con nombre `iglesias` y los siguientes campos:

| Campo        | Tipo    | Requerido | Notas                        |
|--------------|---------|-----------|------------------------------|
| nombre       | Text    | ✅        |                              |
| direccion    | Text    | ❌        |                              |
| lat          | Number  | ❌        | Decimal (latitud)            |
| lng          | Number  | ❌        | Decimal (longitud)           |
| notas        | Text    | ❌        |                              |
| visitada     | Bool    | ❌        | Default: false               |
| foto         | File    | ❌        | Max 1 archivo, tipos imagen  |

> El campo `denominacion` quedó en desuso (la app es de iglesias católicas). Si tu colección ya lo tiene, podés dejarlo o borrarlo; la app lo ignora.

### Reglas de acceso (iglesias)
- **List / View**: solo usuarios autenticados → `@request.auth.id != ""`
- **Create / Update / Delete**: solo usuarios autenticados → `@request.auth.id != ""`

---

## 3. Colección `visitas`

Crear colección con nombre `visitas` y los siguientes campos:

| Campo   | Tipo     | Requerido | Notas                           |
|---------|----------|-----------|---------------------------------|
| iglesia | Relation | ✅        | Apunta a colección `iglesias`   |
| fecha   | Date     | ✅        |                                 |
| notas   | Text     | ❌        |                                 |
| fotos   | File     | ❌        | Múltiple, tipos imagen          |

### Reglas de acceso (visitas)
- **List / View**: solo usuarios autenticados → `@request.auth.id != ""`
- **Create / Update / Delete**: solo usuarios autenticados → `@request.auth.id != ""`

---

## 4. Crear usuarios

En **Collections → users → New record**, crear los usuarios para ustedes dos.

---

## 5. Correr la app en local

```bash
npm run dev
```

Abre http://localhost:5173 en el navegador.

---

## 6. Cargar las parroquias (seed)

El script `scripts/seed.mjs` carga/actualiza las parroquias católicas de la
capital (listado verificado de la Arquidiócesis). Hace *upsert* por nombre
(no duplica) y **geocodifica** las direcciones para completar las coordenadas.

```bash
SEED_EMAIL=tu@email.com \
SEED_PASSWORD=tu-clave \
GOOGLE_MAPS_KEY=tu-api-key \
node scripts/seed.mjs
```

- `GOOGLE_MAPS_KEY` es opcional; sin ella, las que no tengan coordenadas a mano
  se cargan sin ubicación (se pueden fijar después desde la app).
- Para geocodificar, la key necesita la **Geocoding API** habilitada en Google
  Cloud y permitir llamadas del lado del servidor (sin restricción por referrer,
  o una key aparte para este uso).
- Al final lista los registros existentes que **no** están en el listado
  católico verificado, por si querés borrarlos manualmente.
