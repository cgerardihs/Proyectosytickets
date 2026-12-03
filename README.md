# Mesa de Ayuda + Proyectos

Sistema de tickets al estilo Desk365 con gestión de proyectos tipo Jira. Vanilla JS + una sola función serverless en Vercel + Neon (Postgres).

## Qué incluye

**Mesa de ayuda**
- Vistas: Todos, Mis abiertos y pendientes, Sin asignar y mis abiertos, Que sigo, Sin resolver, SLA vencido, Resueltos y cerrados, Spam, Papelera + vistas personalizadas (propias o compartidas).
- Listado con orden, búsqueda, filtros, edición en línea (prioridad, estado, asignado), acciones masivas y exportación CSV.
- Ticket: conversación, respuesta por correo, notas privadas con menciones, reenvío, adjuntos, respuestas predefinidas, seguir, combinar, spam/papelera, registros de tiempo, historial de actividades.
- Campos: SLA, Estado, Prioridad, Categoría técnica y **subcategoría técnica** (dependiente de la categoría), Tipo, Asignado, Área solicitante, Etiquetas, CC. El superadmin puede cambiar el nombre de cada campo.
- SLA por prioridad con horario laboral, feriados y pausa en estados "en espera".
- Reglas de automatización al crear tickets.
- Contactos y empresas (importación CSV), base de conocimiento, panel e informes por agente/categoría técnica/área/canal.
- Portal público (`/portal`): crear tickets, seguirlos y responder, artículos. Usa el trato de "usted".
- Correo entrante por webhook (Power Automate) y saliente por Resend. Hilo por `[#número]` en el asunto.
- Notificaciones en la app y tarea diaria (autocierre de resueltos y aviso de SLA vencido).

**Proyectos**
- Proyectos con clave (CRM-123), flujo de estados configurable con límites WIP.
- Épicas, historias, tareas, bugs y subtareas; vínculos (bloquea / relacionada / duplica).
- Backlog con sprints (crear, iniciar, completar moviendo pendientes), tablero kanban con arrastrar y soltar, vista lista, roadmap de épicas.
- Informes: burndown, velocidad, distribución por estado, carga por responsable.
- Ticket ↔ tarea: desde un ticket se crea o vincula una tarea del proyecto.
- **Ticket → proyecto de desarrollo**: cuando un pedido es un desarrollo, el botón "Convertir en proyecto" crea el proyecto con una épica por etapa según el tipo elegido (por defecto, Desarrollo de software: Relevamiento y análisis, Desarrollo, Testing, Implementación; editables), copia la descripción, toma el área y la prioridad del ticket y reparte las fechas. El estado del ticket no cambia salvo que lo definas en **Configuración → Proyectos y portfolio**, donde se configuran las reglas de negocio: estado al convertir, al arrancar, al entrar en una fase determinada y al terminar; pausa del SLA mientras dura el desarrollo y avisos al solicitante por cambio de fase o fin. El ticket muestra las fases con su avance (hecha / en curso / pendiente, % y tareas), la fase actual y el avance total; el solicitante ve el mismo resumen en el portal. Cuando se completan todas las fases se avisa al responsable del ticket.
- "Mi trabajo": tickets y tareas asignadas.

**Tablero de control del agente (v1.4)**
- Inicio con alertas: tickets con más de N días, SLA vencido o que vence hoy, y usuarios que respondieron y esperan respuesta.
- Indicadores: abiertos, antigüedad promedio, SLA vencido, sin actividad, esperando al usuario, resueltos en la semana.
- Gráfico de antigüedad con cortes y colores configurables, **mis tickets más viejos** y **mis tickets más importantes** (puntaje con motivos: prioridad, SLA, espera, VIP, reaperturas, antigüedad, seguidores).
- "Mis tickets" o "Todo el equipo"; los supervisores pueden ver el tablero de cada agente. Se configura en **Configuración → Alertas de antigüedad**.

**Inteligencia artificial (v1.4)** — Claude, Gemini o Azure OpenAI, clave en Vercel (`AI_API_KEY`)
- **Copiloto del agente** en el ticket: resumen, clasificación sugerida con "Aplicar", pasos, tickets parecidos y artículos, preguntas libres y **borrador de respuesta** (más corta, más formal, más cercana, regenerar). Las respuestas redactadas con IA quedan marcadas.
- **Portal**: mientras el usuario escribe, "Antes de enviar, pruebe esto". Si se resuelve, no se crea el ticket y se cuenta como autoservicio.
- **Primera respuesta automática** al crear el ticket (portal y/o correo), con "¿Le sirvió?". Si dice que sí, la regla decide si se resuelve o queda abierto; si dice que no, se avisa al agente. Si el usuario ya probó las sugerencias del portal, la IA propone los pasos siguientes en lugar de repetirlos.
- **Reglas configurables**: palabras clave, categoría técnica o área → guía, modo (texto fijo, guía + IA, generada por IA), artículos y qué hacer si el usuario confirma. Exclusiones: prioridad, área, VIP, otro ticket abierto del mismo tema.
- **Prompts editables** con variables (`{ticket.asunto}`, `{historial}`, `{articulos}`…), banco de pruebas, tope mensual y consumo.
- Sin `AI_API_KEY` todo sigue funcionando con las guías de texto fijo; el copiloto muestra tickets parecidos y artículos.

**Microsoft 365 (v1.4)** — Configuración → Microsoft 365
- Inicio de sesión con Entra ID (opción "solo Microsoft" y grupo requerido).
- **Buzón de soporte por Microsoft Graph**: lee ayuda@, crea o agrega a tickets, mueve a "Procesados" y envía las respuestas desde el mismo buzón. Reemplaza a Power Automate.
- **Directorio**: empleados como contactos (área, cargo, teléfono, jefe), bajas desactivadas, agentes desde un grupo.
- **Teams**: avisos de urgentes, sin asignar y resumen de SLA vencidos por webhook de Workflows.
- **Intune**: equipos del solicitante en el ticket (sistema, cumplimiento, último contacto) y acciones remotas opcionales con auditoría.
- **SharePoint**: adjuntos en una biblioteca en lugar de la base.
- Prueba de conexión, tabla de permisos concedidos y registro de actividad.

**Seguridad (v1.5)** — detalle punto por punto en [SECURITY.md](SECURITY.md)
- Passkeys (WebAuthn), claves con Argon2id, sesiones opacas del lado del servidor, Microsoft con PKCE.
- Validación de toda entrada, SQL siempre parametrizado, HTML sanitizado, CSP estricta y protección CSRF.
- Rate limit en login y portal, 429 con `Retry-After` ante saturación, idempotencia en altas y mensajes.
- Transacciones con efectos externos después del commit, pool de conexiones, timeouts y reintentos selectivos.
- Migraciones versionadas (expandir/contraer), logs JSON con request id y `GET /api/health`.

**Tipos de proyecto, portfolio y roadmap (v1.6)**
- **Tipos de proyecto** (Configuración → Proyectos y portfolio): cada tipo tiene su plantilla de etapas, su flujo de tareas y si usa sprints. Vienen cargados Desarrollo de software (Relevamiento y análisis → Desarrollo → Testing → Implementación), Instalación de sistema (Análisis → Instalación → Implementación), Infraestructura y Capacitación; se pueden agregar otros. Al crear un proyecto (o convertir un ticket) se elige el tipo y se pueden destildar, renombrar, ordenar o agregar etapas. Los tipos sin sprints no muestran el backlog.
- **Etapas con avance**: cada etapa es una épica con fechas, responsable y estado. El avance sale de sus tareas hechas o, si no tiene tareas (por ejemplo, el dictado de una capacitación), del porcentaje que se carga en la pestaña Roadmap del proyecto.
- **Portfolio** (`#/portfolio`): el listado de todos los proyectos con las columnas de la planilla de IT (origen, sector IT, área, responsable, estado, prioridad, fechas, horas estimadas y registradas, avance) y su salud (en término, en riesgo, atrasado). Filtros, agrupación y orden. El avance es automático y se puede pisar a mano.
- **Roadmap**: los proyectos en el calendario (trimestre, semestre, año o todo), agrupados por sector o área, con la línea de hoy, el avance dentro de cada barra, las etapas desplegables, los recurrentes y la lista de los que no tienen fechas.
- **Excel**: importación de la planilla actual (vista previa antes de guardar, reconoce encabezados abreviados, responsables por apellido y crea los orígenes o sectores que falten) y exportación a .xlsx con dos hojas (proyectos y etapas).
- **Permiso "Ver portfolio"**: lo asigna el superadmin en Configuración → Agentes. Quien solo tiene ese permiso edita los datos del portfolio pero no puede cambiar el líder, archivar ni borrar proyectos.

