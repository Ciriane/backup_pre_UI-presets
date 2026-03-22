# Estructura técnica y arquitectura de una aplicación DIY guiada con verificación de compatibilidad y compras

## Resumen ejecutivo

La propuesta es una aplicación para guiar reparaciones/modificaciones DIY con un diferencial claro: **verificar compatibilidad y condiciones del usuario antes de recomendar piezas, herramientas o pasos**. La necesidad de esto no es teórica: en upgrades de PC la compatibilidad por generación es estricta (por ejemplo, DDR5 no funciona en placas DDR4/DDR3) citeturn3search2, y en bicicletas existen sistemas y estándares distintos (p. ej., pedalier roscado vs press-fit) que cambian herramientas y piezas compatibles citeturn5search1.

Para construir esta app de forma robusta, el documento propone una arquitectura modular con: (1) **captura estructurada del producto**, (2) **motor de compatibilidad (reglas + datos + evidencia)**, (3) **motor de guía (pasos con precondiciones, seguridad y “gating”)**, y (4) **capa de conectores** para Places/marketplaces con desacoplamiento para soportar cambios de APIs y restricciones (por ejemplo, Google Places Nearby Search (New) requiere field masks y usa POST citeturn1search0turn1search4; Shopify Storefront es solo GraphQL y POST a un único endpoint citeturn9view4; eBay Browse permite buscar por GTIN citeturn1search2 y exige usar `itemAffiliateWebUrl` para comisiones citeturn13search2turn13search1; Amazon PA‑API se depreca el 30‑abr‑2026 y se pide migrar a Creators API citeturn1search3turn2search11).

En gobernanza (especialmente si hay ML/IA opcional), se recomienda alinear controles a la lógica de **gestionar riesgo de IA de forma continua** (funciones GOVERN/MAP/MEASURE/MANAGE) citeturn12view0 y, para IA generativa, incorporar explícitamente **gobernanza, pruebas pre‑despliegue, procedencia (provenance) e incident disclosure** citeturn11view2turn11view1turn11view0. En seguridad y APIs, controles como autorización a nivel de objeto (BOLA), mitigación de consumo irrestricto de recursos y reducción de misconfiguración son prioridades reconocidas por OWASP citeturn8search0turn3search3turn8search1. En privacidad, aplicar minimización y principios RGPD (enfoque práctico y exigible en jurisdicciones UE/EEA o productos con usuarios allí) y alinear el diseño a “tratar solo lo necesario” citeturn4search1turn4search11turn9view2.

## Supuestos, propósito y alcance

**Supuestos no especificados (se señalan para que el diseño no “adivine”):**
- Plataforma objetivo: no especificada (móvil nativa, web, híbrida).
- Países/mercados objetivo: no especificado (impacta Places, marketplaces, impuestos, unidades, idioma y cumplimiento).
- Modelo de negocio: no especificado (suscripción, afiliación, marketplace, B2B).
- Política de contenido: no especificado (solo contenido propio vs contenido de terceros; comunidad abierta vs curada).
- Tolerancia de riesgo: no especificada (qué trabajos se bloquean vs se advierten).

**Propósito**  
Permitir que usuarios sin licencia (pero motivados) puedan **diagnosticar, planear y ejecutar** reparaciones/mods, con un flujo que obliga a: (a) identificar el objeto, (b) validar compatibilidad, y (c) ejecutar pasos con seguridad y checkpoints. Este enfoque coincide con estrategias prácticas tipo “definir problema → revisar manual → comprobar banalidades → revisar garantía” descritas en guías de reparación para público general. citeturn6search0

**Alcance funcional (MVP recomendado)**  
- Proyectos: crear proyecto, asociar “objeto”, estado (borrador/diagnóstico/pendiente de piezas/en curso/finalizado).
- Captura de producto: fabricante/modelo/identificadores (GTIN/MPN) y medidas relevantes.
- Compatibilidad: dictamen (compatible/incompatible/condicional/datos insuficientes) con explicación y campos faltantes.
- Compras: lista de piezas/herramientas + ofertas básicas (online) + tiendas cercanas (físico) con disclaimer de inventario.
- Incidentes: reportar “esto fue incorrecto / causó problema / falta de datos”, alineado con prácticas de disclosure y mejora continua sugeridas para sistemas con componentes generativos. citeturn11view2turn11view0

