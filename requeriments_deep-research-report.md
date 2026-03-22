# Requerimientos conceptuales para una app de DIY guiado con verificación de compatibilidad y compra de insumos

## Propósito, alcance y criterios de éxito

La aplicación propuesta busca habilitar a personas sin licencia ni conocimiento avanzado a **reparar o modificar objetos cotidianos y de hobbies** con apoyo guiado, sin sacrificar seguridad ni compatibilidad (p. ej., evitar comprar una pieza incompatible o ejecutar un paso riesgoso). Esta orientación “de principio a fin” se parece a la lógica de un manual práctico: **definir el problema, consultar manuales, cuidar seguridad y validar condiciones** antes de actuar. citeturn27view0turn12view0

El alcance funcional mínimo, según tu planteamiento, debe cubrir tres resultados verificables por cada “proyecto” (reparación/modificación):  
1) **Instrucciones accionables** (probadas/curadas o verificadas) en formato paso a paso con soporte visual. citeturn12view0turn14view0  
2) **Validación de compatibilidad** basada en datos del producto y del contexto del usuario (modelo, variantes, medidas, restricciones, herramientas disponibles). La complejidad real de compatibilidad existe incluso en ejemplos “comunes”, como el pedalier de bicicleta (múltiples estándares) o la RAM de PC (generaciones no compatibles físicamente). citeturn11view0turn9view0  
3) **Opciones de adquisición** (online y/o tienda física) para piezas y herramientas, con información de precio/disponibilidad cuando sea posible. citeturn18view1turn20view0

Un criterio de éxito conceptual (medible) es que el sistema no solo “responda”, sino que **reduzca riesgo y errores**: esto implica gobernanza, medición y gestión de riesgos del contenido y de cualquier componente generativo (si lo hay), alineado con prácticas de gestión de riesgo en IA (gobernar–mapear–medir–gestionar). citeturn6view0turn6view1turn8view1

## Referentes y aprendizajes de mercado

Un buen marco de referencia es cómo plataformas existentes estructuran la información práctica y su control de calidad. Por ejemplo, entity["organization","iFixit","repair guides platform"] se describe como una base de datos de reparación impulsada por comunidad y detalla mecanismos para asegurar calidad: guías paso a paso con texto conciso y fotos, páginas de “dispositivo” con especificaciones, foros de preguntas y un sistema de moderación (Patrol), reputación e historial de ediciones. citeturn12view0

De forma complementaria, entity["organization","Instructables","diy project platform"] enfatiza la creación comunitaria de proyectos con texto, fotos, video y archivos; es decir, un repositorio de procedimientos que puede ir de 1 a 100 pasos, lo cual valida la necesidad de un modelo de contenido flexible (no todas las tareas son lineales ni cortas). citeturn14view0

Para la parte crítica de “compatibilidad”, entity["company","PCPartPicker","pc build compatibility site"] es un referente conceptual: su propuesta pública es guiar selección de componentes con precios y “compatibility guidance”, pero (según sus propios avisos visibles en resultados públicos) aclara que **no todas las restricciones físicas se verifican** (p. ej., interferencias/clearance de RAM), lo cual es una lección importante: una app de DIY que promete compatibilidad tiene que modelar explícitamente **qué valida, qué no valida y con qué confianza**. citeturn0search1turn0search27turn0search19

Tus ejemplos muestran por qué este punto no es un “extra”, sino el núcleo del producto:

- En bicicletas, incluso una guía de compra reconoce que hoy existen “más de diez estándares” de bottom brackets, que la elección depende del “shell” del cuadro y del “chainset”; además, muchos cuadros (especialmente carbono) quedan atados a un tipo específico definido por el fabricante, y hay diferencias entre sistemas roscados y press-fit. citeturn11view0  
- En PCs, entity["company","Crucial","memory and storage brand"] señala explícitamente que los módulos de memoria **no son compatibles hacia adelante/atrás por generación** (DDR5 no funciona en DDR4 o DDR3) y recomienda usar herramientas de selección/escaneo para encontrar upgrades compatibles. citeturn9view0

