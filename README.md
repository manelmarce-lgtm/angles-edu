# Anglès – plataforma para aprender inglés

React + TypeScript + Vite + Tailwind CSS. Sin servidor: los datos se guardan en `localStorage`.

## Qué incluye

- **Estudiante**: inicio con avance global, racha de días, nota media y siguiente lección recomendada; 5 módulos
  (Tiempos verbales, Passive Voice, Phrasal verbs, Vocabulario en contexto, Reading) con 15 lecciones y 75 ejercicios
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

- `src/content`: los 5 módulos (teoría y ejercicios) y la corrección de respuestas.
- `src/data`: tipos, almacenamiento, datos de prueba, repositorios (aquí se aplican los permisos por rol) y estadísticas.
- `src/features/auth`: servicio de autenticación, login/registro y la frase interactiva.
- `src/features/landing`, `search`, `account`: portada pública, paleta de comandos y cuenta.
- `src/features/student`: inicio, módulos, lecciones, repaso, logros y progreso del estudiante.
- `src/features/teacher`: panel del grupo y detalle por estudiante.
- `src/app`: router (HashRouter), guardas de rol, layouts y páginas de error.

## Nota de seguridad

La autenticación es simulada en el navegador (contraseñas con hash PBKDF2, pero sin servidor), y los datos viven
en el navegador de cada persona. Sirve para demostración y clase, no como seguridad real. Para producción habría
que sustituir `src/data` por un backend (por ejemplo Supabase) manteniendo las mismas interfaces.
