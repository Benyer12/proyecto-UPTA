# Seguridad y Checklist de Preproducción (10/10)

Este documento resume los **10 controles de seguridad de preproducción** implementados en **Universo del Conocimiento** (`proyecto-UPTA`).

---

## 1. Guarda las claves privadas en el servidor
- [lib/server-env.ts](lib/server-env.ts): centraliza el acceso exclusivo en servidor a `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_JWT_SECRET`, `SESSION_SECRET`, `GEMINI_API_KEY` y `POSTGRES_PASSWORD`, lanzando error si se intenta importar en el navegador.
- [lib/powersync-connector.ts](lib/powersync-connector.ts): utiliza únicamente variables públicas `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `NEXT_PUBLIC_POWERSYNC_URL` sin secretos privados incrustados.
- [.env.example](.env.example): separa explícitamente variables públicas del navegador (`NEXT_PUBLIC_*`) de las variables privadas del servidor.

## 2. Revoca las claves expuestas en Git
- Se eliminó del código fuente el token JWT `anon` de Supabase y las URLs que estaban incrustadas en [lib/powersync-connector.ts](lib/powersync-connector.ts).
- Se endureció [.gitignore](.gitignore) bloqueando `.env*` (permitiendo únicamente `!.env.example`), `*.key` y `*.crt`.
- **Acción recomendada en Supabase / Vercel**:
  1. En **Supabase Dashboard → Project Settings → API**, rotar/regenerar la `anon` key y `service_role` key si la `anon` key previa estuvo en el historial público de Git.
  2. Actualizar `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY` en `.env.local` y en **Vercel → Settings → Environment Variables**.
  3. Definir `SESSION_SECRET` en Vercel (mínimo 32 bytes aleatorios, p. ej. `openssl rand -hex 32`) para firmar las cookies de sesión.

## 3. Protege las rutas privadas con sesión
- [proxy.ts](proxy.ts) (convención oficial de Next.js 16): valida la cookie firmada `universo_session` antes de renderizar rutas privadas:
  - `/admin/*` y `/asignaciones/*`: requieren sesión válida con rol `admin`.
  - `/maestro/*`: requieren sesión válida con rol `tutor` o `admin`.
  - `/juego/*`: requieren sesión iniciada.
- [components/Header.tsx](components/Header.tsx): si la ruta redirige con `?auth=required`, abre automáticamente el modal de inicio de sesión y valida la sesión activa mediante `GET /api/auth/session`.

## 4. Verifica los permisos de cada usuario (RBAC)
- [lib/server-rbac.ts](lib/server-rbac.ts): provee `getServerSession()`, `requireAuth()`, `requireRole()` y `requireSelfOrRole()` verificando siempre la cookie firmada en el servidor (nunca `body.role` del cliente).
- [app/api/system-config/route.ts](app/api/system-config/route.ts): `POST` exige `requireRole(['admin'])`.
- [app/actions/progress.ts](app/actions/progress.ts): la Server Action `actualizarProgresoUsuario` exige `requireSelfOrRole(userId, ['admin'])`.
- [app/api/minijuegos/route.ts](app/api/minijuegos/route.ts): `POST` exige `requireAuth()` y `requireSelfOrRole(userId, ['admin'])`; `GET` protege `progresoUsuario` según sesión y rol.
- [app/api/tutor-ia/route.ts](app/api/tutor-ia/route.ts): `POST` exige `requireAuth()`; la acción `reporte-profesor` exige rol `tutor` o `admin` (`403` si es `student`); `GET` oculta `ultimosReportes` a peticiones sin rol docente/admin.
- [app/api/auth/register/route.ts](app/api/auth/register/route.ts): el servidor fuerza siempre `role: 'student'` y `status: false` (pendiente de aprobación) y almacena la contraseña hasheada con `bcrypt`.

## 5. Protege las cookies de sesión
- [lib/session-token.ts](lib/session-token.ts): firma tokens HMAC-SHA256 (`v1.<payload>.<firma>`) mediante Web Crypto API (`crypto.subtle`) y verifica la firma en tiempo constante.
- Cookie `universo_session` configurada con `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=604800` (7 días) y `Secure` en producción.
- [app/api/auth/login/route.ts](app/api/auth/login/route.ts) emite la cookie; [app/api/auth/logout/route.ts](app/api/auth/logout/route.ts) la invalida y cierra la sesión.

## 6. Valida los datos en el servidor
- [lib/server-validation.ts](lib/server-validation.ts):
  - `safeParseJson()` limita tamaño máximo de payload (`413`) y valida JSON (`400`).
  - `stripControlAndHtml()` depura caracteres de control y etiquetas HTML.
  - Validadores estrictos con rangos y expresiones regulares para login, registro, configuración del sistema, puntajes de minijuegos, progreso por nivel y peticiones al Tutor IA.

## 7. Parametriza las consultas SQL y blinda contra SQL Injection
- [lib/sql-guard.ts](lib/sql-guard.ts): módulo central anti-SQL Injection y anti-PostgREST Injection:
  - `hasSqlInjectionPayload()` bloquea tautologías booleanas (`' OR '1'='1`), `UNION SELECT`, sentencias apiladas (`; DROP TABLE`), comentarios `--`/`/* */`, bytes nulos, funciones blind (`PG_SLEEP`, `SLEEP`, `BENCHMARK`, `WAITFOR DELAY`, `XP_CMDSHELL`) y consultas a metadatos (`information_schema`, `sqlite_master`).
  - `hasPostgrestFilterInjection()` bloquea operadores de filtro inyectados en Supabase/PostgREST (`,or(`, `,and(`, `.eq.`, `.ilike.`, etc.).
  - `escapeSqlLikePattern()` escapa comodines `%`, `_` y `\` en consultas `.ilike()` de [app/api/auth/login/route.ts](app/api/auth/login/route.ts), [app/api/auth/register/route.ts](app/api/auth/register/route.ts) y [app/admin/usuarios/page.tsx](app/admin/usuarios/page.tsx).
  - `assertSafeSqlIdentifier()`, `assertSafeSqlUpdateClauses()`, `buildParameterizedInClause()` y `assertParameterizedSql()` validan tablas, columnas y parámetros `?` en [lib/powersync-connector.ts](lib/powersync-connector.ts) y [lib/offline-sync.ts](lib/offline-sync.ts).
- [lib/offline-sync.ts](lib/offline-sync.ts): todas las consultas SQLite de PowerSync usan parámetros enlazados (`?`), lista blanca cerrada (`ALLOWED_USER_UPDATE_CLAUSES`) y límite de 500 IDs por lote `IN (...)`.

## 8. Limita los intentos de inicio de sesión
- [lib/rate-limit.ts](lib/rate-limit.ts): ventana deslizante de 15 minutos con bloqueo temporal (`429 Too Many Requests` + cabecera `Retry-After`):
  - Máximo **5 intentos fallidos** por combinación IP + usuario en 15 minutos.
  - Máximo **20 intentos** por IP en 15 minutos.
  - Máximo **5 registros** por IP cada 15 minutos en `/api/auth/register`.
- [lib/offline-sync.ts](lib/offline-sync.ts): aplica también límite de 5 intentos fallidos por 15 minutos en autenticación offline y almacena un verificador `sha256:` en caché local en lugar de la contraseña en texto plano.

## 9. Comprueba que todo use HTTPS y cabeceras seguras
- [proxy.ts](proxy.ts): redirige automáticamente con código `308` de `http://` a `https://` en producción (respetando `localhost`).
- [next.config.ts](next.config.ts): desactiva `X-Powered-By` y configura cabeceras de seguridad globales:
  - `Strict-Transport-Security` (`max-age=63072000; includeSubDomains; preload`)
  - `Content-Security-Policy` (incluyendo `upgrade-insecure-requests` en producción y `frame-src` permitido para `https://app.supademo.com`)
  - `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` y `Permissions-Policy`.

## 10. Escanea tus dependencias y ejecuta la simulación de ciberseguridad
- Auditoría ejecutada con `npm audit` y corregida con `npm audit fix` (`cross-spawn`, `ws`, `minimatch` actualizados), logrando **0 vulnerabilidades**.
- Simulación defensiva automatizada disponible mediante `npm run test:security` ([scripts/security-simulation.mjs](scripts/security-simulation.mjs)), que valida SQL Injection, comodines `ILIKE`/PostgREST, SQLite/PowerSync, cookies HMAC-SHA256, `proxy.ts`, rate limiting, XSS/DoS y cabeceras HTTPS/CSP.
- Recomendación periódica antes de cada release: ejecutar `npm run test:security` y `npm audit` en raíz del proyecto.