## Arquitectura y módulos principales

### Arquitectura de alto nivel

La arquitectura sugerida prioriza desacoplamiento por dominios (proyectos, compatibilidad, contenido/guías, comercio y conectores). Evita acoplar el core a proveedores específicos, porque:
- Places API (New) exige field masks y solo POST, y field masks ayudan a reducir costos/latencia al pedir solo campos necesarios. citeturn1search0turn1search4  
- Shopify Storefront es GraphQL-only y centraliza queries en un endpoint POST. citeturn9view4  
- eBay Browse permite búsqueda por GTIN y, para afiliación, obliga a usar `itemAffiliateWebUrl` y headers específicos para que aparezca. citeturn1search2turn13search6turn13search1  
- Amazon PA‑API se depreca en fecha cercana y requiere migración, por lo que el conector debe ser reemplazable. citeturn1search3turn2search11  

```mermaid
graph LR
  subgraph client["client"]
    mobile["mobile_app"]
    web["web_app"]
  end

  mobile --> api_gw["api_gateway"]
  web --> api_gw

  api_gw --> auth["auth_service (oauth/jwt)"]
  api_gw --> project_svc["project_service"]
  api_gw --> content_svc["content_service"]
  api_gw --> compat_svc["compatibility_service"]
  api_gw --> commerce_svc["commerce_service"]
  api_gw --> incident_svc["incident_service"]

  project_svc --> db_rel["relational_db (projects, users, runs)"]
  content_svc --> obj_store["object_storage (photos, manuals)"]
  content_svc --> vec_store["vector_store (retrieval)"]

  compat_svc --> rules_db["rules_db (standards, constraints)"]
  compat_svc --> cache["cache (redis)"]
  compat_svc --> queue["queue (async jobs)"]

  commerce_svc --> cache
  commerce_svc --> queue
  commerce_svc --> connector_layer["connector_layer (adapters)"]

  connector_layer --> places_adapter["places_adapter"]
  connector_layer --> marketplace_adapter["marketplace_adapters"]
  connector_layer --> catalog_adapter["catalog_provider_adapters"]

  subgraph optional_ai["optional_ml/ai"]
    llm_orch["llm_orchestrator (guardrails/gating)"]
    policy["policy_engine (risk gates)"]
  end

  content_svc --> llm_orch
  compat_svc --> policy
  llm_orch --> policy
```

### Tabla de módulos vs responsabilidades

| Módulo (snake_case) | Responsabilidad principal | Entradas clave | Salidas clave |
|---|---|---|---|
| `auth_service` | Identidad, tokens, sesiones, scopes | credenciales, OAuth grants | JWT/opaque tokens, claims |
| `project_service` | CRUD de proyectos; estados; auditoría | usuario, `project_id`, snapshots | proyecto, timeline, estado |
| `product_capture_service` | Normalizar objeto/identificadores/medidas; “datos faltantes” | fabricante, modelo, GTIN/MPN, medidas | `project_product` canónico |
| `compatibility_service` | Dictamen de compatibilidad y explicación; “missing_fields” | snapshot del producto + `action_key` | veredicto + confianza + razones |
| `content_service` | Guías paso a paso; assets; versionado; licencias/provenance | consultas, contexto de proyecto | pasos + warnings + sources |
| `commerce_service` | Lista de compras; ofertas; checkout | `part_id`, país/moneda, preferencias | ofertas normalizadas + checkout |
| `connector_layer` | Contrato interno; adaptadores por proveedor | requests internos | respuestas en contrato interno |
| `incident_service` | Reporte/triage de incidentes (calidad/seguridad) | descripción + evidencias | ticket + estado de investigación |
| `observability` | logs/metrics/traces; alertas | eventos técnicos | dashboards, SLOs |

## Modelos de datos, contratos API y ejemplos de payloads

### Modelo de datos mínimo

