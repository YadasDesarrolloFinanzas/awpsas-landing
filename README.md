# Landing: historia de Carlos

Página publicada en Vercel: https://awpsas.vercel.app. Los votos, la encuesta y los contactos se guardan en PostHog.

Este es el único repositorio activo desde el 2026-12-29. `FelipeOrdonezA/test-concept-landing` se conserva como archivo y ya no publica.

| Archivo | Para qué sirve |
|---|---|
| `sitio/index.html` | La landing |
| `sitio/politica.html` | Política de datos de este estudio, sin enlaces ni botones |
| `sitio/config.js` | Datos públicos de PostHog: token, número de proyecto e IDs de las encuestas |
| `api/resultados.mjs` | Consulta los votos en PostHog y responde `/resultados.json`, solo con conteos |
| `vercel.json` | Publica la carpeta `sitio` y la consulta de resultados |

Mientras `config.js` esté vacío, la página funciona en modo de prueba y no envía nada.

## Antes de publicar

- [x] Audio del video generado con el plan Starter de ElevenLabs, que incluye licencia comercial. Este repositorio es público y contiene el video.
- [ ] `sitio/politica.html` aprobada por YADAS, incluido el plazo de conservación (propuesto: 6 meses después de cerrar el estudio). **No compartas la landing antes.** Al aprobarla: quita el recuadro de pendiente, pon la versión y la fecha de vigencia, y cambia `POLITICA` en `index.html`. Después, cada cambio del texto lleva una versión nueva; el historial de Git conserva las anteriores.
- [ ] Datos de la bujía del video confirmados con el catálogo.
- [ ] Empresa responsable definida. Desde el 2026-12-29 la landing no nombra a Yadas, salvo en `politica.html` y en la dirección (no en el texto) del enlace a la política general. Al definirla: cambia `politica.html` y el enlace a la política general, al final de `index.html`.

## 1. PostHog

Hecho el 2026-12-27: los cinco pasos (proyecto 849868, Estados Unidos), `sitio/config.js` y la clave `POSTHOG_KEY`.

1. Crea la cuenta y un proyecto. Anota la región (Estados Unidos o Europa), el **Project token** (`phc_...`) y el **Project ID**.
2. En la configuración del proyecto, activa la opción para descartar la dirección IP de los visitantes.
3. Crea tres encuestas con presentación **API**, cada una con una sola pregunta de texto abierto, y lánzalas:
   - Votos
   - Encuesta
   - Contacto
4. Copia el ID de cada una. Está en la dirección de la página de la encuesta.
5. Crea una **Personal API key** solo con el permiso **Query: Read** y limitada a este proyecto. Empieza por `phx_`.

La captura automática y la grabación no aplican: la página no carga la librería de PostHog.

## 2. Vercel

El proyecto `test-concept-landing`, del equipo `awp`, está conectado a este repositorio. Cada cambio en `main` se publica solo en `awpsas.vercel.app`. No se usan GitHub Pages, GitHub Actions ni secretos de GitHub.

1. En el proyecto de Vercel, abre **Settings > Environment Variables** y crea `POSTHOG_KEY` con la clave `phx_...`, como variable sensible y solo para **Production**. **Nunca la escribas en un archivo.**
2. Vuelve a publicar: una variable nueva solo aplica a las publicaciones siguientes.
3. Abre `/resultados.json`. Debe mostrar conteos. Si responde "Resultados no disponibles", el motivo está en **Logs**, en Vercel.

## 3. Prueba

Abre la página con `#prueba` al final de la dirección, vota, responde la encuesta y deja un contacto. En PostHog deben aparecer tres eventos `survey sent` con `entorno = prueba`. Las pruebas no cuentan en los resultados. Tampoco cuentan los votos anteriores a la fecha `desde` de `config.js`. Las pruebas automáticas deben cambiar `host` por un servidor local: los envíos al cerrar la página escapan a la simulación de Playwright y llegarían a PostHog como reales. Ese dispositivo queda marcado como prueba; para votar de verdad, usa otro o borra los datos del sitio.

## Qué se guarda

**Encuestas** (evento `survey sent`), siempre que la persona pulsa enviar o responde:

- Votos: `votos`, `orden`, `tipo`
- Encuesta: `enc_int`, `enc_dolor` (texto libre, hasta 500 caracteres), `enc_dolor_sug` (las sugerencias que tocó y siguen en el texto, en orden y separadas por `; `), `enc_why`, `enc_price`, `enc_sis`, `enc_pago` (cuánto paga hoy por software; solo si `enc_sis` indica que usa uno o una mezcla), `enc_tam`, `completa` (verdadero solo si respondió todas las preguntas que le corresponden). Se envía tras cada respuesta: una persona tiene varios `survey sent` con el mismo `$survey_submission_id`; usa el último
- Contacto: `nombre`, `telefono`, `negocio`, `tipo`, `quiere_notificacion`, `quiere_piloto`, `quiere_contacto`, `origen` (`video` si usó el botón "Me interesa", `encuesta` si lo llenó en la tercera sección)
- `visita`: solo si la persona autorizó (ver abajo)

