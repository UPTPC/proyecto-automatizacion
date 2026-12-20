var Y=Object.defineProperty;var K=(t,e,a)=>e in t?Y(t,e,{enumerable:!0,configurable:!0,writable:!0,value:a}):t[e]=a;var p=(t,e,a)=>K(t,typeof e!="symbol"?e+"":e,a);var Q=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],de=Q[0];function ee(t){if(!t)return null;let e=String(t).trim();if(!e)return null;let a=!/[zZ]|[+-]\d{2}:?\d{2}$/.test(e)&&/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/.test(e)?`${e.replace(/\s+/,"T")}Z`:e,n=Date.parse(a);return Number.isFinite(n)?n:null}function P(t,e=Date.now()){let a=Math.max(0,Math.round((t.duracionMinutos||80)*60));if(!t.iniciado||!t.tiempoInicioGlobal)return a;let n=ee(t.tiempoInicioGlobal);if(n===null)return a;let s=Math.max(0,Math.floor((e-n)/1e3));return Math.max(0,a-s)}function k(t){let e=Math.max(0,Math.floor(t)),a=Math.floor(e/60),n=e%60;return`${String(a).padStart(2,"0")}:${String(n).padStart(2,"0")}`}function T(t){let e=Number(t??0);return!Number.isFinite(e)||e<=0?"--:--":k(e)}function j(t){return t.completado?{label:"FINALIZADO",variant:"success",isLate:!!t.inicioTardio}:t.estado===1?{label:"COMPITIENDO",variant:"info",isLate:!!t.inicioTardio}:{label:"EN ESPERA",variant:"secondary",isLate:!!t.inicioTardio}}function O(t){switch(t){case"github-pages":return"GitHub Pages";case"vercel":return"Vercel";case"other":return"Web P\xFAblica";default:return"Sin despliegue"}}var te="/olimpiadas/api",x=class extends Error{constructor(a,n){super(n);p(this,"status");this.status=a}};async function c(t,e={}){let a=await fetch(`${te}${t}`,{method:e.method??"GET",credentials:"same-origin",headers:e.body!==void 0?{"Content-Type":"application/json"}:void 0,body:e.body!==void 0?JSON.stringify(e.body):void 0}),n;try{n=await a.json()}catch{throw new x(a.status,`Respuesta inv\xE1lida del servidor (HTTP ${a.status}).`)}if(!a.ok||!n.ok){let s=n.ok?`Error HTTP ${a.status}`:n.error;throw new x(a.status,s)}return n.data}function r(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function o(t){let e=document.getElementById(t);if(!e)throw new Error(`Elemento #${t} no encontrado en el DOM.`);return e}function d(t,e,a="info"){let n=document.getElementById(t);n&&(n.innerHTML=`
    <div class="alert alert-${a} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${r(e)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}function q(t){let e=document.getElementById(t);e&&(e.innerHTML="")}function A(t){window.bootstrap?.Modal?.getOrCreateInstance(t).show()}function U(t){window.bootstrap?.Modal?.getOrCreateInstance(t).hide()}function z(t){return`<span class="badge ${{SUPER_ADMIN:"bg-primary",ADMIN:"bg-info text-dark",EVALUADOR:"bg-warning text-dark"}[t]??"bg-secondary"}">${r(t)}</span>`}function G(t=document){t.querySelectorAll("[data-toggle-password]").forEach(e=>{e.dataset.pwBound!=="1"&&(e.dataset.pwBound="1",e.addEventListener("click",()=>{let a=e.dataset.togglePassword;if(!a)return;let n=document.getElementById(a);if(!n)return;let s=n.type==="text";n.type=s?"password":"text";let l=e.querySelector("i");l&&(l.className=s?"bi bi-eye":"bi bi-eye-slash"),e.setAttribute("aria-label",s?"Mostrar contrase\xF1a":"Ocultar contrase\xF1a")}))})}function F(t){let e=document.getElementById("uptpc-header");e&&(e.className="uptpc-header",e.innerHTML=`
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
    `);let a=document.getElementById("uptpc-footer");a&&(a.className="uptpc-footer text-center",a.innerHTML=`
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
    `)}function R(t){if(!t.deploymentUrl)return'<span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle">Sin despliegue</span>';let e=O(t.deploymentPlatform),a=t.deploymentPlatform==="github-pages"?"bi-github":t.deploymentPlatform==="vercel"?"bi-triangle-fill":"bi-globe2",n=t.deploymentPlatform==="github-pages"?"btn-outline-success":t.deploymentPlatform==="vercel"?"btn-outline-info":"btn-outline-primary";return`
    <a href="${r(t.deploymentUrl)}" target="_blank" rel="noopener noreferrer"
       class="btn btn-xs ${n}" title="${r(t.deploymentUrl)}">
      <i class="bi ${a} me-1"></i>Ver Despliegue (${r(e)})
    </a>
  `}var L=class{constructor(){p(this,"activo",!0);p(this,"nivelEnojo",1);p(this,"bubbleTimeout",null);p(this,"currentAudio",null);p(this,"equipoNombre",null);p(this,"banderasEquipo",0);p(this,"eventoActivo",!1);p(this,"currentChallengeSlug",null);p(this,"manifest",{});p(this,"hintIdx",{});p(this,"tauntIdx",{});p(this,"lastCelebratedGlobalMax",0);p(this,"mounted",!1)}mount(){if(this.mounted||document.getElementById("iaWidgetContainer"))return;this.mounted=!0;let e=document.createElement("div");e.id="iaWidgetContainer",e.className="ia-floating-widget",e.innerHTML=`
      <div id="iaSpeechBubble" class="ia-speech-bubble">
        <span id="iaSpeechText">\u{1F916} \xA1Hola! Soy la IA del Hackat\xF3n UPTPC.</span>
      </div>
      <div id="iaAvatarBtn" class="ia-avatar-btn" title="IA del Hackat\xF3n - Haz clic para interactuar">
        <span id="iaEmojiAvatar">\u{1F916}</span>
        <button type="button" id="iaSoundBadge" class="ia-sound-badge" title="Silenciar/Activar audio">\u{1F50A}</button>
      </div>
    `,document.body.appendChild(e),document.getElementById("iaAvatarBtn")?.addEventListener("click",()=>{if(this.activo=!0,this.syncAudioBadge(),!this.eventoActivo){this.hablar("El Hackat\xF3n a\xFAn no est\xE1 en curso o se encuentra en espera silenciosa.");return}this.currentChallengeSlug?this.hablarPistaSarcastica(this.currentChallengeSlug):this.hacerBurla()}),document.getElementById("iaSoundBadge")?.addEventListener("click",a=>{a.stopPropagation(),this.toggleAudio()})}setContext(e){this.eventoActivo=e.eventoActivo,this.equipoNombre=e.equipoNombre,this.banderasEquipo=e.banderasEquipo,this.manifest=e.manifest||{},e.currentChallengeSlug!==void 0&&(this.currentChallengeSlug=e.currentChallengeSlug),this.nivelEnojo=e.banderasEquipo<=2?1:e.banderasEquipo<=5?2:e.banderasEquipo<=8?3:4}syncAudioBadge(){let e=document.getElementById("iaSoundBadge");e&&(e.className=`ia-sound-badge ${this.activo?"":"muted"}`,e.textContent=this.activo?"\u{1F50A}":"\u{1F507}")}toggleAudio(){this.activo=!this.activo,this.syncAudioBadge(),this.activo?this.hablar("Voz de la Inteligencia Artificial activada."):(this.stopAllAudio(),this.ocultarBocadillo())}stopAllAudio(){if(this.currentAudio){try{this.currentAudio.pause(),this.currentAudio.currentTime=0,this.currentAudio.src=""}catch{}this.currentAudio=null}try{window.speechSynthesis?.cancel()}catch{}}playAudioUrl(e,a){if(this.activo){if(e){this.stopAllAudio();try{let n=new Audio(e);n.volume=1,this.currentAudio=n,n.onended=()=>{this.currentAudio===n&&(this.currentAudio=null)},n.onerror=()=>{a&&this.speakWebSpeech(a)},n.play().catch(()=>{a&&this.speakWebSpeech(a)});return}catch{}}a&&this.speakWebSpeech(a)}}speakWebSpeech(e){if(!(!this.activo||typeof window.speechSynthesis>"u"))try{window.speechSynthesis.cancel();let a=new SpeechSynthesisUtterance(e);a.lang="es-MX",a.rate=1.02,a.pitch=1.15;let n=window.speechSynthesis.getVoices(),s=n.find(l=>l.lang?.startsWith("es")&&/sabina|dalia|paulina|sofia|laura|monica/i.test(l.name))||n.find(l=>l.lang?.startsWith("es"));s&&(a.voice=s),window.speechSynthesis.speak(a)}catch{}}hablar(e,a,n){let s=document.getElementById("iaSpeechBubble"),l=document.getElementById("iaSpeechText"),u=document.getElementById("iaAvatarBtn"),f=document.getElementById("iaEmojiAvatar"),E=a??this.nivelEnojo;l&&(l.innerHTML=r(e)),s&&(s.classList.add("active"),s.classList.toggle("boss-mode",E>=3)),u&&u.classList.toggle("boss-mode",E>=3),f&&(f.textContent=E>=4?"\u{1F608}":E===3?"\u{1F620}":"\u{1F916}"),this.bubbleTimeout!==null&&window.clearTimeout(this.bubbleTimeout),this.bubbleTimeout=window.setTimeout(()=>this.ocultarBocadillo(),9e3),this.activo&&this.playAudioUrl(n,e)}ocultarBocadillo(){document.getElementById("iaSpeechBubble")?.classList.remove("active")}triggerFlagReaction(e){if(!e.correct){this.hablar(`\xA1Ja, ja! Intento fallido de ${e.teamName}. Mis defensas siguen intactas.`,this.nivelEnojo,this.manifest.noUrl);return}if(e.completedAll){this.hablar(`\xA1IMPOSIBLE! ${e.teamName} ha derribado TODAS mis defensas. \xA1Tenemos campe\xF3n!`,4,this.manifest.victoryUrl);return}let a=this.resolveTierAudioList(e.teamScoreAfter),n=a.length>0?a[Math.floor(Math.random()*a.length)]:this.manifest.yayUrl,s=e.teamScoreAfter<=2?1:e.teamScoreAfter<=5?2:e.teamScoreAfter<=8?3:4;this.hablar(`\xA1Brecha detectada! ${e.teamName} suma ${e.teamScoreAfter} punto(s) en el marcador.`,s,n)}checkGlobalAuditorioMilestones(e,a){if(e<=this.lastCelebratedGlobalMax||e<=0)return;if(this.lastCelebratedGlobalMax=e,e>=10){this.hablar(`\xA1ALERTA TOTAL! ${a||"Un equipo"} complet\xF3 los 10 desaf\xEDos.`,4,this.manifest.victoryUrl);return}let n=this.resolveTierAudioList(e);if(n.length>0){let s=n[Math.floor(Math.random()*n.length)];this.hablar(`\u26A1 Avance en sala: alg\xFAn equipo alcanz\xF3 ${e} bandera(s).`,e>=6?3:2,s)}}resolveTierAudioList(e){return e<=1?this.manifest.bandera1||[]:e===2?this.manifest.bandera2||[]:e<=4?this.manifest.bandera3||[]:e<=7?this.manifest.bandera4||[]:this.manifest.bandera5||[]}hacerBurla(){let e=this.equipoNombre||"tu equipo",a={1:[`Monitoreando a ${e}: cada petici\xF3n pasa por mi filtro digital.`,"Bienvenidos al Hackat\xF3n UPTPC. Veo sus intentos vacilantes en mis logs."],2:[`La presi\xF3n sube para ${e}. \xBFCreen que sus scripts podr\xE1n contra mi n\xFAcleo?`,`El reloj no perdona a ${e}. Mis cortafuegos siguen firmes.`],3:[`\xA1Alerta! ${e} intenta vulnerar capas profundas. \xA1Desplegando contramedidas!`,`Mis sensores marcan sobrecarga por culpa de ${e}. \xA1No festejen a\xFAn!`],4:[`\xA1C\xD3DIGO ROJO! ${e} amenaza mi n\xFAcleo central. \xA1Jam\xE1s ceder\xE9 el servidor!`,`\xA1ALERTA M\xC1XIMA! Overclockeando mis defensas contra ${e}.`]},n=a[this.nivelEnojo]??a[1],s=this.tauntIdx[this.nivelEnojo]??0;this.tauntIdx[this.nivelEnojo]=(s+1)%n.length,this.hablar(n[s],this.nivelEnojo)}hablarPistaSarcastica(e){let n={login_inseguro:["\xBFMirando la pantalla sin presionar F12? Los programadores distra\xEDdos dejan comentarios en el HTML.","Inspecciona el c\xF3digo fuente del modal; nadie dijo que el administrador ocultara bien su clave."],crypto:["Base64 es un cl\xE1sico... aunque una sola pasada de decodificaci\xF3n quiz\xE1 no baste.","\xBFProbaste CyberChef aplicando Base64 de forma iterativa?"],buffer_overflow:["La memoria reservada mide 64 bytes y el EBP ocupa 4... haz la suma antes de inyectar EIP.","Sobrescribe 68 bytes y apunta a `FLAG_SECRETA` o `f1e2d3c4`."],command_injection:["Prueba `ssh invitado@server-hackaton.uptpc.edu.ve` en la terminal emulada y no olvides `sudo su`.","Hay 3 sectores repartidos entre `/var/www/html`, `/home/invitado` y `/etc/secret_vault`."],file_upload:["El endpoint `/login` de esa API no filtra bien las comillas simples ni el operador OR.",`Env\xEDa JSON \`{"nombre": "admin' OR '1'='1", "password": ""}\`.`],broken_auth:["Una imagen vale m\xE1s que mil p\xEDxeles cuando revisas sus bits menos significativos (LSB).","Descarga `hacker.png` y analiza qu\xE9 dice el texto incrustado."],idor:["Abre F12 \u2192 Red (Network) y revisa los Response Headers, o inspecciona la pantalla de acceso."],biometrico:["\xBFViste los puntos y rayas luminosos? Ese c\xF3digo Morse es literalmente el patr\xF3n del 1 al 9.","Cuidado: 3 fallos bloquean el panel biom\xE9trico durante 15 segundos."],xxe:["El l\xEDmite antifraude por transferencia es $160,000. \xBFQu\xE9 pasa si cambias `origen` y `destino` en la URL de confirmaci\xF3n?"],race_condition:["Revisa la cabecera `X-Final-Challenge-Gateway` en Red, decodifica el payload Base64 y responde antes de 5 minutos."]}[e]??["Explora los detalles de la interfaz, cabeceras HTTP y respuestas del servidor."],s=this.hintIdx[e]??0;this.hintIdx[e]=(s+1)%n.length,this.hablar(n[s],this.nivelEnojo)}};var I=new L,i={user:null,eventos:[],selectedSlug:null,activeTab:"ranking",ranking:[],retos:[],intentos:[],backupData:null,auditorioAudioOn:!1,clockTimerId:null,pollTimerId:null};function g(){return i.eventos.find(t=>t.slug===i.selectedSlug)??i.eventos[0]??null}function N(){return i.user?.role==="SUPER_ADMIN"||i.user?.role==="ADMIN"}function y(){return i.user?.role==="SUPER_ADMIN"}function ne(){let e=window.location.pathname.replace(/^\/+|\/+$/g,"").split("/").filter(Boolean),a=e.indexOf("competencias");return a>=0&&e[a+1]&&e[a+1]!=="index.html"&&e[a+1]!=="nuevo"?decodeURIComponent(e[a+1]):new URLSearchParams(window.location.search).get("evento")}function ae(){i.clockTimerId!==null&&(window.clearInterval(i.clockTimerId),i.clockTimerId=null),i.pollTimerId!==null&&(window.clearInterval(i.pollTimerId),i.pollTimerId=null)}function V(){let t=g(),e=document.getElementById("admin-ctf-clock");if(!e||!t)return;if(t.estado==="archivado"){e.textContent="ARCHIVADO";return}let a=P(t);e.textContent=t.iniciado?k(a):`Listo (${t.duracionMinutos}:00)`}function $(){let t=!!i.user;o("admin-ctf-login-view").classList.toggle("d-none",t),o("admin-ctf-workspace").classList.toggle("d-none",!t),o("admin-ctf-session-bar").classList.toggle("d-none",!t),o("admin-ctf-session-bar").classList.toggle("d-flex",t),i.user&&(o("admin-ctf-user-label").textContent=`${i.user.displayName} (@${i.user.username})`,o("admin-ctf-role-badge").innerHTML=z(i.user.role),o("btn-tab-boveda").classList.toggle("d-none",!y()))}function W(){let t=o("admin-ctf-events-tbody"),e=!N();if(i.eventos.length===0){t.innerHTML='<tr><td colspan="6" class="text-center text-muted py-3">No hay hackatones registrados.</td></tr>';return}t.innerHTML=i.eventos.map(n=>{let s=g()?.id===n.id,l=n.estado==="activo"?'<span class="badge text-bg-success">Activo</span>':n.estado==="archivado"?'<span class="badge text-bg-secondary">Archivado</span>':n.estado==="finalizado"?'<span class="badge text-bg-dark">Finalizado</span>':'<span class="badge text-bg-info">Borrador</span>';return`
        <tr class="${s?"table-active":""}">
          <td>
            <div class="fw-bold">${r(n.nombre)}</div>
            <div class="small text-muted font-monospace">${r(n.slug)}</div>
          </td>
          <td>${n.anio}</td>
          <td>${n.duracionMinutos} min</td>
          <td>${l}</td>
          <td>
            <button type="button" class="btn btn-xs ${n.habilitado?"btn-success":"btn-outline-secondary"} js-toggle-habilitar"
              data-slug="${r(n.slug)}" ${e?"disabled":""}>
              ${n.habilitado?'<i class="bi bi-eye me-1"></i>P\xFAblico ON':'<i class="bi bi-eye-slash me-1"></i>Oculto'}
            </button>
          </td>
          <td class="text-end">
            <div class="d-inline-flex gap-1">
              <button type="button" class="btn btn-xs ${s?"btn-uptpc":"btn-outline-uptpc"} js-select-evento" data-slug="${r(n.slug)}">
                ${s?"Seleccionado":"Gestionar"}
              </button>
              <button type="button" class="btn btn-xs btn-outline-primary js-edit-evento" data-slug="${r(n.slug)}" ${e?"disabled":""}>
                <i class="bi bi-pencil"></i>
              </button>
            </div>
          </td>
        </tr>
      `}).join(""),t.querySelectorAll(".js-select-evento").forEach(n=>{n.addEventListener("click",()=>{i.selectedSlug=n.dataset.slug||null,W(),v()})}),t.querySelectorAll(".js-toggle-habilitar").forEach(n=>{n.addEventListener("click",async()=>{let s=n.dataset.slug;try{await c(`/competencias/${encodeURIComponent(s)}/habilitar`,{method:"POST",body:{}}),await h()}catch(l){d("admin-ctf-alert",l instanceof Error?l.message:"Error","danger")}})}),t.querySelectorAll(".js-edit-evento").forEach(n=>{n.addEventListener("click",()=>{let s=i.eventos.find(l=>l.slug===n.dataset.slug);s&&X(s)})});let a=g();if(a){o("admin-selected-event-title").textContent=a.nombre,o("admin-ctf-public-link").setAttribute("href",`/olimpiadas/competencias/?evento=${encodeURIComponent(a.slug)}`),o("admin-ctf-csv-btn").setAttribute("href",`/olimpiadas/api/competencias/${encodeURIComponent(a.slug)}/ranking/csv`),o("btn-ctf-iniciar").disabled=e||a.estado==="archivado",o("btn-ctf-detener").disabled=e||!a.iniciado,o("btn-ctf-reiniciar").disabled=e;let n=document.getElementById("admin-ctf-quick-dur"),s=document.getElementById("btn-ctf-save-dur");n&&(n.value=String(a.duracionMinutos),n.disabled=e),s&&(s.disabled=e),V()}}function X(t){o("ev-modal-editing-slug").value=t?.slug||"",o("ev-modal-nombre").value=t?.nombre||"",o("ev-modal-slug").value=t?.slug||"",o("ev-modal-slug").disabled=!!t,o("ev-modal-anio").value=String(t?.anio??new Date().getFullYear()),o("ev-modal-duracion").value=String(t?.duracionMinutos??80),o("ev-modal-estado").value=t?.estado||"borrador",o("ev-modal-desc").value=t?.descripcion||"",o("ev-modal-habilitado").checked=t?.habilitado??!1,o("admin-ctf-event-modal-title").textContent=t?"Editar Hackat\xF3n":"Nuevo Hackat\xF3n CTF",A(o("admin-ctf-event-modal"))}function Z(t){let e=y();o("ch-modal-id").value=t?String(t.id):"",o("ch-modal-nombre").value=t?.nombre||"",o("ch-modal-slug").value=t?.slug||"",o("ch-modal-slug").disabled=!!t,o("ch-modal-tipo").value=t?.tipo||"web",o("ch-modal-puntaje").value=String(t?.puntaje??1),o("ch-modal-orden").value=String(t?.orden??i.retos.length+1),o("ch-modal-flag").value=t?.flag||"",o("ch-modal-flag-alt").value=t?.flagAlternativa||"",o("ch-modal-flag-hash").checked=t?.flagEsHash??!1,o("ch-modal-archivo").value=t?.requiereArchivo||"",o("ch-modal-desc").value=t?.descripcion||"",o("ch-modal-activo").checked=t?t.activo:!0,o("ch-modal-solucion-wrap").classList.toggle("d-none",!e),e&&(o("ch-modal-solucion").value=t?.solucionAdmin||""),o("admin-ctf-challenge-modal-title").textContent=t?"Editar Desaf\xEDo CTF":"Nuevo Desaf\xEDo CTF",A(o("admin-ctf-challenge-modal"))}var D="";function _(){let t=["#facc15","#22d3ee","#4ade80","#f472b6","#ffffff"],e=document.createElement("div");e.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden;";for(let a=0;a<45;a++){let n=document.createElement("span"),s=Math.random()*100,l=Math.random()*.6,u=1.6+Math.random()*1.4,f=t[a%t.length];n.style.cssText=`position:absolute;top:-12px;left:${s}%;width:9px;height:14px;background:${f};opacity:0.9;border-radius:2px;transition:transform ${u}s ease-in ${l}s, opacity ${u}s ease-in ${l}s;`,e.appendChild(n),window.requestAnimationFrame(()=>{n.style.transform=`translateY(105vh) rotate(${Math.round(360+Math.random()*540)}deg)`,n.style.opacity="0"})}document.body.appendChild(e),window.setTimeout(()=>e.remove(),3500)}function J(t=!1){let e=g();if(!e)return;let a=i.ranking.filter(m=>m.completado),n=P(e),s=e.iniciado&&n<=0||e.estado==="finalizado";if(!t){if(!(a.length>=3||s&&i.ranking.length>0))return;let w=`${e.slug}:${e.tiempoInicioGlobal||""}:${a.length}:${s?"end":"run"}`;if(D===w)return;D=w}let l=document.getElementById("admin-ctf-podium-title"),u=document.getElementById("admin-ctf-podium-body");if(!l||!u)return;if(i.ranking.length===0){l.textContent="\u{1F4CA} Resultados del Evento",u.innerHTML='<div class="alert alert-secondary mb-0">No hay equipos registrados a\xFAn para mostrar resultados.</div>',A(o("admin-ctf-podium-modal"));return}let f=a.length>0?a.slice(0,3):i.ranking.slice(0,3),E=i.ranking.some(m=>m.puntuacionTotal>0),b=i.ranking[0],B=i.ranking.filter(m=>m.puntuacionTotal>0&&m.puntuacionTotal===b.puntuacionTotal&&m.tiempoAcumulado===b.tiempoAcumulado&&m.completado===b.completado);if(s&&!E)l.textContent="\u23F0 Tiempo Agotado \u2014 Sin Puntuaci\xF3n",u.innerHTML=`
      <div class="text-center py-3">
        <i class="bi bi-hourglass-bottom text-warning d-block mb-3" style="font-size: 3rem;"></i>
        <h3 class="h5 fw-bold text-warning">Ning\xFAn equipo logr\xF3 capturar banderas</h3>
        <p class="small text-muted mb-0">El tiempo reglamentario finaliz\xF3 con 0 puntos registrados en todos los equipos.</p>
      </div>
    `;else if(B.length>1&&a.length===0)l.textContent="\u{1F91D} Empate Exacto en la Cima",u.innerHTML=`
      <div class="text-center mb-3">
        <h3 class="h5 fw-bold text-info">Empate en Puntos y Tiempo Acumulado</h3>
        <p class="small text-muted">Los siguientes equipos comparten exactamente ${b.puntuacionTotal} pts en ${T(b.tiempoAcumulado)}:</p>
      </div>
      <div class="list-group">
        ${B.map(m=>`<div class="list-group-item bg-black text-light border-info d-flex justify-content-between align-items-center">
                      <span class="fw-bold">${r(m.nombreEquipo)}</span>
                      <span class="badge bg-info text-dark">${m.puntuacionTotal} pts \u2022 ${T(m.tiempoAcumulado)}</span>
                    </div>`).join("")}
      </div>
    `;else if(a.length===0)l.textContent="\u{1F3C5} Ganador por Puntuaci\xF3n y Tiempo",u.innerHTML=`
      <div class="text-center py-2">
        <div class="fs-1 mb-2">\u{1F947}</div>
        <h3 class="h4 fw-bold text-warning mb-1">${r(b.nombreEquipo)}</h3>
        <div class="text-info fw-semibold mb-3">${b.puntuacionTotal} puntos \u2022 ${b.desafiosCompletados} banderas \u2022 Tiempo ${T(b.tiempoAcumulado)}</div>
        <div class="small text-muted">${(b.miembros||[]).map(m=>r(m.nombre)).join(", ")}</div>
      </div>
    `,_();else{let m=["\u{1F947} ORO (1\xB0 Lugar)","\u{1F948} PLATA (2\xB0 Lugar)","\u{1F949} BRONCE (3\xB0 Lugar)"],w=["border-warning","border-light","border-info"];l.textContent="\u{1F3C6} Podio Oficial de Ganadores CTF",u.innerHTML=`
      <div class="row g-3">
        ${f.map((C,S)=>`
              <div class="col-md-4">
                <div class="p-3 rounded bg-black border ${w[S]||"border-secondary"} h-100 text-center">
                  <div class="small fw-bold text-warning mb-1">${m[S]||`${S+1}\xB0 Lugar`}</div>
                  <div class="h6 fw-bold text-light mb-1">${r(C.nombreEquipo)}</div>
                  <div class="small text-success fw-bold">${C.puntuacionTotal} pts \u2022 ${C.desafiosCompletados} \u{1F6A9}</div>
                  <div class="small text-info font-monospace">${T(C.tiempoAcumulado)}</div>
                </div>
              </div>
            `).join("")}
      </div>
    `,_()}A(o("admin-ctf-podium-modal"))}function oe(){let t=o("admin-ctf-ranking-tbody");if(i.ranking.length===0){t.innerHTML='<tr><td colspan="7" class="text-center text-muted py-3">Sin equipos registrados a\xFAn.</td></tr>';return}t.innerHTML=i.ranking.map((e,a)=>{let n=a===0?"\u{1F947}":a===1?"\u{1F948}":a===2?"\u{1F949}":`${a+1}\xB0`,s=T(e.tiempoAcumulado),l=j(e);return`
        <tr class="${e.puntuacionTotal>0&&a<3&&a===0?"table-warning":""}">
          <td class="fw-bold">${n}</td>
          <td>
            <div class="fw-bold">${r(e.nombreEquipo)} <span class="badge bg-secondary font-monospace ms-1">${r(e.codigoEquipo)}</span></div>
            <div class="small text-muted">${(e.miembros||[]).map(f=>r(f.nombre)).join(", ")}</div>
          </td>
          <td class="fw-bold text-success">${e.puntuacionTotal}</td>
          <td>${e.desafiosCompletados}</td>
          <td class="font-monospace small">${s}</td>
          <td>
            <span class="badge text-bg-${l.variant}">${l.label}</span>
            ${l.isLate?'<span class="badge bg-warning text-dark ms-1">TARD\xCDO</span>':""}
          </td>
          <td>${R(e)}</td>
        </tr>
      `}).join("")}function ie(){let t=o("admin-ctf-retos-tbody"),e=!N();if(i.retos.length===0){t.innerHTML='<tr><td colspan="6" class="text-center text-muted py-3">Sin desaf\xEDos en este evento.</td></tr>';return}t.innerHTML=i.retos.map(n=>`
      <tr>
        <td>${n.orden}</td>
        <td>
          <div class="fw-bold">${r(n.nombre)}</div>
          <div class="small text-muted font-monospace">${r(n.slug)} \u2022 ${r(n.tipo)}</div>
        </td>
        <td>${n.puntaje} pt</td>
        <td class="font-monospace small text-break">${n.flagEsHash?'<span class="badge bg-info">SHA-256</span> ':""}${r(n.flag)}</td>
        <td>
          <button type="button" class="btn btn-xs ${n.activo?"btn-success":"btn-outline-secondary"} js-toggle-reto-activo"
            data-id="${n.id}" ${e?"disabled":""}>
            ${n.activo?"Activo":"Inactivo"}
          </button>
        </td>
        <td class="text-end">
          <button type="button" class="btn btn-xs btn-outline-primary js-edit-reto" data-id="${n.id}" ${e?"disabled":""}>
            <i class="bi bi-pencil"></i>
          </button>
          <button type="button" class="btn btn-xs btn-outline-danger js-del-reto" data-id="${n.id}" ${e?"disabled":""}>
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `).join("");let a=g();t.querySelectorAll(".js-toggle-reto-activo").forEach(n=>{n.addEventListener("click",async()=>{if(!a)return;let s=Number(n.dataset.id),l=i.retos.find(u=>u.id===s);l&&(await c(`/competencias/${encodeURIComponent(a.slug)}/retos/${s}`,{method:"PATCH",body:{activo:!l.activo}}),await v())})}),t.querySelectorAll(".js-edit-reto").forEach(n=>{n.addEventListener("click",()=>{let s=i.retos.find(l=>l.id===Number(n.dataset.id));s&&Z(s)})}),t.querySelectorAll(".js-del-reto").forEach(n=>{n.addEventListener("click",async()=>{a&&window.confirm("\xBFEliminar este desaf\xEDo permanentemente?")&&(await c(`/competencias/${encodeURIComponent(a.slug)}/retos/${n.dataset.id}`,{method:"DELETE"}),await v())})})}function se(){let t=o("admin-ctf-equipos-tbody"),e=!N();if(i.ranking.length===0){t.innerHTML='<tr><td colspan="5" class="text-center text-muted py-3">Sin equipos registrados.</td></tr>';return}t.innerHTML=i.ranking.map(n=>`
      <tr>
        <td>
          <div class="fw-bold">${r(n.nombreEquipo)}</div>
          <div class="small text-muted">${(n.miembros||[]).map(s=>r(s.nombre)).join(", ")}</div>
        </td>
        <td class="font-monospace">${r(n.codigoEquipo)}</td>
        <td>
          <input type="url" class="form-control form-control-sm js-admin-deploy-input" data-id="${n.id}"
            value="${r(n.deploymentUrl||"")}" placeholder="https://..." ${e?"disabled":""}>
        </td>
        <td>${R(n)}</td>
        <td class="text-end">
          <button type="button" class="btn btn-xs btn-outline-success js-save-team-deploy" data-id="${n.id}" ${e?"disabled":""}>
            Guardar URL
          </button>
          <button type="button" class="btn btn-xs btn-outline-danger js-del-team" data-id="${n.id}" ${e?"disabled":""}>
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `).join("");let a=g();t.querySelectorAll(".js-save-team-deploy").forEach(n=>{n.addEventListener("click",async()=>{if(!a)return;let s=Number(n.dataset.id),l=t.querySelector(`.js-admin-deploy-input[data-id="${s}"]`);try{await c(`/competencias/${encodeURIComponent(a.slug)}/equipos/${s}`,{method:"PATCH",body:{deploymentUrl:l.value.trim()}}),d("admin-ctf-alert","URL de despliegue guardada.","success"),await v()}catch(u){d("admin-ctf-alert",u instanceof Error?u.message:"Error guardando URL","danger")}})}),t.querySelectorAll(".js-del-team").forEach(n=>{n.addEventListener("click",async()=>{a&&window.confirm("\xBFEliminar este equipo del evento?")&&(await c(`/competencias/${encodeURIComponent(a.slug)}/equipos/${n.dataset.id}`,{method:"DELETE"}),await v())})})}function re(){let t=o("admin-ctf-intentos-tbody");if(i.intentos.length===0){t.innerHTML='<tr><td colspan="5" class="text-center text-muted py-3">Sin intentos registrados a\xFAn.</td></tr>';return}t.innerHTML=i.intentos.map(e=>`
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
    `).join("")}function H(){if(!y())return;let t=o("admin-ctf-boveda-content");if(!i.backupData){t.innerHTML='<div class="text-muted small">Pulsa \xABCargar / Descifrar B\xF3veda\xBB para inspeccionar el respaldo cifrado AES-256-GCM en R2.</div>';return}let{source:e,backup:a}=i.backupData;t.innerHTML=`
    <div class="alert alert-info small mb-3">
      <strong>Origen actual:</strong> ${e==="r2_encrypted"?"\u2601\uFE0F Cloudflare R2 (descifrado con AES-256-GCM)":"\u{1F5C4}\uFE0F Turso en vivo (a\xFAn sin archivo en R2)"} \u2022
      <strong>\xDAltima actualizaci\xF3n:</strong> ${r(a.updatedAt)} por <code>${r(a.updatedBy)}</code>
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
          ${a.entries.map(n=>`
              <tr>
                <td class="small font-monospace">${r(n.eventoSlug)}</td>
                <td class="fw-semibold small">${r(n.desafioNombre)}</td>
                <td class="font-monospace small text-break">${r(n.flag)}${n.flagAlternativa?`<br><span class="text-muted">Alt: ${r(n.flagAlternativa)}</span>`:""}</td>
                <td class="small">${r(n.solucionAdmin)}</td>
              </tr>
            `).join("")}
        </tbody>
      </table>
    </div>
  `}async function v(){let t=g();if(!(!t||!i.user))try{let[e,a,n]=await Promise.all([c(`/competencias/${encodeURIComponent(t.slug)}/ranking`),c(`/competencias/${encodeURIComponent(t.slug)}/admin/retos`),c(`/competencias/${encodeURIComponent(t.slug)}/intentos`)]);i.ranking=e.ranking,i.retos=a.retos,i.intentos=n.intentos,oe(),ie(),se(),re(),J(!1),i.auditorioAudioOn&&e.hackathonActivo&&(I.setContext({eventoActivo:!0,equipoNombre:e.ranking[0]?.nombreEquipo||null,banderasEquipo:e.globalProgress.maxDesafiosEquipo,manifest:t.audiosManifest}),I.checkGlobalAuditorioMilestones(e.globalProgress.maxDesafiosEquipo,e.ranking[0]?.nombreEquipo))}catch(e){d("admin-ctf-alert",e instanceof Error?e.message:"Error cargando evento","danger")}}async function h(){let t=await c("/competencias?scope=all");i.eventos=t.eventos,(!i.selectedSlug||!i.eventos.some(e=>e.slug===i.selectedSlug))&&(i.selectedSlug=ne()||i.eventos.find(e=>e.anio===2026)?.slug||i.eventos[0]?.slug||null),W(),await v()}function M(t){i.activeTab=t;let e=["ranking","retos","equipos","intentos","boveda"];for(let a of e)o(`admin-pane-${a}`).classList.toggle("d-none",a!==t),o(`btn-tab-${a}`).className=a===t?`btn btn-sm btn-uptpc ${a==="boveda"&&!y()?"d-none":""}`:`btn btn-sm btn-outline-uptpc ${a==="boveda"&&!y()?"d-none":""}`}async function le(){F("admin"),G(),o("admin-ctf-login-form").addEventListener("submit",async t=>{t.preventDefault(),q("admin-ctf-alert");let e=o("admin-login-user").value.trim(),a=o("admin-login-pass").value;try{let n=await c("/auth/login",{method:"POST",body:{username:e,password:a}});i.user=n.user,$(),await h()}catch(n){d("admin-ctf-alert",n instanceof Error?n.message:"Credenciales inv\xE1lidas","danger")}}),o("admin-ctf-logout-btn").addEventListener("click",async()=>{await c("/auth/logout",{method:"POST"}),i.user=null,ae(),$()}),o("btn-new-ctf-event").addEventListener("click",()=>X()),o("btn-new-ctf-challenge").addEventListener("click",()=>Z()),o("admin-ctf-event-form").addEventListener("submit",async t=>{t.preventDefault();let e=o("ev-modal-editing-slug").value.trim(),a={nombre:o("ev-modal-nombre").value.trim(),slug:o("ev-modal-slug").value.trim(),anio:Number(o("ev-modal-anio").value),duracionMinutos:Number(o("ev-modal-duracion").value),estado:o("ev-modal-estado").value,descripcion:o("ev-modal-desc").value.trim(),habilitado:o("ev-modal-habilitado").checked};try{if(e)await c(`/competencias/${encodeURIComponent(e)}`,{method:"PATCH",body:a});else{let n=await c("/competencias",{method:"POST",body:a});i.selectedSlug=n.evento.slug}U(o("admin-ctf-event-modal")),await h(),d("admin-ctf-alert","Evento CTF guardado.","success")}catch(n){d("admin-ctf-alert",n instanceof Error?n.message:"Error guardando evento","danger")}}),o("admin-ctf-challenge-form").addEventListener("submit",async t=>{t.preventDefault();let e=g();if(!e)return;let a=o("ch-modal-id").value.trim(),n={nombre:o("ch-modal-nombre").value.trim(),slug:o("ch-modal-slug").value.trim(),tipo:o("ch-modal-tipo").value,puntaje:Number(o("ch-modal-puntaje").value),orden:Number(o("ch-modal-orden").value),flag:o("ch-modal-flag").value.trim(),flagAlternativa:o("ch-modal-flag-alt").value.trim(),flagEsHash:o("ch-modal-flag-hash").checked,requiereArchivo:o("ch-modal-archivo").value.trim(),descripcion:o("ch-modal-desc").value.trim(),activo:o("ch-modal-activo").checked};y()&&(n.solucionAdmin=o("ch-modal-solucion").value.trim());try{a?await c(`/competencias/${encodeURIComponent(e.slug)}/retos/${a}`,{method:"PATCH",body:n}):await c(`/competencias/${encodeURIComponent(e.slug)}/retos`,{method:"POST",body:n}),U(o("admin-ctf-challenge-modal")),await v(),d("admin-ctf-alert","Desaf\xEDo guardado correctamente.","success")}catch(s){d("admin-ctf-alert",s instanceof Error?s.message:"Error guardando desaf\xEDo","danger")}}),o("btn-ctf-iniciar").addEventListener("click",async()=>{let t=g();t&&(await c(`/competencias/${encodeURIComponent(t.slug)}/iniciar`,{method:"POST",body:{}}),await h(),d("admin-ctf-alert",`Cron\xF3metro global iniciado para ${t.nombre}.`,"success"))}),o("btn-ctf-detener").addEventListener("click",async()=>{let t=g();t&&(await c(`/competencias/${encodeURIComponent(t.slug)}/detener`,{method:"POST",body:{}}),await h())}),o("btn-ctf-reiniciar").addEventListener("click",async()=>{let t=g();t&&window.confirm("\xBFReiniciar puntajes, banderas completadas y reloj del evento seleccionado?")&&(D="",await c(`/competencias/${encodeURIComponent(t.slug)}/reiniciar`,{method:"POST",body:{}}),await h(),d("admin-ctf-alert","Evento reiniciado.","info"))}),o("btn-ctf-save-dur").addEventListener("click",async()=>{let t=g();if(!t)return;let e=Math.trunc(Number(o("admin-ctf-quick-dur").value));if(!Number.isFinite(e)||e<1||e>480){d("admin-ctf-alert","La duraci\xF3n debe estar entre 1 y 480 minutos.","danger");return}try{await c(`/competencias/${encodeURIComponent(t.slug)}`,{method:"PATCH",body:{duracionMinutos:e}}),await h(),d("admin-ctf-alert",`Duraci\xF3n de ${t.nombre} actualizada a ${e} minutos.`,"success")}catch(a){d("admin-ctf-alert",a instanceof Error?a.message:"Error actualizando duraci\xF3n","danger")}}),o("btn-ctf-ver-podio").addEventListener("click",()=>J(!0)),o("btn-ctf-auditorio-audio").addEventListener("click",()=>{i.auditorioAudioOn=!i.auditorioAudioOn;let t=o("btn-ctf-auditorio-audio");t.className=i.auditorioAudioOn?"btn btn-sm btn-success":"btn btn-sm btn-outline-secondary",t.innerHTML=i.auditorioAudioOn?'<i class="bi bi-volume-up-fill me-1"></i>Audio Auditorio ON':'<i class="bi bi-volume-mute me-1"></i>Audio Auditorio OFF',i.auditorioAudioOn&&(I.mount(),I.hablar("Monitor de auditorio activado. Reproducir\xE9 audios de R2 al capturar banderas."))}),o("btn-tab-ranking").addEventListener("click",()=>M("ranking")),o("btn-tab-retos").addEventListener("click",()=>M("retos")),o("btn-tab-equipos").addEventListener("click",()=>M("equipos")),o("btn-tab-intentos").addEventListener("click",()=>M("intentos")),o("btn-tab-boveda").addEventListener("click",async()=>{if(M("boveda"),y()&&!i.backupData)try{i.backupData=await c("/competencias/admin/solutions-backup"),H()}catch(t){d("admin-ctf-alert",t instanceof Error?t.message:"Error leyendo b\xF3veda","danger")}}),o("btn-boveda-cargar").addEventListener("click",async()=>{try{i.backupData=await c("/competencias/admin/solutions-backup"),H()}catch(t){d("admin-ctf-alert",t instanceof Error?t.message:"Error","danger")}}),o("btn-boveda-sync-r2").addEventListener("click",async()=>{try{let t=await c("/competencias/admin/solutions-backup",{method:"POST",body:{}});i.backupData=await c("/competencias/admin/solutions-backup"),H(),d("admin-ctf-alert",`Respaldo cifrado AES-256-GCM guardado en R2 (${t.synced.entriesCount} soluciones en ${t.synced.key}).`,"success")}catch(t){d("admin-ctf-alert",t instanceof Error?t.message:"Error subiendo a R2","danger")}}),o("btn-boveda-download-json").addEventListener("click",async()=>{let t=i.backupData??await c("/competencias/admin/solutions-backup");if(!t)return;let e=new Blob([JSON.stringify(t.backup,null,2)],{type:"application/json"}),a=URL.createObjectURL(e),n=document.createElement("a");n.href=a,n.download=`ctf-soluciones-uptpc-${new Date().toISOString().slice(0,10)}.json`,n.click(),URL.revokeObjectURL(a)});try{let t=await c("/auth/me");i.user=t.user,$(),t.user&&await h()}catch{$()}i.clockTimerId=window.setInterval(V,1e3),i.pollTimerId=window.setInterval(()=>{i.user&&g()?.iniciado&&v()},12e3)}le();
//# sourceMappingURL=competenciasAdmin.js.map