El diseño sugiere **núcleo relacional** para integridad (proyectos, ejecuciones, auditoría) y almacenes complementarios para contenido y recuperación. Si se adopta identificación robusta de productos, conviene modelar identificadores estándar:
- `gtin*` como identificadores de ítems comerciales según Schema.org y su relación con GS1/GTIN. citeturn0search14turn7search4  
- `mpn` y `sku` como identificadores frecuentes para piezas/variants. citeturn5search6turn0search14  
- propiedades `Offer` y `price/priceCurrency/availability/condition` son claves para ofertas/merchant listings (útil para normalizar “ofertas” y para ingestión de catálogos estructurados). citeturn5search6turn5search3turn5search2  

### Tabla de entidades (tablas) con campos clave y tipos

| Entidad / tabla | Campos clave (tipo) | Notas |
|---|---|---|
| `users` | `user_id` (uuid), `email` (string), `created_at` (datetime) | Evitar PII innecesaria; preferir email verificado. citeturn4search1turn9view2 |
| `projects` | `project_id` (uuid), `user_id` (uuid), `domain` (enum), `goal` (enum), `status` (enum), `created_at` (datetime) | Estado impulsa “gates” y flujos. |
| `project_products` | `project_id` (uuid), `product_category` (enum), `manufacturer` (string), `model` (string), `identifiers_json` (json), `measurements_json` (json), `updated_at` (datetime) | Snapshot versionable; `measurements_json` guarda mm/inch, etc. |
| `compatibility_runs` | `run_id` (uuid), `project_id` (uuid), `action_key` (string), `verdict` (enum), `confidence_level` (enum), `missing_fields` (json array), `rationale` (string), `created_at` (datetime) | Dictamen auditable; obligatorio guardar faltantes. |
| `compatibility_sources` | `run_id` (uuid), `source_type` (enum), `ref` (string), `retrieved_at` (datetime) | “Provenance” y trazabilidad. citeturn11view0turn11view2 |
| `parts` | `part_id` (uuid), `name` (string), `category` (enum), `identifiers_json` (json), `specs_json` (json) | `identifiers_json`: GTIN/MPN/SKU si aplica. citeturn0search14turn5search6 |
| `part_rules` | `rule_id` (uuid), `action_key` (string), `constraints_json` (json), `severity` (enum) | Reglas explícitas (p. ej., “DDR gen must match”). citeturn3search2 |
| `offers` | `offer_id` (uuid), `part_id` (uuid), `price` (float), `currency` (string), `availability` (enum), `channel` (enum), `buy_url` (string), `last_verified_at` (datetime) | Mapea a `Offer` de Schema.org. citeturn5search6turn5search3 |
| `merchants` | `merchant_id` (uuid), `name` (string), `website` (string) | “Merchant” interno; no confundir con Place. |
| `places_cache` | `place_id` (string), `provider` (enum), `payload_json` (json), `cached_at` (datetime) | Field mask para costo/latencia. citeturn1search4 |
| `content_resources` | `content_id` (uuid), `type` (enum), `title` (string), `body_md` (text), `license_id` (uuid), `version` (integer) | No mezclar licencias sin metadatos. citeturn14search1 |
| `licenses` | `license_id` (uuid), `license_name` (string), `license_url` (string), `commercial_use_allowed` (boolean), `share_alike` (boolean) | Ej.: BY-NC-SA implica no comercial y share-alike. citeturn14search11turn14search5 |
| `incidents` | `incident_id` (uuid), `project_id` (uuid), `category` (enum), `severity` (enum), `status` (enum), `description` (text), `created_at` (datetime) | Alineado a “incident disclosure” y mejora. citeturn11view2turn11view0 |
| `audit_logs` | `event_id` (uuid), `actor_id` (uuid), `event_type` (string), `payload_json` (json), `created_at` (datetime) | Útil para investigación y cumplimiento. citeturn11view0turn8search0 |

### Contratos API (REST) propuestos

Los endpoints se diseñan con nombres consistentes (kebab-case en paths). El objetivo es que Codex pueda generar controladores/clients con tipos estables.

### Tabla de endpoints principales