**API de exportación (v1.6)** — Configuración → Superadmin → API
- Solo lectura en `/api/v1`: `tickets`, `tickets/{número}` (con la conversación), `projects`, `projects/{clave}`, `phases`, `issues`, `time-entries` y `catalog`. Documentación OpenAPI en `/api/v1/openapi.json`.
- Claves que crea el superadmin, con permisos por tema (tickets, proyectos, horas), vencimiento, registro de uso y revocación. En la base queda solo el hash; la clave se muestra una vez.
- Paginación por cursor (`next_cursor`), sincronización incremental con `updated_since`, salida JSON o CSV (`format=csv`) y límite de pedidos por clave.
- Power BI: Obtener datos → Web → Avanzado, con el encabezado `Authorization: Bearer <clave>`.

**Importar tickets de Desk365 (v1.6.1)** — Configuración → Importar datos
- Se sube el CSV (o Excel) que exporta Desk365 desde Todos los tickets → Exportar. Vista previa antes de guardar; se puede repetir sin duplicar.
- Conserva el número de cada ticket (los nuevos siguen después del más alto), asunto, descripción, estado, prioridad, origen, grupo (pasa a la categoría técnica), agente, área, tipo, fechas (hora de Buenos Aires) y tiempo registrado. Reconoce encabezados en español o inglés.
- La exportación de Desk365 no incluye las respuestas ni las notas: cada ticket queda con una nota interna que dice cuántas tenía. Si el archivo no trae el contacto, el ticket queda con un solicitante genérico al que no se le envían correos hasta cambiarlo.

**Seguridad (v1.6.2)** — recomendaciones de la revisión de ciberseguridad, detalle en [SECURITY.md](SECURITY.md)
- **Dominios de confianza** para el portal y los correos automáticos (Configuración → General).
- ~~Grupos privados~~: desde la v1.9 no hay grupos y todos los agentes ven todos los tickets.
- Login sin bloqueo del dueño de la cuenta (cookie de dispositivo), CSV sin fórmulas, IA con el texto del usuario marcado como dato y borrador sin contexto interno salvo pedido.

**Cierre de ciclo y calendario (v1.7)**
- **Cierre de ciclo ticket ↔ tareas**: cuando todas las tareas de proyecto vinculadas a un ticket pasan a Finalizado, el ticket recibe una nota privada automática ("🎉 La tarea de desarrollo DEV-42 vinculada a este ticket fue finalizada por @Agente. Ya podés validar y responder al usuario"), se avisa al agente asignado (o a los seguidores si no tiene) y, si el ticket estaba **En espera de desarrollo**, se reabre. Al usuario no se le responde solo. Se configura en Configuración → Proyectos y portfolio → Reglas ticket ↔ proyecto (qué estados cuentan como espera y a qué estado vuelve). La v1.7 agrega el estado "En espera de desarrollo" (pausa el SLA).
- **Roadmap en modo calendario** (Portfolio → Calendario): 12 meses con los proyectos que terminan en cada uno y la carga del mes; al elegir un mes, cada colaborador con todos sus proyectos y las horas que le tocan. Las horas estimadas se reparten parejo por día entre el inicio y el fin del proyecto, y en partes iguales entre el responsable y quienes tienen tareas asignadas. La capacidad para proyectos (por defecto 80 h por persona por mes) la cambia un administrador desde la misma pantalla.

**Base de datos y marca (v1.8)**
- **Explorador de la base de datos** (Configuración → Base de datos, **solo el superadmin**): todas las tablas con su cantidad de registros, búsqueda en todas las columnas, filtro por columna (incluido "es null"), orden y paginado. Con el **Modo edición** prendido se modifican registros (formulario según el tipo de cada columna y confirmación con el antes y el después) y se borran (hasta 200 por vez, escribiendo BORRAR; avisa qué tablas se borran en cascada y no deja borrar algo que otros registros usan). Los valores con flecha llevan al registro relacionado.
  - Cada cambio y cada borrado queda en la auditoría con el valor anterior y una copia de lo borrado.
  - No se muestran: sesiones, límites de intentos y otras tablas técnicas, ni columnas con claves o hashes. La auditoría, las migraciones y las claves de API son de solo lectura; las passkeys y los adjuntos solo se pueden borrar. El usuario superadmin no se modifica desde acá.
  - Los cambios no pasan por las reglas de la aplicación (avisos, SLA, automatizaciones): es para corregir datos puntuales. Antes de un cambio grande, descargá un respaldo.
- **Marca Hanseatica**: isotipo en la barra, el ingreso, el portal, la pantalla de carga y el ícono de la pestaña; logo completo en el ingreso; tipografía **Montserrat**; rojo `#C8102E` y amarillo `#F2A900`. Si cargaste otro logo o colores en Configuración → General, se respetan.

**Sin grupos, nombres de campos y orden por columna (v1.9)**
- **Se eliminaron los grupos.** La categoría técnica (con su subcategoría) es la única clasificación del tema; todos los agentes ven y trabajan todos los tickets. Al publicar, cada ticket pasa su grupo a la categoría técnica equivalente (mismo nombre, o la que es el comienzo del nombre del grupo, ej. "EQUIS - DESARROLLOS - …" → "Equis", y la subcategoría si su nombre aparece en el del grupo). Los que no tienen equivalente aparecen en Configuración → Campos del ticket para asignarlos a mano. Las reglas de automatización que usaban grupos pasan a la categoría técnica; las que no tienen equivalente quedan desactivadas con "(revisar: usaba grupo)". El importador de Desk365 convierte la columna "Grupo" de la misma forma. Se pierde la asignación en turno (round robin).
- **Nombres de los campos editables por el superadmin**: lápiz en cada título de Configuración → Campos del ticket (Estado, Área solicitante, Tipo de ticket, Categoría técnica, Subcategoría técnica) y una tarjeta para los demás (Prioridad, Asignado a, Contacto, Canal, SLA). Se usan en la lista, el detalle, el alta, los filtros, el inicio y los informes.
- **Lista de tickets**: cada columna se ordena tocando su encabezado (▲ ascendente / ▼ descendente). La categoría técnica y el área se cambian directo desde la lista, como la prioridad, el estado y el asignado, y también en las acciones masivas.

**Mover un ticket a un proyecto existente (v1.30.0)**
- En el ticket, botón **Mover a un proyecto** (también en Más). Se elige el proyecto (buscador por clave o nombre) y qué hacer en él:
  - **Crear una tarea nueva** (de entrada): título = asunto del ticket (editable), descripción = el primer correo con sus imágenes y el origen, **en Standby**, responsable = el líder del proyecto (o el que se elija).
  - **Sumarlo a una tarea que ya existe** del proyecto (las abiertas).
- **Estado del ticket**: de entrada, "En espera de desarrollo" (o el estado de espera configurado en Proyectos de desarrollo); se puede dejar como está.
- **Aviso al usuario** (marcado de entrada, con trato de usted): un mensaje editable con {{tarea}}, {{proyecto}} y {{ticket}}; queda como respuesta en la conversación y sale por correo.
- El ticket se vincula **a la tarea**, no al proyecto entero, así las reglas por etapas del proyecto no le escriben al usuario por cosas que no son su pedido. Cuando la tarea se finaliza, corre el cierre de ciclo de siempre: nota en el ticket, aviso al agente y reapertura si estaba en espera.
- Queda una nota en el ticket y en el historial de los dos. Reemplaza a "Vincular a un proyecto existente" del menú Más.
- Corrección: en el calendario del Portfolio, la capacidad para proyectos de cada persona se calcula con los mismos números redondeados que se muestran, así la cuenta "disponibles − operación − tickets" siempre cierra (en algunos meses daba 0,1 h de diferencia).
- Sin migración.

**Solo los dominios permitidos crean tickets por correo (v1.29.0)**
- En Configuración → Portal → Dominios de confianza, la lista acepta **dominios** (`hanseatica.com` o `@hanseatica.com`, con sus subdominios) y también **direcciones puntuales** (`soporte@proveedor.com`), para dejar pasar a alguien externo sin abrir todo su dominio.
- Casilla nueva **"Solo estos dominios y direcciones crean tickets por correo"**: los correos **nuevos** de cualquier otro remitente entran directo a **Spam**, sin responsable, sin respuesta automática, sin avisos a los agentes y sin pasar por la IA. No se pierde nada: se revisan en la vista Spam.
- En un ticket que entró a Spam por eso, un aviso **"Remitente no permitido"** con dos botones (supervisores y administradores): **Permitir el dominio** o **Permitir solo esta dirección**. Lo agrega a la lista y saca el ticket de Spam; queda en el historial y en la auditoría.
- Las **respuestas a tickets que ya existen** entran siempre, y los tickets que crea un agente a mano no se ven afectados. Las personas del directorio de Microsoft 365 siguen contando como permitidas (si esa opción está tildada).
- Con la casilla apagada, todo sigue como antes. Sin migración.