En compra y disponibilidad local, el componente “dónde comprar” suele requerir dos capacidades distintas: (a) **búsqueda de lugares/tiendas** y (b) **listados/stock de productos**. Para lo primero, entity["company","Google","technology company"] ofrece un modelo robusto a través de Places API (New), que permite búsquedas por tipo y ubicación y devuelve objetos “Place” en JSON. citeturn18view1turn18view0 Para lo segundo, la infraestructura de listados suele apoyarse en catálogos/feeds estructurados y/o APIs de comercios. citeturn20view0turn22view0turn23view0

image_group{"layout":"carousel","aspect_ratio":"16:9","query":["iFixit repair guide example step by step photos","Instructables DIY project step by step example","bicycle bottom bracket threaded vs press fit","DDR5 DDR4 RAM DIMM module close up"],"num_per_query":1}

## Modelo conceptual de la solución y flujos clave

La app puede entenderse como un **sistema de decisión guiada** que transforma una situación ambigua (“quiero arreglar X”) en una ejecución segura (“estos pasos + estas piezas + estas advertencias + estos lugares para comprarlas”). Conceptualmente, requiere seis capas (que se pueden implementar monolíticas o modulares, pero deben existir como responsabilidades):

**Capa de entrada y perfil del contexto**: captura datos del usuario y del objeto. En el caso de IA/automatización, el sistema debe “mapear” contexto y riesgos antes de actuar (en el sentido de identificar contexto y riesgos asociados). citeturn6view0turn6view1turn8view1

**Capa de identificación del objeto y normalización**: convierte “fabricante/modelo/variantes/medidas” en una representación consistente (idealmente con identificadores únicos cuando existan, como GTIN/MPN/SKU para piezas o consumibles). citeturn19view2turn19view0turn20view0

**Capa de compatibilidad (motor de reglas + verificación)**: evalúa restricciones. Debe explicitar limitaciones, ya que incluso herramientas especializadas reconocen que algunas restricciones no se verifican automáticamente. citeturn0search27turn11view0

**Capa de guía procedural**: produce pasos con precondiciones, herramientas, piezas, riesgos y checkpoints. La evidencia de plataformas maduras es que el formato más confiable para principiantes es “paso a paso con fotos” y que la información suele agruparse por “páginas de dispositivo” + troubleshooting + guías relacionadas. citeturn12view0turn27view0

**Capa de abastecimiento (compras online y tiendas)**: conecta la lista de piezas/herramientas con ofertas (online) y con lugares físicos cercanos. Places API (New) soporta búsquedas cercanas por tipos de lugares y requiere field masks para controlar la respuesta (impactando costo/tiempo). citeturn18view0turn18view1

**Capa de comunidad, calidad e incidentes**: permite retroalimentación, correcciones y reportes cuando algo sale mal. Referentes como iFixit muestran: moderación, reputación, umbrales para editar, e historial de cambios; y el perfil de riesgo para sistemas generativos resalta temas como “incident disclosure” y pruebas pre-despliegue como consideraciones prioritarias. citeturn12view0turn8view1

Un flujo ideal (alto nivel) queda así:  
**Crear proyecto → Capturar datos del objeto → Confirmar/normalizar → Diagnóstico → Propuesta de solución + verificación de compatibilidad → Checklist de seguridad + herramientas/piezas → Ejecución paso a paso → Confirmación de resultado + retroalimentación + compras si faltó algo**. La secuencia de “definir problema, revisar manual, cuidar seguridad, apoyarse en comunidad” está alineada con prácticas explícitas de guías de reparación. citeturn27view0turn12view0

## Requerimientos funcionales detallados

A continuación, los requerimientos se organizan por capacidades (no por pantallas), porque el mismo requerimiento puede implicar varias pantallas/servicios.

**Gestión de proyectos**  
La app debe permitir crear, guardar y retomar “proyectos” con: tipo de hobby (bicicleta, PC, etc.), objetivo (reparar vs modificar), estado (diagnóstico, compra pendiente, en ejecución, finalizado), y evidencia opcional (fotos/notas). Este modelo es consistente con repositorios donde guías y troubleshooting se agrupan por “páginas” relacionadas a un dispositivo/tema. citeturn12view0turn14view0

