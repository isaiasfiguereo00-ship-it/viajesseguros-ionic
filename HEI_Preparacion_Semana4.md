# HEI · Preparación Semana 4 — respuestas
Anderson De La Rosa Lebrón · ViajesSeguros

## 1. Instalación
```bash
npm install @capacitor/network @ionic/storage
npx cap sync
```
(Ya está agregado al `package.json` en la rama `ap4-conectividad`.)

## 2. getStatus() vs addListener()
- **`Network.getStatus()`** devuelve el estado **en ese momento**, una sola vez (`{ connected, connectionType }`). Sirve para saber cómo arranca la app.
- **`Network.addListener('networkStatusChange', cb)`** se queda **escuchando** y ejecuta `cb` cada vez que la red cambia (modo avión, se cae el WiFi, pasa a datos).
- Ejemplo modificado para mostrar "En linea" / "Sin conexion": ver `network.service.ts` (propiedad `texto`) y el banner `estado-red.component.ts`.

## 3. Offline-first
**Ventajas**
1. La app responde al instante: se guarda primero en el teléfono, sin esperar al servidor.
2. No se pierden datos cuando falla la señal; se sincronizan después.

**Desventaja**
- Es más complejo: hay que manejar la cola, los reintentos y los conflictos (dos cambios al mismo dato desde lugares distintos).

**¿En qué situación de MI app sería crítico que funcione sin internet?**
Cuando un pasajero va en un viaje por una zona sin cobertura (carretera, zona rural o túnel) y necesita ver o actualizar sus **contactos de confianza**, que son quienes reciben la alerta SOS. También para ver el historial de viajes con la placa y el nombre del chofer.

## 4. Reflexión: permisos en AndroidManifest.xml
Android aplica el principio de **mínimo privilegio**: una app no puede leer información del sistema ni de la red si no lo declara, así el usuario y la Play Store saben qué hace la app y se protege la privacidad (la información de red puede revelar a qué WiFi estás conectado, lo que permite deducir tu ubicación).

Permisos que necesita ViajesSeguros:
- `android.permission.INTERNET` → conectarse a la API.
- `android.permission.ACCESS_NETWORK_STATE` → saber si hay red y de qué tipo (lo usa `@capacitor/network`).
- `ACCESS_WIFI_STATE` → solo si se quisiera leer los datos del WiFi (SSID, señal); no hace falta para este módulo.
- Más adelante, para el GPS del viaje: `ACCESS_FINE_LOCATION` y `ACCESS_COARSE_LOCATION`.