**Exportar la lista de proyectos a Excel o PDF (v1.28.0)**
- En Proyectos hay dos botones nuevos, **Excel** y **PDF**, que exportan **lo que se está viendo**: los proyectos filtrados, en el orden de la pantalla, con las **columnas elegidas** para la Lista (y la clave de cada proyecto adelante).
- **Excel**: un .xlsx con encabezado fijo y autofiltro; las fechas salen como fechas, el avance como porcentaje y las horas como números. Las horas estimadas solo salen para quien gestiona el portfolio o es supervisor (igual que en pantalla).
- **PDF**: abre una versión para imprimir (A4 horizontal) con el título, la fecha, la cantidad de proyectos y los filtros aplicados; se guarda eligiendo "Guardar como PDF" en la ventana de impresión.
- Sin migración.

**Contacto del área y resumen diario de los proyectos (v1.27.0)**
- Cada proyecto puede tener un **contacto del área solicitante** (en los datos del portfolio: al crearlo, al convertir un ticket o en Configuración del proyecto). Se escribe su correo y sugiere los contactos que ya tiene la mesa; si no existe, se da de alta. Al **convertir un ticket**, el contacto es, de entrada, quien pidió el ticket.
- Ese contacto recibe **un solo correo por día** con las tareas del proyecto que se **finalizaron** desde el resumen anterior y el avance del proyecto. Cada tarea se avisa **una sola vez** (si se reabre y se vuelve a finalizar, no se repite). Las subtareas no se avisan. Al cambiar el contacto, lo ya finalizado no se le manda al nuevo.
- Se puede apagar por proyecto (casilla "Mandarle el resumen diario") y, desde la configuración del proyecto, **mandar ahora** lo pendiente.
- El texto se edita en Configuración → Correos a los usuarios → **Resumen diario de un proyecto** (variables {{proyecto.nombre}}, {{proyecto.avance}} y {{tareas}}), con prueba.
- En el historial de cada tarea figura a quién se avisó. En la lista de proyectos se puede agregar la columna **Contacto del área**.
- Sale en la tarea diaria (`/api/cron/daily`, 11:00 UTC = 8:00 hs).
- **Migración 28**: `projects.contact_id`, `projects.notify_contact` e `issues.done_notified_at` (las tareas ya finalizadas quedan como avisadas).

**Columnas de la lista de proyectos (v1.26.0)**
- En Proyectos, vista **Lista**, hay un botón **Columnas** (igual al de la lista de tickets): se eligen las columnas que se ven y su orden (arrastrando o con las flechas), y se ajusta el ancho arrastrando el borde del título (doble clic la ajusta al contenido). **Proyecto** queda siempre visible. **Restablecer** vuelve a lo de fábrica.
- Columnas nuevas para elegir: **Origen, Sector IT, Área solicitante, Inicio, Salud, Horas estimadas, Horas registradas, Etapa o tarea actual, Integrantes, Tareas, Sprint activo y Creado**. Las fechas de inicio y fin son las reales del proyecto (las mismas del Portfolio).
- Se guarda por agente, en la base (te sigue en otra computadora), aparte de las columnas de la lista de tickets.
- Sin migración.

**Comparativa de tickets (v1.25.0)** — Informes → Comparativa
- Pestaña nueva para ver cómo evolucionan los tickets: agrupados por **mes, trimestre o año**, en los últimos 12 meses, un año en particular o desde el comienzo, y con la opción de **comparar con el año anterior**.
- Arriba: **ingresados**, **cerrados** (resueltos o cerrados en el período), la **diferencia** entre los dos, los **abiertos al cierre** del período y el **tiempo de resolución** promedio en horas laborales, con su variación contra el período anterior (o el año anterior).
- Gráfico con ingresados y cerrados por período, la línea de abiertos al cierre y, si se compara, los ingresados del año anterior.
- **Detalle**: una tabla por **agente, área solicitante, usuario, categoría técnica, canal, tipo o prioridad**, contando ingresados, cerrados, abiertos al cierre o tiempo de resolución; con total, tendencia y variación del último período. Por usuario se muestran los 10 con más tickets y el resto junto. Tocando una celda de ingresados se abre la lista de esos tickets.
- Filtros por agente, área y categoría técnica (se recuerdan) y descarga a Excel (CSV) de la tabla tal como se ve.
- No cuentan spam, papelera ni los tickets combinados en otro. Sin migración.

**Prueba de los correos a los usuarios (v1.24.1)**
- En Configuración → Correos a los usuarios, el botón **Enviar una prueba** abre una ventana para escribir **a qué correo** mandarla. Viene completada con el último correo usado o con el del usuario, si es válido. Antes la prueba iba siempre al correo del usuario, y con el superadministrador (que no tiene un correo real) fallaba con un error en inglés.
- Si el servicio de correo rechaza el envío, el error se muestra en castellano (destino inválido, buzón no encontrado, falta de permiso o demasiados envíos).
- Sin migración.

**Proyectos nuevos con tareas en lugar de etapas (v1.24.0)**
- Al crear un proyecto o convertir un ticket en proyecto (de cualquier tipo), lo que antes eran **etapas** ahora son **tareas iniciales**: cada renglón se crea como **tarea en Standby**, asignada al responsable, con sus fechas, para moverla después por el tablero (Standby, En curso, Test y Finalizada). Las reglas de fechas son las mismas: el inicio de la primera y el fin de la última; las del medio se reparten solas.
- El **Roadmap** del proyecto y del Portfolio dibujan esas tareas con sus fechas, y el avance del proyecto es el promedio del avance de sus tareas.
- **Ciclo con el ticket**: el proyecto queda "en curso" en cuanto alguna tarea avanza, y la "etapa actual" es la tarea en curso más adelantada, así las reglas de etapa (por ejemplo, "Testing") se aplican cuando una tarea con ese nombre entra en curso.
- Los proyectos que ya existían siguen con sus etapas. Por la API se pueden seguir pidiendo etapas con `phase_kind: "epic"`.
- Sin migración.

**Avance por tarea, administrar vistas y filtros más claros (v1.23.0)**
- **Avance de cada tarea**: en el panel de la tarea hay una barra **Avance** (de 0 a 100 %, de a 5). El avance de la etapa y del proyecto es el **promedio del avance de sus tareas** (las finalizadas cuentan 100 %): con 4 tareas, una al 100 % y tres al 0 %, el proyecto va 25 %; si se suma una quinta, se recalcula (20 %). Las subtareas no cuentan como tareas del proyecto. Vale para el Portfolio, el resumen del proyecto, las etapas del tablero y los tickets vinculados.
- El avance va de la mano del estado: llevar la barra a 100 % deja la tarea **Finalizada** y finalizarla la pone en 100 %; bajar de 100 una finalizada la reabre; una tarea en Standby que empieza a avanzar pasa a En curso. Si se reabre una tarea que estaba al 100 %, vuelve a 0 %.
- En la lista de tareas de una etapa se ve el % de las que van avanzando, y el resumen dice "1/4 finalizadas · avance 40 %".
- **Administrar vistas**: botón de engranaje en "Vistas personalizadas". Se puede renombrar, compartir o dejar de compartir, reemplazar los filtros de la vista por los que se están viendo, y eliminar. Las vistas compartidas por otros se ven, pero solo las cambia quien las creó o un administrador.
- **Filtros**: las listas con Ctrl+clic pasan a ser **casillas**, con buscador en las listas largas y la cantidad elegida al lado del título. El filtro por agente es **"Agente (asignado a)"**.
- Sin migración.

**Horas calculadas, tiempo de resolución y filtros (v1.22.0)** — Informes → Horas
- Modo **Calculado** (de entrada) y **Registrado**:
  - **Calculado**: lo que le toca a cada persona aunque no registre horas. **Proyectos**: sus horas estimadas, con el mismo reparto del calendario del Portfolio (parejo entre el inicio y el fin, y en partes iguales entre el responsable y quienes tienen tareas asignadas; los finalizados o cancelados no cargan). **Operación**: lo planificado de las rutinas (si ya se hizo, lo registrado). **Tickets**: cada ticket resuelto en el período suma a quien lo tenía asignado sus horas registradas o, si no tiene, el **tiempo típico de su categoría técnica**.
  - **Registrado**: solo lo que cada persona cargó a mano, como antes.
- La columna de la derecha muestra la **ocupación** contra las horas disponibles: en rojo si pasa el 100 %.
- **Tiempo de resolución de tickets**: por persona, cuántos resolvió en el período y cuántas horas laborales tardaron en promedio, la mediana y el que más tardó (entre que se abrió y se resolvió, con el horario de atención y los feriados). Es un indicador de demora: no se suma a las horas.
- **Filtros**: persona, origen (tickets, proyectos u operación), proyecto y categoría técnica de los tickets. Se recuerdan.
- **Configuración → Categorías técnicas**: columna **Tiempo típico (min)**, cuánto lleva normalmente un ticket de esa categoría. Vacío = 30 minutos.
- **Migración 27**: `tech_categories.std_minutes`.

