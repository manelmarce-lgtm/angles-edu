# Seguridad

## Alcance: qué protege y qué no

Esta plantilla funciona **sin servidor**: cuentas, contraseñas y progreso viven en el `localStorage` del navegador.
Eso la hace perfecta para una demo, un aula o un prototipo, pero **no es un sistema de autenticación real**:
cualquiera con acceso al navegador puede leer o modificar esos datos, y los permisos de «profesor» se aplican
en el propio cliente. **No guardes datos personales reales ni la uses con menores sin añadir un backend.**

## Medidas incluidas

- **Contraseñas con hash**: PBKDF2-SHA256 con sal aleatoria por usuario (Web Crypto); nunca se guarda la contraseña en claro.
- **Política de contraseña**: mínimo 8 caracteres.
- **Freno a la fuerza bruta**: 5 intentos fallidos con un mismo correo bloquean ese correo 5 minutos (`src/lib/throttle.ts`).
  Los mensajes de error no revelan si el correo existe.
- **Sesión con caducidad**: 7 días; una sesión de un usuario borrado se cierra sola.
- **Permisos por rol** (estudiante / autodidacta / profesor) en rutas y en la capa de datos (`src/data/policy.ts`);
  un autodidacta es invisible para el profesor.
- **Sin inyección de HTML**: React escapa todo el texto; no se usa `dangerouslySetInnerHTML` ni `eval`.
- **Content-Security-Policy** (`index.html` y `public/_headers`): solo scripts propios, sin objetos ni iframes de terceros.
- **Sin servicios externos**: no hay analíticas, ni CDN, ni peticiones de red; las fuentes están empaquetadas.
- **Dependencias auditadas**: `npm audit --omit=dev` → 0 vulnerabilidades al entregar.

## Para llevarla a producción

1. Mueve autenticación y datos a un backend (sesiones en cookie `HttpOnly; Secure; SameSite`, hash con Argon2/bcrypt en el servidor, autorización por rol en cada endpoint, limitación de intentos en el servidor).
2. Sirve la web con HTTPS y las cabeceras de `public/_headers` (Netlify / Cloudflare Pages). En otros hosts, replícalas:
   - Nginx: `add_header Content-Security-Policy "…" always;` y el resto de la lista.
   - Vercel: bloque `headers` en `vercel.json`.
   `frame-ancestors` y HSTS solo funcionan como cabecera HTTP, no como `<meta>`.
3. Elimina las cuentas y el acceso de demostración (`src/data/seed.ts`, botones «Probar sin registrarte»).
4. Si recoges datos personales, añade política de privacidad y consentimiento (RGPD/LOPDGDD).
5. Ejecuta `npm audit` y actualiza dependencias con regularidad.

## Cómo avisar de una vulnerabilidad

Abre un aviso privado de seguridad en el repositorio de GitHub o escribe a la persona mantenedora antes de publicarla.