**Entrada estructurada del objeto (lo que el usuario está manipulando)**  
Debe existir un flujo de captura de datos con dos salidas: (1) **datos mínimos** para iniciar y (2) **datos incrementales** para mejorar compatibilidad. Ejemplos de campos (conceptuales): fabricante, modelo, variante/año, región, identificadores (si existen), medidas relevantes y restricciones (herramientas disponibles, experiencia, presupuesto). La necesidad de datos incrementales se justifica por la naturaleza multiestándar de múltiples piezas (p. ej., pedalier con múltiples estándares) y por incompatibilidades duras (DDR5 vs DDR4). citeturn11view0turn9view0

**Motor de preguntas aclaratorias (para evitar “alucinaciones” y errores de compatibilidad)**  
Si falta información crítica, el sistema debe responder con preguntas de clarificación antes de dar instrucciones o recomendar compra. Esto es una exigencia de seguridad y confiabilidad: la gestión de riesgos en IA enfatiza mapear contexto/riesgos y luego medir/gestionar, en lugar de “actuar con incertidumbre silenciosa”. citeturn6view0turn6view1turn8view1

**Diagnóstico guiado y troubleshooting**  
La app debe soportar:  
- descripción de síntomas (texto, selección de síntomas, fotos),  
- hipótesis (múltiples causas probables),  
- pruebas simples/seguras (checkpoints) antes de desarmar o comprar.  
Este enfoque corresponde a guías de reparación que proponen pasos preliminares (definir problema, revisar manual, verificar “banalidades”) antes de intervenir. citeturn27view0

**Guías paso a paso con soporte visual y checkpoints**  
El formato de la guía debe incluir: lista de herramientas, lista de piezas, tiempo estimado, dificultad, advertencias (seguridad/garantía), precondiciones (p. ej., “identificar estándar X”), pasos numerados con micro-validaciones (“si ves esto, continúa; si no, regresa”). El énfasis en guías paso a paso con fotos como base de conocimiento aparece explícitamente en prácticas de calidad editorial en reparación comunitaria. citeturn12view0turn14view0

**Gating de seguridad y de garantía**  
Antes de pasos de alto riesgo, la app debe imponer un “gating” (confirmación explícita) y ofrecer alternativas (p. ej., “llevar a taller”). Debe también invitar a revisar garantía/condiciones del producto cuando aplique. Esto está alineado con pasos explícitos previos de reparación (“Check the warranty”, “Mind the safety”). citeturn27view0

**Motor de compatibilidad con explicación y límites**  
La app debe calcular compatibilidad en diferentes niveles:  
- **Compatibilidad dura**: no procede si falla (p. ej., DDR5 no funciona en DDR4). citeturn9view0  
- **Compatibilidad condicionada**: depende de medidas/estándares/variantes del fabricante (p. ej., bottom bracket determinado por shell del cuadro y chainset). citeturn11view0  
- **Compatibilidad “no verificada”**: limitación explícita del sistema (ejemplo: restricciones físicas que no se modelan automáticamente; enfoque parecido a disclaimers públicos en herramientas de compatibilidad). citeturn0search27turn0search19  

Además, cada recomendación debe incluir: “qué dato usé”, “qué falta para aumentar certeza” y “qué riesgo queda abierto”. Este tipo de transparencia se alinea con prácticas recomendadas para sistemas de IA confiables y gestión de riesgos. citeturn6view0turn8view1

**Contenido y contribuciones de comunidad (opcional pero estratégico)**  
Si permites contribuciones, debes tener mecanismos mínimos: roles (autor, revisor, moderador), reputación/umbral de edición, cola de revisión y trazabilidad (historial de ediciones). Esto es un patrón probado para mantener calidad en contenido comunitario. citeturn12view0

**Salida de “lista de compras” con equivalencias**  
La app debe generar listas separadas: consumibles/piezas vs herramientas. Debe soportar equivalencias (OEM vs compatible vs genérico) y resaltar cuándo una equivalencia baja la compatibilidad o aumenta riesgo. La necesidad de “identificadores” y precisión se relaciona con la recomendación de usar identificadores únicos (GTIN, MPN, SKU) para reducir ambigüedad. citeturn19view2turn20view0

