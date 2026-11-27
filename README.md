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

No se usa EAS Build ni ningún servicio de pago. El APK instalable se compila gratis en GitHub
Actions (runners Linux de GitHub); el desarrollo diario se hace localmente con Metro.

## Instalar el APK en tu celular

El workflow [`.github/workflows/android-apk.yml`](.github/workflows/android-apk.yml) compila un APK
**standalone** (el JS va dentro; no necesita Metro ni el PC) para `arm64-v8a` y lo publica como
_pre-release_ en GitHub. No usa secretos ni servicios de pago.

### 1. Lanzar una compilación

```powershell
git tag apk-<nombre>            # p. ej. apk-phase0-2 (nombre nuevo cada vez)
git push origin apk-<nombre>
```

Sigue el progreso en la pestaña **Actions** del repositorio (tarda varios minutos; `gh run watch` si
tienes el CLI). También se puede lanzar a mano con **Run workflow**: en ese caso no se crea
release, solo un _artifact_ descargable (14 días).

Cada compilación sube el `versionCode` (número de ejecución), así que un APK nuevo se instala
encima del anterior.

> Para subir cambios del workflow, el token de `gh` necesita el permiso `workflow`:
> `gh auth refresh -h github.com -s workflow`.

### 2. Descargar e instalar en el celular

1. En el celular, abre en el navegador la página **Releases** del repositorio:
   <https://github.com/itsGabo22/GigWork/releases> y entra al release `apk-<nombre>`.
2. En **Assets**, toca `GigWork-apk-<nombre>-arm64.apk` para descargarlo.
3. Abre el archivo descargado. Si Android lo pide, permite **"Instalar apps desconocidas"** para
   ese navegador (Ajustes → Apps → _tu navegador_ → Instalar apps desconocidas).
4. Si Google Play Protect muestra una advertencia, toca **"Más detalles" → "Instalar de todas
   formas"** (el APK no viene de Play Store).
5. Si la instalación se rechaza ("La app no se instaló" / conflicto de firma), **desinstala primero
   la versión anterior de GigWork** y vuelve a instalar.

Notas:

- El APK está firmado con la **clave de depuración** de la plantilla: sirve **solo para pruebas**
  y **no es válido para Play Store** (la Fase 6 usará una clave de subida privada).
- Compara el SHA-256 de las notas del release si quieres comprobar el archivo.
- Si el repositorio pasa a ser **privado**, hay que iniciar sesión en GitHub en el navegador del
  celular para poder descargar el APK.

## Ejecutar en el emulador (PowerShell, paso a paso)

> **En este PC usa el APK de CI** (sección anterior) o Expo Go: el build nativo local no termina
> por el límite de rutas de Windows (ver "JDK y estado actual del build nativo").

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

`EXPO_PUBLIC_INTRO_MODE` se lee al empaquetar el JS, así que **cada cambio exige reiniciar Metro
con `--clear`** (solo tiene efecto en builds de desarrollo; en release se ignora):

```powershell
$env:EXPO_PUBLIC_INTRO_MODE = '2d'   # o '3d' / 'reduced'
npx expo start --dev-client --clear
Remove-Item Env:EXPO_PUBLIC_INTRO_MODE
```

## Compilar en Windows con poca memoria

> **En este PC: usa CI en su lugar** ("Instalar el APK en tu celular"). Estas notas quedan como
> referencia de lo que se intentó.

### Variables solo para la sesión actual (sin tocar el sistema)