**Autorización.** Bajo el botón Enviar de la votación dice: "Al enviar, aceptas que relacionemos tu visita con tus respuestas, según nuestra política de datos". El contacto conserva su casilla. La prueba va dentro del mismo voto o contacto: `autoriza`, `autorizacion_accion` (votar o contacto), `autorizacion_version`, `autorizacion_texto` (tal como se mostró), `autorizacion_fecha` (hora del dispositivo; `timestamp` tiene la de PostHog), `politica` (enlace) y `politica_version`. Si cambias un texto, cambia su versión en `TEXTOS`, en `index.html`.

- Desde que autoriza, el recorrido lleva `persona`, igual al `distinct_id` de sus votos, encuesta y contacto. Para ver a una persona completa, busca las `visita` de sus respuestas y los eventos con su `persona`. Así también se sabe si regresa con el mismo navegador.
- Quien no autoriza no lleva `persona` ni `visita` en sus respuestas.
- En "¿Qué pasa con mis datos?", al final de la página, puede retirarla. Se envía `consent_withdrawn` y sus eventos siguientes ya no se unen. **Lo ya guardado no se borra solo:** si alguien lo pide con su código, borra en PostHog los eventos con ese `distinct_id` o `persona`, y los de sus `visita`.

**Recorrido**, en todas las visitas y sin identificar a la persona: `landing_viewed`, `section_viewed`, `video_played`, `video_progress`, `video_completed`, `video_skipped`, `interest_button_shown`, `interest_clicked`, `features_voted`, `software_interest`, `software_rejected`, `survey_step`, `contact_left`, `visit_summary`.

El identificador de estos eventos (`visita`) es al azar, cambia cada vez que se abre la página y no se guarda en el dispositivo. Sin autorización no se envía con las respuestas, y no se sabe si la visita es de alguien que regresa. Quien respondió "No" al aviso anterior sigue sin medirse, salvo que después autorice. Los bloqueadores de anuncios impiden parte de los envíos.

- Todos llevan `dispositivo` y `canal`.
- `video_played` se envía aunque el video arranque solo; para saber si lo vieron, usa `video_progress`.
- `video_progress`: `porcentaje` 25, 50, 75 o 90 del video realmente reproducido. Adelantar no suma.
- `interest_button_shown`: apareció "Me interesa", al llegar al segundo 10 del video (`INTERES`, en `index.html`). `interest_clicked`: lo tocó y se abrió el formulario; `segundo` es el punto del video. `contact_left` lleva `origen`, igual que el contacto.
- `software_interest` también se envía cuando alguien deja sus datos desde el video: cuenta como un Sí.
- `section_viewed`: `seccion` a la que llegó por primera vez en la visita.
- `survey_step`: `paso` de la encuesta (la pregunta o el formulario de contacto) que vio por primera vez en la visita. No incluye la respuesta.
- `visit_summary`: `segundos_activos`, `video_segundos`, `video_segundos_con_sonido`, `video_porcentaje`, `seccion_maxima`, `salida` (el punto exacto donde estaba al salir) y `encuesta` (el paso en que quedó la encuesta). Se envía cada vez que la página se oculta, así que una visita puede tener varios: usa el último de cada `visita`.

`version` vale 3 desde que cambiaron la pregunta de interés, la del precio y las casillas del contacto, que ya no vienen marcadas: esas respuestas no se comparan con las de la versión 2. También se retiraron `enc_sat`, `enc_mig` y `enc_nube`. El tablero de PostHog excluye la versión 1, que incluye las pruebas previas al lanzamiento.

Cuenta siempre el último envío de cada `distinct_id`. Una persona que edita su voto genera más de un evento, todos con el mismo `$survey_submission_id`, para que PostHog los cuente como una sola respuesta.

**Canales:** comparte un enlace distinto en cada lugar, con `?utm_source=whatsapp`, `?utm_source=facebook`, etc. WhatsApp y muchas aplicaciones no informan de dónde viene la persona, así que sin esa marca aparecen como "Directo o sin identificar". No pongas ahí datos de una persona o empresa.

**Invitaciones:** agrega `?e=CODIGO` al enlace para saber qué empresa votó, respondió o dejó sus datos. En el recorrido solo se registra que llegó por invitación, sin el código. Usa un código al azar, nunca el NIT, el nombre ni el teléfono.

## Límites que debes conocer

- Los resultados se consultan cuando alguien los abre y se guardan 5 minutos. Un voto puede tardar unos 10 minutos en aparecer.
- Las versiones de prueba de Vercel (Preview) no muestran resultados, porque no tienen la clave.
- Cada tipo de negocio aparece en el filtro solo desde 5 personas, para no revelar respuestas individuales.
- El token es público, así que alguien podría enviar votos falsos. Revisa los datos antes de tomar decisiones.
- La clave `phx_` puede leer todo el proyecto, incluidos los contactos. Si se filtra, elimínala de inmediato en PostHog.