**Agenda de Operación: cuánto mirar hacia adelante (v1.21.1)**
- En la Agenda de Operación se elige cuánto mirar hacia adelante: **2 semanas, 30 días, 60 días o 90 días**. De entrada, 30 días (antes eran 2 semanas fijas). Cada agente lo elige y se recuerda.
- Si no hay nada en ese período, la Agenda ya no dice "No hay tareas con estos filtros": dice hasta qué fecha mira y **cuál es la próxima tarea** (por ejemplo, "La próxima es Capacitaciones Seguridad, el lunes 07/12"), con un botón para mirar 90 días.
- Sin migración.

**Combinar tickets eligiendo el principal (v1.21.0)**
- **Desde la lista**: se seleccionan 2 o más tickets → Acciones → **Combinar tickets…**. **Desde un ticket**: Más → **Combinar con otros tickets…**; se agregan otros por número o asunto y sugiere los **otros tickets abiertos del mismo usuario**.
- Se elige **cuál queda como principal** (de entrada, el más antiguo). Cada ticket muestra usuario, fecha, mensajes, adjuntos, estado, responsable y el comienzo del texto. La ventana resume qué va a pasar y avisa si los tickets son de usuarios distintos.
- Al combinar, la conversación de los demás pasa al principal en orden de fecha, con cada mensaje marcado **"de #N"**. También pasan adjuntos, horas registradas, vínculos con proyectos, tareas y sistemas críticos, registros de Operación, seguidores, etiquetas y CC. Los demás quedan cerrados como **"Combinado en #N"**, y si el usuario responde un correo viejo, entra al principal.
- Opcional: avisar por correo a los usuarios de los tickets combinados que se les va a seguir respondiendo en el principal (sale sin marcar).
- Ahora lo puede hacer **cualquier agente** que vea todos los tickets involucrados (antes, solo supervisores, de a dos y escribiendo el número). Hasta 20 tickets por vez. Queda en el historial de todos.
- Sin migración.

**Columnas de la lista de tickets (v1.20.0)**
- Botón **Columnas** en la barra de la lista: se eligen las columnas que se ven (casilla) y su orden (arrastrando, o con las flechas desde el teclado). **Asunto** queda siempre visible. **Restablecer** vuelve a lo de fábrica.
- Columnas nuevas para elegir: **Número, Empresa, Subcategoría, Tipo, Última actividad, Actualizado, Vence el SLA y Etiquetas**. Las que tienen orden se ordenan tocando el título, como las demás.
- **Ancho con el mouse**: se arrastra el borde derecho del título de la columna (mínimo 60 px; mientras se arrastra se ve el ancho). **Doble clic** en ese borde la ajusta al contenido. Mientras nadie toca los anchos, la tabla se acomoda sola como siempre.
- Se guarda **por agente y por vista**, en la base: te sigue en otra computadora y no cambia lo que ven los demás. "Mis abiertos y pendientes" arranca con columnas pensadas para el día a día (asunto, contacto, prioridad, estado, vence el SLA y última actividad).
- **Vistas compartidas**: las columnas de quien creó la vista son el punto de partida de los demás; cada uno las puede ajustar para sí.
- La exportación a CSV sigue sacando todos los campos.
- Corrección: al guardar una vista con el filtro **Versión** (o las fechas de creación), ahora el filtro queda guardado.
- **Migración 26**: tabla `user_view_prefs` y `custom_views.columns`.

**Versión de la solución en los tickets de Equis (v1.19.0)**
- Los tickets de las categorías técnicas de **Equis** tienen un campo nuevo, **Versión de la solución**, en el panel de propiedades: en qué versión viene la solución del problema.
- Siempre con número y año: **"versión 11 2026"**. Si se escribe "11/2026", "version 11 2026" o "11-2026", se guarda igual, "versión 11 2026", para que los filtros y los informes agrupen bien. Mientras se escribe, sugiere las versiones ya usadas. Cualquier otro formato se rechaza con un mensaje que explica cómo va.
- **Lista de tickets**: columna **Versión** al lado de la categoría técnica, que se puede ordenar (por año y número, no alfabéticamente), y filtro **Versión de la solución** (con la opción "Sin versión"). Se puede guardar como vista.
- **Informes**: la versión sale en el Explorador (fuente Tickets), en la exportación de la lista y en la API (`version`). El cambio queda en el historial del ticket.
- **Configuración → Categorías técnicas**: columna **Pide versión** para elegir qué categorías la tienen. De entrada, las que se llaman "Equis".
- **Mi trabajo**: los tickets también muestran la vista previa de la última actividad al dejar el mouse sobre el asunto.
- **Migración 25**: `tickets.version` y `tech_categories.has_version`.

**Vista previa de la última actividad (v1.18.0)**
- En la lista de tickets, al dejar el mouse unos instantes (0,7 s) sobre el asunto de un ticket, aparece un recuadro con **lo último que pasó**: quién lo hizo, qué fue (creó el ticket, respondió el usuario, respuesta, nota privada o reenvío), hace cuánto y la fecha y hora, y el texto.
- El texto se muestra limpio: sin el historial citado del correo ni imágenes, y cortado a unas líneas. Las notas privadas se ven con su fondo amarillo.
- Abajo: cuántos mensajes tiene el ticket, si tiene adjuntos o imágenes, y un aviso cuando lo último es del usuario y espera respuesta.
- Se cierra al sacar el mouse o con Esc; si se pasa el mouse al recuadro, queda abierto. También se abre llegando con Tab. En pantallas táctiles no aparece.
- Se pide recién cuando se abre y se guarda un minuto (si el ticket tiene novedades, se vuelve a pedir).
- Sin migración.

**Imágenes pegadas en el texto (v1.17.3)**
- Las capturas que se pegan (Ctrl+V) o se arrastran al editor quedan **en el texto, donde está el cursor**, en su propio renglón. Antes se agregaban como adjuntos `captura-….png`. Vale para respuestas, notas (también al editarlas), reenvíos, tickets nuevos, y la descripción y los comentarios de las tareas de proyectos.
- Se guardan como imágenes del mensaje, con los mismos permisos que cualquier adjunto, y no se listan como archivos sueltos. Al tocar una imagen se abre en tamaño completo.
- **En los correos al usuario** (respuestas y reenvíos) viajan incrustadas en el cuerpo, así el usuario también las ve en su lugar.
- Las imágenes de más de 1 MB se achican antes de mandarlas (hasta 1920 px de ancho). El máximo por imagen es 3 MB.
- Lo que se copia de Excel o Word (que trae texto además de una imagen) se sigue pegando como texto. Los archivos que no son imágenes se siguen agregando como adjuntos.
- Las imágenes que ya estaban adjuntas, como las `captura-….png` de antes, se ven como **miniaturas** en el ticket y en la tarea, en lugar de un nombre de archivo.
- Sin migración.

**Correos que no entraban como tickets (v1.17.2)**
- **Adjuntos**: se piden de una forma que funciona con cualquier tipo de adjunto. Antes, un correo con un correo adjunto ("Elemento de Outlook") podía hacer fallar el pedido: el correo se reintentaba cada minuto y nunca llegaba a ser ticket.
- **Correos adjuntos**: se guardan como archivo `.eml`, que se abre con Outlook desde el ticket.
- **Si los adjuntos fallan 3 veces seguidas**, el correo entra igual, sin adjuntos y con un aviso en el mensaje para verlos en el buzón.
- **Un adjunto de más de 3 MB** ya no frena el correo (antes, a los 3 intentos, iba a cuarentena): el ticket se crea y queda anotado qué archivo no se guardó. Lo mismo con los vínculos a OneDrive o SharePoint.
- **Correos ya abiertos en Outlook**: con carpeta de procesados configurada, la app toma todo lo que está en la Bandeja de entrada de los últimos 7 días, aunque alguien lo haya abierto. Antes solo tomaba los no leídos. Sin carpeta de procesados, sigue tomando solo los no leídos.
- **Imágenes pegadas**: se piden aunque Microsoft indique que el correo no tiene adjuntos (pasa cuando solo trae imágenes en el cuerpo). Completa el arreglo de la v1.17.1.
- Sin migración.

**Imágenes pegadas en los correos (v1.17.1)**
- Las imágenes que vienen dentro del cuerpo de un correo (capturas pegadas, logos e íconos de la firma) ahora se ven en su lugar, en tickets nuevos y en respuestas. Antes se descartaban y quedaba un espacio en blanco o el texto alternativo de la imagen.
- Se guardan como adjuntos del mensaje, con los mismos permisos que cualquier adjunto del ticket, pero no se listan como archivos sueltos. Una imagen incrustada de más de 3 MB no frena el correo: queda sin mostrarse.
- Vale para los correos que entran desde esta versión: los que ya se recibieron no recuperan sus imágenes.
- **Migración 24**: `attachments.inline` y `attachments.content_id`.

