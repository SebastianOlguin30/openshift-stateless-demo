# OpenShift Stateless Demo (Demo 1 — Node.js & SOLID)

Prototipo web modular **Stateless (`v2.0.0`)** desarrollado en **Node.js + Express** para el *Laboratorio Portable de Demostraciones Técnicas y Capacitación Comercial* de la Unidad Focus (**Grupo Datco Chile**) sobre **Red Hat OpenShift Local (CRC)**.

Permite demostrar en vivo el despliegue ágil desde Git (Source-to-Image), el balanceo de carga multi-réplica mediante HAProxy Router (identificando el `hostname` real del Pod) y un **Evaluador de Madurez Cloud-Native** orientado a sesiones comerciales de preventa.

---

## Arquitectura Modular y Principios SOLID

```text
openshift-stateless-demo/
├── public/
│   ├── index.html                  # Interfaz corporativa conectada vía fetch() a la API
│   └── styles.css                  # Hoja de estilos corporativa Red Hat
├── src/
│   ├── config/appConfig.js         # Configuración desacoplada por variables de entorno
│   ├── domain/assessmentModels.js  # Validación y modelos de dominio (sin dependencia HTTP)
│   ├── interfaces/contracts.js     # Contratos abstractos: IRuntimeProvider, IScoringRule (ISP)
│   ├── providers/osRuntimeProvider.js # Lectura real del entorno/Pod (LSP)
│   ├── services/
│   │   ├── telemetryService.js     # Lógica de estado del contenedor (SRP + DIP)
│   │   ├── scoringRules.js         # Reglas de madurez extensibles (OCP)
│   │   └── assessmentService.js    # Orquestador del evaluador Cloud-Native (OCP + DIP)
│   ├── controllers/apiController.js# Traducción HTTP <-> Servicios (SRP)
│   ├── routes/apiRoutes.js         # Definición de rutas /api/v1/*
│   ├── app.js                      # Composition Root (Inyección de Dependencias)
│   └── server.js                   # Arranque HTTP en 0.0.0.0:8080
├── tests/                          # Pruebas unitarias nativas (node:test)
└── .github/workflows/ci.yml        # Pipeline CI en GitHub Actions
```

---

## Documentación de la API REST

| Método | Endpoint | Descripción | Respuesta esperada |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Sonda de salud para *Readiness* y *Liveness Probes* de OpenShift. | `200 OK` `{ status: "UP", timestamp, pod }` |
| `GET` | `/api/v1/runtime-info` | Entrega telemetría en vivo del contenedor (`hostname`, memoria RSS, *uptime*, versión `v2.0.0`). | `200 OK` JSON de telemetría |
| `POST` | `/api/v1/readiness-score` | Evalúa el nivel de madurez Cloud-Native de un cliente (`Inicial`, `Intermedio`, `Avanzado`) y genera recomendaciones. | `200 OK` JSON con puntaje `0–100` / `400 Bad Request` si falla validación |

**Ejemplo de consulta `POST /api/v1/readiness-score`:**
```bash
curl -s -X POST http://localhost:8080/api/v1/readiness-score \
  -H "Content-Type: application/json" \
  -d '{"usesContainers":true,"automatedDeploy":false,"provisioningDays":4,"hasMonitoring":true}'
```

---

## Requisitos y Ejecución Local

* **Requisitos:** Node.js `>= 20.x` y `npm`.

```bash
# 1. Clonar repositorio e instalar dependencias
git clone [https://github.com/SebastianOlguin30/openshift-stateless-demo.git](https://github.com/SebastianOlguin30/openshift-stateless-demo.git)
cd openshift-stateless-demo
npm install

# 2. Ejecutar servidor local en http://localhost:8080
npm start

# 3. Ejecutar pruebas unitarias y reporte de cobertura nativo
npm test
node --test --experimental-test-coverage tests/*.test.js
```

---

## Despliegue en Red Hat OpenShift Local (CRC)

```bash
oc new-project demo-stateless
oc new-app nodejs~[https://github.com/SebastianOlguin30/openshift-stateless-demo.git](https://github.com/SebastianOlguin30/openshift-stateless-demo.git) --name=openshift-stateless-demo
oc expose service/openshift-stateless-demo

# Sondas de salud y escalado a 3 réplicas para demostrar balanceo de carga
oc set probe deployment/openshift-stateless-demo --readiness --get-url=http://:8080/api/v1/health --initial-delay-seconds=5
oc set probe deployment/openshift-stateless-demo --liveness --get-url=http://:8080/api/v1/health --initial-delay-seconds=15
oc scale deployment/openshift-stateless-demo --replicas=3
```

* **URL Local Offline:** `http://openshift-stateless-demo-demo-stateless.apps-crc.testing`