Si no quieres guardar `ANDROID_HOME` de forma permanente (paso 1), basta con definirlo en cada
PowerShell antes de compilar. Es gratis y no requiere permisos de administrador:

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:Path = "$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\emulator;$env:Path"
$env:GIGWORK_ANDROID_ABIS = 'x86_64'   # solo la ABI del emulador (build de desarrollo)
```

`GIGWORK_ANDROID_ABIS=x86_64` hace que el plugin `plugins/with-low-memory-gradle.js` compile el
código nativo solo para la ABI del emulador (compruébala con `adb shell getprop ro.product.cpu.abi`).
Se aplica al ejecutar `npx expo prebuild` / `npx expo run:android`. **Sin la variable** (builds de
release) se compilan las cuatro ABIs.

### Unidad `W:` por el límite de 260 caracteres

Windows limita las rutas a 260 caracteres y el paso C++ de `react-native-reanimated` las supera
dentro de `C:\Users\<usuario>\Desktop\work\...`. Paliativo gratuito: mapear la carpeta **padre**
del proyecto a una letra de unidad corta y compilar desde ahí (por sí solo **no bastó** en este PC;
ver "JDK y estado actual del build nativo").

```powershell
subst W: C:\Users\Gabriel\Desktop\work   # crear (se pierde al reiniciar: vuelve a ejecutarlo)
subst                                    # comprobar que W:\ aparece
Set-Location W:\GitWork                  # compilar SIEMPRE desde aquí
subst W: /D                              # deshacer
```

No mapees la carpeta del proyecto en sí (p. ej. `subst W: ...\GitWork`): rompe el autolinking de Expo.

### Memoria RAM

- La compilación necesita **al menos 5 GB libres** al empezar. Compruébalo con
  `Get-CimInstance Win32_OperatingSystem | Select-Object FreePhysicalMemory` (valor en KB).
- Cierra Android Studio (~2,2 GB) y otras apps pesadas; usa el emulador desde la línea de comandos.
- **Un proceso pesado a la vez.** El emulador ocupa ~4,5 GB: si no hay memoria suficiente, ciérralo
  (`adb emu kill`), compila solo el APK y luego abre el emulador para instalarlo:

  ```powershell
  Set-Location W:\GitWork\android
  .\gradlew.bat app:assembleDebug
  .\gradlew.bat --stop                    # libera ~2 GB del daemon de Gradle
  emulator -avd Medium_Phone_API_37.0 -gpu host
  adb install -r app\build\outputs\apk\debug\app-debug.apk
  Set-Location W:\GitWork; npx expo start --dev-client
  ```

- El plugin limita Gradle a 2 GB de heap, 2 workers, sin builds paralelos, Kotlin dentro del
  daemon y 2 compilaciones C++ por módulo (`GIGWORK_NATIVE_JOBS`). Es más lento, pero no agota la RAM.
- Al terminar, detén el daemon: `.\gradlew.bat --stop`.

### JDK y estado actual del build nativo (noviembre 2026)

Gradle 9.4.1 (el wrapper de Expo SDK 58) arranca con JDK 25 (Temurin 25.0.2 o el JBR 25.0.3 de
Android Studio). **Pero en este PC el build nativo todavía no termina**: el paso C++ de
`react-native-reanimated` falla con

```
ninja: error: mkdir(CMakeFiles/reanimated.dir/C_/Users/.../operations): No such file or directory
```

aunque se compile desde `W:\GitWork`: Gradle sigue resolviendo los módulos nativos a la ruta larga
`C:\Users\Gabriel\Desktop\work\GitWork\...` (~250 caracteres en ese directorio). Temurin 25.0.2
deshace la unidad `subst` (`File.getCanonicalPath()` devuelve `C:\...`); el JBR la conserva, pero
el build con el JBR también falló, así que hay otra parte de la cadena que resuelve la ruta real.
`-DCMAKE_OBJECT_PATH_MAX` no ayuda (CMake 3.22.1 con Ninja no acorta esas rutas).

Alternativas gratuitas (decisión del dueño):

1. **Clonar el repo en una ruta corta real**, p. ej. `C:\gw` (sin `subst`), y compilar ahí.
2. Activar las rutas largas de Windows (`LongPathsEnabled`, requiere administrador y cambia el
   sistema).

Mientras tanto, para probar la app usa **Expo Go** (abajo).

### Probar en Expo Go (sin build nativo)

Expo Go 58.0.6 soporta SDK 58. Verifica la intro (3D, 2D, reducida), temas, idioma, persistencia y
`formatCOP`; **no** verifica el ícono del launcher, el splash nativo ni el dev build.

```powershell
# APK oficial (gratis): https://github.com/expo/expo-go-releases/releases/tag/Expo-Go-58.0.6
adb install -r Expo-Go-58.0.6.apk
adb reverse tcp:8081 tcp:8081
npx expo start --go --clear --localhost
adb shell am start -a android.intent.action.VIEW -d exp://127.0.0.1:8081 host.exp.exponent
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
