<div align="center">

<img src="./Semana%208/public/branding/fitpress.svg" alt="Emblema oficial de FitPress" width="104" height="104" />

# ⚡ FitPress

### 💪 Entrena con intención. Progresa con claridad.

**«Supera tu propia versión».**

Un espacio personal para explorar entrenamientos, organizar tu semana y seguir tus avances con una experiencia de rendimiento dinámica, elegante y adaptable.

![React](https://img.shields.io/badge/React-19-36E6CE?style=flat-square&logo=react&logoColor=080F13)
![JavaScript](https://img.shields.io/badge/JavaScript-ESM-C7FF3A?style=flat-square&logo=javascript&logoColor=080F13)
![API](https://img.shields.io/badge/API-REST_%2B_GraphQL-17352E?style=flat-square)
![Vite](https://img.shields.io/badge/Vite-7-36E6CE?style=flat-square&logo=vite&logoColor=080F13)
![Jest](https://img.shields.io/badge/Jest-30-C7FF3A?style=flat-square&logo=jest&logoColor=080F13)
![RTL](https://img.shields.io/badge/React_Testing_Library-16-36E6CE?style=flat-square)
![MSW](https://img.shields.io/badge/MSW-2-FF9E44?style=flat-square)
![Cypress](https://img.shields.io/badge/Cypress-16.5.0-C7FF3A?style=flat-square&logo=cypress&logoColor=080F13)
![ESLint](https://img.shields.io/badge/ESLint-9-36E6CE?style=flat-square&logo=eslint&logoColor=080F13)
![Semana](https://img.shields.io/badge/Semana_8-QA_automatizada-17352E?style=flat-square)

</div>

---

## ⚡ Sobre FitPress

**FitPress** es una aplicación académica ficticia desarrollada para **Desarrollo Frontend II (PFY2202) · Semana 8**. Utiliza **HTML, CSS, JavaScript y React 19**, con Vite y un servidor Node local que ofrece una **API REST mock** para el catálogo y las operaciones del plan, y una **API GraphQL mock** para el detalle de cada entrenamiento.

El recorrido conecta cinco vistas —Inicio, Catálogo, Detalle, Mi plan y Progreso— en un cockpit de rendimiento inspirado en **Kinetic Aura**. La identidad combina negro, petróleo, verde volt, turquesa, superficies glass, fotografías deportivas y ondas cinéticas. La revisión integral conserva el diseño aprobado, refina la validación defensiva, la caché, los componentes, el CSS y la infraestructura de pruebas.

> **Aviso académico:** rutinas, calorías y sugerencias de alimentación son orientativas y de demostración. No existe asesoramiento médico personalizado, seguimiento biométrico, cuenta de usuario ni almacenamiento remoto del plan. Las calorías son estimaciones del catálogo, no mediciones físicas.

### ✨ Funcionalidades

| Experiencia | Implementación |
| :--- | :--- |
| 🏋️ **Catálogo** | 12 entrenamientos REST: tres por categoría de Fuerza, Cardio, Flexibilidad y HIIT |
| 🔎 **Exploración** | Búsqueda insensible a mayúsculas y acentos; filtros de categoría y nivel |
| 📋 **Detalle** | GraphQL con ejercicios, repeticiones, duración, calorías, descripción, beneficios, músculos y nutrición orientativa |
| 🗓️ **Mi plan** | Registro por fecha, calendario semanal, reprogramación, finalización, reversión y eliminación |
| 💾 **Persistencia** | Plan en `localStorage`, conservado entre recargas; un registro por identificador de entrenamiento |
| 📈 **Progreso** | Períodos de 7, 30 y 90 días, calorías estimadas, minutos, cumplimiento, racha y gráficos con tabla accesible |
| 🌊 **Identidad visual** | Kinetic Waves, Kinetic Shift, controles integrados y fotografías completas en PC, tablet y móvil |
| 🛡️ **Resiliencia** | Validaciones de respuestas, errores recuperables, caché temporal y solicitudes deduplicadas |

## 🗂️ Estructura y versionado

Esta documentación corresponde exclusivamente a Semana 8. El README principal y `.gitignore` se encuentran en la raíz del repositorio; la aplicación, el servidor mock, las pruebas y las evidencias de la semana están dentro de [`Semana 8/`](./Semana%208/). No se presupone un despliegue público.

```text
FitPress/
├── README.md                    # Presentación y resultados QA actualizables
├── .gitignore                   # Archivos generados y variables de entorno
└── Semana 8/
    ├── .editorconfig                # Convenciones de formato
    ├── public/
    │   ├── branding/fitpress.svg    # Emblema y favicon
    │   └── images/                  # Fotografías hero y entrenamientos
    ├── shared/
    │   ├── workouts.js              # Catálogo y datos de detalle
    │   ├── dates.js                 # Fechas civiles y formatos compartidos
    │   ├── validation.js            # Contratos de lectura y persistencia
    │   └── plan-contract.js         # Escrituras canónicas del mock
    ├── server/mock-api.mjs          # REST + GraphQL mock local
    ├── src/
    │   ├── components/
    │   │   ├── ui/                  # Controles, tarjetas y estados de recurso
    │   │   ├── charts/              # Gráfico y mapa muscular
    │   │   ├── effects/             # Ondas cinéticas
    │   │   └── layout/              # Navegación y estructura
    │   ├── features/
    │   │   ├── dashboard/           # Inicio y próximo entrenamiento
    │   │   ├── workouts/            # Catálogo, detalle, tarjetas y etiquetas
    │   │   ├── planner/             # Calendario y sesiones individuales
    │   │   └── progress/            # Indicadores y distribución por categoría
    │   ├── hooks/                   # Consultas, plan y controles desplegables
    │   ├── lib/                     # API, caché, persistencia y métricas
    │   ├── styles/                  # Tokens, base, layout y efectos
    │   │   ├── components/          # Estilos de componentes reutilizables
    │   │   ├── views/               # Composición de cada vista
    │   │   └── responsive/          # Ajustes responsivos en orden de cascada
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── styles.css               # Orden explícito de importaciones CSS
    ├── tests/
    │   ├── unit/                    # Dominio, fechas, métricas y caché
    │   ├── components/              # Componentes aislados
    │   ├── integration/             # API y hooks con MSW
    │   ├── flows/                   # Recorridos React con RTL
    │   ├── http/                    # Contratos, regresión HTTP y validador PNG
    │   └── support/                 # Entorno Jest y ciclo de vida MSW
    ├── cypress/
    │   ├── e2e/functional/          # Diez escenarios funcionales
    │   ├── e2e/responsive/          # Tres escenarios multidispositivo
    │   └── support/                 # Flujos y matriz de capturas
    ├── scripts/
    │   ├── dev.mjs                  # Inicio conjunto de frontend y mock
    │   ├── check-e2e.mjs            # Orquestación Cypress y evidencias
    │   ├── check-qa.mjs             # Auditoría integral
    │   └── qa/                      # PNG, organización, portabilidad y README
    ├── evidencias/                  # Registros generados por QA (tras ejecutar)
    ├── coverage/                    # Informe navegable de cobertura (generado)
    ├── cypress.config.js
    ├── eslint.config.js
    ├── jest.config.cjs
    ├── babel-jest.config.cjs
    ├── vite.config.js
    ├── index.html
    ├── package.json
    └── package-lock.json
```

## 🚀 Instalación y ejecución

**Requisitos:** el manifiesto declara Node.js 20.19 o superior para la aplicación; se recomienda Node 22 o 24 para la infraestructura Cypress. El entorno local de la entrega se verificó con Node 26.15.0, Cypress 16.5.0 y Firefox 162. Para E2E, Firefox debe estar instalado y los puertos locales **5173** y **4174** deben estar libres.

Desde la raíz del repositorio, en Fish:

```fish
cd 'Semana 8'
npm ci
npm run test:e2e:verify
# Si el binario de Cypress no está disponible:
# npm run test:e2e:install
# npm run test:e2e:verify
npm run dev
```

Abre **http://127.0.0.1:5173/**. Detén los procesos con `Ctrl+C` antes de iniciar `npm run qa`. No es necesario instalar dependencias de nuevo en cada revisión si el lockfile permanece igual. Si npm bloquea scripts de instalación, revisa las dependencias individualmente; no se recomienda autorizar todos indiscriminadamente.

El servidor mock escucha en `127.0.0.1:4174`; Vite dirige `/api` y `/graphql` a ese origen. Alternativamente, ejecuta `npm run mock` y `npm run dev:frontend` en dos terminales. No abras `index.html` directamente.

## 🔗 APIs REST y GraphQL mock

| Método y endpoint | Función |
| :--- | :--- |
| `GET /api/workouts` | Catálogo de 12 entrenamientos: ID, título, duración, categoría, nivel e imagen |
| `POST /graphql` | Consulta del detalle mediante la operación `WorkoutDetail` |
| `POST /api/plan` | Valida ID y fecha opcional; devuelve el registro canónico |
| `PATCH /api/plan/:id` | Confirma el estado de finalización y, si corresponde, la reprogramación |
| `DELETE /api/plan/:id` | Confirma la eliminación del identificador |

Ejemplo de consulta:

```graphql
query WorkoutDetail($id: ID!) {
  workout(id: $id) {
    id
    title
    duration
    category
    calories
    level
    image
    detailImage
    description
    benefits
    muscles
    nutritionTip { title advice }
    exercises { name reps }
  }
}
```

El cliente envía `operationName: "WorkoutDetail"`, `query` y `variables: {"id":"strength-total"}`. Es un mock académico de operación específica, no un motor GraphQL general ni un servicio externo. Las escrituras usan el catálogo canónico del servidor y no almacenan planes de otros usuarios. Las validaciones de `shared/validation.js` rechazan identificadores duplicados, respuestas malformadas, cantidades inválidas, listas no textuales y rutas de imágenes fuera del contrato local.

## 🧭 Navegación y seguimiento

| Vista | Experiencia |
| :--- | :--- |
| **Inicio** | Resumen semanal, tiempo activo, racha, próxima rutina y motivación |
| **Catálogo** | Búsqueda y filtros combinados sobre los datos ya cargados |
| **Detalle** | Ejercicios, descripción, beneficios, músculos, nutrición y selector de fecha |
| **Mi plan** | Semana de lunes a domingo, sesiones por día y edición de registros |
| **Progreso** | Indicadores, evolución, distribución y logros del plan actual |

La navegación se gestiona con estado React en `App.jsx`, sin React Router ni rutas independientes. Al cambiar de vista se gestiona el foco y el desplazamiento. La selección de fecha respeta el calendario civil local, evitando desplazamientos por UTC.

### 🗓️ Plan personal y privacidad

1. Explora el catálogo y abre una rutina.
2. Selecciona una fecha y registra el entrenamiento; el servidor confirma la operación.
3. En Mi plan, reprograma, completa, revierte o elimina la sesión.
4. Consulta los indicadores calculados con los registros vigentes.

La clave `fitpress.plan.v1` conserva el plan en `localStorage`. Se mantienen los registros legados válidos sin inventar fechas o calorías; los registros corruptos se descartan de la lectura. El guardado se realiza después de la confirmación HTTP. Un rechazo del servidor conserva el plan anterior y ofrece reintento. Si falla el almacenamiento, la interfaz advierte que los cambios podrían perderse al recargar.

Hay un registro por ID de rutina; no se implementa un historial independiente e inmutable de repeticiones. Revertir o eliminar una sesión cambia las estadísticas. Borrar el almacenamiento del navegador borra el plan; limpiar las cachés de herramientas no lo elimina.

## 🛡️ Errores, carga, caché y eficiencia

| Recurso | Política |
| :--- | :--- |
| Catálogo REST | Caché de lectura en memoria, TTL de 5 minutos |
| Detalle GraphQL | Clave independiente por ID; TTL de 5 minutos |
| Consultas concurrentes | Comparten una promesa pendiente por clave |
| Límite | 32 entradas válidas en memoria; elimina la más antigua al superar el límite |
| Reintento | Omite la entrada resuelta en caché; comparte una consulta idéntica ya en curso |
| Errores o datos inválidos | No se almacenan en caché |
| Escrituras | POST, PATCH y DELETE siempre se confirman por HTTP |
| Timeout | 10 segundos con AbortController |

La vigencia se verifica cuando se solicita el recurso; no hay sondeo periódico ni service worker. El catálogo se precarga y se mantiene en el estado de la aplicación durante la sesión. `queryCache.js` encapsula el caché y `useResourceState.js` descarta resultados de efectos desmontados. El caché se vacía al recargar; las pruebas lo aíslan entre casos.

### 🧹 Cachés de herramientas

- Vite: `node_modules/.vite/`; excluido junto con las dependencias.
- Jest: directorio temporal `fitpress-jest-*`, con clave basada en la configuración Babel. `npm test -- --no-cache` permite comprobar la suite sin transformaciones guardadas.
- Cypress y npm: cachés gestionadas por sus propias herramientas fuera del proyecto. No se empaquetan ni se borran indiscriminadamente.

## 📱 Presentación responsive

Una única aplicación React, sin duplicar vistas por dispositivo. El CSS se separa en componentes, vistas y ajustes responsivos, manteniendo la cascada explícita de `src/styles.css`. Los breakpoints principales son móvil hasta 680 px, tablet de 681 a 1199 px y escritorio desde 1200 px, con ajustes adicionales para pantallas compactas. Los controles de fecha y dificultad crecen dentro de su contenedor, conservan el foco y permiten Escape. Las animaciones respetan `prefers-reduced-motion`.

| Presentación E2E | Viewport | Capturas programadas |
| :--- | :--- | ---: |
| Escritorio | 1440 × 900 | 5 |
| Tablet | 820 × 1180 | 5 |
| Móvil | 390 × 844 | 5 |

Las dimensiones son emuladas en un navegador real; no equivalen a pruebas de hardware físico. Las capturas corresponden al viewport, no necesariamente a toda la altura de la página. Las pruebas funcionales verifican también el contenido inferior, los controles y el gráfico accesible.

## 🧪 Pruebas y compilación

| Herramienta | Responsabilidad |
| :--- | :--- |
| **Node Test Runner** | Regresión HTTP real, errores y timeout; pruebas del verificador de evidencias |
| **Jest 30** | Lógica de dominio, caché, componentes, casos límite y cobertura |
| **React Testing Library 16** | Interacciones, navegación, calendario, recuperación, gráficos y persistencia |
| **MSW 2** | REST y GraphQL interceptados con fixtures canónicos y errores controlados |
| **jsdom + Babel** | Entorno DOM y transformación JSX/ESM |
| **Istanbul** | Cobertura de `src/` y `shared/`, terminal, LCOV, JSON y un único informe HTML |
| **ESLint 9** | Análisis de JavaScript, JSX, hooks, servidor y pruebas con cero advertencias permitidas |
| **Cypress 16.5.0** | Flujos de extremo a extremo y matriz de pantallas sobre servidor local |

```fish
# Ejecución por responsabilidad, sin servidor activo:
npm run test:unit
npm run test:components
npm run test:msw
npm run test:flows
npm run test:integration
npm run test:http
npm run test:evidence
npm run test:coverage
npm run lint
npm run build

# Cypress inicia y detiene sus propios procesos:
npm run test:e2e

# Auditoría completa; usar con los puertos 4174 y 5173 libres:
npm run qa
```

`qa` conserva registros independientes, solapa el timeout HTTP real con ESLint, Jest y build, y ejecuta Cypress después de esos procesos. La auditoría devuelve error si alguna etapa falla; el bloque de resultados de este README se actualiza automáticamente a partir de la ejecución. `npm run check` ejecuta lint, Jest con cobertura y build. `npm run test:e2e:open` abre Cypress interactivo; inicia antes `npm run dev` en otra terminal.

### 🎬 Pruebas E2E con Cypress

| Escenario | Validación |
| :--- | :--- |
| 01 · Catálogo | Búsqueda, categoría, nivel y recuperación del estado vacío |
| 02 · Detalle | Respuesta GraphQL, ejercicios, pestañas, músculos y nutrición |
| 03 · Registro | Selección de fecha, POST y aparición de la sesión en el día correcto |
| 04 · Seguimiento | PATCH, reprogramación, recarga, reversión y DELETE |
| 05 · Recuperación | Rechazo 503 inducido, conservación del plan y reintento |
| 06 · Métricas | 730 kcal, 75 minutos, dos sesiones, distribución y gráfico |
| 07 · Duplicados | Prevención de registros duplicados incluso después de recargar |
| 08 · Teclado | Foco, navegación, apertura y cierre mediante Escape |
| 09 · Responsive | Tres escenarios: PC, tablet y móvil, cinco vistas cada uno |
| 10 · Calendario | Cruce de semanas y meses sin perder la fecha |
| 11 · Caché | Regreso al detalle validado sin repetir la consulta GraphQL |

Los escenarios están distribuidos en `cypress/e2e/functional/workouts.cy.js` y `cypress/e2e/responsive/viewports.cy.js`. Se ejecutan aislados, sin reintentos automáticos. `cy.intercept()` observa las solicitudes reales; solo el rechazo controlado sustituye intencionalmente una respuesta. La regresión HTTP independiente conserva un timeout real de diez segundos. Los tres casos de PNG emplean imágenes sintéticas únicamente para comprobar el validador, nunca como evidencias visuales de la aplicación.

<!-- QA:START -->
**Última ejecución registrada:** 13-12-2026, 9:41:43 p. m. (America/Santiago) · Node v26.15.0 · linux.

| Comprobación | Resultado |
| :--- | :--- |
| Integraciones | ✅ 27/27 comprobaciones |
| Regresión HTTP y validador de evidencias | ✅ 34/34 pruebas (31 HTTP y 3 del validador) |
| Jest, RTL y MSW | ✅ 144/144 pruebas · 9 suites |
| ESLint | ✅ 0 errores y 0 advertencias |
| Build | ✅ Compilación de producción exitosa |
| Cypress | ✅ 13/13 pruebas |
| Capturas | ✅ 15/15 capturas válidas de esta ejecución |
| npm audit | ✅ 0 vulnerabilidades reportadas |
| Total de comprobaciones | **218/218 aprobadas** |
| Auditoría integral | **✅ Aprobada · 7/7 etapas** |

### 💚 Cobertura de código

| Métrica | Elementos cubiertos | Resultado | Umbral automático |
| :--- | ---: | ---: | ---: |
| Sentencias | 470/477 | **98,53 %** | 95 % |
| Ramas | 451/459 | **98,25 %** | 90 % |
| Funciones | 190/194 | **97,93 %** | 95 % |
| Líneas | 382/387 | **98,70 %** | 95 % |

Los registros corresponden a esta ejecución. Los resultados de revisiones anteriores no se contabilizan como nuevas pruebas. Si una etapa no se ejecutó, la auditoría completa no se considera aprobada.
<!-- QA:END -->

La cobertura se calcula sobre `src/` y `shared/`, sin excluir componentes para inflar métricas. Los umbrales de 95 % de sentencias, funciones y líneas, y 90 % de ramas son objetivos internos. La cobertura no garantiza ausencia absoluta de errores. Los tres indicadores exigidos por la actividad superan el 70 % mínimo de las instrucciones y el 90 % indicado para el nivel máximo de la pauta.

### 🧹 Calidad y mantenibilidad

- Contratos de datos compartidos; validación de tipos, fechas, cantidades, imágenes y unicidad.
- Componentes `WorkoutCard`, `MuscleTags`, `ScheduledWorkout`, `ProgressMetrics` y `CategoryDistribution` separados por responsabilidad.
- Hook `useDisclosure` reutilizado para los controles desplegables y retorno de foco.
- Actualización del plan en un recorrido, selección lineal de próxima sesión, fechas y formato de racha centralizados.
- CSS reorganizado por capas; eliminación de tres selectores sin uso y tres declaraciones redundantes, conservando el orden de las reglas restantes.
- Formato de código y comentarios técnicos revisados; no se incorporan dependencias adicionales.
- Caché independiente del almacenamiento persistente; aislamiento de datos y pruebas.
- ESLint y cobertura con umbrales estrictos. npm audit indica el resultado de su ejecución, no una garantía permanente de seguridad.

## 📸 Evidencias y registros

La entrega contiene las quince capturas y los registros de la auditoría aprobada del 13 de diciembre de 2026 (hora de Chile). Al ejecutar `npm run qa`, las evidencias se regeneran desde cero; no se reutilizan capturas anteriores como resultados nuevos.

| Vista | PC | Tablet | Móvil |
| :--- | :--- | :--- | :--- |
| Inicio | [PNG](./Semana%208/evidencias/e2e/screenshots/pc/01-inicio.png) | [PNG](./Semana%208/evidencias/e2e/screenshots/tablet/01-inicio.png) | [PNG](./Semana%208/evidencias/e2e/screenshots/movil/01-inicio.png) |
| Catálogo | [PNG](./Semana%208/evidencias/e2e/screenshots/pc/02-catalogo.png) | [PNG](./Semana%208/evidencias/e2e/screenshots/tablet/02-catalogo.png) | [PNG](./Semana%208/evidencias/e2e/screenshots/movil/02-catalogo.png) |
| Detalle | [PNG](./Semana%208/evidencias/e2e/screenshots/pc/03-detalle.png) | [PNG](./Semana%208/evidencias/e2e/screenshots/tablet/03-detalle.png) | [PNG](./Semana%208/evidencias/e2e/screenshots/movil/03-detalle.png) |
| Mi plan | [PNG](./Semana%208/evidencias/e2e/screenshots/pc/04-plan.png) | [PNG](./Semana%208/evidencias/e2e/screenshots/tablet/04-plan.png) | [PNG](./Semana%208/evidencias/e2e/screenshots/movil/04-plan.png) |
| Progreso | [PNG](./Semana%208/evidencias/e2e/screenshots/pc/05-progreso.png) | [PNG](./Semana%208/evidencias/e2e/screenshots/tablet/05-progreso.png) | [PNG](./Semana%208/evidencias/e2e/screenshots/movil/05-progreso.png) |

El validador comprueba firma PNG, integridad de chunks mediante CRC, datos de píxeles, dimensiones, nombres, faltantes y archivos inesperados. Calcula SHA-256 del archivo y de los píxeles decodificados para detectar duplicaciones incluso con distinta compresión. Las capturas válidas se organizan por dispositivo. Los diagnósticos de fallo se conservan durante la ejecución fallida y no cuentan como evidencias aprobadas.

| Registro | Archivo generado |
| :--- | :--- |
| Resumen integral | [JSON](./Semana%208/evidencias/qa/summary.json) |
| Contratos e integración | [LOG](./Semana%208/evidencias/qa/01-integraciones.log) |
| Regresión y validador | [LOG](./Semana%208/evidencias/qa/02-regresion-http.log) |
| ESLint | [LOG](./Semana%208/evidencias/qa/03-eslint.log) |
| Jest y cobertura | [LOG](./Semana%208/evidencias/qa/04-jest-cobertura.log) · [JSON](./Semana%208/evidencias/qa/jest-results.json) |
| Build | [LOG](./Semana%208/evidencias/qa/05-build.log) |
| Cypress | [LOG](./Semana%208/evidencias/qa/06-cypress.log) · [Detalle JSON](./Semana%208/evidencias/e2e/results.json) |
| Seguridad npm | [LOG](./Semana%208/evidencias/qa/07-audit.log) |
| Matriz de evidencias y hashes | [JSON](./Semana%208/evidencias/e2e/summary.json) |
| Servidores de prueba | [LOG](./Semana%208/evidencias/e2e/server.log) |
| Cobertura | [HTML](./Semana%208/coverage/lcov-report/index.html) · [JSON](./Semana%208/coverage/coverage-summary.json) · [LCOV](./Semana%208/coverage/lcov.info) |

Los informes detallados se guardan una sola vez; los resúmenes contienen indicadores y no replican las listas completas de pruebas Cypress. En los archivos de registro se normalizan rutas locales para la entrega, sin alterar el resultado de pruebas. Los enlaces apuntan a los resultados incluidos en el ZIP académico. La cobertura navegable se abre localmente tras extraer el ZIP; GitHub muestra el código HTML como archivo, no como sitio publicado.

Para abrir el informe, desde `Semana 8/`:

```fish
xdg-open "$PWD/coverage/lcov-report/index.html"
```

## 🌐 Publicación y entrega

La entrega incluye únicamente el trabajo de Semana 8. Para el repositorio de GitHub, las instrucciones solicitan la convención `fitness-nombre-apellido-siglaCurso` (sigla PFY2202); FitPress conserva su nombre como aplicación. La URL del repositorio debe compartirse con el docente una vez publicado. No se afirma que exista un sitio público operativo. GitHub Pages solo sirve archivos estáticos: el servidor Node mock requiere ejecutarse por separado y un despliegue público necesitaría configurar explícitamente el origen API y las rutas de recursos. El flujo académico está diseñado y validado localmente con Vite y el proxy. Se excluyen del ZIP limpio `node_modules/`, `.git/`, `dist/`, cachés y archivos de entorno; se conservan los fuentes, lockfile, evidencias aprobadas y un único informe HTML de cobertura con sus registros JSON y LCOV. `coverage/` se ignora por defecto en Git; para conservar los enlaces de la entrega, se añade explícitamente el informe verificado de Semana 8 al commit académico.

## 🎯 Correspondencia con los objetivos técnicos

| Área | Evidencia del proyecto |
| :--- | :--- |
| **Frontend React** | `src/App.jsx`, cinco vistas, HTML, CSS y JavaScript |
| **REST** | `server/mock-api.mjs`, `src/lib/api.js` y catálogo |
| **GraphQL** | Operación `WorkoutDetail`, vista de detalle y MSW |
| **Registro y seguimiento** | `usePlan.js`, `plan.js`, calendario, estados y progreso |
| **Jest** | `tests/unit/`, `tests/components/`, `jest.config.cjs` |
| **RTL y MSW** | `tests/flows/`, `tests/integration/`, `tests/support/msw/` |
| **Cobertura** | Informes Istanbul y umbrales automáticos |
| **ESLint** | `eslint.config.js`, `npm run lint` |
| **Cypress E2E** | Dos specs, trece casos programados, matriz de capturas |
| **Calidad y optimización** | Contratos, caché, modularización, CSS y QA automático |

La correspondencia describe la implementación técnica y no supone una calificación docente.

| Criterio de la pauta sumativa | Puntaje máximo | Evidencia disponible |
| :--- | ---: | :--- |
| Construcción y funcionamiento del frontend | 20 | Cinco vistas, catálogo REST, detalle GraphQL, registro y seguimiento del plan |
| Implementación y utilización de Jest | 10 | 144 pruebas aprobadas en nueve suites |
| Implementación y utilización de RTL | 10 | Interacciones y flujos complejos de navegación, registro, seguimiento y recuperación |
| Pruebas unitarias y cobertura | 25 | 98,53 % sentencias, 97,93 % funciones, 98,70 % líneas; suites organizadas por responsabilidad |
| Implementación y utilización de Cypress | 10 | Configuración E2E y ejecución real en Firefox |
| Creación de pruebas E2E | 25 | 13 escenarios aprobados, frente al mínimo de cuatro |
| **Total de la pauta** | **100** | **Evidencia técnica disponible en los seis criterios** |

Los resultados documentados corresponden a la ejecución registrada; la calificación definitiva depende del docente.

## ✅ Checklist de Semana 8

- [x] Catálogo REST, detalle GraphQL y planificador.
- [x] Registro, calendario, edición, persistencia y métricas.
- [x] Controles accesibles y diseño responsive verificado en PC, tablet y móvil.
- [x] Validación defensiva, caché de lecturas y modularización.
- [x] Pruebas unitarias, RTL, MSW y regresión HTTP.
- [x] ESLint, cobertura y compilación integradas en QA.
- [x] Cypress funcional y responsive configurado, con regresión de caché añadida.
- [x] Verificador de evidencias y README actualizable desde QA.
- [x] Auditoría integral aprobada: 7/7 etapas y 218/218 comprobaciones.
- [x] Cobertura superior al 90 % en los cuatro indicadores y 0 vulnerabilidades reportadas.
- [x] Quince capturas verificadas: dimensiones, integridad y ausencia de duplicados.
- [x] ZIP académico limpio con documentación, evidencias y cobertura.
- [ ] Publicación del repositorio en GitHub y entrega de la URL al docente.

---

<div align="center">

### ⚡ F I T P R E S S 💪

*Cada avance cuenta.*

**Desarrollo Frontend II · PFY2202 · Semana 8**

**100 % experiencia de demostración.**

</div>