**Dónde comprar (online + tienda física)**  
- Online: mostrar ofertas y “enlace de salida” al comercio/marketplace con parámetros requeridos por partners cuando aplique (p. ej., en eBay Partner Network se requiere usar el URL afiliado devuelto). citeturn23view1turn23view2  
- Físico: mostrar tiendas cercanas y detalles (dirección, horario, teléfono) desde un proveedor de lugares. Places API (New) soporta búsqueda cercana, pero requiere field mask y usa endpoints específicos; es sensible a región/condiciones (p. ej., términos EEA para ciertos casos). citeturn18view0turn18view1  

Idealmente, la experiencia debe reconocer que **“lugar” no equivale a “inventario”**: si no hay feed de inventario, la app debe comunicar que la disponibilidad en tienda debe confirmarse. Esto se observa en la separación conceptual entre APIs de lugares (datos de establecimientos) y sistemas de catálogo/ofertas (datos de producto). citeturn18view1turn20view0

## Requerimientos de datos, compatibilidad e integraciones comerciales

**Modelo de datos mínimo para compatibilidad**  
La app debe mantener un “grafo” o repositorio de relaciones: objeto → subcomponentes → estándares → piezas compatibles → herramientas requeridas. La cantidad de estándares (p. ej., bottom bracket) y las incompatibilidades por generación (DDR) justifican un modelo explícito, no solo texto libre. citeturn11view0turn9view0

**Identificadores de producto y normalización**  
Para compras y para deduplicación, la app debe priorizar identificadores universales y de industria:

- entity["organization","Schema.org","structured data vocabulary"] define propiedades como `gtin` (GTIN de entity["organization","GS1","standards body"]), y `Offer`/`Product` también contempla `mpn` y `sku`. citeturn19view0turn19view1  
- La guía de identificadores del wiki de Schema.org enfatiza que los productos tienen nombres similares y que el uso de un identificador único (GTIN y su longitud) reduce ambigüedad; también incluye `mpn` y `sku`. citeturn19view2  
- entity["company","Google","technology company"] Merchant Center señala que mapear adecuadamente atributos de producto con anotaciones schema.org reduce errores de validación y recomienda incluir propiedades como `price`, `priceCurrency`, `availability` y `condition` para mejorar actualizaciones automáticas. citeturn20view0  

En términos conceptuales, esto implica un requerimiento: **toda pieza/herramienta recomendada debe almacenarse con “identidad canónica”** (GTIN/MPN/SKU si existe; si no, una identidad interna + heurísticas), y debe registrar la fuente de esa identidad. citeturn19view2turn20view0

**Integraciones de catálogos y compra online**  
No existe una única API universal; por lo tanto, el requerimiento conceptual es diseñar una capa de “conectores” intercambiables:

- entity["company","Shopify","ecommerce company"]: su GraphQL Storefront API permite construir experiencias de compra “headless” para ver productos/colecciones y llevar a carrito/checkout; requiere tokens y expone queries de productos con filtros. citeturn22view0turn22view2turn22view1  
- entity["company","eBay","online marketplace company"]: la Browse API soporta búsqueda por keyword/categoría/GTIN e incluso imagen, y permite recuperar detalles; además, el programa de partner indica uso de `itemAffiliateWebUrl` para comisiones. citeturn23view0turn23view1turn23view2  
- entity["company","Amazon","ecommerce company"]: la documentación pública de Product Advertising API 5.0 indica **deprecación** (30 abril 2026) y migración a Creators API; además, hay requisitos de cuenta de asociados y límites de uso/rate-limits ligados a desempeño. Conceptualmente esto exige que la app sea resiliente a cambios de API y políticas de afiliación. citeturn21view0turn21view1turn21view2  

El requerimiento aquí no es “integrar todas”, sino: **(a) definir un contrato interno de ofertas** (precio, moneda, disponibilidad, URL de compra, condiciones, vendedor) alineable con `Offer`; y **(b) implementar conectores por mercado/país** según viabilidad y términos. citeturn19view1turn23view1turn21view2

**Integraciones para tiendas físicas y cercanas**  
Para “tiendas cerca de mí”, el sistema necesita proveedor de POIs (points of interest):