**Horas del equipo y capacidad por persona (v1.17.0)**
- **Informes → Horas** (pestaña nueva): lo que registró cada persona de IT en **tickets**, **proyectos** y **operación**, por semana o por mes, contra sus **horas disponibles** (días hábiles del período × horas por día × % dedicado a IT). Muestra también lo **sin registrar**. Al tocar una persona se ve su hoja de la semana día por día (o, en el mes, en qué registró horas, de mayor a menor), con enlaces a cada ticket, tarea o a Operación.
- **% dedicado a IT** por persona (100, 75, 50, 25 o 0 %): lo cambia un administrador desde la misma pantalla. Sirve, por ejemplo, para quien reparte su jornada con gestión.
- **Calendario de Informes**: capa nueva **Operación**, con cada vez que toca una tarea repetitiva (tachada si ya se hizo). Sale prendida.
- **Explorador**: las horas registradas tienen las columnas **Origen** (Ticket, Proyecto u Operación) y **Tarea de operación**. La vista "Horas por persona" ya las incluye.
- **Portfolio → Calendario**: la capacidad para proyectos ya no es la misma para todos. Cada persona tiene la suya, mes a mes: horas disponibles − operación planificada (sale de las rutinas, con los turnos) − horas en tickets (promedio de los 3 meses anteriores). Debajo de cada persona se ve la cuenta. La capacidad fija sigue configurada solo para quien no tiene horas calculadas.
- **Migración 23**: `users.it_pct` (por defecto 100).

**Operación de IT (v1.16.0)** — menú Operación
- Un módulo nuevo para lo que el equipo hace y no es ni un ticket ni un proyecto: backups, controles, parches, altas y bajas, renovaciones. Cada **tarea** dice qué hay que hacer, quién (si son varias personas, se turnan), cuánto lleva, hasta qué hora y los pasos a seguir.
- **Repetición**: una vez, diaria (con o sin días hábiles), semanal (los días que se elijan), mensual (el día N, o el primer/segundo/tercer/cuarto/último lunes… o día hábil, todos los meses o cada 2, 3, 6 o 12) y anual. Si la fecha cae en fin de semana o feriado (los del horario de atención), se deja, se adelanta o se pasa al día hábil siguiente. Al cargarla se ven las próximas 8 fechas.
- **Agenda**: vencidas, hoy, lo que queda de la semana y las próximas dos semanas (las que tienen aviso anticipado aparecen antes). Filtros Mías / Todo el equipo, persona y categoría; se recuerdan. Al costado, las horas de operación de la semana por persona.
- **Registrar**: al tocar una tarea se tildan los pasos, se indica el tiempo dedicado, quién la hizo, el resultado (Bien, Con observaciones o Falló) y una nota. Si falló, se puede abrir un **ticket** asignado a quien la hizo. También se puede **omitir** con motivo o volver a pendiente. Las diarias que pasan sin registrar se consideran omitidas; las demás quedan vencidas.
- **Horas**: el tiempo registrado se guarda en la misma tabla que las horas de tickets y proyectos, así que suma en las horas de cada persona.
- **Rutinas**: la lista de tareas con la próxima fecha, los responsables, el tiempo y las últimas ocurrencias en colores. Se pausan sin perder el historial. Las cambia o elimina quien la creó o un supervisor; con registros, solo se pausan.
- **Inicio** muestra una alerta con lo vencido y lo de hoy, y **Mi trabajo** suma una tarjeta Operación.
- **Migración 22**: tablas `ops_routines` y `ops_records` y la columna `time_entries.ops_record_id`. Entran en el respaldo.

**Editar notas privadas (v1.15.1)**
- Las notas privadas de un ticket tienen un lápiz para editarlas. Las edita quien la escribió o un supervisor o administrador. Las respuestas al usuario y los reenvíos no se editan (ya salieron por correo), y tampoco las notas automáticas.
- La nota queda marcada "(editada)"; al pasar el mouse se ve quién la editó y cuándo. En el historial del ticket figura "editó una nota privada".
- El texto anterior no se guarda: muchas veces se edita para sacar un dato sensible, como una clave. Sin migración.

**Estados de las tareas: Standby, En curso, Test y Finalizada (v1.15.0)**
- Las tareas y subtareas tienen cuatro estados propios: **Standby**, **En curso**, **Test** y **Finalizada**. Son los mismos en todos los proyectos. Las etapas (épicas) siguen con el flujo del proyecto (por ejemplo Backlog, Análisis, Desarrollo, Testing, Producción).
- En la lista de tareas de una etapa y en la de subtareas de una tarea, cada fila tiene una **casilla** para pasarla a Finalizada de un toque y una **etiqueta de estado** que se toca para elegir cualquiera de los cuatro, sin abrir la tarea. Las finalizadas se ven **tachadas**. Al desmarcar la casilla, la tarea vuelve al estado que tenía. Cada cambio muestra un aviso con **Deshacer**.
- Arriba de la lista: cuántas están finalizadas y el porcentaje, una barra de colores con cuántas hay en cada estado y la opción **Ocultar finalizadas** (cada agente la recuerda). Standby no cuenta como avance.
- El **Tablero Kanban** tiene las cuatro columnas; las tareas se arrastran entre ellas y las finalizadas se ven tachadas. Las etapas, con su estado y avance, pasan a una franja arriba del tablero (se ocultan con "Mostrar etapas"). Los límites WIP del flujo ya no se muestran en el tablero.
- La **Lista**, el **Backlog**, **Mi trabajo** (agrupado en En curso, En test y En standby), el detalle de la tarea y las tareas vinculadas a un ticket muestran el estado nuevo. La API de exportación suma el campo `task_state` (`standby`, `in_progress`, `test`, `done`).
- Sigue igual: el avance de las etapas y del portfolio cuenta las Finalizadas; si todas las tareas quedan Finalizadas el proyecto pasa solo a Finalizado; finalizar una tarea vinculada a un ticket dispara el cierre de ciclo.
- **Migración 21**: `issues.task_state` e `issues.task_state_prev`. Las tareas existentes pasan solas: las pendientes a Standby, las en curso a En curso, las que están en un estado de pruebas (Testing, En revisión) a Test y las hechas a Finalizada.

**Todos los tickets en una vista (v1.14.4)**
- Al lado del paginado de la lista de tickets se elige cuántos ver: 50, 100, 200 o 500 por página, o **Todos** (hasta 2000). Cada agente elige el suyo y queda guardado.

**Contactos activos e inactivos (v1.14.3)**
- En Contactos hay solapas **Activos / Inactivos / Todos** y, para supervisores y administradores, casillas para marcar varios contactos a la vez como activos o inactivos (también desde la ficha de cada contacto).
- Un contacto inactivo no aparece en la lista ni en las sugerencias al cargar un ticket. Sus correos siguen entrando como tickets, para no perder pedidos.
- Si lo marcaste inactivo a mano, la sincronización con Microsoft 365 no lo vuelve a activar. Migración 20: `contacts.inactive_manual`.

**Equipos del solicitante (v1.14.2)**
- Si a la app de Azure le falta el permiso de Intune (`DeviceManagementManagedDevices.Read.All`), el ticket ahora lo dice claro en lugar de mostrar el error crudo de Microsoft. Los supervisores ven qué permiso falta; los agentes, que avisen a un administrador. Cuando el solicitante simplemente no tiene equipos, el mensaje es "El solicitante no tiene equipos administrados en Intune".
- Los errores de Microsoft 365 en general se muestran sin el bloque técnico (JSON, Operation ID, URL).

**Corrección (v1.14.1)**
- El calendario del Portfolio se veía descuadrado: compartía nombres de estilos con el nuevo calendario de Informes. Ahora cada uno tiene los suyos.

**Informes: roadmap, calendario y explorador (v1.14.0)**
- **Informes** ahora tiene pestañas: Resumen (lo de siempre), **Roadmap**, **Calendario** y **Explorador**. Las tres nuevas se pueden **maximizar** (botón o tecla **F**; **Esc** vuelve) y recuerdan cómo las dejó cada uno.
- **Roadmap**: todos los proyectos en una línea de tiempo, con zoom por semanas, meses, trimestres o año; agrupados por sector IT, tipo, líder, estado, área o prioridad; color por salud, tipo o proyecto. Cada proyecto despliega sus etapas; la parte llena de la barra es el avance y el rombo, el fin. Una línea roja punteada muestra el **desvío** respecto del fin planificado (la primera fecha de fin que se cargó). Abajo, la **carga del equipo**: tareas abiertas por persona y por semana. Tocando una barra se ve el detalle. **Imprimir / PDF** lo arma en una hoja horizontal.
- **Calendario**: mes, semana o agenda (45 días), con capas que se prenden y apagan: inicio y fin de proyectos, etapas, tareas que vencen, tickets por vencer el SLA, sprints, vuelta estimada de sistemas críticos y feriados. Filtro por persona; cada evento abre su proyecto, tarea o ticket.
- **Explorador**: grilla a medida con cualquier campo de tickets (incluidos los personalizados), proyectos, tareas y etapas, contactos y horas registradas. Se pueden mezclar en una sola lista (los **campos comunes** como Responsable, Área o Vence/fin toman el dato equivalente de cada tipo) o relacionar **tickets con su proyecto y contacto** y **tareas con su proyecto**. Orden, agrupación con subtotales, filtro por columna (en números: `>5`, `<=10`), totales, reordenar columnas arrastrando, período para tickets y horas, exportación a Excel/CSV y **vistas guardadas** (propias o compartidas con los supervisores), más cinco vistas sugeridas.
- Solo para supervisores y administradores (los mismos que ven Informes). Migración 19: `projects.baseline_end` y `report_views`.