| Método | Endpoint | Propósito | Códigos clave |
|---|---|---|---|
| POST | `/v1/projects` | Crear proyecto | 201, 400, 401 |
| GET | `/v1/projects/{project_id}` | Leer proyecto | 200, 401, 404 |
| PATCH | `/v1/projects/{project_id}` | Actualizar estado/notas | 200, 400, 401, 404 |
| PUT | `/v1/projects/{project_id}/product` | Capturar/actualizar objeto | 200, 400, 401, 404 |
| POST | `/v1/projects/{project_id}/compatibility-runs` | Correr compatibilidad | 201, 400, 401, 404, 409 |
| GET | `/v1/offers` | Buscar ofertas (online/tienda) | 200, 400, 401 |
| POST | `/v1/checkouts` | Crear checkout/deep link | 201, 400, 401, 409 |
| GET | `/v1/places/nearby` | Tiendas cercanas (via Places) | 200, 400, 401 |
| POST | `/v1/incidents` | Reportar incidente | 201, 400, 401 |

### Ejemplos concretos de JSON (request/response)

**Crear proyecto (POST `/v1/projects`)**
```json
{
  "name": "Cambiar bottom bracket - bici gravel",
  "domain": "bicycle",
  "goal": "repair",
  "locale": "es-419",
  "country": "MX",
  "user_notes": "Suena crujido al pedalear fuerte. Quiero hacerlo yo y comprar las herramientas necesarias."
}
```

**Capturar producto con GTIN/MPN/medidas (PUT `/v1/projects/{project_id}/product`)**  
Ejemplo híbrido (permite tanto identificadores comerciales como medidas técnicas; esto es útil cuando no hay GTIN o el usuario no lo tiene).
```json
{
  "product_category": "bicycle",
  "manufacturer": "Trek",
  "model": "Checkpoint ALR",
  "variant": "2022",
  "year": 2022,
  "identifiers": {
    "gtin": "00012345678905",
    "mpn": "ABC-1234",
    "sku": "TREK-CHKPT-ALR-2022"
  },
  "measurements": {
    "bb_shell_width": { "value": 68.0, "unit": "mm" },
    "bb_shell_inner_diameter": { "value": 41.0, "unit": "mm" },
    "crank_spindle_diameter": { "value": 24.0, "unit": "mm" }
  },
  "photos": [
    { "object_key": "uploads/2026/03/15/bb_area_1.jpg", "mime_type": "image/jpeg" }
  ]
}
```

**Respuesta del motor de compatibilidad con certeza y fuentes (POST `/v1/projects/{project_id}/compatibility-runs`)**  
Incluye: veredicto, nivel de confianza, campos faltantes y fuentes/provenance (alineado a recomendaciones de provenance e incident handling). citeturn11view0turn11view2
```json
{
  "run_id": "7c0b6f45-2b1c-4a03-8d5b-6fbe540f0e3d",
  "project_id": "3bd4c8a8-6e66-4d1b-9b9a-6780b5e2a9a0",
  "action_key": "replace_bottom_bracket",
  "verdict": "conditional",
  "confidence_level": "medium",
  "missing_fields": [
    "thread_standard",
    "frame_material"
  ],
  "rationale": "Se detectó shell width=68mm y posible sistema press-fit vs roscado. Para evitar comprar pieza incompatible, se requiere confirmar estándar de rosca o diámetro real del alojamiento.",
  "sources": [
    {
      "source_type": "standard_doc",
      "ref": "park_tool_bb_standards_terminology",
      "retrieved_at": "2026-03-15T09:10:22Z"
    },
    {
      "source_type": "user_input",
      "ref": "project_product_snapshot:v3",
      "retrieved_at": "2026-03-15T09:09:10Z"
    },
    {
      "source_type": "internal_rule",
      "ref": "rule:bb_system_requires_thread_or_pressfit_confirmation",
      "retrieved_at": "2026-03-15T09:10:22Z"
    }
  ],
  "created_at": "2026-03-15T09:10:22Z"
}
```

