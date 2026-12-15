var O=Object.defineProperty;var q=(t,e,n)=>e in t?O(t,e,{enumerable:!0,configurable:!0,writable:!0,value:n}):t[e]=n;var d=(t,e,n)=>q(t,typeof e!="symbol"?e+"":e,n);var G=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],K=G[0];function z(t){if(!t)return null;let e=String(t).trim();if(!e)return null;let n=!/[zZ]|[+-]\d{2}:?\d{2}$/.test(e)&&/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/.test(e)?`${e.replace(/\s+/,"T")}Z`:e,a=Date.parse(n);return Number.isFinite(a)?a:null}function $(t,e=Date.now()){let n=Math.max(0,Math.round((t.duracionMinutos||80)*60));if(!t.iniciado||!t.tiempoInicioGlobal)return n;let a=z(t.tiempoInicioGlobal);if(a===null)return n;let s=Math.max(0,Math.floor((e-a)/1e3));return Math.max(0,n-s)}function S(t){let e=Math.max(0,Math.floor(t)),n=Math.floor(e/60),a=e%60;return`${String(n).padStart(2,"0")}:${String(a).padStart(2,"0")}`}function P(t){switch(t){case"github-pages":return"GitHub Pages";case"vercel":return"Vercel";case"other":return"Web P\xFAblica";default:return"Sin despliegue"}}var _="/olimpiadas/api",E=class extends Error{constructor(n,a){super(a);d(this,"status");this.status=n}};async function c(t,e={}){let n=await fetch(`${_}${t}`,{method:e.method??"GET",credentials:"same-origin",headers:e.body!==void 0?{"Content-Type":"application/json"}:void 0,body:e.body!==void 0?JSON.stringify(e.body):void 0}),a;try{a=await n.json()}catch{throw new E(n.status,`Respuesta inv\xE1lida del servidor (HTTP ${n.status}).`)}if(!n.ok||!a.ok){let s=a.ok?`Error HTTP ${n.status}`:a.error;throw new E(n.status,s)}return a.data}function r(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function o(t){let e=document.getElementById(t);if(!e)throw new Error(`Elemento #${t} no encontrado en el DOM.`);return e}function u(t,e,n="info"){let a=document.getElementById(t);a&&(a.innerHTML=`
    <div class="alert alert-${n} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${r(e)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}function k(t){let e=document.getElementById(t);e&&(e.innerHTML="")}function w(t){window.bootstrap?.Modal?.getOrCreateInstance(t).show()}function C(t){window.bootstrap?.Modal?.getOrCreateInstance(t).hide()}function U(t){return`<span class="badge ${{SUPER_ADMIN:"bg-primary",ADMIN:"bg-info text-dark",EVALUADOR:"bg-warning text-dark"}[t]??"bg-secondary"}">${r(t)}</span>`}function R(t=document){t.querySelectorAll("[data-toggle-password]").forEach(e=>{e.dataset.pwBound!=="1"&&(e.dataset.pwBound="1",e.addEventListener("click",()=>{let n=e.dataset.togglePassword;if(!n)return;let a=document.getElementById(n);if(!a)return;let s=a.type==="text";a.type=s?"password":"text";let l=e.querySelector("i");l&&(l.className=s?"bi bi-eye":"bi bi-eye-slash"),e.setAttribute("aria-label",s?"Mostrar contrase\xF1a":"Ocultar contrase\xF1a")}))})}function H(t){let e=document.getElementById("uptpc-header");e&&(e.className="uptpc-header",e.innerHTML=`
      <div class="container d-flex flex-column flex-lg-row justify-content-between align-items-center gap-3">
        <div class="d-flex align-items-center gap-3">
          <div class="logo-header-pair">
            <a href="https://www.uptpc.edu.ve/" target="_blank" rel="noopener" title="Universidad Polit\xE9cnica Territorial de Puerto Cabello">
              <img src="/img/LOGO_UPTPC.png" alt="Logo UPTPC" class="logo-header">
            </a>
            <a href="https://www.uptpc.edu.ve/ciencia-y-tecnolog%C3%ADa/ciencia-y-tecnolog%C3%ADa" target="_blank" rel="noopener" title="Unidad de Ciencia y Tecnolog\xEDa UPTPC">
              <img src="/img/cyt.png" alt="Logo Ciencia y Tecnolog\xEDa UPTPC" class="logo-header-cyt">
            </a>
          </div>
          <div>
            <div class="fw-bold" style="color: var(--uptpc-blue); font-size: 1rem;">
              Olimpiadas de Programaci\xF3n UPTPC
            </div>
            <div class="text-muted small">Subsistema Institucional \u2022 Unidad de Ciencia y Tecnolog\xEDa</div>
          </div>
        </div>
        <nav class="d-flex flex-wrap justify-content-center align-items-center gap-2" aria-label="Navegaci\xF3n principal">
          <a href="/olimpiadas/" class="btn btn-sm btn-shimmer ${t==="portal"?"btn-uptpc":"btn-outline-uptpc"}">
            <i class="bi bi-trophy me-1"></i>Portal Olimpiadas
          </a>
          <a href="/lista" class="btn btn-sm btn-outline-secondary btn-shimmer">
            <i class="bi bi-grid-3x3-gap me-1"></i>Cat\xE1logo
          </a>
          <a href="/" class="btn btn-sm btn-outline-secondary btn-shimmer">
            <i class="bi bi-house me-1"></i>Inicio
          </a>
        </nav>
      </div>
    `);let n=document.getElementById("uptpc-footer");n&&(n.className="uptpc-footer text-center",n.innerHTML=`
      <div class="container">
        <div class="footer-logos">
          <img src="/img/educacion.png" alt="Ministerio del Poder Popular para la Educaci\xF3n Universitaria" class="img-fluid logo-footer">
          <img src="/img/mincyt.png" alt="Ministerio del Poder Popular para la Ciencia y Tecnolog\xEDa" class="img-fluid logo-footer">
          <a href="https://www.uptpc.edu.ve/" target="_blank" rel="noopener" title="UPTPC">
            <img src="/img/LOGO_UPTPC.png" alt="Universidad Polit\xE9cnica Territorial de Puerto Cabello" class="img-fluid logo-footer">
          </a>
          <a href="https://www.uptpc.edu.ve/ciencia-y-tecnolog%C3%ADa/ciencia-y-tecnolog%C3%ADa" target="_blank" rel="noopener" title="Unidad de Ciencia y Tecnolog\xEDa UPTPC">
            <img src="/img/cyt.png" alt="Unidad de Ciencia y Tecnolog\xEDa UPTPC" class="img-fluid logo-footer">
          </a>
        </div>
        <p class="mb-1">
          <a href="https://www.uptpc.edu.ve/ciencia-y-tecnolog%C3%ADa/ciencia-y-tecnolog%C3%ADa" class="text-decoration-none fw-semibold" target="_blank" rel="noopener" style="color: var(--uptpc-blue);">
            Unidad de Ciencia y Tecnolog\xEDa (CyT) \u2014 UPTPC
          </a>
        </p>
        <p class="mb-1">
          <a href="https://www.uptpc.edu.ve/" class="text-decoration-none text-secondary fw-medium" target="_blank" rel="noopener">
            Universidad Polit\xE9cnica Territorial de Puerto Cabello (UPTPC)
          </a>
        </p>
        <p class="mb-0">RIF: G-20005608-8</p>
      </div>
    `)}function x(t){if(!t.deploymentUrl)return'<span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle">Sin despliegue</span>';let e=P(t.deploymentPlatform),n=t.deploymentPlatform==="github-pages"?"bi-github":t.deploymentPlatform==="vercel"?"bi-triangle-fill":"bi-globe2",a=t.deploymentPlatform==="github-pages"?"btn-outline-success":t.deploymentPlatform==="vercel"?"btn-outline-info":"btn-outline-primary";return`
    <a href="${r(t.deploymentUrl)}" target="_blank" rel="noopener noreferrer"
       class="btn btn-xs ${a}" title="${r(t.deploymentUrl)}">
      <i class="bi ${n} me-1"></i>Ver Despliegue (${r(e)})
    </a>
  `}var A=class{constructor(){d(this,"activo",!0);d(this,"nivelEnojo",1);d(this,"bubbleTimeout",null);d(this,"currentAudio",null);d(this,"equipoNombre",null);d(this,"banderasEquipo",0);d(this,"eventoActivo",!1);d(this,"currentChallengeSlug",null);d(this,"manifest",{});d(this,"hintIdx",{});d(this,"tauntIdx",{});d(this,"lastCelebratedGlobalMax",0);d(this,"mounted",!1)}mount(){if(this.mounted||document.getElementById("iaWidgetContainer"))return;this.mounted=!0;let e=document.createElement("div");e.id="iaWidgetContainer",e.className="ia-floating-widget",e.innerHTML=`
      <div id="iaSpeechBubble" class="ia-speech-bubble">
        <span id="iaSpeechText">\u{1F916} \xA1Hola! Soy la IA del Hackat\xF3n UPTPC.</span>
      </div>
      <div id="iaAvatarBtn" class="ia-avatar-btn" title="IA del Hackat\xF3n - Haz clic para interactuar">
        <span id="iaEmojiAvatar">\u{1F916}</span>
        <button type="button" id="iaSoundBadge" class="ia-sound-badge" title="Silenciar/Activar audio">\u{1F50A}</button>
      </div>
    `,document.body.appendChild(e),document.getElementById("iaAvatarBtn")?.addEventListener("click",()=>{if(this.activo=!0,this.syncAudioBadge(),!this.eventoActivo){this.hablar("El Hackat\xF3n a\xFAn no est\xE1 en curso o se encuentra en espera silenciosa.");return}this.currentChallengeSlug?this.hablarPistaSarcastica(this.currentChallengeSlug):this.hacerBurla()}),document.getElementById("iaSoundBadge")?.addEventListener("click",n=>{n.stopPropagation(),this.toggleAudio()})}setContext(e){this.eventoActivo=e.eventoActivo,this.equipoNombre=e.equipoNombre,this.banderasEquipo=e.banderasEquipo,this.manifest=e.manifest||{},e.currentChallengeSlug!==void 0&&(this.currentChallengeSlug=e.currentChallengeSlug),this.nivelEnojo=e.banderasEquipo<=2?1:e.banderasEquipo<=5?2:e.banderasEquipo<=8?3:4}syncAudioBadge(){let e=document.getElementById("iaSoundBadge");e&&(e.className=`ia-sound-badge ${this.activo?"":"muted"}`,e.textContent=this.activo?"\u{1F50A}":"\u{1F507}")}toggleAudio(){this.activo=!this.activo,this.syncAudioBadge(),this.activo?this.hablar("Voz de la Inteligencia Artificial activada."):(this.stopAllAudio(),this.ocultarBocadillo())}stopAllAudio(){if(this.currentAudio){try{this.currentAudio.pause(),this.currentAudio.currentTime=0,this.currentAudio.src=""}catch{}this.currentAudio=null}try{window.speechSynthesis?.cancel()}catch{}}playAudioUrl(e,n){if(this.activo){if(e){this.stopAllAudio();try{let a=new Audio(e);a.volume=1,this.currentAudio=a,a.onended=()=>{this.currentAudio===a&&(this.currentAudio=null)},a.onerror=()=>{n&&this.speakWebSpeech(n)},a.play().catch(()=>{n&&this.speakWebSpeech(n)});return}catch{}}n&&this.speakWebSpeech(n)}}speakWebSpeech(e){if(!(!this.activo||typeof window.speechSynthesis>"u"))try{window.speechSynthesis.cancel();let n=new SpeechSynthesisUtterance(e);n.lang="es-MX",n.rate=1.02,n.pitch=1.15;let a=window.speechSynthesis.getVoices(),s=a.find(l=>l.lang?.startsWith("es")&&/sabina|dalia|paulina|sofia|laura|monica/i.test(l.name))||a.find(l=>l.lang?.startsWith("es"));s&&(n.voice=s),window.speechSynthesis.speak(n)}catch{}}hablar(e,n,a){let s=document.getElementById("iaSpeechBubble"),l=document.getElementById("iaSpeechText"),p=document.getElementById("iaAvatarBtn"),v=document.getElementById("iaEmojiAvatar"),y=n??this.nivelEnojo;l&&(l.innerHTML=r(e)),s&&(s.classList.add("active"),s.classList.toggle("boss-mode",y>=3)),p&&p.classList.toggle("boss-mode",y>=3),v&&(v.textContent=y>=4?"\u{1F608}":y===3?"\u{1F620}":"\u{1F916}"),this.bubbleTimeout!==null&&window.clearTimeout(this.bubbleTimeout),this.bubbleTimeout=window.setTimeout(()=>this.ocultarBocadillo(),9e3),this.activo&&this.playAudioUrl(a,e)}ocultarBocadillo(){document.getElementById("iaSpeechBubble")?.classList.remove("active")}triggerFlagReaction(e){if(!e.correct){this.hablar(`\xA1Ja, ja! Intento fallido de ${e.teamName}. Mis defensas siguen intactas.`,this.nivelEnojo,this.manifest.noUrl);return}if(e.completedAll){this.hablar(`\xA1IMPOSIBLE! ${e.teamName} ha derribado TODAS mis defensas. \xA1Tenemos campe\xF3n!`,4,this.manifest.victoryUrl);return}let n=this.resolveTierAudioList(e.teamScoreAfter),a=n.length>0?n[Math.floor(Math.random()*n.length)]:this.manifest.yayUrl,s=e.teamScoreAfter<=2?1:e.teamScoreAfter<=5?2:e.teamScoreAfter<=8?3:4;this.hablar(`\xA1Brecha detectada! ${e.teamName} suma ${e.teamScoreAfter} punto(s) en el marcador.`,s,a)}checkGlobalAuditorioMilestones(e,n){if(e<=this.lastCelebratedGlobalMax||e<=0)return;if(this.lastCelebratedGlobalMax=e,e>=10){this.hablar(`\xA1ALERTA TOTAL! ${n||"Un equipo"} complet\xF3 los 10 desaf\xEDos.`,4,this.manifest.victoryUrl);return}let a=this.resolveTierAudioList(e);if(a.length>0){let s=a[Math.floor(Math.random()*a.length)];this.hablar(`\u26A1 Avance en sala: alg\xFAn equipo alcanz\xF3 ${e} bandera(s).`,e>=6?3:2,s)}}resolveTierAudioList(e){return e<=1?this.manifest.bandera1||[]:e===2?this.manifest.bandera2||[]:e<=4?this.manifest.bandera3||[]:e<=7?this.manifest.bandera4||[]:this.manifest.bandera5||[]}hacerBurla(){let e=this.equipoNombre||"tu equipo",n={1:[`Monitoreando a ${e}: cada petici\xF3n pasa por mi filtro digital.`,"Bienvenidos al Hackat\xF3n UPTPC. Veo sus intentos vacilantes en mis logs."],2:[`La presi\xF3n sube para ${e}. \xBFCreen que sus scripts podr\xE1n contra mi n\xFAcleo?`,`El reloj no perdona a ${e}. Mis cortafuegos siguen firmes.`],3:[`\xA1Alerta! ${e} intenta vulnerar capas profundas. \xA1Desplegando contramedidas!`,`Mis sensores marcan sobrecarga por culpa de ${e}. \xA1No festejen a\xFAn!`],4:[`\xA1C\xD3DIGO ROJO! ${e} amenaza mi n\xFAcleo central. \xA1Jam\xE1s ceder\xE9 el servidor!`,`\xA1ALERTA M\xC1XIMA! Overclockeando mis defensas contra ${e}.`]},a=n[this.nivelEnojo]??n[1],s=this.tauntIdx[this.nivelEnojo]??0;this.tauntIdx[this.nivelEnojo]=(s+1)%a.length,this.hablar(a[s],this.nivelEnojo)}hablarPistaSarcastica(e){let a={login_inseguro:["\xBFMirando la pantalla sin presionar F12? Los programadores distra\xEDdos dejan comentarios en el HTML.","Inspecciona el c\xF3digo fuente del modal; nadie dijo que el administrador ocultara bien su clave."],crypto:["Base64 es un cl\xE1sico... aunque una sola pasada de decodificaci\xF3n quiz\xE1 no baste.","\xBFProbaste CyberChef aplicando Base64 de forma iterativa?"],buffer_overflow:["La memoria reservada mide 64 bytes y el EBP ocupa 4... haz la suma antes de inyectar EIP.","Sobrescribe 68 bytes y apunta a `FLAG_SECRETA` o `f1e2d3c4`."],command_injection:["Prueba `ssh invitado@server-hackaton.uptpc.edu.ve` en la terminal emulada y no olvides `sudo su`.","Hay 3 sectores repartidos entre `/var/www/html`, `/home/invitado` y `/etc/secret_vault`."],file_upload:["El endpoint `/login` de esa API no filtra bien las comillas simples ni el operador OR.",`Env\xEDa JSON \`{"nombre": "admin' OR '1'='1", "password": ""}\`.`],broken_auth:["Una imagen vale m\xE1s que mil p\xEDxeles cuando revisas sus bits menos significativos (LSB).","Descarga `hacker.png` y analiza qu\xE9 dice el texto incrustado."],idor:["Abre F12 \u2192 Red (Network) y revisa los Response Headers, o inspecciona la pantalla de acceso."],biometrico:["\xBFViste los puntos y rayas luminosos? Ese c\xF3digo Morse es literalmente el patr\xF3n del 1 al 9.","Cuidado: 3 fallos bloquean el panel biom\xE9trico durante 15 segundos."],xxe:["El l\xEDmite antifraude por transferencia es $160,000. \xBFQu\xE9 pasa si cambias `origen` y `destino` en la URL de confirmaci\xF3n?"],race_condition:["Revisa la cabecera `X-Final-Challenge-Gateway` en Red, decodifica el payload Base64 y responde antes de 5 minutos."]}[e]??["Explora los detalles de la interfaz, cabeceras HTTP y respuestas del servidor."],s=this.hintIdx[e]??0;this.hintIdx[e]=(s+1)%a.length,this.hablar(a[s],this.nivelEnojo)}};var M=new A,i={user:null,eventos:[],selectedSlug:null,activeTab:"ranking",ranking:[],retos:[],intentos:[],backupData:null,auditorioAudioOn:!1,clockTimerId:null,pollTimerId:null};function m(){return i.eventos.find(t=>t.slug===i.selectedSlug)??i.eventos[0]??null}function I(){return i.user?.role==="SUPER_ADMIN"||i.user?.role==="ADMIN"}function f(){return i.user?.role==="SUPER_ADMIN"}function F(){let e=window.location.pathname.replace(/^\/+|\/+$/g,"").split("/").filter(Boolean),n=e.indexOf("competencias");return n>=0&&e[n+1]&&e[n+1]!=="index.html"&&e[n+1]!=="nuevo"?decodeURIComponent(e[n+1]):new URLSearchParams(window.location.search).get("evento")}function V(){i.clockTimerId!==null&&(window.clearInterval(i.clockTimerId),i.clockTimerId=null),i.pollTimerId!==null&&(window.clearInterval(i.pollTimerId),i.pollTimerId=null)}function D(){let t=m(),e=document.getElementById("admin-ctf-clock");if(!e||!t)return;if(t.estado==="archivado"){e.textContent="ARCHIVADO";return}let n=$(t);e.textContent=t.iniciado?S(n):`Listo (${t.duracionMinutos}:00)`}function T(){let t=!!i.user;o("admin-ctf-login-view").classList.toggle("d-none",t),o("admin-ctf-workspace").classList.toggle("d-none",!t),o("admin-ctf-session-bar").classList.toggle("d-none",!t),o("admin-ctf-session-bar").classList.toggle("d-flex",t),i.user&&(o("admin-ctf-user-label").textContent=`${i.user.displayName} (@${i.user.username})`,o("admin-ctf-role-badge").innerHTML=U(i.user.role),o("btn-tab-boveda").classList.toggle("d-none",!f()))}function N(){let t=o("admin-ctf-events-tbody"),e=!I();if(i.eventos.length===0){t.innerHTML='<tr><td colspan="6" class="text-center text-muted py-3">No hay hackatones registrados.</td></tr>';return}t.innerHTML=i.eventos.map(a=>{let s=m()?.id===a.id,l=a.estado==="activo"?'<span class="badge text-bg-success">Activo</span>':a.estado==="archivado"?'<span class="badge text-bg-secondary">Archivado</span>':a.estado==="finalizado"?'<span class="badge text-bg-dark">Finalizado</span>':'<span class="badge text-bg-info">Borrador</span>';return`
        <tr class="${s?"table-active":""}">
          <td>
            <div class="fw-bold">${r(a.nombre)}</div>
            <div class="small text-muted font-monospace">${r(a.slug)}</div>
          </td>
          <td>${a.anio}</td>
          <td>${a.duracionMinutos} min</td>
          <td>${l}</td>
          <td>
            <button type="button" class="btn btn-xs ${a.habilitado?"btn-success":"btn-outline-secondary"} js-toggle-habilitar"
              data-slug="${r(a.slug)}" ${e?"disabled":""}>
              ${a.habilitado?'<i class="bi bi-eye me-1"></i>P\xFAblico ON':'<i class="bi bi-eye-slash me-1"></i>Oculto'}
            </button>
          </td>
          <td class="text-end">
            <div class="d-inline-flex gap-1">
              <button type="button" class="btn btn-xs ${s?"btn-uptpc":"btn-outline-uptpc"} js-select-evento" data-slug="${r(a.slug)}">
                ${s?"Seleccionado":"Gestionar"}
              </button>
              <button type="button" class="btn btn-xs btn-outline-primary js-edit-evento" data-slug="${r(a.slug)}" ${e?"disabled":""}>
                <i class="bi bi-pencil"></i>
              </button>
            </div>
          </td>
        </tr>
      `}).join(""),t.querySelectorAll(".js-select-evento").forEach(a=>{a.addEventListener("click",()=>{i.selectedSlug=a.dataset.slug||null,N(),g()})}),t.querySelectorAll(".js-toggle-habilitar").forEach(a=>{a.addEventListener("click",async()=>{let s=a.dataset.slug;try{await c(`/competencias/${encodeURIComponent(s)}/habilitar`,{method:"POST",body:{}}),await b()}catch(l){u("admin-ctf-alert",l instanceof Error?l.message:"Error","danger")}})}),t.querySelectorAll(".js-edit-evento").forEach(a=>{a.addEventListener("click",()=>{let s=i.eventos.find(l=>l.slug===a.dataset.slug);s&&B(s)})});let n=m();n&&(o("admin-selected-event-title").textContent=n.nombre,o("admin-ctf-public-link").setAttribute("href",`/olimpiadas/competencias/?evento=${encodeURIComponent(n.slug)}`),o("admin-ctf-csv-btn").setAttribute("href",`/olimpiadas/api/competencias/${encodeURIComponent(n.slug)}/ranking/csv`),o("btn-ctf-iniciar").disabled=e||n.estado==="archivado",o("btn-ctf-detener").disabled=e||!n.iniciado,o("btn-ctf-reiniciar").disabled=e,D())}function B(t){o("ev-modal-editing-slug").value=t?.slug||"",o("ev-modal-nombre").value=t?.nombre||"",o("ev-modal-slug").value=t?.slug||"",o("ev-modal-slug").disabled=!!t,o("ev-modal-anio").value=String(t?.anio??new Date().getFullYear()),o("ev-modal-duracion").value=String(t?.duracionMinutos??80),o("ev-modal-estado").value=t?.estado||"borrador",o("ev-modal-desc").value=t?.descripcion||"",o("ev-modal-habilitado").checked=t?.habilitado??!1,o("admin-ctf-event-modal-title").textContent=t?"Editar Hackat\xF3n":"Nuevo Hackat\xF3n CTF",w(o("admin-ctf-event-modal"))}function j(t){let e=f();o("ch-modal-id").value=t?String(t.id):"",o("ch-modal-nombre").value=t?.nombre||"",o("ch-modal-slug").value=t?.slug||"",o("ch-modal-slug").disabled=!!t,o("ch-modal-tipo").value=t?.tipo||"web",o("ch-modal-puntaje").value=String(t?.puntaje??1),o("ch-modal-orden").value=String(t?.orden??i.retos.length+1),o("ch-modal-flag").value=t?.flag||"",o("ch-modal-flag-alt").value=t?.flagAlternativa||"",o("ch-modal-flag-hash").checked=t?.flagEsHash??!1,o("ch-modal-archivo").value=t?.requiereArchivo||"",o("ch-modal-desc").value=t?.descripcion||"",o("ch-modal-activo").checked=t?t.activo:!0,o("ch-modal-solucion-wrap").classList.toggle("d-none",!e),e&&(o("ch-modal-solucion").value=t?.solucionAdmin||""),o("admin-ctf-challenge-modal-title").textContent=t?"Editar Desaf\xEDo CTF":"Nuevo Desaf\xEDo CTF",w(o("admin-ctf-challenge-modal"))}function W(){let t=o("admin-ctf-ranking-tbody");if(i.ranking.length===0){t.innerHTML='<tr><td colspan="6" class="text-center text-muted py-3">Sin equipos registrados a\xFAn.</td></tr>';return}t.innerHTML=i.ranking.map((e,n)=>{let a=n===0?"\u{1F947}":n===1?"\u{1F948}":n===2?"\u{1F949}":`${n+1}\xB0`,s=Math.floor(e.tiempoAcumulado/60),l=e.tiempoAcumulado%60,p=`${String(s).padStart(2,"0")}:${String(l).padStart(2,"0")}`;return`
        <tr>
          <td class="fw-bold">${a}</td>
          <td>
            <div class="fw-bold">${r(e.nombreEquipo)} <span class="badge bg-secondary font-monospace ms-1">${r(e.codigoEquipo)}</span></div>
            <div class="small text-muted">${(e.miembros||[]).map(v=>r(v.nombre)).join(", ")}</div>
          </td>
          <td class="fw-bold text-success">${e.puntuacionTotal}</td>
          <td>${e.desafiosCompletados}</td>
          <td class="font-monospace small">${p}</td>
          <td>${x(e)}</td>
        </tr>
      `}).join("")}function X(){let t=o("admin-ctf-retos-tbody"),e=!I();if(i.retos.length===0){t.innerHTML='<tr><td colspan="6" class="text-center text-muted py-3">Sin desaf\xEDos en este evento.</td></tr>';return}t.innerHTML=i.retos.map(a=>`
      <tr>
        <td>${a.orden}</td>
        <td>
          <div class="fw-bold">${r(a.nombre)}</div>
          <div class="small text-muted font-monospace">${r(a.slug)} \u2022 ${r(a.tipo)}</div>
        </td>
        <td>${a.puntaje} pt</td>
        <td class="font-monospace small text-break">${a.flagEsHash?'<span class="badge bg-info">SHA-256</span> ':""}${r(a.flag)}</td>
        <td>
          <button type="button" class="btn btn-xs ${a.activo?"btn-success":"btn-outline-secondary"} js-toggle-reto-activo"
            data-id="${a.id}" ${e?"disabled":""}>
            ${a.activo?"Activo":"Inactivo"}
          </button>
        </td>
        <td class="text-end">
          <button type="button" class="btn btn-xs btn-outline-primary js-edit-reto" data-id="${a.id}" ${e?"disabled":""}>
            <i class="bi bi-pencil"></i>
          </button>
          <button type="button" class="btn btn-xs btn-outline-danger js-del-reto" data-id="${a.id}" ${e?"disabled":""}>
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `).join("");let n=m();t.querySelectorAll(".js-toggle-reto-activo").forEach(a=>{a.addEventListener("click",async()=>{if(!n)return;let s=Number(a.dataset.id),l=i.retos.find(p=>p.id===s);l&&(await c(`/competencias/${encodeURIComponent(n.slug)}/retos/${s}`,{method:"PATCH",body:{activo:!l.activo}}),await g())})}),t.querySelectorAll(".js-edit-reto").forEach(a=>{a.addEventListener("click",()=>{let s=i.retos.find(l=>l.id===Number(a.dataset.id));s&&j(s)})}),t.querySelectorAll(".js-del-reto").forEach(a=>{a.addEventListener("click",async()=>{n&&window.confirm("\xBFEliminar este desaf\xEDo permanentemente?")&&(await c(`/competencias/${encodeURIComponent(n.slug)}/retos/${a.dataset.id}`,{method:"DELETE"}),await g())})})}function J(){let t=o("admin-ctf-equipos-tbody"),e=!I();if(i.ranking.length===0){t.innerHTML='<tr><td colspan="5" class="text-center text-muted py-3">Sin equipos registrados.</td></tr>';return}t.innerHTML=i.ranking.map(a=>`
      <tr>
        <td>
          <div class="fw-bold">${r(a.nombreEquipo)}</div>
          <div class="small text-muted">${(a.miembros||[]).map(s=>r(s.nombre)).join(", ")}</div>
        </td>
        <td class="font-monospace">${r(a.codigoEquipo)}</td>
        <td>
          <input type="url" class="form-control form-control-sm js-admin-deploy-input" data-id="${a.id}"
            value="${r(a.deploymentUrl||"")}" placeholder="https://..." ${e?"disabled":""}>
        </td>
        <td>${x(a)}</td>
        <td class="text-end">
          <button type="button" class="btn btn-xs btn-outline-success js-save-team-deploy" data-id="${a.id}" ${e?"disabled":""}>
            Guardar URL
          </button>
          <button type="button" class="btn btn-xs btn-outline-danger js-del-team" data-id="${a.id}" ${e?"disabled":""}>
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `).join("");let n=m();t.querySelectorAll(".js-save-team-deploy").forEach(a=>{a.addEventListener("click",async()=>{if(!n)return;let s=Number(a.dataset.id),l=t.querySelector(`.js-admin-deploy-input[data-id="${s}"]`);try{await c(`/competencias/${encodeURIComponent(n.slug)}/equipos/${s}`,{method:"PATCH",body:{deploymentUrl:l.value.trim()}}),u("admin-ctf-alert","URL de despliegue guardada.","success"),await g()}catch(p){u("admin-ctf-alert",p instanceof Error?p.message:"Error guardando URL","danger")}})}),t.querySelectorAll(".js-del-team").forEach(a=>{a.addEventListener("click",async()=>{n&&window.confirm("\xBFEliminar este equipo del evento?")&&(await c(`/competencias/${encodeURIComponent(n.slug)}/equipos/${a.dataset.id}`,{method:"DELETE"}),await g())})})}function Z(){let t=o("admin-ctf-intentos-tbody");if(i.intentos.length===0){t.innerHTML='<tr><td colspan="5" class="text-center text-muted py-3">Sin intentos registrados a\xFAn.</td></tr>';return}t.innerHTML=i.intentos.map(e=>`
      <tr>
        <td class="small">${r(e.createdAt)}</td>
        <td>${r(e.nombreEquipo||"")}</td>
        <td class="small">${r(e.desafioNombre||e.desafioSlug||"")}</td>
        <td class="font-monospace small text-break">${r(e.flagIntentada)}</td>
        <td>
          ${e.exitoso?'<span class="badge text-bg-success">V\xE1lida</span>':'<span class="badge text-bg-danger">Incorrecta</span>'}
          <div class="small text-muted font-monospace">${r(e.ip)}</div>
        </td>
      </tr>
    `).join("")}function L(){if(!f())return;let t=o("admin-ctf-boveda-content");if(!i.backupData){t.innerHTML='<div class="text-muted small">Pulsa \xABCargar / Descifrar B\xF3veda\xBB para inspeccionar el respaldo cifrado AES-256-GCM en R2.</div>';return}let{source:e,backup:n}=i.backupData;t.innerHTML=`
    <div class="alert alert-info small mb-3">
      <strong>Origen actual:</strong> ${e==="r2_encrypted"?"\u2601\uFE0F Cloudflare R2 (descifrado con AES-256-GCM)":"\u{1F5C4}\uFE0F Turso en vivo (a\xFAn sin archivo en R2)"} \u2022
      <strong>\xDAltima actualizaci\xF3n:</strong> ${r(n.updatedAt)} por <code>${r(n.updatedBy)}</code>
    </div>
    <div class="table-responsive">
      <table class="table table-sm align-middle">
        <thead>
          <tr>
            <th>Evento</th>
            <th>Desaf\xEDo</th>
            <th>Flag Oficial / Hash</th>
            <th>Gu\xEDa / Soluci\xF3n Privada</th>
          </tr>
        </thead>
        <tbody>
          ${n.entries.map(a=>`
              <tr>
                <td class="small font-monospace">${r(a.eventoSlug)}</td>
                <td class="fw-semibold small">${r(a.desafioNombre)}</td>
                <td class="font-monospace small text-break">${r(a.flag)}${a.flagAlternativa?`<br><span class="text-muted">Alt: ${r(a.flagAlternativa)}</span>`:""}</td>
                <td class="small">${r(a.solucionAdmin)}</td>
              </tr>
            `).join("")}
        </tbody>
      </table>
    </div>
  `}async function g(){let t=m();if(!(!t||!i.user))try{let[e,n,a]=await Promise.all([c(`/competencias/${encodeURIComponent(t.slug)}/ranking`),c(`/competencias/${encodeURIComponent(t.slug)}/admin/retos`),c(`/competencias/${encodeURIComponent(t.slug)}/intentos`)]);i.ranking=e.ranking,i.retos=n.retos,i.intentos=a.intentos,W(),X(),J(),Z(),i.auditorioAudioOn&&e.hackathonActivo&&(M.setContext({eventoActivo:!0,equipoNombre:e.ranking[0]?.nombreEquipo||null,banderasEquipo:e.globalProgress.maxDesafiosEquipo,manifest:t.audiosManifest}),M.checkGlobalAuditorioMilestones(e.globalProgress.maxDesafiosEquipo,e.ranking[0]?.nombreEquipo))}catch(e){u("admin-ctf-alert",e instanceof Error?e.message:"Error cargando evento","danger")}}async function b(){let t=await c("/competencias?scope=all");i.eventos=t.eventos,(!i.selectedSlug||!i.eventos.some(e=>e.slug===i.selectedSlug))&&(i.selectedSlug=F()||i.eventos.find(e=>e.anio===2026)?.slug||i.eventos[0]?.slug||null),N(),await g()}function h(t){i.activeTab=t;let e=["ranking","retos","equipos","intentos","boveda"];for(let n of e)o(`admin-pane-${n}`).classList.toggle("d-none",n!==t),o(`btn-tab-${n}`).className=n===t?`btn btn-sm btn-uptpc ${n==="boveda"&&!f()?"d-none":""}`:`btn btn-sm btn-outline-uptpc ${n==="boveda"&&!f()?"d-none":""}`}async function Y(){H("admin"),R(),o("admin-ctf-login-form").addEventListener("submit",async t=>{t.preventDefault(),k("admin-ctf-alert");let e=o("admin-login-user").value.trim(),n=o("admin-login-pass").value;try{let a=await c("/auth/login",{method:"POST",body:{username:e,password:n}});i.user=a.user,T(),await b()}catch(a){u("admin-ctf-alert",a instanceof Error?a.message:"Credenciales inv\xE1lidas","danger")}}),o("admin-ctf-logout-btn").addEventListener("click",async()=>{await c("/auth/logout",{method:"POST"}),i.user=null,V(),T()}),o("btn-new-ctf-event").addEventListener("click",()=>B()),o("btn-new-ctf-challenge").addEventListener("click",()=>j()),o("admin-ctf-event-form").addEventListener("submit",async t=>{t.preventDefault();let e=o("ev-modal-editing-slug").value.trim(),n={nombre:o("ev-modal-nombre").value.trim(),slug:o("ev-modal-slug").value.trim(),anio:Number(o("ev-modal-anio").value),duracionMinutos:Number(o("ev-modal-duracion").value),estado:o("ev-modal-estado").value,descripcion:o("ev-modal-desc").value.trim(),habilitado:o("ev-modal-habilitado").checked};try{if(e)await c(`/competencias/${encodeURIComponent(e)}`,{method:"PATCH",body:n});else{let a=await c("/competencias",{method:"POST",body:n});i.selectedSlug=a.evento.slug}C(o("admin-ctf-event-modal")),await b(),u("admin-ctf-alert","Evento CTF guardado.","success")}catch(a){u("admin-ctf-alert",a instanceof Error?a.message:"Error guardando evento","danger")}}),o("admin-ctf-challenge-form").addEventListener("submit",async t=>{t.preventDefault();let e=m();if(!e)return;let n=o("ch-modal-id").value.trim(),a={nombre:o("ch-modal-nombre").value.trim(),slug:o("ch-modal-slug").value.trim(),tipo:o("ch-modal-tipo").value,puntaje:Number(o("ch-modal-puntaje").value),orden:Number(o("ch-modal-orden").value),flag:o("ch-modal-flag").value.trim(),flagAlternativa:o("ch-modal-flag-alt").value.trim(),flagEsHash:o("ch-modal-flag-hash").checked,requiereArchivo:o("ch-modal-archivo").value.trim(),descripcion:o("ch-modal-desc").value.trim(),activo:o("ch-modal-activo").checked};f()&&(a.solucionAdmin=o("ch-modal-solucion").value.trim());try{n?await c(`/competencias/${encodeURIComponent(e.slug)}/retos/${n}`,{method:"PATCH",body:a}):await c(`/competencias/${encodeURIComponent(e.slug)}/retos`,{method:"POST",body:a}),C(o("admin-ctf-challenge-modal")),await g(),u("admin-ctf-alert","Desaf\xEDo guardado correctamente.","success")}catch(s){u("admin-ctf-alert",s instanceof Error?s.message:"Error guardando desaf\xEDo","danger")}}),o("btn-ctf-iniciar").addEventListener("click",async()=>{let t=m();t&&(await c(`/competencias/${encodeURIComponent(t.slug)}/iniciar`,{method:"POST",body:{}}),await b(),u("admin-ctf-alert",`Cron\xF3metro global iniciado para ${t.nombre}.`,"success"))}),o("btn-ctf-detener").addEventListener("click",async()=>{let t=m();t&&(await c(`/competencias/${encodeURIComponent(t.slug)}/detener`,{method:"POST",body:{}}),await b())}),o("btn-ctf-reiniciar").addEventListener("click",async()=>{let t=m();t&&window.confirm("\xBFReiniciar puntajes, banderas completadas y reloj del evento seleccionado?")&&(await c(`/competencias/${encodeURIComponent(t.slug)}/reiniciar`,{method:"POST",body:{}}),await b(),u("admin-ctf-alert","Evento reiniciado.","info"))}),o("btn-ctf-auditorio-audio").addEventListener("click",()=>{i.auditorioAudioOn=!i.auditorioAudioOn;let t=o("btn-ctf-auditorio-audio");t.className=i.auditorioAudioOn?"btn btn-sm btn-success":"btn btn-sm btn-outline-secondary",t.innerHTML=i.auditorioAudioOn?'<i class="bi bi-volume-up-fill me-1"></i>Audio Auditorio ON':'<i class="bi bi-volume-mute me-1"></i>Audio Auditorio OFF',i.auditorioAudioOn&&(M.mount(),M.hablar("Monitor de auditorio activado. Reproducir\xE9 audios de R2 al capturar banderas."))}),o("btn-tab-ranking").addEventListener("click",()=>h("ranking")),o("btn-tab-retos").addEventListener("click",()=>h("retos")),o("btn-tab-equipos").addEventListener("click",()=>h("equipos")),o("btn-tab-intentos").addEventListener("click",()=>h("intentos")),o("btn-tab-boveda").addEventListener("click",async()=>{if(h("boveda"),f()&&!i.backupData)try{i.backupData=await c("/competencias/admin/solutions-backup"),L()}catch(t){u("admin-ctf-alert",t instanceof Error?t.message:"Error leyendo b\xF3veda","danger")}}),o("btn-boveda-cargar").addEventListener("click",async()=>{try{i.backupData=await c("/competencias/admin/solutions-backup"),L()}catch(t){u("admin-ctf-alert",t instanceof Error?t.message:"Error","danger")}}),o("btn-boveda-sync-r2").addEventListener("click",async()=>{try{let t=await c("/competencias/admin/solutions-backup",{method:"POST",body:{}});i.backupData=await c("/competencias/admin/solutions-backup"),L(),u("admin-ctf-alert",`Respaldo cifrado AES-256-GCM guardado en R2 (${t.synced.entriesCount} soluciones en ${t.synced.key}).`,"success")}catch(t){u("admin-ctf-alert",t instanceof Error?t.message:"Error subiendo a R2","danger")}}),o("btn-boveda-download-json").addEventListener("click",async()=>{let t=i.backupData??await c("/competencias/admin/solutions-backup");if(!t)return;let e=new Blob([JSON.stringify(t.backup,null,2)],{type:"application/json"}),n=URL.createObjectURL(e),a=document.createElement("a");a.href=n,a.download=`ctf-soluciones-uptpc-${new Date().toISOString().slice(0,10)}.json`,a.click(),URL.revokeObjectURL(n)});try{let t=await c("/auth/me");i.user=t.user,T(),t.user&&await b()}catch{T()}i.clockTimerId=window.setInterval(D,1e3),i.pollTimerId=window.setInterval(()=>{i.user&&m()?.iniciado&&g()},12e3)}Y();
//# sourceMappingURL=competenciasAdmin.js.map