**Proyectos que se finalizan solos (v1.13.7)**
- Cuando todas las tareas (o etapas) de un proyecto quedan hechas, el proyecto pasa solo a **Finalizado** y el responsable recibe un aviso. Si después se reabre una tarea o se agrega una nueva, vuelve a **En curso**.
- Un Finalizado puesto a mano se respeta (no se reabre solo). No se tocan los proyectos recurrentes, archivados, cancelados ni los que no tienen tareas. Cuenta el avance de las tareas y etapas, no el porcentaje cargado a mano.
- Al publicar, los proyectos que ya estaban al 100 % pasan a Finalizado la primera vez que alguien abre la lista de proyectos (una sola vez).
- Migración 18: `projects.auto_done`.

**Avance en la lista de proyectos (v1.13.6)**
- La columna Avance de la lista (y de las tarjetas) muestra el mismo avance que el portfolio y la pantalla del proyecto: por etapas, por tareas o el cargado a mano, y un proyecto **Finalizado** figura al 100 %. Antes solo contaba las tareas sueltas, así que un proyecto armado por etapas quedaba en 0 %. El orden por avance usa el mismo valor.

**Filtros que se mantienen (v1.13.5)**
- La lista de tickets recuerda, por vista, los filtros, la búsqueda y el orden: se mantienen al recargar la página, al volver desde el menú o al abrir otra pestaña. Se guardan en el navegador de cada agente.
- Al lado de "Filtros" aparece **Limpiar** para sacarlos de una vez (el orden elegido se mantiene).

**Filtro de proyectos por persona (v1.13.4)**
- Quien carga un proyecto para otra persona ya no queda solo en el equipo (antes el formulario lo tildaba de fábrica): el equipo es el responsable más los que se elijan.
- Al cambiar el responsable (en pantalla o desde la planilla del portfolio), el nuevo se suma al equipo y el anterior sale, salvo que tenga tareas abiertas en el proyecto.
- Con "Persona" elegida, cada proyecto muestra por qué aparece: líder, en el equipo o con tareas.

**Tickets por correo sin recargar (v1.13.3)**
- Cuando entra un correo al buzón de Microsoft 365, el ticket **aparece solo** en la lista, en el Inicio y, si es una respuesta, dentro del ticket abierto (si el agente está escribiendo, solo se avisa). Funciona aunque la actualización automática esté apagada.
- La lectura del buzón que hace la app mientras los agentes la usan ya no queda a medio camino en Vercel (`waitUntil`): antes, si tardaba más de unos segundos, el correo recién se procesaba con la siguiente consulta.
- Para que los correos entren aunque nadie tenga la app abierta, dejá programada la lectura externa: un `POST` a `/api/m365/poll` cada 1–5 min con el encabezado `x-cron-key: <CRON_SECRET>` (por ejemplo en cron-job.org).

**Actualización automática y formato en los correos (v1.13.2)**
- La **lista de tickets se actualiza sola** (de fábrica cada 1 minuto; cada agente elige 30 s, 1, 2 o 5 min o apagado, al lado del botón Actualizar). No interrumpe: espera si hay tickets tildados, un menú o una ventana abiertos o se está escribiendo, y se pone al día al volver a la pestaña. Los tickets nuevos se marcan y aparece un aviso. El **Inicio** se actualiza cada 2 minutos.
- **Correos a los usuarios**: barra de formato para **negrita** (`**texto**`), _cursiva_ (`_texto_`), colores (`[rojo]texto[/rojo]`, también verde, azul, naranja, gris y el de la marca) y resaltado (`[resaltado]texto[/resaltado]`). Lo que escribe el usuario nunca se toma como formato.
- Los párrafos y renglones de los correos se ven separados también en Outlook (cada párrafo lleva su margen).

**Problema conocido en tickets nuevos (v1.13.1)**
- Si un ticket nuevo (por correo o portal) menciona un sistema crítico que tiene un problema informado, **se vincula solo** a ese problema y el usuario recibe el correo **"Problema conocido"** (ya lo sabemos, mensaje del agente y hora estimada de resolución) en lugar del "recibido" o la respuesta automática. Cuando el sistema se marca resuelto, ese ticket recibe el "ya funciona normalmente" como los demás.
- Se reconoce por las **palabras para reconocerlo** de cada sistema (Configuración → Sistemas críticos; en el asunto o el texto, sin contar la firma) o por su **tema del ticket**. Sin palabras cargadas, por el nombre y solo en el asunto. En el ticket se ve "Vinculado automáticamente" (se puede desvincular). En el portal, "Mi problema es otro" evita el vínculo. Se apaga en las opciones de Sistemas críticos; el texto se edita en Correos a los usuarios.

**Correos a los usuarios (v1.13)**
- **Configuración → Correos a los usuarios**: asunto y texto de "Ticket recibido" (por correo y desde el portal), del texto que rodea a la respuesta automática y de "Ticket resuelto", más el botón y la nota al pie de todos. Texto simple con variables (`{{contacto.nombre}}`, `{{ticket.numero}}`, `{{ticket.asunto}}`, `{{contacto.area}}`, `{{empresa}}`, `{{mesa}}`, `{{sugerencias}}`), vista previa en vivo, "Volver al texto de fábrica" y "Enviarme una prueba". El asunto siempre lleva `[#número]` (si se borra, se agrega solo) para que las respuestas vuelvan al ticket. Los interruptores de "avisar al crear / al resolver" se mudaron acá.
- El saludo usa el nombre de pila con mayúscula; si el "nombre" es solo el usuario del correo (ej. admin@…), queda "Hola,".
- **Reglas de respuesta automática** (Configuración → Inteligencia artificial): ahora gana la que mejor encaja y no la primera de la lista. Cada palabra clave en el asunto vale más que en el texto, y la firma del correo ("Enviado desde Outlook…", avisos legales) no cuenta.

**Área solicitante desde el área del contacto (v1.12.1)**
- Al crear un ticket (por correo, portal o agente), si no se eligió área solicitante ni la puso una regla, se toma la del **área del contacto** (su ficha o el "Departamento" del directorio de Microsoft 365). Se compara sin mayúsculas ni tildes con el nombre, la descripción y los **otros nombres** de cada área (Configuración → Campos del ticket). También al cambiar el contacto de un ticket sin área, y en el portal queda preelegida.
- Configuración → Campos del ticket muestra las **áreas de contactos sin equivalencia** (ej. "Sistemas"): se asignan a un área existente (queda como otro nombre) o se crean como área nueva, y se completan los tickets que habían quedado sin área. La tarea diaria también completa los que falten.

**Portal solo con Microsoft y partes configurables (v1.12)**
- **De fábrica, el portal pide ingresar con la cuenta de Microsoft de la empresa**: sin sesión solo se ve la pantalla de ingreso, y ninguna ruta del portal responde (artículos, estado, crear, consultar, mis tickets, ver un ticket). Cada persona ve solo sus tickets; las cuentas invitadas no entran. El enlace "Ver el ticket" de los correos pide ingresar y después vuelve a ese ticket (solo si es de quien ingresó). Sin enlaces de acceso por correo.
- **Configuración → Portal**: mostrar u ocultar el portal, título, acceso (**solo con Microsoft**, recomendado, o **abierto** como antes) y qué partes se muestran: buscador y artículos, estado de los sistemas críticos, consultar un ticket, crear tickets y mis tickets. Cada parte apagada desaparece del menú y del inicio, y su ruta deja de responder. Si Microsoft 365 no está conectado, la pantalla de ingreso avisa con el correo de soporte.
- Los ajustes del portal que estaban en General → Mesa de ayuda pasaron a esta sección.

**Sistemas críticos (v1.11)**
- **Configuración → Sistemas críticos**: la lista de sistemas (CRM, Equis, correo, VPN…), con descripción, orden, si es **público** (se ve en el portal) o solo interno, y opcionalmente el **tema del ticket** relacionado.
- **Inicio de los agentes**: panel arriba de todo con el estado de cada sistema. Tocando uno se informa el problema: **Caído**, **Degradado** o **Mantenimiento**, en cuánto se resuelve (30 min, 1 h, 2 h, 3 h, 4 h, mañana 9 hs u otra hora), un mensaje para los usuarios y los tickets relacionados. Después se actualiza o se marca **Resuelto**; al resolver, se puede responder solo a los solicitantes de los tickets relacionados ("ya funciona normalmente") y dejarlos resueltos. Cada cambio queda en el historial; el equipo recibe una notificación cuando un sistema empieza a fallar y cuando vuelve.
- **Desde un ticket**: "Es un problema de un sistema crítico" lo suma al problema ya informado o abre el aviso para informarlo.
- **Portal público**: debajo del buscador, el estado de los sistemas públicos con el mensaje y la **hora estimada de resolución**; si la hora pasó y nadie la actualizó, dice "Demorado" (y se le avisa a quien lo informó). Al crear un ticket, si el asunto o el tema apuntan a un sistema con un problema informado, se avisa para no repetir el reclamo.
- No es un monitoreo automático: muestra lo que informa la mesa de ayuda. Opciones: ocultarlo del portal, apagar el aviso al crear tickets, y que solo supervisores y administradores puedan informar.

