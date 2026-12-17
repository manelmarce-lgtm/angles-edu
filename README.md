# English Learning App Template

Plantilla de plataforma para aprender inglés (en la interfaz, la marca se muestra como «Inglés»). Licencia [MIT](LICENSE) · [Seguridad](SECURITY.md) · [Licencias de terceros](THIRD_PARTY_LICENSES.md).

React + TypeScript + Vite + Tailwind CSS. Sin servidor: los datos se guardan en `localStorage`.

## Qué incluye

- **Estudiante**: inicio con avance global, racha de días, nota media y siguiente lección recomendada; 12 módulos
  (Inglés básico, Tiempos verbales, Verbos modales, Condicionales, Passive Voice, Estilo indirecto, Phrasal verbs,
  Preposiciones y conectores, Vocabulario en contexto, Listening, Reading, Writing) con 44 lecciones y 220 ejercicios
  con corrección inmediata; pantalla «Mi progreso» con los temas donde más falla.
- **Profesor**: panel con el progreso de todo el grupo (tabla ordenable, buscador, alertas, gráficas) y detalle de
  cada estudiante con su evolución por módulo. Cualquier alumno que se registre aparece en el panel.
- **Permisos por rol**: un estudiante solo ve sus datos; las rutas y la capa de datos rechazan el acceso del
  estudiante al panel del profesor.
- **Página de inicio pública** (`/`): presentación, frase interactiva, ejercicio de prueba real, temario y accesos
  de demostración de un clic.
- **Herramientas profesionales**: modo claro/oscuro/sistema, búsqueda rápida con `Ctrl/⌘ + K`, avisos
  (toasts), página de cuenta (nombre, contraseña, descarga de tus datos en JSON, borrar progreso), repaso de
  errores, 9 logros, y para el profesor exportación a CSV, informe imprimible y notas privadas por alumno.
- **Idioma de la interfaz**: castellano (por defecto), català y English, con selector ES·CA·EN en la cabecera, la
  portada, el login, la cuenta y la paleta `Ctrl + K`. Solo cambia la interfaz (menús, botones, paneles, avisos,
  logros, login); la teoría, los títulos de las lecciones y todos los ejercicios se quedan como están. El nombre de
  la marca varía (Inglés / Anglès / English). La elección se guarda en el navegador y sobrevive al restablecer los datos de demostración.
- **Login, registro y portada**: panel amarillo con un corrector animado (tacha el error y marca la forma correcta;
  se pausa con un botón y se queda quieto con «reducir movimiento»), formulario limpio y acceso de demostración con un clic.
- **Diseño**: grises/negro con un único acento amarillo; el rojo solo se usa para errores. Los módulos se
  distinguen por icono y forma, no por color.
- **Accesibilidad y adaptación**: navegación por teclado, foco visible, «reducir movimiento» respetado, contraste
  AA comprobado y diseño para móvil, tablet y escritorio.

## Uso

```bash
npm install
npm run dev      # desarrollo
npm test         # tests de contenido, progreso, permisos, panel, repaso, logros, notas, cuenta y CSV
npm run build    # genera dist/ (web estática)
```

`dist/` es una web estática con rutas por `#`, así que funciona desde cualquier carpeta de GitHub Pages
o de un hosting estático sin configurar redirecciones.

## Cuentas de profesor

Desde la pantalla pública solo se crean cuentas de **estudiante** y de **autodidacta**. El acceso de profesor es una **demostración**: usa la cuenta de prueba (Laura Vidal), que ve seis alumnos de ejemplo. Es intencionado: todos los datos se guardan en el navegador de cada persona, así que un panel de profesor con alumnos reales necesitaría un servidor con inicio de sesión (por ejemplo Supabase o Firebase).

## Cuentas de prueba (contraseña `demo1234`)

| Rol        | Correo                      |
|------------|-----------------------------|
| Profesor   | profe@angles.demo           |
| Estudiante | alumno@angles.demo (Nuria)  |
| Grupo      | jordi@, lucia@, pau@, aitana@, hugo@ + `angles.demo` |

