# Nemi

**Nemi** es una aplicación personal multiplataforma desarrollada con **React Native**, **Expo** y **TypeScript**, enfocada en la **usabilidad**, la **contabilidad mental gamificada** y la gestión integral de **hábitos, metas 8×8 y finanzas personales** de forma 100% local.

---

## Características Principales

### 1. Pantalla Hoy (`index.tsx`)

- **Seguimiento diario de pasos:** Barra de progreso con meta diaria configurable y sistema de recompensa gamificada (ej. desbloquear el café del día siguiente).
- **Sincronización con Health Connect (Android):** Lectura de pasos, sesiones de ejercicio, calorías quemadas, peso y sueño directamente desde el dispositivo.
- **Listas desplegables inteligentes:**
  - _Para hoy:_ Submetas diarias y semanales activas para el día actual.
  - _Pendientes del mes:_ Tareas fijas tipo _to-do_ desde el 1.° de cada mes hasta que se marquen.
  - _Pendientes del año:_ Tareas anuales fijas desde el 1.° de enero.
- **Gasto rápido (FAB):** Botón flotante para registrar gastos en segundos sin salir de la pantalla principal.
- **Resumen rápido de metas 8×8.**

### 2. Metas 8×8 (`metas.tsx`)

- Estructura basada en **metas primarias** (hasta 8) y **submetas** (hasta 8 por meta).
- **Frecuencias flexibles:**
  - `daily`: Todos los días.
  - `weekly`: Selector personalizado de días de la semana (`daysOfWeek`).
  - `monthly`: Recurrencia mensual.
  - `yearly`: Recurrencia anual.
- **Cálculo automático del objetivo (`target`)** basado en el rango de fechas (`startDate` y `endDate`).

### 3. Finanzas Personales (`finanzas.tsx`)

- **Resumen mensual:** KPIs de ingresos, gastos, ahorro y saldo libre.
- **Cuentas de ahorro e inversión:** Soporte para rendimiento anual estimado y topes de saldo (`capAmount`), ideal para cuentas como Nu, CETES o GBM.
- **Categorías personalizables:** Creación, eliminación y activación/desactivación de categorías por tipo (`expense`, `income`, `saving`).
- **Historial mensual de movimientos.**

### 4. Configuración (`config.tsx`)

- Selector de idioma persistente (**Español / Inglés**).
- Gestión completa (CRUD) de meta diaria de pasos, metas primarias, submetas, cuentas de ahorro y categorías de finanzas.

---

## Stack Tecnológico y Arquitectura

- **Framework:** React Native + Expo (`expo-router` para navegación por pestañas).
- **Lenguaje:** TypeScript.
- **Estado Global y Persistencia:** [Zustand](https://github.com/pmndrs/zustand) con middleware `persist` y `@react-native-async-storage/async-storage` (100% local/offline).
  - `useNemiStore`: Metas, submetas, pasos diarios y lógica de progreso.
  - `useFinanceStore`: Movimientos, categorías y cuentas de ahorro/inversión.
  - `useI18nStore`: Idioma seleccionado (`es` / `en`).
- **Estilos:** Separados por dominio en `src/styles/` con tokens globales (`theme.ts`) y utilidades reutilizables (`common.ts`).
- **Salud (Android):** `react-native-health-connect` con carga diferida (_lazy `require`_) para evitar bloqueos en Expo Go y soporte completo en compilaciones nativas.
- **Iconos:** `lucide-react-native`.

---

## Estructura de Archivos Importante

```text
src/
├── app/
│   ├── _layout.tsx          # Configuración de pestañas (Tabs) y navegación
│   ├── index.tsx            # Pantalla Hoy (Pasos, pendientes, FAB de gasto rápido)
│   ├── metas.tsx            # Vista detallada de Metas 8×8
│   ├── finanzas.tsx         # Resumen mensual, cuentas y movimientos
│   └── config.tsx           # Configuración, idioma y CRUD de metas/finanzas
├── i18n/
│   └── index.ts             # Diccionario ES/EN y hook useT()
├── services/
│   └── healthConnect.ts     # Integración con Health Connect (pasos, sueño, ejercicio, peso, calorías)
├── store/
│   ├── useNemiStore.ts      # Estado de metas, submetas y pasos
│   └── useFinanceStore.ts   # Estado de finanzas, cuentas y categorías
├── styles/
│   ├── theme.ts             # Colores, radios y tokens globales
│   ├── common.ts            # Estilos compartidos (cards, modales, inputs, botones)
│   ├── hoy.ts               # Estilos específicos de Hoy
│   ├── metas.ts             # Estilos específicos de Metas
│   ├── finanzas.ts          # Estilos específicos de Finanzas
│   └── config.ts            # Estilos específicos de Configuración
└── types/
    ├── goals.ts             # Tipos PrimaryGoal, SubGoal, SubGoalFrequency
    └── finance.ts           # Tipos TransactionType, categorías y cuentas
```

---

## Comandos de Ejecución y Compilación

### 1. Instalar dependencias

```bash
npm install
```

### 2. Iniciar en modo desarrollo (Expo Go)

Para probar cambios de UI y lógica rápidamente sin módulos nativos de salud:

```bash
npx expo start
```

### 3. Iniciar con Development Client (con Health Connect)

Si ya tienes el APK de desarrollo instalado en tu teléfono:

```bash
npx expo start --dev-client
```

### 4. Compilar en local (requiere Android Studio / SDK)

```bash
npx expo prebuild --platform android
npx expo run:android
```

### 5. Compilar en la nube con EAS Build

- **APK de desarrollo** (para depurar en vivo con Health Connect):

  ```bash
  eas build --profile development --platform android
  ```

- **APK independiente (`preview`)** (para instalar y usar en tu teléfono sin la PC):
  ```bash
  eas build --profile preview --platform android
  ```

---

## Siguientes Pasos (Roadmap)

### 1. Sincronización Online y Perfil de Usuario

- Integrar un backend/BaaS (ej. **Supabase** o **Firebase**) para autenticación (correo/Google/Apple) y respaldo en la nube.
- Implementar un **perfil de usuario** con preferencias, racha global y sincronización entre múltiples dispositivos.
- Mantener el enfoque _offline-first_ (escribir en AsyncStorage y sincronizar en segundo plano).

### 2. Refinar Estilos y Experiencia Visual

- Terminar de migrar todos los estilos en línea (como los modales de _Gasto rápido_ en `index.tsx`) a `src/styles/common.ts` y `src/styles/hoy.ts`.
- Implementar soporte para **Modo Oscuro** aprovechando los tokens en `src/styles/theme.ts`.
- Mejorar espaciados, jerarquía visual y estados vacíos en pantallas pequeñas.

### 3. Despliegue en iOS

- Configurar `ios.bundleIdentifier` y permisos de salud en `app.json` (`NSHealthShareUsageDescription`).
- Crear un servicio equivalente a Health Connect usando **Apple HealthKit** (ej. `react-native-health` o `@kingstinct/react-native-healthkit`) para leer pasos y actividad en iPhone.
- Compilar mediante EAS Build:
  ```bash
  eas build --profile preview --platform ios
  ```
- _(Requiere cuenta de Apple Developer para instalación en dispositivos físicos o TestFlight)._