**Portal: consulta por número y "Mis tickets" con Microsoft (v1.10.0 – v1.10.1)**
- **Consultar el estado de un ticket** (inicio del portal y `/portal#/consultar`): número de ticket + correo con el que se abrió (o de alguien en copia). Muestra asunto, estado, fechas, el avance si se convirtió en proyecto y **toda la conversación con el usuario** (sus mensajes y las respuestas de la mesa; nunca las notas internas). Es de solo lectura: para responder o descargar adjuntos hay que ingresar con Microsoft o usar el enlace del correo (v1.10.1). Si el número o el correo no coinciden, el mensaje es siempre el mismo (no se revela qué números existen). Topes: 60 consultas por hora por IP, 20 por correo, y se traban por un rato un número con 10 intentos fallidos o una IP con 20 (quien ingresó con Microsoft no se traba con su ticket).
- **Ingresar con Microsoft** (botón "Ingresar" arriba a la derecha y en Mis tickets): cualquier empleado del tenant de la empresa (no las cuentas invitadas) entra con su cuenta y ve **solo sus tickets**: los de su contacto del directorio (por su id de Entra) y los de contactos sin vincular con su correo principal o su usuario. Si un correo se reasigna a otra persona, la nueva no ve los tickets de la anterior. Puede filtrarlos (abiertos / resueltos / todos), buscarlos, abrir cada uno, responder, adjuntar, marcarlo resuelto y crear tickets nuevos (quedan a su nombre). Con sesión, la consulta por número pide solo el número.
- No da acceso a la mesa de ayuda ni crea agentes: es una sesión aparte del portal (cookie `__Host-hd_portal`, 12 horas). "Anular todos los enlaces del portal" o apagar la opción cierran estas sesiones.
- Usa **la misma app de Entra y el mismo redirect URI** (`/api/auth/ms/callback`) del ingreso de agentes: infraestructura no tiene que registrar nada nuevo. No exige el grupo de agentes.
- Se apaga en **Configuración → General → Mesa de ayuda → "Ingreso con Microsoft en el portal"** (encendido de fábrica; aparece solo con Microsoft 365 configurado).

**Responsable del proyecto (v1.9.9)**
- El **Líder** de la lista de proyectos y el **Responsable** del portfolio son el mismo dato: se elige en Configuración del proyecto → Datos → "Líder (responsable)". Los *miembros* son el equipo.
- Si un proyecto no tiene responsable (por ejemplo, importado con alguien que no es agente), la lista y el portfolio lo marcan "Sin responsable", Configuración lo avisa, y al guardar **un solo miembro** ese miembro queda como responsable.

**Mascota en el inicio de sesión (v1.9.7)**
- El isotipo de Hanseatica cobra vida en la pantalla de ingreso y en la de instalación: mira mientras se escribe el usuario, se tapa los ojos en la clave, espía con un ojo con "Ver clave", frunce el ceño si la clave está mal y pega un saltito al entrar. Archivos del kit sin cambios: `public/js/mascota.js` y `public/css/mascota.css`; la integración está en `public/js/mascota-login.js`.
- Se apaga en **Configuración → General y marca → "Mascota en el inicio de sesión"** (encendida de fábrica). Con la marca de fábrica usa los colores exactos del logo; si cambiás el color principal o el de acento, los sigue.
- Pruebas en navegador: `npm run test:e2e` (la primera vez en tu PC: `npx playwright install chromium`).

**Seguridad (v1.9.6)** — detalle punto por punto en `SECURITY.md`
- Un correo raro ya no traba la entrada de tickets: si falla 3 veces va a la carpeta "Mesa de ayuda - No procesados" del buzón.
- Agentes: papelera/spam de a 10 tickets; combinar y exportar, supervisores o más; sprints, quien configura el proyecto.
- Portal: enlaces de 30 días sin renovación, adjuntos con enlace de 5 minutos y botón para anular todos los enlaces.
- IA sin enlaces ajenos ni teléfonos; el alta desde el portal no reenvía el texto cargado.
- Topes de correos por agente; imágenes externas de los correos bloqueadas hasta "Mostrar imágenes"; logo solo PNG/JPG/WebP; respaldo con escape fijo y passkeys.

**Kanban, etapas en el tablero e ingreso (v1.9.5)**
- **Kanban con tres estados**: Pendiente → En curso → Hecho. Los proyectos Kanban que tenían el flujo original de cuatro estados se actualizan solos al publicar (lo que estaba en "Seleccionado" pasa a "Pendiente"); los flujos que ya se habían personalizado no se tocan.
- **Las etapas del proyecto se ven en el tablero** (por ejemplo Relevamiento y análisis, Desarrollo, Testing e Implementación) como tarjetas con su número, fechas y avance, y se mueven entre estados igual que las tareas. La casilla "Mostrar etapas" las oculta (se recuerda en cada navegador).
- **Ingreso solo con usuario y clave o con Microsoft.** Se quitó el ingreso con passkey (y su sección en Mi perfil). El botón de Microsoft aparece siempre; mientras no esté configurado en Configuración → Microsoft 365, avisa en lugar de llevar a un error. Si algún día se quieren volver a usar passkeys: variable `PASSKEYS_ENABLED=1` en Vercel.

**Convertir un ticket en proyecto: datos obligatorios (v1.9.3)**
- Al convertir un ticket son obligatorios el **inicio de la primera etapa**, el **fin de la última** (v1.9.4), el **origen** y el **sector IT**. Las fechas de las etapas del medio se reparten solas en partes iguales (se ven en gris y se pueden cambiar; si cambiás una, las calculadas se acomodan a continuación). Sin eso no se puede convertir (el formulario marca lo que falta y el servidor también lo rechaza). El alta manual de proyectos no cambia.
- Las fechas del proyecto en "Datos para el portfolio" se toman de las etapas (primer inicio y último fin) y las **horas estimadas se calculan solas**: días hábiles entre el inicio y el fin × horas por día. Se pueden corregir a mano ("Usar el cálculo" vuelve al automático). En el alta manual pasa lo mismo mientras no se escriban las fechas del proyecto a mano.
- **Configuración → Origen, sector IT y horas**: alta, edición (nombre, color, orden), activar/desactivar y baja de orígenes y sectores IT, con la cantidad de proyectos que usa cada uno (los que están en uso no se borran: se desactivan). Ahí también se definen las horas por día hábil para estimar (8 por defecto) y la capacidad mensual por persona del calendario. Los días hábiles y feriados son los del horario de atención.

**Control de fechas (v1.9.2)**
- Ninguna fecha de fin puede quedar antes de su inicio: proyecto, etapas, tareas y sprints. El calendario no deja elegir un fin anterior al inicio y, si igual quedan cruzadas, el campo se pone en rojo con un aviso y no se guarda (el servidor también lo rechaza).
- Etapas: además se avisa si una etapa posterior termina antes de que empiece una anterior (ej. "Implementación termina el 16/10 antes de que empiece Relevamiento el 26/10"), al crear el proyecto y en el Roadmap. Si una etapa cae fuera de las fechas del proyecto se muestra un aviso en amarillo, que no bloquea.
- Los datos viejos con fechas cruzadas no traban otras ediciones: solo se valida cuando se cambia una fecha.

**Filtros de proyectos y configuración con permiso (v1.9.1)**
- **Lista de proyectos con filtros**: búsqueda (nombre, clave, descripción o líder), tipo de proyecto, estado, persona (como líder, integrante o con tareas asignadas) y el atajo "Mis proyectos", prioridad, fechas (atrasados, terminan este mes o en 3 meses, sin fecha), origen, sector IT, área solicitante, con sprint activo e incluir archivados. Orden por nombre, fecha de fin, avance, tareas abiertas o actividad reciente, y vista en tarjetas o lista. Los filtros se recuerdan en cada navegador.
- **Lista del proyecto** (v1.9.8): muestra las etapas y las tareas juntas, agrupadas: cada etapa (con sus fechas) y debajo sus tareas; al final, las tareas sin etapa. Tocando un encabezado se ordena como lista plana ("Agrupar por etapa" vuelve). La casilla "Mostrar etapas" las oculta y se recuerda en cada navegador.
- **Configuración del proyecto solo con permiso**: la ven y la usan el líder del proyecto, supervisores, administradores y los agentes con el permiso nuevo **"Puede configurar todos los proyectos"** (Configuración → Agentes, lo asigna un administrador). Al resto no le aparece la pestaña y el servidor rechaza los cambios.

White-label: nombre, colores y logo desde Configuración → General.