- Places API (New) ofrece búsqueda por tipo y ubicación, con respuestas en JSON y uso de place IDs para pedir más detalles; Nearby Search (New) requiere field mask y usa POST. citeturn18view1turn18view0  
- Alternativas existen, pero varían en calidad/propósito: entity["company","Foursquare","location technology company"] documenta un endpoint “nearby” enfocado a “check-in/POI tagging” y advierte que devuelve resultados intencionalmente de menor calidad y no reemplaza su búsqueda principal. citeturn24view0  
- entity["company","Geoapify","geolocation api provider"] ofrece una Places API basada principalmente en entity["organization","OpenStreetMap","open mapping project"], con categorías, filtros y condiciones; y declara requisitos de atribución. citeturn25view0  

A nivel conceptual, esto se traduce en: **la app debe admitir múltiples fuentes de tiendas**, con reglas de atribución/licencias por proveedor, y con mecanismos para degradación elegante (si un proveedor cae o es muy costoso). citeturn18view0turn25view0

**Licenciamiento del contenido y restricciones de uso en IA**  
Si la app reutiliza contenido externo (guías, fotos, texto), debe respetar licencias. Por ejemplo, iFixit declara que su contenido está bajo una licencia de entity["organization","Creative Commons","creative commons org"] BY‑NC‑SA (no comercial, share-alike) y además afirma que usar sus datos para entrenar modelos de ML/IA viola sus términos; también ofrece licencias comerciales caso a caso. citeturn13view0  

Esto crea un requerimiento: **separar “consumo de contenido” (RAG/links/embed) de “entrenamiento”**, y mantener un registro de licencias y permisos por fuente. citeturn13view0turn8view1

## Requerimientos no funcionales y cumplimiento

**Seguridad de APIs, protección ante abuso y costos**  
La app depende de múltiples APIs externas (lugares, ecommerce, catálogos). Un requerimiento no funcional es implementar controles contra consumo irrestricto de recursos (rate limiting, cuotas, caching controlado, backoff), porque OWASP identifica el “Unrestricted Resource Consumption” como riesgo relevante en APIs (impacto en disponibilidad y costos). citeturn26view3turn21view2turn18view0

**Privacidad y minimización de datos**  
La app manejará datos potencialmente personales (cuenta, ubicación para “tiendas cerca de mí”, fotos, historial de proyectos). El requerimiento conceptual debe seguir principios: legalidad/justicia/transparencia, finalidad, minimización, exactitud, limitación de almacenamiento e integridad/confidencialidad. Estos principios están explicitados por autoridades de protección de datos (p. ej., guía de Article 5 UK GDPR) y marcos explicativos del GDPR. citeturn26view1turn26view0

**Accesibilidad y usabilidad**  
Al estar orientada a principiantes, la app debe ser accesible y usable en móvil. entity["organization","W3C","web standards body"] WCAG 2.2 establece recomendaciones amplias y testables para accesibilidad en distintos dispositivos y discapacidades, y recomienda usar la versión más actual para maximizar aplicabilidad futura. citeturn26view2

**Calidad, trazabilidad y mejora continua del contenido**  
Para contenido comunitario o curado, debe existir trazabilidad (historial, responsable, revisión) y un proceso de mejora. iFixit muestra explícitamente historial de ediciones, herramientas de moderación y umbrales de edición como formas de sostener calidad. citeturn12view0

**Gobernanza de contenido asistido por IA (si se usa)**  
Si la app incorpora generación automática (p. ej., “opciones y consejos integrales”), debe existir una gobernanza formal: políticas, documentación, y un ciclo de mapear–medir–gestionar riesgos, considerando que el marco NIST organiza la gestión de riesgos en funciones (GOVERN, MAP, MEASURE, MANAGE). citeturn6view0turn6view1  

Además, para sistemas generativos, el perfil NIST para GAI destaca consideraciones como gobernanza, provenance del contenido, pruebas pre-despliegue e incident disclosure; por lo tanto, la app debe incluir:  
- evidencia de fuentes/“provenance” en respuestas (cuando sea posible),  
- pruebas antes de publicar flujos/guías automáticas,  
- mecanismos de reporte de incidentes (contenido inseguro/incorrecto) y corrección rápida. citeturn8view1turn8view0