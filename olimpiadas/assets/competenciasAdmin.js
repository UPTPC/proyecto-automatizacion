var ne=Object.defineProperty;var ae=(t,e,a)=>e in t?ne(t,e,{enumerable:!0,configurable:!0,writable:!0,value:a}):t[e]=a;var h=(t,e,a)=>ae(t,typeof e!="symbol"?e+"":e,a);var oe=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],fe=oe[0];function ie(t){if(!t)return null;let e=String(t).trim();if(!e)return null;let a=!/[zZ]|[+-]\d{2}:?\d{2}$/.test(e)&&/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/.test(e)?`${e.replace(/\s+/,"T")}Z`:e,n=Date.parse(a);return Number.isFinite(n)?n:null}function H(t,e=Date.now()){let a=Math.max(0,Math.round((t.duracionMinutos||80)*60));if(!t.iniciado||!t.tiempoInicioGlobal)return a;let n=ie(t.tiempoInicioGlobal);if(n===null)return a;let i=Math.max(0,Math.floor((e-n)/1e3));return Math.max(0,a-i)}function U(t){let e=Math.max(0,Math.floor(t)),a=Math.floor(e/60),n=e%60;return`${String(a).padStart(2,"0")}:${String(n).padStart(2,"0")}`}function x(t){let e=Number(t??0);return!Number.isFinite(e)||e<=0?"--:--":U(e)}function z(t){return t.completado?{label:"FINALIZADO",variant:"success",isLate:!!t.inicioTardio}:t.estado===1?{label:"COMPITIENDO",variant:"info",isLate:!!t.inicioTardio}:{label:"EN ESPERA",variant:"secondary",isLate:!!t.inicioTardio}}function F(t){switch(t){case"github-pages":return"GitHub Pages";case"vercel":return"Vercel";case"other":return"Web P\xFAblica";default:return"Sin despliegue"}}function se(t,e=!0){let a=t.replace(/^\uFEFF/,"").split(/\r?\n/).filter(l=>l.trim().length>0).slice(0,5),n=e?[",",";","	"]:[","];if(n.length===1)return",";let i=",",r=-1;for(let l of n){let m=a.map(d=>{let f=!1,M=0;for(let E=0;E<d.length;E++){let q=d[E];q==='"'?f&&d[E+1]==='"'?E++:f=!f:q===l&&!f&&M++}return M}).filter(d=>d>0);if(m.length===0)continue;let y=(m.every(d=>d===m[0])?1e3:0)+m.reduce((d,f)=>d+f,0);y>r&&(r=y,i=l)}return i}function _(t,e){let a=String(t??"").replace(/^\uFEFF/,"").replace(/\r\n/g,`
`).replace(/\r/g,`
`);if(!a.trim())return{delimiter:",",rows:[]};let n=se(a,e?.acceptSemicolon!==!1),i=[],r=[],l="",g=!1;for(let m=0;m<a.length;m++){let p=a[m];if(g){p==='"'?a[m+1]==='"'?(l+='"',m++):g=!1:l+=p;continue}p==='"'?g=!0:p===n?(r.push(l),l=""):p===`
`?(r.push(l),r.some(y=>y.trim()!=="")&&i.push(r),r=[],l=""):l+=p}return r.push(l),r.some(m=>m.trim()!=="")&&i.push(r),{delimiter:n,rows:i}}var re="/olimpiadas/api",I=class extends Error{constructor(a,n){super(n);h(this,"status");this.status=a}};async function u(t,e={}){let a=await fetch(`${re}${t}`,{method:e.method??"GET",credentials:"same-origin",headers:e.body!==void 0?{"Content-Type":"application/json"}:void 0,body:e.body!==void 0?JSON.stringify(e.body):void 0}),n;try{n=await a.json()}catch{throw new I(a.status,`Respuesta inv\xE1lida del servidor (HTTP ${a.status}).`)}if(!a.ok||!n.ok){let i=n.ok?`Error HTTP ${a.status}`:n.error;throw new I(a.status,i)}return n.data}function c(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function o(t){let e=document.getElementById(t);if(!e)throw new Error(`Elemento #${t} no encontrado en el DOM.`);return e}function b(t,e,a="info"){let n=document.getElementById(t);n&&(n.innerHTML=`
    <div class="alert alert-${a} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${c(e)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}function G(t){let e=document.getElementById(t);e&&(e.innerHTML="")}function L(t){window.bootstrap?.Modal?.getOrCreateInstance(t).show()}function D(t){window.bootstrap?.Modal?.getOrCreateInstance(t).hide()}function V(t){return`<span class="badge ${{SUPER_ADMIN:"bg-primary",ADMIN:"bg-info text-dark",EVALUADOR:"bg-warning text-dark"}[t]??"bg-secondary"}">${c(t)}</span>`}function W(t=document){t.querySelectorAll("[data-toggle-password]").forEach(e=>{e.dataset.pwBound!=="1"&&(e.dataset.pwBound="1",e.addEventListener("click",()=>{let a=e.dataset.togglePassword;if(!a)return;let n=document.getElementById(a);if(!n)return;let i=n.type==="text";n.type=i?"password":"text";let r=e.querySelector("i");r&&(r.className=i?"bi bi-eye":"bi bi-eye-slash"),e.setAttribute("aria-label",i?"Mostrar contrase\xF1a":"Ocultar contrase\xF1a")}))})}function X(t){let e=document.getElementById("uptpc-header");e&&(e.className="uptpc-header",e.innerHTML=`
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
    `)}function N(t){if(!t.deploymentUrl)return'<span class="badge bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle">Sin despliegue</span>';let e=F(t.deploymentPlatform),a=t.deploymentPlatform==="github-pages"?"bi-github":t.deploymentPlatform==="vercel"?"bi-triangle-fill":"bi-globe2",n=t.deploymentPlatform==="github-pages"?"btn-outline-success":t.deploymentPlatform==="vercel"?"btn-outline-info":"btn-outline-primary";return`
    <a href="${c(t.deploymentUrl)}" target="_blank" rel="noopener noreferrer"
       class="btn btn-xs js-deploy-link ${n}" title="${c(t.deploymentUrl)}">
      <i class="bi ${a} me-1"></i>Ver Despliegue (${c(e)})
    </a>
  `}var P=class{constructor(){h(this,"activo",!0);h(this,"nivelEnojo",1);h(this,"bubbleTimeout",null);h(this,"currentAudio",null);h(this,"equipoNombre",null);h(this,"banderasEquipo",0);h(this,"eventoActivo",!1);h(this,"currentChallengeSlug",null);h(this,"manifest",{});h(this,"hintIdx",{});h(this,"tauntIdx",{});h(this,"lastCelebratedGlobalMax",0);h(this,"mounted",!1)}mount(){if(this.mounted||document.getElementById("iaWidgetContainer"))return;this.mounted=!0;let e=document.createElement("div");e.id="iaWidgetContainer",e.className="ia-floating-widget",e.innerHTML=`
      <div id="iaSpeechBubble" class="ia-speech-bubble">
        <span id="iaSpeechText">\u{1F916} \xA1Hola! Soy la IA del Hackat\xF3n UPTPC.</span>
      </div>
      <div id="iaAvatarBtn" class="ia-avatar-btn" title="IA del Hackat\xF3n - Haz clic para interactuar">
        <span id="iaEmojiAvatar">\u{1F916}</span>
        <button type="button" id="iaSoundBadge" class="ia-sound-badge" title="Silenciar/Activar audio">\u{1F50A}</button>
      </div>
    `,document.body.appendChild(e),document.getElementById("iaAvatarBtn")?.addEventListener("click",()=>{if(this.activo=!0,this.syncAudioBadge(),!this.eventoActivo){this.hablar("El Hackat\xF3n a\xFAn no est\xE1 en curso o se encuentra en espera silenciosa.");return}this.currentChallengeSlug?this.hablarPistaSarcastica(this.currentChallengeSlug):this.hacerBurla()}),document.getElementById("iaSoundBadge")?.addEventListener("click",a=>{a.stopPropagation(),this.toggleAudio()})}setContext(e){this.eventoActivo=e.eventoActivo,this.equipoNombre=e.equipoNombre,this.banderasEquipo=e.banderasEquipo,this.manifest=e.manifest||{},e.currentChallengeSlug!==void 0&&(this.currentChallengeSlug=e.currentChallengeSlug),this.nivelEnojo=e.banderasEquipo<=2?1:e.banderasEquipo<=5?2:e.banderasEquipo<=8?3:4}syncAudioBadge(){let e=document.getElementById("iaSoundBadge");e&&(e.className=`ia-sound-badge ${this.activo?"":"muted"}`,e.textContent=this.activo?"\u{1F50A}":"\u{1F507}")}toggleAudio(){this.activo=!this.activo,this.syncAudioBadge(),this.activo?this.hablar("Voz de la Inteligencia Artificial activada."):(this.stopAllAudio(),this.ocultarBocadillo())}stopAllAudio(){if(this.currentAudio){try{this.currentAudio.pause(),this.currentAudio.currentTime=0,this.currentAudio.src=""}catch{}this.currentAudio=null}try{window.speechSynthesis?.cancel()}catch{}}playAudioUrl(e,a){if(this.activo){if(e){this.stopAllAudio();try{let n=new Audio(e);n.volume=1,this.currentAudio=n,n.onended=()=>{this.currentAudio===n&&(this.currentAudio=null)},n.onerror=()=>{a&&this.speakWebSpeech(a)},n.play().catch(()=>{a&&this.speakWebSpeech(a)});return}catch{}}a&&this.speakWebSpeech(a)}}speakWebSpeech(e){if(!(!this.activo||typeof window.speechSynthesis>"u"))try{window.speechSynthesis.cancel();let a=new SpeechSynthesisUtterance(e);a.lang="es-MX",a.rate=1.02,a.pitch=1.15;let n=window.speechSynthesis.getVoices(),i=n.find(r=>r.lang?.startsWith("es")&&/sabina|dalia|paulina|sofia|laura|monica/i.test(r.name))||n.find(r=>r.lang?.startsWith("es"));i&&(a.voice=i),window.speechSynthesis.speak(a)}catch{}}hablar(e,a,n){let i=document.getElementById("iaSpeechBubble"),r=document.getElementById("iaSpeechText"),l=document.getElementById("iaAvatarBtn"),g=document.getElementById("iaEmojiAvatar"),m=a??this.nivelEnojo;r&&(r.innerHTML=c(e)),i&&(i.classList.add("active"),i.classList.toggle("boss-mode",m>=3)),l&&l.classList.toggle("boss-mode",m>=3),g&&(g.textContent=m>=4?"\u{1F608}":m===3?"\u{1F620}":"\u{1F916}"),this.bubbleTimeout!==null&&window.clearTimeout(this.bubbleTimeout),this.bubbleTimeout=window.setTimeout(()=>this.ocultarBocadillo(),9e3),this.activo&&this.playAudioUrl(n,e)}ocultarBocadillo(){document.getElementById("iaSpeechBubble")?.classList.remove("active")}triggerFlagReaction(e){if(!e.correct){this.hablar(`\xA1Ja, ja! Intento fallido de ${e.teamName}. Mis defensas siguen intactas.`,this.nivelEnojo,this.manifest.noUrl);return}if(e.completedAll){this.hablar(`\xA1IMPOSIBLE! ${e.teamName} ha derribado TODAS mis defensas. \xA1Tenemos campe\xF3n!`,4,this.manifest.victoryUrl);return}let a=this.resolveTierAudioList(e.teamScoreAfter),n=a.length>0?a[Math.floor(Math.random()*a.length)]:this.manifest.yayUrl,i=e.teamScoreAfter<=2?1:e.teamScoreAfter<=5?2:e.teamScoreAfter<=8?3:4;this.hablar(`\xA1Brecha detectada! ${e.teamName} suma ${e.teamScoreAfter} punto(s) en el marcador.`,i,n)}checkGlobalAuditorioMilestones(e,a){if(e<=this.lastCelebratedGlobalMax||e<=0)return;if(this.lastCelebratedGlobalMax=e,e>=10){this.hablar(`\xA1ALERTA TOTAL! ${a||"Un equipo"} complet\xF3 los 10 desaf\xEDos.`,4,this.manifest.victoryUrl);return}let n=this.resolveTierAudioList(e);if(n.length>0){let i=n[Math.floor(Math.random()*n.length)];this.hablar(`\u26A1 Avance en sala: alg\xFAn equipo alcanz\xF3 ${e} bandera(s).`,e>=6?3:2,i)}}resolveTierAudioList(e){return e<=1?this.manifest.bandera1||[]:e===2?this.manifest.bandera2||[]:e<=4?this.manifest.bandera3||[]:e<=7?this.manifest.bandera4||[]:this.manifest.bandera5||[]}hacerBurla(){let e=this.equipoNombre||"tu equipo",a={1:[`Monitoreando a ${e}: cada petici\xF3n pasa por mi filtro digital.`,"Bienvenidos al Hackat\xF3n UPTPC. Veo sus intentos vacilantes en mis logs."],2:[`La presi\xF3n sube para ${e}. \xBFCreen que sus scripts podr\xE1n contra mi n\xFAcleo?`,`El reloj no perdona a ${e}. Mis cortafuegos siguen firmes.`],3:[`\xA1Alerta! ${e} intenta vulnerar capas profundas. \xA1Desplegando contramedidas!`,`Mis sensores marcan sobrecarga por culpa de ${e}. \xA1No festejen a\xFAn!`],4:[`\xA1C\xD3DIGO ROJO! ${e} amenaza mi n\xFAcleo central. \xA1Jam\xE1s ceder\xE9 el servidor!`,`\xA1ALERTA M\xC1XIMA! Overclockeando mis defensas contra ${e}.`]},n=a[this.nivelEnojo]??a[1],i=this.tauntIdx[this.nivelEnojo]??0;this.tauntIdx[this.nivelEnojo]=(i+1)%n.length,this.hablar(n[i],this.nivelEnojo)}hablarPistaSarcastica(e){let n={login_inseguro:["\xBFMirando la pantalla sin presionar F12? Los programadores distra\xEDdos dejan comentarios en el HTML.","Inspecciona el c\xF3digo fuente del modal; nadie dijo que el administrador ocultara bien su clave."],crypto:["Base64 es un cl\xE1sico... aunque una sola pasada de decodificaci\xF3n quiz\xE1 no baste.","\xBFProbaste CyberChef aplicando Base64 de forma iterativa?"],buffer_overflow:["La memoria reservada mide 64 bytes y el EBP ocupa 4... haz la suma antes de inyectar EIP.","Sobrescribe 68 bytes y apunta a `FLAG_SECRETA` o `f1e2d3c4`."],command_injection:["Prueba `ssh invitado@server-hackaton.uptpc.edu.ve` en la terminal emulada y no olvides `sudo su`.","Hay 3 sectores repartidos entre `/var/www/html`, `/home/invitado` y `/etc/secret_vault`."],file_upload:["El endpoint `/login` de esa API no filtra bien las comillas simples ni el operador OR.",`Env\xEDa JSON \`{"nombre": "admin' OR '1'='1", "password": ""}\`.`],broken_auth:["Una imagen vale m\xE1s que mil p\xEDxeles cuando revisas sus bits menos significativos (LSB).","Descarga `hacker.png` y analiza qu\xE9 dice el texto incrustado."],idor:["Abre F12 \u2192 Red (Network) y revisa los Response Headers, o inspecciona la pantalla de acceso."],biometrico:["\xBFViste los puntos y rayas luminosos? Ese c\xF3digo Morse es literalmente el patr\xF3n del 1 al 9.","Cuidado: 3 fallos bloquean el panel biom\xE9trico durante 15 segundos."],xxe:["El l\xEDmite antifraude por transferencia es $160,000. \xBFQu\xE9 pasa si cambias `origen` y `destino` en la URL de confirmaci\xF3n?"],race_condition:["Revisa la cabecera `X-Final-Challenge-Gateway` en Red, decodifica el payload Base64 y responde antes de 5 minutos."]}[e]??["Explora los detalles de la interfaz, cabeceras HTTP y respuestas del servidor."],i=this.hintIdx[e]??0;this.hintIdx[e]=(i+1)%n.length,this.hablar(n[i],this.nivelEnojo)}};var R=new P,s={user:null,eventos:[],selectedSlug:null,activeTab:"ranking",ranking:[],retos:[],intentos:[],backupData:null,auditorioAudioOn:!1,clockTimerId:null,pollTimerId:null};function v(){return s.eventos.find(t=>t.slug===s.selectedSlug)??s.eventos[0]??null}function O(){return s.user?.role==="SUPER_ADMIN"||s.user?.role==="ADMIN"}function w(){return s.user?.role==="SUPER_ADMIN"}function le(){let e=window.location.pathname.replace(/^\/+|\/+$/g,"").split("/").filter(Boolean),a=e.indexOf("competencias");return a>=0&&e[a+1]&&e[a+1]!=="index.html"&&e[a+1]!=="nuevo"?decodeURIComponent(e[a+1]):new URLSearchParams(window.location.search).get("evento")}function ce(){s.clockTimerId!==null&&(window.clearInterval(s.clockTimerId),s.clockTimerId=null),s.pollTimerId!==null&&(window.clearInterval(s.pollTimerId),s.pollTimerId=null)}function J(){let t=v(),e=document.getElementById("admin-ctf-clock");if(!e||!t)return;if(t.estado==="archivado"){e.textContent="ARCHIVADO";return}let a=H(t);e.textContent=t.iniciado?U(a):`Listo (${t.duracionMinutos}:00)`}function k(){let t=!!s.user;o("admin-ctf-login-view").classList.toggle("d-none",t),o("admin-ctf-workspace").classList.toggle("d-none",!t),o("admin-ctf-session-bar").classList.toggle("d-none",!t),o("admin-ctf-session-bar").classList.toggle("d-flex",t),s.user&&(o("admin-ctf-user-label").textContent=`${s.user.displayName} (@${s.user.username})`,o("admin-ctf-role-badge").innerHTML=V(s.user.role),o("btn-tab-boveda").classList.toggle("d-none",!w()))}function Y(){let t=o("admin-ctf-events-tbody"),e=!O();if(s.eventos.length===0){t.innerHTML='<tr><td colspan="6" class="text-center text-muted py-3">No hay hackatones registrados.</td></tr>';return}t.innerHTML=s.eventos.map(n=>{let i=v()?.id===n.id,r=n.estado==="activo"?'<span class="badge text-bg-success">Activo</span>':n.estado==="archivado"?'<span class="badge text-bg-secondary">Archivado</span>':n.estado==="finalizado"?'<span class="badge text-bg-dark">Finalizado</span>':'<span class="badge text-bg-info">Borrador</span>';return`
        <tr class="${i?"table-active":""}">
          <td>
            <div class="fw-bold">${c(n.nombre)}</div>
            <div class="small text-muted font-monospace">${c(n.slug)}</div>
          </td>
          <td>${n.anio}</td>
          <td>${n.duracionMinutos} min</td>
          <td>${r}</td>
          <td>
            <button type="button" class="btn btn-xs ${n.habilitado?"btn-success":"btn-outline-secondary"} js-toggle-habilitar"
              data-slug="${c(n.slug)}" ${e?"disabled":""}>
              ${n.habilitado?'<i class="bi bi-eye me-1"></i>P\xFAblico ON':'<i class="bi bi-eye-slash me-1"></i>Oculto'}
            </button>
          </td>
          <td class="text-end">
            <div class="d-inline-flex gap-1">
              <button type="button" class="btn btn-xs ${i?"btn-uptpc":"btn-outline-uptpc"} js-select-evento" data-slug="${c(n.slug)}">
                ${i?"Seleccionado":"Gestionar"}
              </button>
              <button type="button" class="btn btn-xs btn-outline-primary js-edit-evento" data-slug="${c(n.slug)}" ${e?"disabled":""}>
                <i class="bi bi-pencil"></i>
              </button>
            </div>
          </td>
        </tr>
      `}).join(""),t.querySelectorAll(".js-select-evento").forEach(n=>{n.addEventListener("click",()=>{s.selectedSlug=n.dataset.slug||null,Y(),C()})}),t.querySelectorAll(".js-toggle-habilitar").forEach(n=>{n.addEventListener("click",async()=>{let i=n.dataset.slug;try{await u(`/competencias/${encodeURIComponent(i)}/habilitar`,{method:"POST",body:{}}),await A()}catch(r){b("admin-ctf-alert",r instanceof Error?r.message:"Error","danger")}})}),t.querySelectorAll(".js-edit-evento").forEach(n=>{n.addEventListener("click",()=>{let i=s.eventos.find(r=>r.slug===n.dataset.slug);i&&Q(i)})});let a=v();if(a){o("admin-selected-event-title").textContent=a.nombre,o("admin-ctf-public-link").setAttribute("href",`/olimpiadas/competencias/?evento=${encodeURIComponent(a.slug)}`),o("admin-ctf-csv-btn").setAttribute("href",`/olimpiadas/api/competencias/${encodeURIComponent(a.slug)}/ranking/csv`),o("btn-ctf-iniciar").disabled=e||a.estado==="archivado",o("btn-ctf-detener").disabled=e||!a.iniciado,o("btn-ctf-reiniciar").disabled=e;let n=document.getElementById("admin-ctf-quick-dur"),i=document.getElementById("btn-ctf-save-dur");n&&(n.value=String(a.duracionMinutos),n.disabled=e),i&&(i.disabled=e),J()}}function Q(t){o("ev-modal-editing-slug").value=t?.slug||"",o("ev-modal-nombre").value=t?.nombre||"",o("ev-modal-slug").value=t?.slug||"",o("ev-modal-slug").disabled=!!t,o("ev-modal-anio").value=String(t?.anio??new Date().getFullYear()),o("ev-modal-duracion").value=String(t?.duracionMinutos??80),o("ev-modal-estado").value=t?.estado||"borrador",o("ev-modal-desc").value=t?.descripcion||"",o("ev-modal-habilitado").checked=t?.habilitado??!1,o("admin-ctf-event-modal-title").textContent=t?"Editar Hackat\xF3n":"Nuevo Hackat\xF3n CTF",L(o("admin-ctf-event-modal"))}var S=!0;function T(t,e){let a=o(t).value,n=o(e);if(!a.trim()){n.textContent="0 filas";return}let i=_(a,{acceptSemicolon:!0}),r=i.rows[0]?.length??0;n.textContent=`${i.rows.length} filas \xD7 ${r} col(s)`}function K(){let t=o("ch-modal-modo").value,e=t==="dataset_csv",a=t==="respuesta_corta";o("ch-modal-flag-row").classList.toggle("d-none",e),o("ch-modal-flag").required=!e,o("ch-modal-flag-label").textContent=a?"Respuesta Corta / Num\xE9rica Esperada *":"Flag Oficial (o Hash SHA-256) *",o("ch-modal-flag-hash-wrap").classList.toggle("d-none",e||a),o("ch-modal-expected-col").classList.toggle("d-none",!e),o("ch-rule-tolerance-wrap").classList.toggle("d-none",!a)}function ee(t){let e=w(),a=v(),n=t?.modoValidacion||(a?.slug.includes("ia")?"dataset_csv":"flag");o("ch-modal-id").value=t?String(t.id):"",o("ch-modal-nombre").value=t?.nombre||"",o("ch-modal-slug").value=t?.slug||"",o("ch-modal-slug").disabled=!!t,o("ch-modal-tipo").value=t?.tipo||(n==="dataset_csv"?"formato_ia":"web"),o("ch-modal-puntaje").value=String(t?.puntaje??1),o("ch-modal-orden").value=String(t?.orden??s.retos.length+1),o("ch-modal-modo").value=n,o("ch-modal-flag").value=t?.flag||"",o("ch-modal-flag-alt").value=t?.flagAlternativa||"",o("ch-modal-flag-hash").checked=t?.flagEsHash??!1,o("ch-modal-archivo").value=t?.requiereArchivo||"",o("ch-modal-desc").value=t?.descripcion||"",o("ch-modal-pistas").value=(t?.pistas||[]).join(`
`),o("ch-modal-activo").checked=t?t.activo:!0;let i=t?.validationRules||{};o("ch-rule-semicolon").checked=i.acceptSemicolon!==!1,o("ch-rule-strict-order").checked=i.strictOrder!==!1,o("ch-rule-accents").checked=i.ignoreAccents!==!1,o("ch-rule-case").checked=i.caseSensitive===!0,o("ch-rule-header").value=i.hasHeader||"auto",o("ch-rule-tolerance").value=String(i.numericTolerance??0);let r=o("ch-modal-input-csv"),l=o("ch-modal-expected-csv"),g=o("ch-modal-input-filename"),m=o("ch-modal-expected-filename"),p=o("ch-modal-input-dl"),y=o("ch-modal-expected-dl");o("ch-modal-input-file").value="",o("ch-modal-expected-file").value="",r.value="",l.value="",g.value=t?.inputFilename||"datos_entrada.csv",m.value=t?.expectedFilename||"datos_esperados.csv",p.classList.add("d-none"),y.classList.add("d-none"),T("ch-modal-input-csv","ch-modal-input-stats"),T("ch-modal-expected-csv","ch-modal-expected-stats"),K(),o("ch-modal-solucion-wrap").classList.toggle("d-none",!e),e&&(o("ch-modal-solucion").value=t?.solucionAdmin||""),o("admin-ctf-challenge-modal-title").textContent=t?"Editar Ejercicio / Reto":"Nuevo Ejercicio / Reto",L(o("admin-ctf-challenge-modal")),S=!0,t&&a&&(t.hasInputDataset||t.modoValidacion==="dataset_csv")&&(S=!1,o("ch-modal-input-stats").textContent="Cargando CSV desde Turso...",o("ch-modal-expected-stats").textContent="Cargando CSV desde Turso...",u(`/competencias/${encodeURIComponent(a.slug)}/retos/${t.id}/dataset`).then(f=>{o("ch-modal-id").value===String(t.id)&&(g.value=f.inputFilename,r.value=f.inputCsv,m.value=f.expectedFilename,l.value=f.expectedCsv,T("ch-modal-input-csv","ch-modal-input-stats"),T("ch-modal-expected-csv","ch-modal-expected-stats"),f.inputCsv.trim()&&(p.href=`/olimpiadas/api/competencias/${encodeURIComponent(a.slug)}/retos/${t.id}/dataset/input`,p.classList.remove("d-none")),f.expectedCsv.trim()&&(y.href=`/olimpiadas/api/competencias/${encodeURIComponent(a.slug)}/retos/${t.id}/dataset/expected`,y.classList.remove("d-none")),S=!0)}).catch(()=>{S=!0,T("ch-modal-input-csv","ch-modal-input-stats"),T("ch-modal-expected-csv","ch-modal-expected-stats")}))}var B="";function Z(){let t=["#facc15","#22d3ee","#4ade80","#f472b6","#ffffff"],e=document.createElement("div");e.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden;";for(let a=0;a<45;a++){let n=document.createElement("span"),i=Math.random()*100,r=Math.random()*.6,l=1.6+Math.random()*1.4,g=t[a%t.length];n.style.cssText=`position:absolute;top:-12px;left:${i}%;width:9px;height:14px;background:${g};opacity:0.9;border-radius:2px;transition:transform ${l}s ease-in ${r}s, opacity ${l}s ease-in ${r}s;`,e.appendChild(n),window.requestAnimationFrame(()=>{n.style.transform=`translateY(105vh) rotate(${Math.round(360+Math.random()*540)}deg)`,n.style.opacity="0"})}document.body.appendChild(e),window.setTimeout(()=>e.remove(),3500)}function te(t=!1){let e=v();if(!e)return;let a=s.ranking.filter(d=>d.completado),n=H(e),i=e.iniciado&&n<=0||e.estado==="finalizado";if(!t){if(!(a.length>=3||i&&s.ranking.length>0))return;let f=`${e.slug}:${e.tiempoInicioGlobal||""}:${a.length}:${i?"end":"run"}`;if(B===f)return;B=f}let r=document.getElementById("admin-ctf-podium-title"),l=document.getElementById("admin-ctf-podium-body");if(!r||!l)return;if(s.ranking.length===0){r.textContent="\u{1F4CA} Resultados del Evento",l.innerHTML='<div class="alert alert-secondary mb-0">No hay equipos registrados a\xFAn para mostrar resultados.</div>',L(o("admin-ctf-podium-modal"));return}let g=a.length>0?a.slice(0,3):s.ranking.slice(0,3),m=s.ranking.some(d=>d.puntuacionTotal>0),p=s.ranking[0],y=s.ranking.filter(d=>d.puntuacionTotal>0&&d.puntuacionTotal===p.puntuacionTotal&&d.tiempoAcumulado===p.tiempoAcumulado&&d.completado===p.completado);if(i&&!m)r.textContent="\u23F0 Tiempo Agotado \u2014 Sin Puntuaci\xF3n",l.innerHTML=`
      <div class="text-center py-3">
        <i class="bi bi-hourglass-bottom text-warning d-block mb-3" style="font-size: 3rem;"></i>
        <h3 class="h5 fw-bold text-warning">Ning\xFAn equipo logr\xF3 capturar banderas</h3>
        <p class="small text-muted mb-0">El tiempo reglamentario finaliz\xF3 con 0 puntos registrados en todos los equipos.</p>
      </div>
    `;else if(y.length>1&&a.length===0)r.textContent="\u{1F91D} Empate Exacto en la Cima",l.innerHTML=`
      <div class="text-center mb-3">
        <h3 class="h5 fw-bold text-info">Empate en Puntos y Tiempo Acumulado</h3>
        <p class="small text-muted">Los siguientes equipos comparten exactamente ${p.puntuacionTotal} pts en ${x(p.tiempoAcumulado)}:</p>
      </div>
      <div class="list-group">
        ${y.map(d=>`<div class="list-group-item bg-black text-light border-info d-flex justify-content-between align-items-center">
                      <span class="fw-bold">${c(d.nombreEquipo)}</span>
                      <span class="badge bg-info text-dark">${d.puntuacionTotal} pts \u2022 ${x(d.tiempoAcumulado)}</span>
                    </div>`).join("")}
      </div>
    `;else if(a.length===0)r.textContent="\u{1F3C5} Ganador por Puntuaci\xF3n y Tiempo",l.innerHTML=`
      <div class="text-center py-2">
        <div class="fs-1 mb-2">\u{1F947}</div>
        <h3 class="h4 fw-bold text-warning mb-1">${c(p.nombreEquipo)}</h3>
        <div class="text-info fw-semibold mb-3">${p.puntuacionTotal} puntos \u2022 ${p.desafiosCompletados} banderas \u2022 Tiempo ${x(p.tiempoAcumulado)}</div>
        <div class="small text-muted">${(p.miembros||[]).map(d=>c(d.nombre)).join(", ")}</div>
      </div>
    `,Z();else{let d=["\u{1F947} ORO (1\xB0 Lugar)","\u{1F948} PLATA (2\xB0 Lugar)","\u{1F949} BRONCE (3\xB0 Lugar)"],f=["border-warning","border-light","border-info"];r.textContent="\u{1F3C6} Podio Oficial de Ganadores CTF",l.innerHTML=`
      <div class="row g-3">
        ${g.map((M,E)=>`
              <div class="col-md-4">
                <div class="p-3 rounded bg-black border ${f[E]||"border-secondary"} h-100 text-center">
                  <div class="small fw-bold text-warning mb-1">${d[E]||`${E+1}\xB0 Lugar`}</div>
                  <div class="h6 fw-bold text-light mb-1">${c(M.nombreEquipo)}</div>
                  <div class="small text-success fw-bold">${M.puntuacionTotal} pts \u2022 ${M.desafiosCompletados} \u{1F6A9}</div>
                  <div class="small text-info font-monospace">${x(M.tiempoAcumulado)}</div>
                </div>
              </div>
            `).join("")}
      </div>
    `,Z()}L(o("admin-ctf-podium-modal"))}function de(){let t=o("admin-ctf-ranking-tbody");if(s.ranking.length===0){t.innerHTML='<tr><td colspan="7" class="text-center text-muted py-3">Sin equipos registrados a\xFAn.</td></tr>';return}t.innerHTML=s.ranking.map((e,a)=>{let n=a===0?"\u{1F947}":a===1?"\u{1F948}":a===2?"\u{1F949}":`${a+1}\xB0`,i=x(e.tiempoAcumulado),r=z(e);return`
        <tr class="${e.puntuacionTotal>0&&a<3&&a===0?"table-warning":""}">
          <td class="fw-bold">${n}</td>
          <td>
            <div class="fw-bold">${c(e.nombreEquipo)} <span class="badge bg-secondary font-monospace ms-1">${c(e.codigoEquipo)}</span></div>
            <div class="small text-muted">${(e.miembros||[]).map(g=>c(g.nombre)).join(", ")}</div>
          </td>
          <td class="fw-bold text-success">${e.puntuacionTotal}</td>
          <td>${e.desafiosCompletados}</td>
          <td class="font-monospace small">${i}</td>
          <td>
            <span class="badge text-bg-${r.variant}">${r.label}</span>
            ${r.isLate?'<span class="badge bg-warning text-dark ms-1">TARD\xCDO</span>':""}
          </td>
          <td>${N(e)}</td>
        </tr>
      `}).join("")}function ue(){let t=o("admin-ctf-retos-tbody"),e=!O();if(s.retos.length===0){t.innerHTML='<tr><td colspan="6" class="text-center text-muted py-3">Sin desaf\xEDos en este evento.</td></tr>';return}t.innerHTML=s.retos.map(n=>`
      <tr>
        <td>${n.orden}</td>
        <td>
          <div class="fw-bold">${c(n.nombre)}</div>
          <div class="small text-muted font-monospace">${c(n.slug)} \u2022 ${c(n.tipo)}</div>
        </td>
        <td>${n.puntaje} pt</td>
        <td class="font-monospace small text-break">${n.modoValidacion==="dataset_csv"?`<span class="badge bg-info text-dark">\u{1F4CA} CSV IA</span> <span class="text-muted">(${n.inputRowCount??0} in \u2192 ${n.expectedRowCount??0} esp)</span>`:n.modoValidacion==="respuesta_corta"?`<span class="badge bg-warning text-dark">\u{1F522} Resp. Corta</span> ${c(n.flag)}`:`${n.flagEsHash?'<span class="badge bg-info text-dark">SHA-256</span> ':""}${c(n.flag)}`}</td>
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
    `).join("");let a=v();t.querySelectorAll(".js-toggle-reto-activo").forEach(n=>{n.addEventListener("click",async()=>{if(!a)return;let i=Number(n.dataset.id),r=s.retos.find(l=>l.id===i);r&&(await u(`/competencias/${encodeURIComponent(a.slug)}/retos/${i}`,{method:"PATCH",body:{activo:!r.activo}}),await C())})}),t.querySelectorAll(".js-edit-reto").forEach(n=>{n.addEventListener("click",()=>{let i=s.retos.find(r=>r.id===Number(n.dataset.id));i&&ee(i)})}),t.querySelectorAll(".js-del-reto").forEach(n=>{n.addEventListener("click",async()=>{a&&window.confirm("\xBFEliminar este desaf\xEDo permanentemente?")&&(await u(`/competencias/${encodeURIComponent(a.slug)}/retos/${n.dataset.id}`,{method:"DELETE"}),await C())})})}function me(){let t=o("admin-ctf-equipos-tbody"),e=!O();if(s.ranking.length===0){t.innerHTML='<tr><td colspan="5" class="text-center text-muted py-3">Sin equipos registrados.</td></tr>';return}t.innerHTML=s.ranking.map(n=>`
      <tr>
        <td>
          <div class="fw-bold">${c(n.nombreEquipo)}</div>
          <div class="small text-muted">${(n.miembros||[]).map(i=>c(i.nombre)).join(", ")}</div>
        </td>
        <td class="font-monospace">${c(n.codigoEquipo)}</td>
        <td>
          <input type="url" class="form-control form-control-sm js-admin-deploy-input" data-id="${n.id}"
            value="${c(n.deploymentUrl||"")}" placeholder="https://..." ${e?"disabled":""}>
        </td>
        <td>${N(n)}</td>
        <td class="text-end">
          <button type="button" class="btn btn-xs btn-outline-success js-save-team-deploy" data-id="${n.id}" ${e?"disabled":""}>
            Guardar URL
          </button>
          <button type="button" class="btn btn-xs btn-outline-danger js-del-team" data-id="${n.id}" ${e?"disabled":""}>
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `).join("");let a=v();t.querySelectorAll(".js-save-team-deploy").forEach(n=>{n.addEventListener("click",async()=>{if(!a)return;let i=Number(n.dataset.id),r=t.querySelector(`.js-admin-deploy-input[data-id="${i}"]`);try{await u(`/competencias/${encodeURIComponent(a.slug)}/equipos/${i}`,{method:"PATCH",body:{deploymentUrl:r.value.trim()}}),b("admin-ctf-alert","URL de despliegue guardada.","success"),await C()}catch(l){b("admin-ctf-alert",l instanceof Error?l.message:"Error guardando URL","danger")}})}),t.querySelectorAll(".js-del-team").forEach(n=>{n.addEventListener("click",async()=>{a&&window.confirm("\xBFEliminar este equipo del evento?")&&(await u(`/competencias/${encodeURIComponent(a.slug)}/equipos/${n.dataset.id}`,{method:"DELETE"}),await C())})})}function pe(){let t=o("admin-ctf-intentos-tbody");if(s.intentos.length===0){t.innerHTML='<tr><td colspan="5" class="text-center text-muted py-3">Sin intentos registrados a\xFAn.</td></tr>';return}t.innerHTML=s.intentos.map(e=>`
      <tr>
        <td class="small">${c(e.createdAt)}</td>
        <td>${c(e.nombreEquipo||"")}</td>
        <td class="small">${c(e.desafioNombre||e.desafioSlug||"")}</td>
        <td class="font-monospace small text-break">${c(e.flagIntentada)}</td>
        <td>
          ${e.exitoso?'<span class="badge text-bg-success">V\xE1lida</span>':'<span class="badge text-bg-danger">Incorrecta</span>'}
          <div class="small text-muted font-monospace">${c(e.ip)}</div>
        </td>
      </tr>
    `).join("")}function j(){if(!w())return;let t=o("admin-ctf-boveda-content");if(!s.backupData){t.innerHTML='<div class="text-muted small">Pulsa \xABCargar / Descifrar B\xF3veda\xBB para inspeccionar el respaldo cifrado AES-256-GCM en R2.</div>';return}let{source:e,backup:a}=s.backupData;t.innerHTML=`
    <div class="alert alert-info small mb-3">
      <strong>Origen actual:</strong> ${e==="r2_encrypted"?"\u2601\uFE0F Cloudflare R2 (descifrado con AES-256-GCM)":"\u{1F5C4}\uFE0F Turso en vivo (a\xFAn sin archivo en R2)"} \u2022
      <strong>\xDAltima actualizaci\xF3n:</strong> ${c(a.updatedAt)} por <code>${c(a.updatedBy)}</code>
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
                <td class="small font-monospace">${c(n.eventoSlug)}</td>
                <td class="fw-semibold small">${c(n.desafioNombre)}</td>
                <td class="font-monospace small text-break">${c(n.flag)}${n.flagAlternativa?`<br><span class="text-muted">Alt: ${c(n.flagAlternativa)}</span>`:""}</td>
                <td class="small">${c(n.solucionAdmin)}</td>
              </tr>
            `).join("")}
        </tbody>
      </table>
    </div>
  `}async function C(){let t=v();if(!(!t||!s.user))try{let[e,a,n]=await Promise.all([u(`/competencias/${encodeURIComponent(t.slug)}/ranking`),u(`/competencias/${encodeURIComponent(t.slug)}/admin/retos`),u(`/competencias/${encodeURIComponent(t.slug)}/intentos`)]);s.ranking=e.ranking,s.retos=a.retos,s.intentos=n.intentos,de(),ue(),me(),pe(),te(!1),s.auditorioAudioOn&&e.hackathonActivo&&(R.setContext({eventoActivo:!0,equipoNombre:e.ranking[0]?.nombreEquipo||null,banderasEquipo:e.globalProgress.maxDesafiosEquipo,manifest:t.audiosManifest}),R.checkGlobalAuditorioMilestones(e.globalProgress.maxDesafiosEquipo,e.ranking[0]?.nombreEquipo))}catch(e){b("admin-ctf-alert",e instanceof Error?e.message:"Error cargando evento","danger")}}async function A(){let t=await u("/competencias?scope=all");s.eventos=t.eventos,(!s.selectedSlug||!s.eventos.some(e=>e.slug===s.selectedSlug))&&(s.selectedSlug=le()||s.eventos.find(e=>e.anio===2026)?.slug||s.eventos[0]?.slug||null),Y(),await C()}function $(t){s.activeTab=t;let e=["ranking","retos","equipos","intentos","boveda"];for(let a of e)o(`admin-pane-${a}`).classList.toggle("d-none",a!==t),o(`btn-tab-${a}`).className=a===t?`btn btn-sm btn-uptpc ${a==="boveda"&&!w()?"d-none":""}`:`btn btn-sm btn-outline-uptpc ${a==="boveda"&&!w()?"d-none":""}`}async function ge(){X("admin"),W(),o("admin-ctf-login-form").addEventListener("submit",async e=>{e.preventDefault(),G("admin-ctf-alert");let a=o("admin-login-user").value.trim(),n=o("admin-login-pass").value;try{let i=await u("/auth/login",{method:"POST",body:{username:a,password:n}});s.user=i.user,k(),await A()}catch(i){b("admin-ctf-alert",i instanceof Error?i.message:"Credenciales inv\xE1lidas","danger")}}),o("admin-ctf-logout-btn").addEventListener("click",async()=>{await u("/auth/logout",{method:"POST"}),s.user=null,ce(),k()}),o("btn-new-ctf-event").addEventListener("click",()=>Q()),o("btn-new-ctf-challenge").addEventListener("click",()=>ee()),o("admin-ctf-event-form").addEventListener("submit",async e=>{e.preventDefault();let a=o("ev-modal-editing-slug").value.trim(),n={nombre:o("ev-modal-nombre").value.trim(),slug:o("ev-modal-slug").value.trim(),anio:Number(o("ev-modal-anio").value),duracionMinutos:Number(o("ev-modal-duracion").value),estado:o("ev-modal-estado").value,descripcion:o("ev-modal-desc").value.trim(),habilitado:o("ev-modal-habilitado").checked};try{if(a)await u(`/competencias/${encodeURIComponent(a)}`,{method:"PATCH",body:n});else{let i=await u("/competencias",{method:"POST",body:n});s.selectedSlug=i.evento.slug}D(o("admin-ctf-event-modal")),await A(),b("admin-ctf-alert","Evento CTF guardado.","success")}catch(i){b("admin-ctf-alert",i instanceof Error?i.message:"Error guardando evento","danger")}}),o("ch-modal-modo").addEventListener("change",K),o("ch-modal-input-csv").addEventListener("input",()=>T("ch-modal-input-csv","ch-modal-input-stats")),o("ch-modal-expected-csv").addEventListener("input",()=>T("ch-modal-expected-csv","ch-modal-expected-stats"));let t=(e,a,n,i)=>{o(e).addEventListener("change",async()=>{let l=o(e).files?.[0];l&&(o(a).value=l.name,o(n).value=await l.text(),T(n,i))})};t("ch-modal-input-file","ch-modal-input-filename","ch-modal-input-csv","ch-modal-input-stats"),t("ch-modal-expected-file","ch-modal-expected-filename","ch-modal-expected-csv","ch-modal-expected-stats"),o("admin-ctf-challenge-form").addEventListener("submit",async e=>{e.preventDefault();let a=v();if(!a)return;if(!S){b("admin-ctf-alert","Espera un momento mientras terminan de cargar los CSV del ejercicio.","warning");return}let n=o("ch-modal-id").value.trim(),i=o("ch-modal-modo").value,r=o("ch-modal-pistas").value.split(`
`).map(g=>g.trim()).filter(Boolean),l={nombre:o("ch-modal-nombre").value.trim(),slug:o("ch-modal-slug").value.trim(),tipo:o("ch-modal-tipo").value,modoValidacion:i,puntaje:Number(o("ch-modal-puntaje").value),orden:Number(o("ch-modal-orden").value),flag:i==="dataset_csv"?o("ch-modal-flag").value.trim()||"DATASET_CSV_VALIDATED":o("ch-modal-flag").value.trim(),flagAlternativa:o("ch-modal-flag-alt").value.trim(),flagEsHash:i==="flag"&&o("ch-modal-flag-hash").checked,requiereArchivo:o("ch-modal-archivo").value.trim(),descripcion:o("ch-modal-desc").value.trim(),pistas:r,activo:o("ch-modal-activo").checked,validationRules:{acceptSemicolon:o("ch-rule-semicolon").checked,strictOrder:o("ch-rule-strict-order").checked,ignoreAccents:o("ch-rule-accents").checked,caseSensitive:o("ch-rule-case").checked,hasHeader:o("ch-rule-header").value,trimAndCollapseSpaces:!0,numericTolerance:Number(o("ch-rule-tolerance").value||0)},inputFilename:o("ch-modal-input-filename").value.trim(),inputCsv:o("ch-modal-input-csv").value,expectedFilename:o("ch-modal-expected-filename").value.trim(),expectedCsv:o("ch-modal-expected-csv").value};w()&&(l.solucionAdmin=o("ch-modal-solucion").value.trim());try{n?await u(`/competencias/${encodeURIComponent(a.slug)}/retos/${n}`,{method:"PATCH",body:l}):await u(`/competencias/${encodeURIComponent(a.slug)}/retos`,{method:"POST",body:l}),D(o("admin-ctf-challenge-modal")),await C(),b("admin-ctf-alert","Ejercicio guardado correctamente.","success")}catch(g){b("admin-ctf-alert",g instanceof Error?g.message:"Error guardando ejercicio","danger")}}),o("btn-ctf-iniciar").addEventListener("click",async()=>{let e=v();e&&(await u(`/competencias/${encodeURIComponent(e.slug)}/iniciar`,{method:"POST",body:{}}),await A(),b("admin-ctf-alert",`Cron\xF3metro global iniciado para ${e.nombre}.`,"success"))}),o("btn-ctf-detener").addEventListener("click",async()=>{let e=v();e&&(await u(`/competencias/${encodeURIComponent(e.slug)}/detener`,{method:"POST",body:{}}),await A())}),o("btn-ctf-reiniciar").addEventListener("click",async()=>{let e=v();e&&window.confirm("\xBFReiniciar puntajes, banderas completadas y reloj del evento seleccionado?")&&(B="",await u(`/competencias/${encodeURIComponent(e.slug)}/reiniciar`,{method:"POST",body:{}}),await A(),b("admin-ctf-alert","Evento reiniciado.","info"))}),o("btn-ctf-save-dur").addEventListener("click",async()=>{let e=v();if(!e)return;let a=Math.trunc(Number(o("admin-ctf-quick-dur").value));if(!Number.isFinite(a)||a<1||a>480){b("admin-ctf-alert","La duraci\xF3n debe estar entre 1 y 480 minutos.","danger");return}try{await u(`/competencias/${encodeURIComponent(e.slug)}`,{method:"PATCH",body:{duracionMinutos:a}}),await A(),b("admin-ctf-alert",`Duraci\xF3n de ${e.nombre} actualizada a ${a} minutos.`,"success")}catch(n){b("admin-ctf-alert",n instanceof Error?n.message:"Error actualizando duraci\xF3n","danger")}}),o("btn-ctf-ver-podio").addEventListener("click",()=>te(!0)),o("btn-ctf-auditorio-audio").addEventListener("click",()=>{s.auditorioAudioOn=!s.auditorioAudioOn;let e=o("btn-ctf-auditorio-audio");e.className=s.auditorioAudioOn?"btn btn-sm btn-success":"btn btn-sm btn-outline-secondary",e.innerHTML=s.auditorioAudioOn?'<i class="bi bi-volume-up-fill me-1"></i>Audio Auditorio ON':'<i class="bi bi-volume-mute me-1"></i>Audio Auditorio OFF',s.auditorioAudioOn&&(R.mount(),R.hablar("Monitor de auditorio activado. Reproducir\xE9 audios de R2 al capturar banderas."))}),o("btn-tab-ranking").addEventListener("click",()=>$("ranking")),o("btn-tab-retos").addEventListener("click",()=>$("retos")),o("btn-tab-equipos").addEventListener("click",()=>$("equipos")),o("btn-tab-intentos").addEventListener("click",()=>$("intentos")),o("btn-tab-boveda").addEventListener("click",async()=>{if($("boveda"),w()&&!s.backupData)try{s.backupData=await u("/competencias/admin/solutions-backup"),j()}catch(e){b("admin-ctf-alert",e instanceof Error?e.message:"Error leyendo b\xF3veda","danger")}}),o("btn-boveda-cargar").addEventListener("click",async()=>{try{s.backupData=await u("/competencias/admin/solutions-backup"),j()}catch(e){b("admin-ctf-alert",e instanceof Error?e.message:"Error","danger")}}),o("btn-boveda-sync-r2").addEventListener("click",async()=>{try{let e=await u("/competencias/admin/solutions-backup",{method:"POST",body:{}});s.backupData=await u("/competencias/admin/solutions-backup"),j(),b("admin-ctf-alert",`Respaldo cifrado AES-256-GCM guardado en R2 (${e.synced.entriesCount} soluciones en ${e.synced.key}).`,"success")}catch(e){b("admin-ctf-alert",e instanceof Error?e.message:"Error subiendo a R2","danger")}}),o("btn-boveda-download-json").addEventListener("click",async()=>{let e=s.backupData??await u("/competencias/admin/solutions-backup");if(!e)return;let a=new Blob([JSON.stringify(e.backup,null,2)],{type:"application/json"}),n=URL.createObjectURL(a),i=document.createElement("a");i.href=n,i.download=`ctf-soluciones-uptpc-${new Date().toISOString().slice(0,10)}.json`,i.click(),URL.revokeObjectURL(n)});try{let e=await u("/auth/me");s.user=e.user,k(),e.user&&await A()}catch{k()}s.clockTimerId=window.setInterval(J,1e3),s.pollTimerId=window.setInterval(()=>{s.user&&v()?.iniciado&&C()},12e3)}ge();
//# sourceMappingURL=competenciasAdmin.js.map