## Superadmin
Cuenta técnica cuyo usuario y clave viven solo en Vercel (`SUPERADMIN_USER`, por defecto `superadmin`, y `SUPERADMIN_PASSWORD`, mínimo 12 caracteres). Ingresa por el mismo login escribiendo el usuario en lugar del correo. Su clave no se puede cambiar desde la app y, si borrás la variable, la cuenta deja de funcionar al instante.

Privilegios exclusivos:
- Crear, modificar, desactivar y eliminar **administradores** (los administradores siguen gestionando agentes y supervisores).
- **Eliminar definitivamente** tickets y **vaciar la papelera** (y el spam viejo).
- **Respaldo** `.sql.gz` portable a cualquier Postgres, con o sin adjuntos (`npm run backup` para bases grandes).
- **Auditoría**: ingresos, intentos fallidos (con IP), cambios de configuración, borrados y respaldos. Nunca guarda claves.
- **Cerrar todas las sesiones** de la organización.
- Estado del sistema y de las variables de Vercel, y actualización del esquema.

No aparece para asignar tickets ni tareas, ni en el round robin, y los administradores no lo ven en la lista de agentes. Si no configurás el superadmin, los administradores conservan la gestión de administradores y el borrado definitivo de tickets; el respaldo, la auditoría y el mantenimiento quedan solo para el superadmin. El login bloquea 15 minutos tras 5 intentos fallidos desde la misma IP.

## Publicar en Vercel + Neon

1. **Neon**: creá un proyecto (región São Paulo, `sa-east-1`) y copiá la *connection string*.
2. **Vercel**: subí la carpeta a un repo de GitHub e importalo (Framework: *Other*, sin build command). Variables de entorno mínimas:
   - `DATABASE_URL` = la cadena de Neon (preferí la *pooled*, con `-pooler` en el host)
   - `SESSION_SECRET` = 32+ caracteres al azar (`node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`)
   - `SETUP_KEY` = una clave para la instalación (obligatoria en Vercel)
   - `APP_URL` = la URL definitiva, ej. `https://mesa.hanseatica.com` (la usan las passkeys, Microsoft y los enlaces de los correos)
3. Abrí la URL: aparece la **instalación**. Elegí "Hanseatica" (carga áreas, categorías técnicas, estados incl. Stdby y los agentes actuales), el primer número de ticket (por defecto 3500 para seguir después de Desk365) y tu usuario administrador.
4. Los agentes precargados no tienen clave: asignales una temporal en Configuración → Agentes (se les pide cambiarla) o habilitá el ingreso con Microsoft.

Solo usa **1 función serverless** (`api/router.js`), así no hay problema con el tope de 12 del plan Hobby.

En cada despliegue, el build (`npm run vercel-build`) revisa que no haya secretos en el código y aplica las migraciones pendientes antes de que el código nuevo reciba tráfico. Para monitorear: `GET /api/health` (200 sano, 503 sin base).

### Correo saliente (Resend)
`RESEND_API_KEY`, `MAIL_FROM` (dominio verificado en Resend) y opcional `MAIL_REPLY_TO`. Sin esto el sistema funciona igual; los mensajes quedan registrados pero no se envían.

### Correo entrante (Power Automate)
1. Definí `INBOUND_SECRET` en Vercel.
2. Flujo: disparador *Cuando llega un correo nuevo en un buzón compartido (V2)* sobre ayuda@hanseatica.com, con datos adjuntos.
3. Acción HTTP POST a `https://TU-DOMINIO/api/inbound/email`, encabezados `Content-Type: application/json` y `x-inbound-secret: <INBOUND_SECRET>`, cuerpo:
   ```json
   { "From": "@{triggerOutputs()?['body/from']}", "Subject": "@{triggerOutputs()?['body/subject']}",
     "Body": "@{triggerOutputs()?['body/body']}", "Cc": "@{triggerOutputs()?['body/ccRecipients']}",
     "InternetMessageId": "@{triggerOutputs()?['body/internetMessageId']}",
     "Attachments": @{triggerOutputs()?['body/attachments']} }
   ```
Las respuestas con `[#número]` en el asunto se agregan al ticket y lo reabren. Ignora respuestas automáticas y duplicados.

### Microsoft 365 (opcional)
1. App registration en Entra ID (tipo Web) con redirect `https://TU-DOMINIO/api/auth/ms/callback`.
2. Tenant ID (el GUID del directorio, no el dominio) y Client ID en Configuración → Microsoft 365 (o `MS_TENANT_ID` / `MS_CLIENT_ID` en Vercel). El secreto siempre en Vercel: `MS_CLIENT_SECRET` (opcional `MS_CLIENT_SECRET_EXPIRES` para ver el vencimiento).
3. Permisos de **aplicación** de Microsoft Graph según los módulos, con consentimiento de administrador: `Mail.ReadWrite`, `Mail.Send` (buzón), `User.Read.All`, `GroupMember.Read.All` (directorio y grupo de agentes), `DeviceManagementManagedDevices.Read.All` (+ `PrivilegedOperations.All` para acciones remotas), `Sites.ReadWrite.All` (SharePoint). Para limitar el acceso solo al buzón de soporte, usá una *Application Access Policy* de Exchange Online.
4. "Probar conexión" muestra qué permisos están concedidos.
5. Buzón: se lee cuando los agentes usan la app (cada N minutos) y en la tarea diaria. Para leerlo siempre cada minuto, programá un POST a `https://TU-DOMINIO/api/m365/poll` con `x-cron-key: <CRON_SECRET>` (cron-job.org o un flujo "Recurrencia").
6. Teams: en el canal, Workflows → "Publicar en un canal cuando se recibe una solicitud de webhook", y pegá la URL.

### Inteligencia artificial (opcional)
`AI_API_KEY` en Vercel con la clave del proveedor elegido en Configuración → Inteligencia artificial: Anthropic (Claude), Google (Gemini, clave de AI Studio o Vertex) o Azure OpenAI (además `AZURE_OPENAI_ENDPOINT` y el nombre del deployment). La instalación trae cuatro reglas de ejemplo: Correo / Outlook, Desbloqueo de clave, Impresoras y Teams.

### Tarea diaria
`vercel.json` programa `/api/cron/daily` (11:00 UTC). Definí `CRON_SECRET`. Además del autocierre y los avisos de SLA, sincroniza el directorio, lee el buzón y manda el resumen a Teams si esos módulos están activos.

## Desarrollo local
```bash
npm install
npm run dev        # http://localhost:3000 con PGlite (Postgres embebido), sin Neon
npm test           # 82 pruebas end-to-end (incluye 24 de seguridad y 15 de la v1.6; IA y Microsoft 365 simulados)
npm run check:secrets              # busca claves o contraseñas en el código
DATABASE_URL=... npm run migrate:status   # migraciones aplicadas y pendientes
DATABASE_URL=... npm run backup    # respaldo completo a un archivo .sql
DATABASE_URL=... npm run migrate   # crea/actualiza tablas en Neon sin pasar por la instalación
```

## Estructura
```
api/router.js          única función serverless (todas las rutas /api/*)
lib/                   esquema, auth, SLA, correo, lógica de tickets
lib/ai.js              proveedores de IA, reglas, respuesta automática y clasificación
lib/m365.js            Microsoft Graph: buzón, directorio, Teams, Intune, SharePoint
lib/db.js              consultas parametrizadas, pool, transacciones (tx/onCommit), errores 429/503
lib/auth.js            Argon2id, sesiones, tokens; lib/routes/auth.js: login, passkeys, Microsoft
lib/validate.js        esquemas de validación; lib/sanitize.js: HTML seguro
lib/ratelimit.js       límites por IP/cuenta y de concurrencia; lib/idempotency.js: Idempotency-Key
lib/fetchx.js          llamadas externas con timeout y reintentos selectivos; lib/log.js: logs con request id
lib/migrations.js      migraciones versionadas; lib/migrate.js: aplicación con lock
lib/portfolio.js       avance, salud y fechas del portfolio; importación desde Excel
lib/xlsx.js            lectura y escritura de Excel sin dependencias
lib/routes/            core (admin), auth, tickets, projects, portfolio, api (v1), portal (+ inbound, cron, KB), home, ai, m365
public/                SPA de agentes (index.html), portal (portal.html), css, js/views
tests/                 pruebas con PGlite
```

## Límites conocidos
- Adjuntos hasta 3 MB c/u (límite de request de Vercel 4,5 MB); se guardan en Neon o, con el módulo activo, en SharePoint.
- Teams: avisos al canal por webhook; el chat personal a cada agente necesitaría una app de Teams y no está incluido (el agente recibe el aviso en la app y por correo).
- Vercel Hobby solo permite una tarea programada diaria: para leer el buzón cada minuto sin depender del uso de la app, se usa un programador externo contra `/api/m365/poll`.
- La importación de Desk365 trae los datos de cada ticket y su descripción, pero no el historial de respuestas (la exportación de Desk365 no lo incluye).
