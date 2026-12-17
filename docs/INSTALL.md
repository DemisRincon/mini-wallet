# Instalación paso a paso

Guía para dejar listo el entorno y levantar Mini Wallet en local.
Tarda unos 5 minutos.

Por qué el proyecto usa bun: ver ADR-038 en `DECISIONS.md`.

## Qué necesitas

- **Node.js 24.15 o más nuevo.**
  Next.js, Jest y Playwright corren sobre Node.
- **bun 1.3.14.**
  Instala los paquetes y corre los scripts.
  Es la versión fijada en `package.json` (campo `packageManager`)
  y la que usa la CI.
- **git**, para clonar el repositorio.

No hace falta base de datos, Docker ni cuentas en servicios externos.

Requisitos de bun según su documentación oficial:

- Windows 10 versión 1809 o más nuevo.
- macOS 13 o más nuevo.
- Linux con kernel 5.6 o más nuevo (recomendado) y el paquete `unzip`.

## 1. Instalar Node.js

Descárgalo de https://nodejs.org (versión 24, "LTS").
Comprueba en una terminal nueva:

    node --version

Debe mostrar `v24.15.0` o un número mayor.

## 2. Instalar bun

Elige tu sistema. Todos los comandos instalan la versión exacta del
proyecto, 1.3.14.

### Windows (PowerShell)

    iex "& {$(irm https://bun.com/install.ps1)} -Version 1.3.14"

### macOS y Linux

En Linux, primero instala `unzip` si no lo tienes:

    sudo apt install unzip

Luego:

    curl -fsSL https://bun.com/install | bash -s "bun-v1.3.14"

### Alternativa con npm (cualquier sistema)

Si ya tienes Node y prefieres no usar el script de instalación:

    npm install -g bun@1.3.14

### Comprobar

Cierra la terminal y abre una nueva. Luego:

    bun --version

Debe mostrar `1.3.14`.

## 3. Levantar el proyecto

    git clone https://github.com/DemisRincon/mini-wallet.git
    cd mini-wallet
    bun install
    bun dev

Abre http://localhost:3000 y entra con una cuenta de prueba.
Las cuentas y la contraseña aparecen en la pantalla de login
y en el README.

`bun install` instala exactamente las versiones de `bun.lock`.
La CI usa `bun install --frozen-lockfile`, que falla si el lockfile
no coincide con `package.json`.

## 4. (Opcional) Build de producción

En producción la app no arranca con la clave pública de desarrollo,
así que hay que darle una clave propia.

macOS y Linux:

    bun run build
    SESSION_SECRET=$(node -e "console.log(crypto.randomBytes(32).toString('base64url'))") bun start

Windows (PowerShell):

    bun run build
    $env:SESSION_SECRET = node -e "console.log(crypto.randomBytes(32).toString('base64url'))"
    bun start

## 5. (Opcional) Pruebas

    bun run check       # lint, tipos, formato, pruebas unitarias y build
    bunx playwright install chromium
    bun run test:e2e    # pruebas de punta a punta en el navegador

## Problemas comunes

**"bun: command not found" o "bun no se reconoce".**
Cierra y abre la terminal. Si sigue igual, falta agregar bun al PATH.

- macOS y Linux: agrega estas dos líneas a `~/.bashrc` o `~/.zshrc`
  y luego corre `source ~/.bashrc` (o `~/.zshrc`):

      export BUN_INSTALL="$HOME/.bun"
      export PATH="$BUN_INSTALL/bin:$PATH"

- Windows: comprueba que el binario existe:

      & "$env:USERPROFILE\.bun\bin\bun" --version

  Si eso funciona, agrégalo al PATH del usuario y abre otra terminal:

      [System.Environment]::SetEnvironmentVariable("Path", [System.Environment]::GetEnvironmentVariable("Path", "User") + ";$env:USERPROFILE\.bun\bin", [System.EnvironmentVariableTarget]::User)

**Tengo otra versión de bun.**
Instala la 1.3.14 con el comando de tu sistema en el paso 2.
Otra versión 1.3.x suele funcionar, pero la CI usa la 1.3.14.

**El puerto 3000 está ocupado.**

    bun dev --port 3001

**Windows con Smart App Control bloquea un programa.**
En la máquina de desarrollo, bun, Next y Jest funcionan con
Smart App Control activado. Las pruebas E2E en WebKit no corren
en local; corren en la CI (ADR-030).

## Desinstalar bun

- macOS y Linux: `rm -rf ~/.bun`
- Windows: `powershell -c ~\.bun\uninstall.ps1`
- Si lo instalaste con npm: `npm uninstall -g bun`
