# GigWork

App Android (Expo + React Native) para **Pasto, Nariño**: un **portal de contacto** entre
**Clientes** que necesitan un servicio y **Profesionales** independientes. GigWork no fija precios,
no dirige cómo se hace el trabajo y no cobra comisión sobre el pago del servicio.

> Reglas del producto, tokens de diseño y hoja de ruta: **[AGENTS.md](AGENTS.md)** (léelo primero).

**Fase actual: 0 — Fundamentos** (sistema de diseño, i18n ES/EN, intro 3D, navegación con datos de
ejemplo). Aún no hay cuentas ni backend: Supabase llega en la Fase 1.

---

## Requisitos (todo gratuito)

| Herramienta    | Versión probada                            | Notas                                                   |
| -------------- | ------------------------------------------ | ------------------------------------------------------- |
| Node.js        | 22.x                                       | `node -v`                                               |
| JDK            | 17 o superior (probado con Temurin 25)     | `java -version`                                         |
| Android Studio | con SDK Platform 36/37 y un emulador (AVD) | El NDK y build-tools los descarga Gradle la primera vez |
| Git            | 2.4x                                       |                                                         |

No se usa EAS Build en la nube ni ningún servicio de pago: todo se compila **localmente**.

## Ejecutar en el emulador (PowerShell, paso a paso)

1. **Variables de entorno** (una sola vez, en una PowerShell normal):

   ```powershell
   [Environment]::SetEnvironmentVariable('ANDROID_HOME', "$env:LOCALAPPDATA\Android\Sdk", 'User')
   $p = [Environment]::GetEnvironmentVariable('Path', 'User')
   [Environment]::SetEnvironmentVariable('Path', "$p;$env:LOCALAPPDATA\Android\Sdk\platform-tools;$env:LOCALAPPDATA\Android\Sdk\emulator", 'User')
   ```

   Cierra y vuelve a abrir la terminal. Comprueba con `adb version`.

2. **Abrir el emulador** (o desde Android Studio → Device Manager → ▶):

   ```powershell
   emulator -list-avds
   emulator -avd Medium_Phone_API_37.0
   ```

3. **Instalar dependencias** (en la carpeta del proyecto):

   ```powershell
   npm install
   ```

4. **Compilar e instalar la app de desarrollo** (la primera vez tarda varios minutos):

   ```powershell
   npx expo run:android
   ```

   Esto genera la carpeta `android/` (no se versiona), compila el _development build_, lo instala
   en el emulador y arranca Metro.

5. **Siguientes veces** (si no cambiaste dependencias nativas ni `app.config.ts`):

   ```powershell
   npm start
   ```

   y abre la app **GigWork** en el emulador. Si agregas un paquete nativo o cambias iconos/splash,
   vuelve a ejecutar `npx expo run:android`.

### Probar variantes de la intro

```powershell
$env:EXPO_PUBLIC_INTRO_MODE = '2d'   # o '3d' / 'reduced'
npx expo start --dev-client --clear
Remove-Item Env:EXPO_PUBLIC_INTRO_MODE
```

Para ver de nuevo el onboarding: borra los datos de la app (`adb shell pm clear com.gigwork.app`).

## Scripts

| Comando                  | Qué hace                                                                    |
| ------------------------ | --------------------------------------------------------------------------- |
| `npm start`              | Metro para el dev client                                                    |
| `npm run android`        | Compila e instala en el emulador (`expo run:android`)                       |
| `npm run typecheck`      | TypeScript estricto (`tsc --noEmit`)                                        |
| `npm run lint`           | ESLint (0 advertencias)                                                     |
| `npm run format`         | Prettier                                                                    |
| `npm run check:i18n`     | Paridad de claves ES/EN, variables, vocabulario prohibido y textos quemados |
| `npm run check:contrast` | Contraste WCAG de todos los pares de color en claro y oscuro                |
| `npm run brand:build`    | Regenera logos SVG, ícono adaptativo, splash y geometría 3D                 |
| `npx expo-doctor`        | Diagnóstico de dependencias Expo                                            |

## Estructura

```
src/app/            Rutas (Expo Router): _layout, index, onboarding, (tabs)/, settings, dev/
src/components/ui/  Componentes base con tema, animación y accesibilidad
src/features/intro/ Intro 3D (three + R3F) con respaldo 2D
src/theme/          Tokens de diseño + ThemeProvider (sistema/claro/oscuro)
src/i18n/           i18next, es.ts (fuente), en.ts, formatCOP
src/config/         defaults.ts → ÚNICO lugar para números de negocio
src/mocks/          Datos de ejemplo (se eliminan en la Fase 1)
src/lib/            Utilidades (preferencias, animación)
assets/brand/       Logo vectorial (SVG) + PNG
assets/generated/   Ícono Android, capas adaptativas, splash
scripts/            check-i18n, check-contrast, brand/
design-source/      Originales del dueño (no se modifican, no se versionan)
```

## Notas

- **`android/` no se versiona** (Expo CNG): se regenera con `npx expo prebuild` / `npx expo run:android`
  a partir de `app.config.ts`.
- El `applicationId` `com.gigwork.app` es provisional: **no puede cambiarse después de publicar en
  Play Store**. Confírmalo antes de la Fase 6.
- Pantalla de desarrollo del sistema de diseño: Perfil → _Sistema de diseño (desarrollo)_
  (solo en builds de desarrollo).
- Commits: Conventional Commits atómicos, `git add <ruta>` explícito (ver AGENTS.md).