**Ejemplo de Offer y checkout (GET `/v1/offers` + POST `/v1/checkouts`)**  
Las ofertas se normalizan siguiendo el espíritu de `Offer` (precio, moneda, disponibilidad) y recomendaciones de propiedades (`price`, `priceCurrency`, `availability`, `condition`) usadas por ecosistemas de listados. citeturn5search6turn5search2turn5search3
```json
{
  "items": [
    {
      "offer_id": "1a8b3c21-f9d2-4d52-9dbb-39d3a6c2d6aa",
      "title": "Bottom bracket BB86 compatible 24mm",
      "gtin": "00012345678905",
      "mpn": "BB86-24-XYZ",
      "price": 39.99,
      "currency": "USD",
      "availability": "in_stock",
      "channel": "online",
      "merchant": {
        "merchant_id": "0db2f6ca-4b8a-4ed2-9d6d-9e8b1d5b1a11",
        "name": "merchant_example",
        "website": "https://merchant.example"
      },
      "buy_url": "https://merchant.example/product/BB86-24-XYZ?ref=affiliate_or_tracking",
      "last_verified_at": "2026-03-15T08:55:00Z"
    }
  ]
}
```

### Archivo OpenAPI (YAML) mínimo

[Descargar OpenAPI YAML mínimo](sandbox:/mnt/data/diy_guided_api_openapi.yaml)  
El archivo usa OpenAPI 3.1 (compatibilidad con JSON Schema está destacada en el anuncio oficial de 3.1.0). citeturn14search2turn2search6

## Flujos de usuario y secuencias

Los flujos se diseñan para **reducir errores** mediante “preguntas faltantes” y **gating de riesgo**. Este patrón es coherente con guías DIY que inician por diagnóstico y verificación antes de intervenir. citeturn6search0

### Flujo end-to-end (alto nivel)

- Crear proyecto → asociar objeto/producto.
- Diagnóstico guiado (síntomas → pruebas simples → hipótesis).
- Compatibilidad (acción + constraints + piezas candidatas).
- Lista de compras (piezas/herramientas) + ofertas + tiendas cercanas.
- Ejecución paso a paso (checkpoints, fotos, timers, warnings) + confirmación.
- Cierre + retroalimentación + incidente (si aplica).

### Diagrama Mermaid: creación de proyecto y captura de producto

```mermaid
sequenceDiagram
  participant U as user
  participant FE as frontend_app
  participant API as api_gateway
  participant P as project_service
  participant PC as product_capture_service
  participant C as compatibility_service

  U->>FE: iniciar "nuevo proyecto"
  FE->>API: POST /v1/projects
  API->>P: create_project()
  P-->>API: 201 Project
  API-->>FE: 201 Project
  FE-->>U: proyecto creado + siguiente paso

  U->>FE: capturar fabricante/modelo/medidas/GTIN/MPN
  FE->>API: PUT /v1/projects/{id}/product
  API->>PC: upsert_project_product()
  PC-->>API: 200 ProjectProduct (snapshot)
  API-->>FE: 200 ProjectProduct

  FE->>API: POST /v1/projects/{id}/compatibility-runs (action_key)
  API->>C: run_compatibility_check()
  C-->>API: 201 verdict + missing_fields
  API-->>FE: 201 verdict + missing_fields
  FE-->>U: "Faltan datos" o "Listo para comprar/continuar"
```

### Puntos críticos por flow (para diseño de UX)

- **Captura incremental**: si faltan datos críticos, el sistema debe pedirlos antes de recomendar compra (evita incompatibilidades “duras”, como DDR). citeturn3search2  
- **Selección de sistema/estándar**: en bicicleta, confirmar si el pedalier es roscado o press-fit cambia piezas y herramientas. citeturn5search1  
- **Compras**: diferenciar “lugar” vs “inventario”; Places devuelve establecimientos, no stock. Places (New) además fuerza field masks para controlar payload/costo. citeturn1search0turn1search4  

## Integraciones externas, estrategia de conectores y licencias de contenido

### Tabla de integraciones externas y notas

