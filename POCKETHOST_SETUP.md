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
| denominacion | Text    | ❌        |                              |
| direccion    | Text    | ❌        |                              |
| lat          | Number  | ❌        | Decimal (latitud)            |
| lng          | Number  | ❌        | Decimal (longitud)           |
| notas        | Text    | ❌        |                              |
| visitada     | Bool    | ❌        | Default: false               |
| foto         | File    | ❌        | Max 1 archivo, tipos imagen  |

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