La pantalla de login incluye botones de acceso rápido para profesor y estudiante. En «Ver credenciales de
prueba» hay un botón para **restablecer los datos de demostración** (borra las cuentas nuevas y el progreso de
este navegador), útil antes de presentar la plataforma.

## Estructura

- `src/content`: los 12 módulos (teoría y ejercicios; el listening usa `audio` en cada ejercicio) y la corrección de respuestas.
- `src/data`: tipos, almacenamiento, datos de prueba, repositorios (aquí se aplican los permisos por rol) y estadísticas.
- `src/features/auth`: servicio de autenticación, login/registro, corrector animado y la frase interactiva.
- `src/i18n`: `core.ts` (idioma y `t()`), `messages/*.ts` (es/ca/en por área) y `i18n.test.ts` (claves completas en los 3 idiomas).
  Para añadir un texto: crea la clave en el `es` del área y tradúcela en `ca` y `en` (TypeScript avisa si falta).
- `src/features/landing`, `search`, `account`: portada pública, paleta de comandos y cuenta.
- `src/features/student`: inicio, módulos, lecciones, repaso, logros y progreso del estudiante.
- `src/features/teacher`: panel del grupo y detalle por estudiante.
- `src/app`: router (HashRouter), guardas de rol, layouts y páginas de error.

## Nota de seguridad

La autenticación es simulada en el navegador (contraseñas con hash PBKDF2, pero sin servidor), y los datos viven
en el navegador de cada persona. Sirve para demostración y clase, no como seguridad real. Para producción habría
que sustituir `src/data` por un backend (por ejemplo Supabase) manteniendo las mismas interfaces.

## Novedades: Aprender, Writing, autodidactas y modo claro

- **Aprender** (`/aprende`, y `/estudiante/aprende` dentro de la app): teoría comprimida en 45 bloques (regla, esquema, ejemplos con voz, error típico y enlace a practicar), con buscador. Se lee **sin cuenta**.
- **Cuenta de autodidacta**: cualquiera puede registrarse sin profesor para practicar y guardar su progreso. No aparece en el panel del profesor. Demo: `autodidacta@angles.demo` / `demo1234`.
- **Módulo Writing** (12.º módulo, 3 lecciones): ejercicios de texto libre con criterios comprobables y texto modelo (`src/content/modules/writing.ts`).
- **Modo claro** rediseñado (papel azulado suave, tarjetas blancas con sombra, acento amarillo) y navegación reorganizada: Inicio · Aprender · Módulos · Repaso · Progreso.
- **Parte explicativa trilingüe (es/ca/en)**: resúmenes, teoría, consejos, feedback, criterios de Writing y bloques de Learn se traducen según el idioma de la interfaz con `tx()` (`src/content/i18n/{es,ca,en}.ts`, clave = texto original). Ejercicios, frases de ejemplo, huecos, opciones, modelos de Writing y listenings (audio, transcripción y preguntas) siguen intactos. Un test comprueba que no falte ninguna traducción.

## Seguridad y licencia

Cuentas con hash PBKDF2, contraseña mínima de 8, bloqueo tras 5 intentos fallidos, sesión de 7 días y CSP. Es una app **solo de navegador**: léete [SECURITY.md](SECURITY.md) antes de usarla con datos reales. Código y contenidos bajo [MIT](LICENSE) (salvo el logotipo `mmj-logo.png`).

## Publicar en GitHub Pages

1. En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Cada `git push` a `main` ejecuta `.github/workflows/deploy.yml` (typecheck, tests, build) y publica `dist/`.
3. La web queda en `https://<usuario>.github.io/<repositorio>/`. Funciona porque el router usa `#` y las rutas son relativas (`base: "./"`).

GitHub Pages no admite cabeceras HTTP propias: la CSP de `index.html` sí se aplica, pero `public/_headers` no (ver `SECURITY.md`).