| Integración | Uso | Autenticación | Limitaciones / notas relevantes |
|---|---|---|---|
| entity["company","Google","maps places provider"] (Places API New) | Tiendas cercanas, datos de lugares | API key u OAuth; Nearby Search (New) es POST y requiere field mask | Field masks requeridas; ayudan a reducir costo/latencia pidiendo solo campos necesarios. citeturn1search0turn1search16turn1search4 |
| entity["company","Shopify","ecommerce platform"] (Storefront API) | Productos/checkout en tiendas Shopify | Token de Storefront | Solo GraphQL; un único endpoint; POST. Existen throttles (p. ej. checkout-level) y Shopify recomienda resiliencia con cola/backoff. citeturn9view4turn13search3 |
| entity["company","eBay","online marketplace"] (Buy/Browse API) | Búsqueda de items y ofertas afiliadas | OAuth + headers | Search soporta GTIN; si afiliado, se debe usar `itemAffiliateWebUrl` para comisiones y pasar headers de afiliación para retornarlo. citeturn1search2turn13search2turn13search6turn13search1 |
| entity["company","Amazon","ecommerce company"] (PA‑API / Creators API) | Catálogo y afiliación (según país/programa) | Programa de afiliados + credenciales | PA‑API se depreca 30‑abr‑2026; migración requerida a Creators API. citeturn1search3turn2search11turn2search0 |
| Proveedores de catálogo (feeds) | Enriquecer piezas/ofertas (GTIN/MPN, precio, disponibilidad) | Variable | Si se usan datos estructurados tipo `Offer`, propiedades price/priceCurrency/availability ayudan a consistencia; Google Merchant Center recomienda estas para updates automáticos. citeturn5search6turn5search2 |
| OAuth (infra de autorización) | Conectar cuentas de usuario a proveedores | OAuth 2.0 | OAuth 2.0 está diseñado para otorgar acceso limitado a servicios HTTP, en nombre del usuario o del cliente. citeturn2search2turn2search18 |

### Estrategia de conectores (contrato interno + adaptadores)

El objetivo es evitar que el core dependa de detalles de cada proveedor. Se recomienda un **contrato interno estable** (interfaces) y adaptadores por proveedor:

**Contrato interno sugerido (conceptual):**
- `search_offers(query, identifiers, country, currency) -> Offer[]`
- `get_offer(offer_ref) -> Offer`
- `create_checkout(items, return_url) -> Checkout`
- `search_places(lat, lng, radius_m, types) -> Place[]`

Razón: cada proveedor tiene restricciones y formas distintas (GraphQL-only, POST-only, headers requeridos, deprecaciones). citeturn9view4turn1search0turn13search6turn1search3

### Licencias y contenido: metadatos por recurso (requisito obligatorio)

Si reutilizas contenido de terceros (texto/fotos/guías), necesitas un sistema explícito de licencias. Por ejemplo, entity["organization","iFixit","repair guides platform"] declara que su contenido está bajo Creative Commons BY‑NC‑SA 3.0 citeturn14search1turn14search5 y además indica que usar sus datos para entrenar modelos ML/IA viola sus términos. citeturn3search0

Implicación de diseño (requisito conceptual):
- Cada `content_resource` debe guardar: `license_name`, `license_url`, `commercial_use_allowed`, `share_alike`, `attribution_required`, y “restricciones especiales” (p. ej., “no AI training”).
- El pipeline de IA (si existe) debe diferenciar: **indexación/retrieval** vs **entrenamiento** y bloquear flujos prohibidos por términos. (Esto se infiere como control de cumplimiento a partir de restricciones explícitas de términos.) citeturn3search0turn14search1  

Para explicar BY/NC/SA en metadatos, entity["organization","Creative Commons","open licensing org"] describe que BY requiere atribución, NC limita a usos no comerciales y SA obliga a compartir adaptaciones bajo los mismos términos. citeturn14search11turn14search0

## Seguridad, privacidad y gobernanza de IA

### Seguridad de API y aplicación

Prioridades mínimas:
- **Autorización a nivel objeto**: cualquier endpoint que reciba IDs debe validar que el usuario puede acceder/modificar ese objeto (patrón típico de BOLA). citeturn8search0
- **Consumo irrestricto de recursos**: limitar requests, tamaños de payload, fan-out, y costos por integraciones externas (Places/marketplaces) porque ataques o abuso pueden derivar en DoS o aumentos de costos operativos. citeturn3search3turn3search9
- **Misconfiguración**: endurecer defaults, parches, secretos, y evitar endpoints expuestos por error; OWASP destaca que ocurre en cualquier nivel del stack. citeturn8search1

### Privacidad por diseño (minimización y transparencia)

Si procesas ubicación (para tiendas cercanas) o fotos del dispositivo, aplica minimización y control de retención:
- La entity["organization","Agencia Española de Protección de Datos","data protection authority spain"] describe el principio de minimización como tratar solo los datos precisos para fines específicos, limitando extensión, plazo de conservación y accesibilidad. citeturn4search1  
- La entity["organization","Comisión Europea","eu executive body"] remarca que el tratamiento debe respetar principios clave y ser transparente sobre por qué, cómo y por cuánto tiempo se conservan datos. citeturn4search11  
- El texto oficial del RGPD está publicado en el DOUE (vía BOE), lo que permite citar fuentes legales primarias cuando aplique cumplimiento UE. citeturn9view2  

Requisitos concretos:
- `retention_policy` por tipo de dato (fotos, ubicación, logs).
- “privacy_mode”: permitir uso sin ubicación exacta (ciudad/ZIP) cuando no sea imprescindible.
- `audit_logs` sin PII sensible (pseudonimizar IDs; acceso restringido).

### Gobernanza de IA (opcional, pero diseñada desde el inicio)

La app puede funcionar sin IA generativa, pero si se agrega, debe operar con gobernanza formal:
- entity["organization","NIST","us standards institute"] define en AI RMF 1.0 un core con funciones GOVERN/MAP/MEASURE/MANAGE y enfatiza que las acciones no son un checklist fijo; la gestión debe ser continua y contextual. citeturn12view0  
- El perfil para IA generativa (NIST AI 600‑1) enfatiza consideraciones primarias: **Governance, Content Provenance, Pre-deployment Testing e Incident Disclosure**. citeturn11view2turn11view1turn11view0  

Requisitos de gobernanza (si hay IA):
- **Provenance en respuestas**: cada recomendación “asistida” debe guardar fuentes/refs y timestamps (y exponerlas al usuario cuando sea útil). citeturn11view0  
- **Pruebas pre‑despliegue (TEVV)**: suites y red‑teaming para casos de riesgo; documentar límites y contextos. citeturn11view1  
- **Gating**: bloquear o degradar a “datos insuficientes” cuando falte información crítica (por diseño, evita “inventar”). (El fundamento es la necesidad de medir límites y riesgos antes de despliegue/uso.) citeturn11view1turn12view0  
- **Incident disclosure interno**: workflow de incidentes, severidad, tiempos de respuesta, y comunicación (al menos dentro del producto). citeturn11view2  

## Requisitos no funcionales, despliegue/observabilidad y roadmap

### Requisitos no funcionales (NFR)

- **Latencia/costo en integraciones**: usar field masks en Places para pedir solo lo necesario (reduce costo/latencia) citeturn1search4 y caching con TTL para resultados de lugares/ofertas.
- **Resiliencia a rate limits**: diseñar colas y backoff; Shopify documenta throttles y recomienda resiliencia (cola + exponential backoff) en Storefront. citeturn13search3
- **Disponibilidad**: degradación elegante cuando un conector falla (p. ej., mostrar “sin precios actuales” pero mantener guía/compatibilidad).
- **Escalabilidad**: separar workloads sync (UX) vs async (refresh de ofertas, indexación de contenido, generación de assets).
- **Accesibilidad**: al menos WCAG 2.2 AA como objetivo de UI web; WCAG 2.2 es recomendación W3C y cubre un rango amplio de necesidades. citeturn0search2turn0search9

### Despliegue y observabilidad

Requisito conceptual: instrumentación desde el MVP para poder investigar errores de compatibilidad y seguridad.
- Logs estructurados + trazas distribuidas por `project_id` y `run_id` (sin exponer PII).
- Métricas: tasa de “insufficient_data”, tasa de incidentes por acción, conversión a compra, p95 latencia por conector.
- Alertas: picos de 4xx/5xx en conectores; aumento de “resource consumption” (alineado a riesgo OWASP). citeturn3search3turn8search1

OpenAPI 3.1 se recomienda como contrato porque define una interfaz estándar para APIs HTTP y facilita generación de tooling; además 3.1.0 se anunció con compatibilidad plena con JSON Schema 2020‑12 (útil para validación y tipos). citeturn2search6turn14search2turn2search3

### Roadmap técnico

**MVP (6–10 semanas típicas, depende de equipo y alcance del catálogo)**
- Proyectos + captura de producto + compatibilidad básica (RAM y pedalier como dos dominios piloto).
- Lista de compras (sin optimización) + un conector de marketplace + un conector de Places.
- Incidentes + auditoría básica.

**Fase 2**
- Expansión de dominios (electrónica/otros).
- Normalización avanzada (más identificadores, plantillas por categoría).
- Conectores adicionales y fallback multi-proveedor.

**Fase 3**
- Comunidad y calidad editorial (roles/revisión).
- ML/IA opcional con provenance, TEVV y gating como requisitos (no como “features”). citeturn11view0turn11view1turn11view2

### Backlog técnico priorizado para MVP (épicas y tickets)

**Épica: Fundación de plataforma**
- Ticket: scaffold backend (monorepo o multi-repo), convenciones (kebab-case paths, snake_case módulos), validación JSON Schema.
- Ticket: auth (JWT + rotación) y autorización por objeto (`project_id` ownership) como control anti‑BOLA. citeturn8search0
- Ticket: OpenAPI 3.1 como fuente de verdad + generación de cliente/servidor básico. citeturn2search6turn14search2

**Épica: Proyectos y captura de producto**
- Ticket: `POST /v1/projects` + estados + auditoría.
- Ticket: `PUT /v1/projects/{id}/product` con esquema flexible (identifiers + measurements + fotos).
- Ticket: almacenamiento de fotos (object storage) + antivirus/validación MIME (seguridad operacional).

**Épica: Motor de compatibilidad (piloto)**
- Ticket: modelo `compatibility_runs` + `compatibility_sources` (provenance).
- Ticket: reglas para DDR (bloqueo de generaciones incompatibles) respaldado por fuente de fabricante. citeturn3search2
- Ticket: reglas para bicicleta: selección “threaded vs press-fit” como pregunta obligatoria si no hay evidencia. citeturn5search1
- Ticket: respuesta estándar con `missing_fields`, `confidence_level`, `verdict`.

**Épica: Contenido y guías (MVP sin comunidad)**
- Ticket: plantilla de guía por acción (tools, warnings, steps).
- Ticket: gating por riesgo (p. ej., si falta “estándar”, bloquear compra y pedir dato).
- Ticket: sistema de licencias por recurso (tabla `licenses` + enforcement en rendering/exports). citeturn14search1turn3search0turn14search11

**Épica: Comercio (ofertas + checkout)**
- Ticket: modelo `offers` normalizado inspirado en `Offer` (price/currency/availability). citeturn5search6turn5search3
- Ticket: conector 1 (eBay o Shopify) con refresh y caching; si eBay, uso de `itemAffiliateWebUrl` para tracking. citeturn13search2turn13search1
- Ticket: endpoint `/v1/checkouts` que retorna `checkout_url` o deep link.

**Épica: Places (tiendas cercanas)**
- Ticket: conector Places con field masks configurables por endpoint (costo/latencia). citeturn1search4turn1search0
- Ticket: `/v1/places/nearby` + caching + TTL.

**Épica: Incidentes y calidad**
- Ticket: `/v1/incidents` + workflow mínimo (reported → triaged → closed).
- Ticket: dashboard de incidentes por acción (para priorizar correcciones) (alineable a incident disclosure y mejora continua). citeturn11view2turn12view0

**Épica: Observabilidad y defensa ante abuso**
- Ticket: rate limiting por usuario/token y por conector (mitiga consumo irrestricto). citeturn3search3turn3search9
- Ticket: logs estructurados + trazas + alertas por error budget (conector down, p95 alto).
- Ticket: hardening de configuración (secret management, CORS, headers, env separation) (reduce misconfig). citeturn8search1