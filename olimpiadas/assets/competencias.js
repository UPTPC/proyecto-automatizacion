var Pe=Object.defineProperty;var Re=(e,t,o)=>t in e?Pe(e,t,{enumerable:!0,configurable:!0,writable:!0,value:o}):e[t]=o;var N=(e,t,o)=>Re(e,typeof t!="symbol"?t+"":t,o);var Be=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],Xe=Be[0];function ne(e){return/^\d{1,20}$/.test(String(e||"").trim())}function De(e){if(!e)return null;let t=String(e).trim();if(!t)return null;let o=!/[zZ]|[+-]\d{2}:?\d{2}$/.test(t)&&/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/.test(t)?`${t.replace(/\s+/,"T")}Z`:t,s=Date.parse(o);return Number.isFinite(s)?s:null}function oe(e,t=Date.now()){let o=Math.max(0,Math.round((e.duracionMinutos||80)*60));if(!e.iniciado||!e.tiempoInicioGlobal)return o;let s=De(e.tiempoInicioGlobal);if(s===null)return o;let a=Math.max(0,Math.floor((t-s)/1e3));return Math.max(0,o-a)}function J(e){let t=Math.max(0,Math.floor(e)),o=Math.floor(t/60),s=t%60;return`${String(o).padStart(2,"0")}:${String(s).padStart(2,"0")}`}function ce(e){let t=Number(e??0);return!Number.isFinite(t)||t<=0?"--:--":J(t)}function he(e){return e.completado?{label:"FINALIZADO",variant:"success",isLate:!!e.inicioTardio}:e.estado===1?{label:"COMPITIENDO",variant:"info",isLate:!!e.inicioTardio}:{label:"EN ESPERA",variant:"secondary",isLate:!!e.inicioTardio}}function ye(e){switch(e){case"github-pages":return"GitHub Pages";case"vercel":return"Vercel";case"other":return"Web P\xFAblica";default:return"Sin despliegue"}}var ae={retos:"retos",desafios:"retos",ejercicios:"retos",ranking:"ranking"};function te(e){return e?e.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""):""}function Ue(e){return e.replace(/^\/+|\/+$/g,"").split("/").filter(Boolean).map(t=>{try{return decodeURIComponent(t)}catch{return t}}).filter(t=>t!=="index.html")}function xe(e,t=""){let o=Ue(e),s=new URLSearchParams(t),a=s.get("evento")?.trim()||null,b=ae[te(s.get("seccion")||s.get("tab")||"")]??null,m=o.findIndex(p=>te(p)==="competencias");if(m>=0){let p=o.slice(m+1);if(p.length===0)return{slug:a,tab:b??"retos",sectionOnly:!1};if(p.length===1){let d=ae[te(p[0])];return d?{slug:a,tab:d,sectionOnly:!0}:{slug:a||p[0]||null,tab:b??"retos",sectionOnly:!1}}let h=ae[te(p[0])];if(h)return{slug:a||p[1]||null,tab:h,sectionOnly:!1};let i=ae[te(p[1])];return{slug:a||p[0]||null,tab:i??b??"retos",sectionOnly:!1}}return{slug:a,tab:b??"retos",sectionOnly:!1}}function Ee(e,t){if(!e)return"/olimpiadas/competencias/";let o=t==="ranking"?"ranking":"desafios";return`/olimpiadas/competencias/${encodeURIComponent(e)}/${o}`}var He="/olimpiadas/api",ie=class extends Error{constructor(o,s){super(s);N(this,"status");this.status=o}};async function T(e,t={}){let o=await fetch(`${He}${e}`,{method:t.method??"GET",credentials:"same-origin",headers:t.body!==void 0?{"Content-Type":"application/json"}:void 0,body:t.body!==void 0?JSON.stringify(t.body):void 0}),s;try{s=await o.json()}catch{throw new ie(o.status,`Respuesta inv\xE1lida del servidor (HTTP ${o.status}).`)}if(!o.ok||!s.ok){let a=s.ok?`Error HTTP ${o.status}`:s.error;throw new ie(o.status,a)}return s.data}function l(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function I(e){let t=document.getElementById(e);if(!t)throw new Error(`Elemento #${e} no encontrado en el DOM.`);return t}function D(e,t,o="info"){let s=document.getElementById(e);s&&(s.innerHTML=`
    <div class="alert alert-${o} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${l(t)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}function Z(e){let t=document.getElementById(e);t&&(t.innerHTML="")}var Oe={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function Ne(){let e=document.getElementById("uptpc-feedback-modal");return e||(e=document.createElement("div"),e.id="uptpc-feedback-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg">
        <div id="uptpc-fb-header" class="modal-header">
          <h2 id="uptpc-fb-title" class="modal-title h6 fw-bold mb-0"></h2>
          <button type="button" id="uptpc-fb-close-x" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
        </div>
        <div class="modal-body p-4 text-center">
          <div class="mb-3">
            <i id="uptpc-fb-icon" class="bi" style="font-size: 3rem;"></i>
          </div>
          <p id="uptpc-fb-message" class="fw-semibold mb-3"></p>
          <div id="uptpc-fb-details" class="text-start small rounded border p-3 bg-light d-none"></div>
        </div>
        <div class="modal-footer bg-light justify-content-center">
          <button type="button" id="uptpc-fb-ok" class="btn btn-sm px-4" data-bs-dismiss="modal">Entendido</button>
        </div>
      </div>
    </div>
  `,document.body.appendChild(e),e)}function de(e,t){let o=e.variant??"info";t&&D(t,e.message,o);let s=Oe[o],a=Ne(),b=I("uptpc-fb-header"),m=I("uptpc-fb-close-x"),p=I("uptpc-fb-title"),h=I("uptpc-fb-icon"),i=I("uptpc-fb-message"),d=I("uptpc-fb-details"),n=I("uptpc-fb-ok");b.className=`modal-header ${s.headerCls}`,b.style.background=o==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",m.className=o==="warning"?"btn-close":"btn-close btn-close-white",p.textContent=e.title??s.defaultTitle,h.className=`bi ${s.iconCls}`,i.textContent=e.message,n.className=`btn btn-sm px-4 ${s.btnCls}`,e.details&&e.details.length>0?(d.classList.remove("d-none"),d.innerHTML=e.details.map(u=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${l(u.label)}:</span>
             <span class="fw-semibold text-end">${l(u.value)}</span>
           </div>`).join("")):(d.classList.add("d-none"),d.innerHTML=""),se(a)}function se(e){window.bootstrap?.Modal?.getOrCreateInstance(e).show()}function ue(e){window.bootstrap?.Modal?.getOrCreateInstance(e).hide()}function we(e){let t=document.getElementById("uptpc-header");t&&(t.className="uptpc-header",t.innerHTML=`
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
          <a href="/olimpiadas/" class="btn btn-sm btn-shimmer ${e==="portal"?"btn-uptpc":"btn-outline-uptpc"}">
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
    `);let o=document.getElementById("uptpc-footer");o&&(o.className="uptpc-footer text-center",o.innerHTML=`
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
    `)}function je(e,t=!0){let o=e.replace(/^\uFEFF/,"").split(/\r?\n/).filter(m=>m.trim().length>0).slice(0,5),s=t?[",",";","	"]:[","];if(s.length===1)return",";let a=",",b=-1;for(let m of s){let h=o.map(n=>{let u=!1,r=0;for(let C=0;C<n.length;C++){let S=n[C];S==='"'?u&&n[C+1]==='"'?C++:u=!u:S===m&&!u&&r++}return r}).filter(n=>n>0);if(h.length===0)continue;let d=(h.every(n=>n===h[0])?1e3:0)+h.reduce((n,u)=>n+u,0);d>b&&(b=d,a=m)}return a}function Te(e,t){let o=String(e??"").replace(/^\uFEFF/,"").replace(/\r\n/g,`
`).replace(/\r/g,`
`);if(!o.trim())return{delimiter:",",rows:[]};let s=je(o,t?.acceptSemicolon!==!1),a=[],b=[],m="",p=!1;for(let h=0;h<o.length;h++){let i=o[h];if(p){i==='"'?o[h+1]==='"'?(m+='"',h++):p=!1:m+=i;continue}i==='"'?p=!0:i===s?(b.push(m),m=""):i===`
`?(b.push(m),b.some(d=>d.trim()!=="")&&a.push(b),b=[],m=""):m+=i}return b.push(m),b.some(h=>h.trim()!=="")&&a.push(b),{delimiter:s,rows:a}}function qe(e){try{console.log(`%c\u{1F3AF} [${e}] \xBFAbriendo DevTools? Aqu\xED no est\xE1 la bandera en texto claro... o quiz\xE1 revisa Network/Elements \u{1F609}`,"color:#38bdf8;background:#090d16;padding:6px 10px;border:1px solid #38bdf8;font-family:monospace;")}catch{}}async function Ce(e,t,o){let{eventoSlug:s,reto:a}=o;t.textContent=a.nombre,qe(a.nombre);let b=[],m=i=>b.push(i),p=`/competencias/${encodeURIComponent(s)}/lab`,h=a.slug.toLowerCase();if(a.modoValidacion==="dataset_csv"||a.modoValidacion==="respuesta_corta"&&(a.hasInputDataset||a.hasInput2Dataset)){let i=o.canSubmit!==!1&&!a.completado,d=`/olimpiadas/api/competencias/${encodeURIComponent(s)}/retos/${a.id}/dataset/input`,n=`/olimpiadas/api/competencias/${encodeURIComponent(s)}/retos/${a.id}/dataset/input2`,u=g=>/\.(png|jpg|jpeg|webp)$/i.test(g),r=a.validationRules||{},C=r.acceptSemicolon!==!1?"Coma (,) o Punto y coma (;)":"Solo coma (,)",S=r.strictOrder!==!1?"Orden exacto requerido":"Orden libre";e.innerHTML=`
      <div class="p-3 rounded bg-dark text-light border border-info">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <span class="badge bg-info text-dark">\u{1F916} Estaci\xF3n IA \u2022 Resoluci\xF3n con Datos</span>
          <span class="badge ${a.completado?"text-bg-success":"text-bg-primary"}">${a.completado?"\u2705 Completado":`${a.puntaje} pt(s)`}</span>
        </div>
        <p class="small mb-3">${l(a.descripcion)}</p>

        <div class="p-2 rounded bg-black border border-secondary-subtle mb-3">
          <div class="small fw-bold text-info mb-2">Paso 1 \u2014 Descarga los archivos del reto y ap\xF3yate en tu herramienta de IA</div>
          ${a.hasInputDataset&&u(a.inputFilename)?`<div class="text-center mb-2">
                   <img src="${l(d)}" alt="${l(a.inputFilename)}" class="img-fluid rounded border border-info" style="max-height:360px;">
                 </div>`:""}
          ${a.hasInput2Dataset&&u(a.input2Filename)?`<div class="text-center mb-2">
                   <img src="${l(n)}" alt="${l(a.input2Filename)}" class="img-fluid rounded border border-info" style="max-height:360px;">
                 </div>`:""}
          <div class="d-flex flex-wrap gap-2 align-items-center">
            ${a.hasInputDataset?`<a href="${l(d)}?download=1" download="${l(a.inputFilename)}" class="btn btn-sm btn-outline-info">
                     <i class="bi bi-file-earmark-arrow-down me-1"></i>Descargar ${l(a.inputFilename)}
                   </a>`:""}
            ${a.hasInput2Dataset?`<a href="${l(n)}?download=1" download="${l(a.input2Filename)}" class="btn btn-sm btn-outline-info">
                     <i class="bi bi-file-earmark-plus me-1"></i>Descargar ${l(a.input2Filename)}
                   </a>`:""}
            <button type="button" id="lab-ia-copy-prompt" class="btn btn-sm btn-outline-secondary">
              <i class="bi bi-clipboard me-1"></i>Copiar Consigna para IA
            </button>
            <span id="lab-ia-copy-ok" class="small text-success d-none">\u2713 Copiado</span>
          </div>
          <div class="small text-secondary mt-2">
            Reglas de validaci\xF3n: <strong>${C}</strong> \u2022 <strong>${S}</strong> \u2022 Encabezados autom\xE1ticos.
          </div>
        </div>

        ${a.pistas.length>0?`<details class="small border border-warning-subtle rounded p-2 bg-black mb-3">
                 <summary class="text-warning fw-bold" style="cursor:pointer;">\u{1F4A1} Pistas (${a.pistas.length})</summary>
                 <ul class="mt-2 mb-0 ps-3 text-warning-emphasis">${a.pistas.map(g=>`<li class="text-light">${l(g)}</li>`).join("")}</ul>
               </details>`:""}

        ${a.modoValidacion==="dataset_csv"?`<form id="lab-ia-csv-form" class="p-2 rounded bg-black border border-success-subtle">
                 <div class="small fw-bold text-success mb-2">Paso 2 \u2014 Sube o pega el archivo CSV generado</div>
                 <div class="mb-2">
                   <input type="file" id="lab-ia-csv-file" accept=".csv,.txt,text/csv" class="form-control form-control-sm bg-dark text-light border-secondary" ${i?"":"disabled"}>
                 </div>
                 <div class="mb-2">
                   <textarea id="lab-ia-csv-text" rows="6" class="form-control form-control-sm font-monospace bg-dark text-info border-secondary"
                     placeholder="O pega aqu\xED el contenido CSV resultante (Ctrl+V)..." ${i?"":"disabled"}></textarea>
                 </div>
                 <div id="lab-ia-local-preview" class="small text-secondary mb-2">Esperando archivo CSV...</div>
                 <button type="submit" id="lab-ia-csv-submit" class="btn btn-sm btn-success fw-bold w-100" ${i?"":"disabled"}>
                   ${a.completado?"\u2705 Ejercicio Completado":"Validar Archivo CSV"}
                 </button>
               </form>`:`<form id="lab-ia-short-form" class="p-2 rounded bg-black border border-success-subtle">
                 <div class="small fw-bold text-success mb-2">Paso 2 \u2014 Ingresa el resultado encontrado</div>
                 <div class="input-group input-group-sm">
                   <input type="text" id="lab-ia-short-input" class="form-control bg-dark text-info border-secondary"
                     placeholder="${a.completado?"Respuesta validada":"Ingresa tu respuesta exacta..."}" ${i?"":"disabled"} required>
                   <button type="submit" class="btn btn-success fw-bold" ${i?"":"disabled"}>Validar</button>
                 </div>
               </form>`}
        <div id="lab-ia-result" class="mt-3"></div>
      </div>
    `,document.getElementById("lab-ia-copy-prompt")?.addEventListener("click",async()=>{let B=`Analiza ${a.hasInput2Dataset?`los archivos "${a.inputFilename}" y "${a.input2Filename}"`:`el archivo "${a.inputFilename}"`} y resuelve exactamente la siguiente consigna:

${a.descripcion}`;try{await navigator.clipboard.writeText(B);let M=document.getElementById("lab-ia-copy-ok");M?.classList.remove("d-none"),window.setTimeout(()=>M?.classList.add("d-none"),2e3)}catch{}});let k=document.getElementById("lab-ia-result");if(a.modoValidacion==="dataset_csv"){let g=document.getElementById("lab-ia-csv-file"),B=document.getElementById("lab-ia-csv-text"),M=document.getElementById("lab-ia-local-preview"),w=document.getElementById("lab-ia-csv-submit"),x=()=>{let y=B.value;if(!y.trim()){M.textContent="Esperando archivo CSV...";return}let v=Te(y,{acceptSemicolon:r.acceptSemicolon!==!1}),A=v.rows[0]?.length??0,P=v.delimiter===";"?"punto y coma (;)":v.delimiter==="	"?"tabulaci\xF3n":"coma (,)";M.innerHTML=`<span class="text-info">Vista previa:</span> <strong>${v.rows.length}</strong> filas \xD7 <strong>${A}</strong> columnas \u2022 Separador detectado: <strong>${P}</strong>`};g.addEventListener("change",async()=>{let y=g.files?.[0];if(!y)return;let v=await y.text();B.value=v,x()}),B.addEventListener("input",x),document.getElementById("lab-ia-csv-form")?.addEventListener("submit",async y=>{y.preventDefault();let v=B.value;if(!v.trim()){k.innerHTML='<div class="alert alert-warning small mb-0">Adjunta un archivo CSV o pega su contenido antes de validar.</div>';return}w.disabled=!0;try{let A=await T(`/competencias/${encodeURIComponent(s)}/retos/${a.id}/flag`,{method:"POST",body:{csvText:v}}),P=A.validationReport?.errorsSample??[];k.innerHTML=`
            <div class="alert alert-${A.correct?"success":"danger"} small mb-0">
              <div class="fw-bold">${l(A.message)}</div>
              ${!A.correct&&P.length>0?`<ul class="mb-0 mt-2 ps-3">${P.map(f=>`<li>${l(f)}</li>`).join("")}</ul>`:""}
            </div>
          `,A.correct?(B.disabled=!0,g.disabled=!0,w.textContent="\u2705 Ejercicio Completado"):w.disabled=!i,await o.onDatasetSubmitted?.(A)}catch(A){w.disabled=!i,k.innerHTML=`<div class="alert alert-danger small mb-0">${l(A instanceof Error?A.message:"Error validando CSV")}</div>`}})}else document.getElementById("lab-ia-short-form")?.addEventListener("submit",async g=>{g.preventDefault();let B=document.getElementById("lab-ia-short-input").value.trim();if(B)try{let M=await T(`/competencias/${encodeURIComponent(s)}/retos/${a.id}/flag`,{method:"POST",body:{flag:B}});k.innerHTML=`<div class="alert alert-${M.correct?"success":"warning"} small mb-0">${l(M.message)}</div>`,await o.onDatasetSubmitted?.(M)}catch(M){k.innerHTML=`<div class="alert alert-danger small mb-0">${l(M instanceof Error?M.message:"Error validando respuesta")}</div>`}});return()=>b.forEach(g=>g())}if(h==="login_inseguro")return e.innerHTML=`
      <!--
        ==============================================
        CREDENCIALES PARA EL DESAF\xCDO
        Usuario: admin
        Contrase\xF1a: passwordsegura
        ==============================================
      -->
      <div class="p-3 rounded border border-info-subtle bg-dark text-light">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <span class="badge bg-info text-dark">UPTPC \u2022 Ciberseguridad</span>
          <span class="small text-secondary">Desaf\xEDo #1 \u2014 Ingenier\xEDa Social</span>
        </div>
        <p class="small text-secondary mb-3">
          Sistema corporativo de la Unidad de Ciencia y Tecnolog\xEDa. A veces los desarrolladores olvidan limpiar datos sensibles en la estructura HTML de la p\xE1gina.
        </p>
        <form id="lab-login-inseguro-form" class="p-3 rounded bg-black border border-secondary">
          <div class="mb-2">
            <label class="form-label small">Usuario</label>
            <input type="text" id="lab-li-user" class="form-control form-control-sm" required>
          </div>
          <div class="mb-3">
            <label class="form-label small">Contrase\xF1a</label>
            <input type="password" id="lab-li-pass" class="form-control form-control-sm" required>
          </div>
          <button type="submit" class="btn btn-sm btn-primary w-100">Iniciar Sesi\xF3n</button>
        </form>
        <div id="lab-li-result" class="mt-3"></div>
      </div>
    `,document.getElementById("lab-login-inseguro-form")?.addEventListener("submit",async i=>{i.preventDefault();let d=document.getElementById("lab-li-user").value,n=document.getElementById("lab-li-pass").value,u=document.getElementById("lab-li-result");try{let r=await T(`${p}/login-inseguro`,{method:"POST",body:{usuario:d,contrasena:n}});u.innerHTML=`<div class="alert alert-${r.ok?"success":"danger"} small mb-0">${l(r.message)}</div>`,r.ok&&r.flag?.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(r.flag)}catch(r){u.innerHTML=`<div class="alert alert-danger small mb-0">${l(r instanceof Error?r.message:"Error")}</div>`}}),()=>b.forEach(i=>i());if(h==="crypto"&&o.eventoSlug.includes("2026")){e.innerHTML='<div class="text-center py-4 text-info">Cargando bloque cifrado...</div>';try{let i=await T(`${p}/crypto`);e.innerHTML=`
        <div class="p-3 rounded bg-dark text-light border border-info-subtle font-monospace">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="text-info fw-bold">\u{1F512} SECURE_ENCRYPTION_BLOB</span>
            <span class="badge bg-secondary">${i.encryptedText.length} bytes</span>
          </div>
          <pre id="lab-crypto-blob" class="p-2 rounded bg-black text-success small mb-3" style="max-height:190px;overflow:auto;white-space:pre-wrap;word-break:break-all;">${l(i.encryptedText)}</pre>
          <button type="button" id="lab-copy-crypto" class="btn btn-xs btn-outline-info mb-3">
            <i class="bi bi-clipboard me-1"></i>Copiar Bloque Cifrado
          </button>
          <form id="lab-crypto-form">
            <label class="form-label small text-info">\u{1F511} Ingresa la clave o mensaje descifrado:</label>
            <div class="input-group input-group-sm">
              <input type="text" id="lab-crypto-answer" class="form-control bg-black text-info border-info" placeholder="Clave descifrada..." required>
              <button type="submit" class="btn btn-info fw-bold">Descifrar</button>
            </div>
          </form>
          <div id="lab-crypto-result" class="mt-3"></div>
        </div>
      `,document.getElementById("lab-copy-crypto")?.addEventListener("click",()=>{navigator.clipboard?.writeText(i.encryptedText)}),document.getElementById("lab-crypto-form")?.addEventListener("submit",async d=>{d.preventDefault();let n=document.getElementById("lab-crypto-answer").value,u=document.getElementById("lab-crypto-result");try{let r=await T(`${p}/crypto`,{method:"POST",body:{answer:n}});u.innerHTML=`<div class="alert alert-${r.ok?"success":"danger"} small mb-0">${l(r.feedback)}</div>`,r.ok&&r.flag?.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(r.flag)}catch(r){u.innerHTML=`<div class="alert alert-danger small mb-0">${l(r instanceof Error?r.message:"Error")}</div>`}})}catch(i){e.innerHTML=`<div class="alert alert-danger">${l(i instanceof Error?i.message:"Error")}</div>`}return()=>b.forEach(i=>i())}if(h==="buffer_overflow")return e.innerHTML=`
      <div class="p-3 rounded bg-black text-success border border-success font-monospace">
        <div class="fw-bold mb-2 text-center bg-success text-white rounded py-1">
          \u{1F480} vuln.exe \u2014 SISTEMA VULNERABLE A BUFFER OVERFLOW \u{1F480}
        </div>
        <div class="row g-1 text-center small mb-3">
          <div class="col-3 p-2 border border-success rounded">buffer[0-15]</div>
          <div class="col-3 p-2 border border-success rounded">buffer[16-31]</div>
          <div class="col-3 p-2 border border-success rounded">buffer[32-47]</div>
          <div class="col-3 p-2 border border-success rounded">buffer[48-63]</div>
          <div class="col-3 p-2 border border-danger text-danger rounded">EBP (4 bytes)</div>
          <div class="col-3 p-2 border border-warning text-warning rounded">EIP (RETURN)</div>
          <div class="col-6 p-2 border border-info text-info rounded">flag_secreta() [0xf1e2d3c4]</div>
        </div>
        <div class="small text-secondary mb-2">
          Offset hasta EIP: 64 bytes (buffer) + 4 bytes (EBP) = <strong class="text-warning">68 bytes</strong>.
          Target: <code>f1e2d3c4</code> o palabra clave <code>FLAG_SECRETA</code>.
        </div>
        <form id="lab-bof-form">
          <textarea id="lab-bof-input" rows="3" class="form-control bg-dark text-success border-success font-monospace mb-2"
            placeholder="Ingresa hasta 64 bytes... o m\xE1s para desbordar"></textarea>
          <button type="submit" class="btn btn-sm btn-success w-100 fw-bold">\u{1F480} EJECUTAR PROGRAMA</button>
        </form>
        <div id="lab-bof-result" class="mt-3"></div>
      </div>
    `,document.getElementById("lab-bof-form")?.addEventListener("submit",async i=>{i.preventDefault();let d=document.getElementById("lab-bof-input").value,n=document.getElementById("lab-bof-result");try{let u=await T(`${p}/buffer-overflow`,{method:"POST",body:{inputData:d}}),r=u.exploited?"success":u.overflowed?"warning":"info";n.innerHTML=`<div class="alert alert-${r} small mb-0">${l(u.mensaje)}</div>`,u.exploited&&u.flag?.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(u.flag)}catch(u){n.innerHTML=`<div class="alert alert-danger small mb-0">${l(u instanceof Error?u.message:"Error")}</div>`}}),()=>b.forEach(i=>i());if(h==="command_injection"){let i={"/":{type:"dir",children:{home:{type:"dir"},etc:{type:"dir"},usr:{type:"dir"},var:{type:"dir"}}},"/home":{type:"dir",children:{hacker:{type:"dir"}}},"/home/hacker":{type:"dir",owner:"hacker",children:{Escritorio:{type:"dir"},wordlists:{type:"dir"},exploits:{type:"dir"},".bashrc":{type:"file",owner:"hacker",size:"190B",content:'export PS1="hacker@kali:~$ "'},"notes.txt":{type:"file",owner:"hacker",size:"160B",content:"NOTAS KALI \u2014 Con\xE9ctate al objetivo: ssh invitado@server-hackaton.uptpc.edu.ve"}}},"/home/hacker/Escritorio":{type:"dir",owner:"hacker",children:{"notas_kali.txt":{type:"file",owner:"hacker",size:"185B",content:`NOTAS DE KALI LINUX \u2014 HACKATHON UPTPC 2026

Para buscar archivos en el servidor del Hackathon, primero con\xE9ctate v\xEDa SSH:
  ssh invitado@server-hackaton.uptpc.edu.ve`}}}},d={"/":{type:"dir",owner:"root",children:{var:{type:"dir"},home:{type:"dir"},etc:{type:"dir"},tmp:{type:"dir"},proc:{type:"dir"},usr:{type:"dir"},root:{type:"dir",restricted:!0}}},"/proc":{type:"dir",owner:"root",children:{version:{type:"file",owner:"root",size:"96B",content:"Linux version 6.1.0-kali9-amd64 (kali@kali-builder) (gcc version 12.2.0)"},cpuinfo:{type:"file",owner:"root",size:"4.2KB",content:`processor	: 0
model name	: Intel(R) Xeon(R) CPU E5-2620 @ 2.00GHz
cpu MHz		: 3000.000`},meminfo:{type:"file",owner:"root",size:"1.2KB",content:`MemTotal:       16384000 kB
MemFree:         9842000 kB
MemAvailable:   12048000 kB`}}},"/usr":{type:"dir",owner:"root",children:{bin:{type:"dir"},share:{type:"dir"}}},"/usr/bin":{type:"dir",owner:"root",children:{}},"/usr/share":{type:"dir",owner:"root",children:{}},"/var":{type:"dir",owner:"root",children:{www:{type:"dir"},log:{type:"dir"}}},"/var/log":{type:"dir",owner:"root",children:{"auth.log":{type:"file",owner:"root",size:"12.4KB",content:`[2026-08-06 07:58:22] sshd[1024]: Accepted password for invitado from 192.168.1.42 port 54322 ssh2
[2026-08-06 08:01:04] sudo[1105]: invitado : TTY=pts/0 ; PWD=/var/www/html ; USER=root ; COMMAND=/bin/bash`},syslog:{type:"file",owner:"root",restricted:!0,size:"8.1KB",content:`[2026-08-06 08:00:00] kernel: Linux server-hackaton 6.1.0-kali9-amd64 iniciado
[2026-08-06 08:00:15] systemd[1]: Iniciado OpenSSH Daemon.`},apache2:{type:"dir",owner:"root"}}},"/var/log/apache2":{type:"dir",owner:"root",children:{"access.log":{type:"file",owner:"root",size:"3.8KB",content:'192.168.1.42 - - [06/Aug/2026:08:02:01 +0000] "GET / HTTP/1.1" 200 4821'}}},"/var/www":{type:"dir",owner:"root",children:{html:{type:"dir"}}},"/var/www/html":{type:"dir",owner:"www-data",children:{"index.php":{type:"file",owner:"www-data",size:"2.1KB",content:`<?php
// Portal web del Hackathon UPTPC 2026
echo "Bienvenido al servidor del Hackathon!";`},"readme.txt":{type:"file",owner:"www-data",size:"150B",content:`BIENVENIDO AL SERVIDOR UPTPC \u2014 server-hackaton.uptpc.edu.ve

[ CODIGO SECTOR 1 ]: IA_`},public_assets:{type:"dir",owner:"www-data"}}},"/var/www/html/public_assets":{type:"dir",owner:"www-data",children:{"styles.css":{type:"file",owner:"www-data",size:"6.2KB",content:"/* Hoja de estilos del portal UPTPC */"}}},"/home":{type:"dir",owner:"root",children:{invitado:{type:"dir"},admin:{type:"dir",restricted:!0}}},"/home/invitado":{type:"dir",owner:"invitado",children:{"notas.txt":{type:"file",owner:"invitado",size:"150B",content:`NOTAS DE AUDITORIA \u2014 invitado

[ CODIGO SECTOR 2 ]: BOSS_`},".bashrc":{type:"file",owner:"invitado",size:"220B",content:`export PATH=$PATH:/usr/local/bin
alias ll="ls -la"`},".bash_history":{type:"file",owner:"invitado",size:"180B",content:`ls
cat /var/www/html/readme.txt
cat /home/invitado/notas.txt
sudo su
cat /etc/secret_vault/flag_confidencial.txt`}}},"/home/admin":{type:"dir",owner:"admin",restricted:!0,children:{"server_config.conf":{type:"file",owner:"admin",restricted:!0,size:"88B",content:`PUERTO=8080
HOST=127.0.0.1
SSL=habilitado`}}},"/etc":{type:"dir",owner:"root",children:{hostname:{type:"file",owner:"root",size:"30B",content:"server-hackaton.uptpc.edu.ve"},"os-release":{type:"file",owner:"root",size:"185B",content:`NAME="Debian GNU/Linux"
VERSION_ID="12"
PRETTY_NAME="Debian GNU/Linux 12 (bookworm)"`},passwd:{type:"file",owner:"root",size:"1.2KB",content:`root:x:0:0:root:/root:/bin/bash
www-data:x:33:33:/var/www:/usr/sbin/nologin
invitado:x:1001:1001:/home/invitado:/bin/bash
admin:x:1002:1002:/home/admin:/bin/bash`},shadow:{type:"file",owner:"root",restricted:!0,size:"640B",content:"ACCESO DENEGADO \u2014 Archivo de contrase\xF1as cifradas (solo root)."},hosts:{type:"file",owner:"root",size:"120B",content:`127.0.0.1	localhost
10.10.0.1	server-hackaton.uptpc.edu.ve server-hackaton`},crontab:{type:"file",owner:"root",size:"90B",content:"*/5 * * * * root /usr/bin/backup.sh"},secret_vault:{type:"dir",owner:"root",restricted:!0}}},"/etc/secret_vault":{type:"dir",owner:"root",restricted:!0,children:{"flag_confidencial.txt":{type:"file",owner:"root",restricted:!0,size:"180B",content:`BOVEDA CENTRAL DE PRIVILEGIOS DE ROOT

[ CODIGO SECTOR 3 ]: FINAL`},".clave_oculta":{type:"file",owner:"root",restricted:!0,size:"20B",content:"FINAL"},"instrucciones_admin.txt":{type:"file",owner:"root",restricted:!0,size:"130B",content:"INSTRUCCIONES INTERNAS \u2014 Une los 3 sectores de c\xF3digo para desbloquear la bandera."}}},"/tmp":{type:"dir",owner:"root",children:{"system.log":{type:"file",owner:"root",size:"128B",content:`sshd listening port 22
apache2 listening port 80/443`},".tmp_cache":{type:"file",owner:"root",size:"12B",content:"cache temporal interno"}}},"/root":{type:"dir",owner:"root",restricted:!0,children:{".bashrc":{type:"file",owner:"root",size:"220B",content:`export PATH=$PATH:/sbin:/usr/sbin
alias ll="ls -la"`}}}},n={fase:"local",dirLocal:"/home/hacker",dirSSH:"/var/www/html",esRoot:!1,connecting:!1,history:[],histIdx:0},u=(w,x,y)=>{if(!w||w===".")return y;let v=w.startsWith("/")?w:`${y==="/"?"":y}/${w}`;w==="~"&&(v=n.fase==="local"?"/home/hacker":n.esRoot?"/root":"/home/invitado");let A=[];for(let f of v.split("/"))!f||f==="."||(f===".."?A.pop():A.push(f));let P=`/${A.join("/")}`;return x[P]||A.length===0,P},r=(w,x,y,v)=>{let A=[],P=[],f=O=>{let z=w[O];if(!z)return;if(z.restricted&&!y&&!n.esRoot){v||P.push(`find: '${O}': Permiso denegado`);return}let H=z.children??{};for(let[E,U]of Object.entries(H)){let R=`${O==="/"?"":O}/${E}`;if(w[R]){let G=w[R];A.push({path:R,name:E,type:"dir",content:""}),G.restricted&&!y&&!n.esRoot?v||P.push(`find: '${R}': Permiso denegado`):f(R)}else!!(U.restricted&&!y&&!n.esRoot)?v||P.push(`find: '${R}': Permiso denegado`):A.push({path:R,name:E,type:U.type,content:U.content||""})}};return w[x]?f(x):v||P.push(`find: '${x}': No existe el directorio`),{items:A,errors:P}};e.innerHTML=`
      <div class="p-3 rounded bg-dark text-light border border-success font-monospace">
        <div class="small text-info mb-2">
          Con\xE9ctate por SSH: <code>ssh invitado@server-hackaton.uptpc.edu.ve</code> \u2022 Soporta <code>help</code>, <code>screenfetch</code>, <code>ls -la</code>, <code>cd</code>, <code>cat</code>, <code>find</code>, <code>grep</code>, <code>sudo su</code>, <code>base64 -d</code>, \u2191/\u2193 y Tab.
        </div>
        <div id="lab-kali-screen" class="p-3 rounded bg-black border border-secondary small mb-2" style="height:275px;overflow-y:auto;">
          <div class="text-success">\u{1F409} Kali GNU/Linux Rolling \u2014 Hackathon UPTPC 2026 (Terminal aislada)</div>
          <div class="text-secondary">Escribe <code>help</code>, <code>screenfetch</code> o <code>ssh invitado@server-hackaton.uptpc.edu.ve</code></div>
        </div>
        <div class="input-group input-group-sm mb-3">
          <span id="lab-kali-prompt" class="input-group-text bg-black text-success border-success">hacker@kali:~$</span>
          <input type="text" id="lab-kali-cmd" class="form-control bg-black text-light border-success" placeholder="Escribe comando..." autocomplete="off">
        </div>
        <form id="lab-d4-verify-form" class="border-top border-secondary pt-3">
          <label class="form-label small text-warning">\u{1F6A9} Ingresa el c\xF3digo concatenado de los 3 sectores (o bandera):</label>
          <div class="input-group input-group-sm">
            <input type="text" id="lab-d4-input" class="form-control bg-black text-info border-secondary" placeholder="Ej: sector1+sector2+sector3">
            <button type="submit" class="btn btn-success fw-bold">Validar Sectores</button>
          </div>
        </form>
        <div id="lab-d4-result" class="mt-2"></div>
      </div>
    `;let C=document.getElementById("lab-kali-screen"),S=document.getElementById("lab-kali-prompt"),k=document.getElementById("lab-kali-cmd"),g=(w,x="text-light")=>{let y=document.createElement("div");y.className=x,y.style.whiteSpace="pre-wrap",y.textContent=w,C.appendChild(y),C.scrollTop=C.scrollHeight},B=()=>{if(n.fase==="local")S.textContent=`hacker@kali:${n.dirLocal==="/home/hacker"?"~":n.dirLocal}$`;else{let w=n.dirSSH==="/home/invitado"||n.dirSSH==="/root"?"~":n.dirSSH;S.textContent=n.esRoot?`root@server-hackaton:${w}#`:`invitado@server-hackaton:${w}$`}},M=(w,x)=>{if(!x)return w;let y=x.trim();if(y.startsWith("sort"))return[...w].sort();if(y.startsWith("wc"))return[String(w.length)];if(y.startsWith("head")){let v=Number(y.match(/-n\s*(\d+)/)?.[1]||5);return w.slice(0,v)}if(y.startsWith("tail")){let v=Number(y.match(/-n\s*(\d+)/)?.[1]||5);return w.slice(-v)}if(y.startsWith("grep")){let v=y.replace(/^grep\s+(-[iv]+\s+)?/,"").replace(/['"]/g,"").toLowerCase();return w.filter(A=>A.toLowerCase().includes(v))}return w};return k.addEventListener("keydown",w=>{if(w.key==="ArrowUp"){w.preventDefault(),n.histIdx>0&&(n.histIdx-=1,k.value=n.history[n.histIdx]||"");return}if(w.key==="ArrowDown"){w.preventDefault(),n.histIdx<n.history.length-1?(n.histIdx+=1,k.value=n.history[n.histIdx]||""):(n.histIdx=n.history.length,k.value="");return}if(w.key==="Tab"){w.preventDefault();let L=k.value.split(/\s+/),q=L[L.length-1]||"",j=n.fase==="local"?i:d,F=n.fase==="local"?n.dirLocal:n.dirSSH,V=["help","screenfetch","neofetch","whoami","pwd","id","uname","hostname","ifconfig","ps","ls","cd","cat","find","locate","grep","base64","sudo su","sudo cat","sudo find","history","clear","exit",...Object.keys(j[F]?.children??{})].find(W=>q&&W.startsWith(q));V&&(L[L.length-1]=V,k.value=L.join(" "));return}if(w.key!=="Enter"||(w.preventDefault(),n.connecting))return;let x=k.value.trim();if(k.value="",!x)return;n.history.push(x),n.histIdx=n.history.length,g(`${S.textContent} ${x}`,"text-secondary");let y=x.includes("2>/dev/null"),v=x.replace(/2>\/dev\/null/g,"").trim(),[A,P]=v.split(/\s*\|\s*/),f=(A||"").trim(),O=!1;/^sudo\s+/i.test(f)&&!/^sudo\s+(su|-s|-i)$/i.test(f)&&(O=!0,f=f.replace(/^sudo\s+/i,"").trim());let[z="",...H]=f.split(/\s+/),E=z.toLowerCase(),U=H.join(" ");if(E==="clear"||E==="cls"){C.innerHTML="";return}if(E==="history"){g(n.history.slice(-15).map(($,L)=>`${String(L+1).padStart(4)}  ${$}`).join(`
`),"text-secondary");return}if(E==="help"){g(n.fase==="local"?"Local (Kali): ssh invitado@server-hackaton.uptpc.edu.ve, ls [-la], cd, cat, find, screenfetch, whoami, id, pwd, clear":"SSH Remoto: ls [-la], cd, cat <archivo>, sudo su, sudo cat <archivo>, find [ruta] [-name pat], locate, grep, base64 -d, screenfetch, id, ps [aux], uname -a, ifconfig, history, exit, clear","text-info");return}let R=n.fase==="local"?i:d,G=n.fase==="local"?n.dirLocal:n.dirSSH;if(n.fase==="local"){if(E==="ssh"&&U.includes("server-hackaton.uptpc.edu.ve")){n.connecting=!0,g("SSH: Resolviendo server-hackaton.uptpc.edu.ve:22 ...","text-secondary");let $=window.setTimeout(()=>{g("Warning: Permanently added server-hackaton.uptpc.edu.ve (ECDSA).","text-warning")},350),L=window.setTimeout(()=>{n.connecting=!1,n.fase="remote",n.dirSSH="/var/www/html",n.esRoot=!1,g("\u2554\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2557","text-success"),g("\u2551 SERVIDOR UPTPC \u2014 Debian GNU/Linux 12 (bookworm)     \u2551","text-success"),g("\u255A\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u255D","text-success"),B()},750);m(()=>{window.clearTimeout($),window.clearTimeout(L)});return}if(E==="screenfetch"||E==="neofetch"){g("Kali GNU/Linux Rolling \u2022 Host: kali-ctf \u2022 Usuario: hacker \u2022 IP: 192.168.1.42","text-info");return}if(E==="whoami"){g("hacker");return}if(E==="id"){g("uid=1000(hacker) gid=1000(hacker) grupos=1000(hacker)");return}if(E==="pwd"){g(n.dirLocal);return}if(E==="uname"){g("Linux kali 6.1.0-kali9-amd64 x86_64 GNU/Linux");return}}if(n.fase==="remote"){if(E==="exit"||E==="logout"){n.esRoot?(n.esRoot=!1,n.dirSSH="/var/www/html",g("Cerrada sesi\xF3n root.","text-warning")):(n.fase="local",g("Conexi\xF3n SSH a server-hackaton.uptpc.edu.ve cerrada.","text-warning")),B();return}if(E==="whoami"){g(O||n.esRoot?"root":"invitado","text-success");return}if(E==="id"){g(O||n.esRoot?"uid=0(root) gid=0(root) grupos=0(root)":"uid=1001(invitado) gid=1001(invitado) grupos=1001(invitado),27(sudo)","text-success");return}if(E==="pwd"){g(n.dirSSH);return}if(E==="hostname"){g("server-hackaton.uptpc.edu.ve");return}if(E==="uname"){g(U.includes("-a")||U.includes("-r")?"Linux server-hackaton 6.1.0-kali9-amd64 #1 SMP Debian 12 x86_64 GNU/Linux":"Linux");return}if(E==="ifconfig"||E==="ip"){g(`eth0: inet 10.10.0.1 netmask 255.255.255.0
lo:   inet 127.0.0.1 netmask 255.0.0.0`,"text-info");return}if(E==="ps"){let $=["  PID TTY          TIME CMD"," 1024 pts/0    00:00:00 sshd"," 1105 pts/0    00:00:00 bash"];(n.esRoot||U.includes("aux"))&&$.push("    1 ?        00:00:01 systemd","  612 ?        00:00:02 apache2"),g(M($,P).join(`
`));return}if(E==="screenfetch"||E==="neofetch"){g("invitado@server-hackaton \u2022 Debian GNU/Linux 12 \u2022 Kernel 6.1.0-kali9-amd64 \u2022 IP: 10.10.0.1","text-info");return}if(E==="rm"||E==="cp"||E==="mv"||E==="dd"){g(`Permiso denegado: ${E} deshabilitado por pol\xEDtica del Hackat\xF3n.`,"text-danger");return}if(v==="sudo su"||v==="sudo -s"||v==="sudo -i"||v==="su root"||E==="su"){n.esRoot=!0,n.dirSSH="/root",g("\u{1F513} Privilegios elevados a ROOT. Pista: explora /etc/secret_vault/","text-success"),B();return}if(E==="echo"){if(P&&P.includes("base64")){let $=U.match(/([A-Za-z0-9+/=]{8,})/)?.[1]||"";try{g(window.atob($),"text-success");return}catch{}}g(U.replace(/^["']|["']$/g,""));return}if(E==="base64"){let $=U.replace(/-d|--decode/gi,"").trim()||"RkxBR3tTRVJWRVJfVEVSTUlOQUxfTUFTVEVSXzIwMjZ9";try{g(window.atob($),"text-success")}catch{g("base64: formato inv\xE1lido","text-danger")}return}}if(E==="cd"){let $=u(U||"~",R,G),L=R[$];if(!L||L.type!=="dir"){g(`bash: cd: ${U}: No existe el directorio`,"text-danger");return}if(L.restricted&&!n.esRoot&&!O){g(`bash: cd: ${$}: Permiso denegado (requiere root: sudo su)`,"text-danger");return}n.fase==="local"?n.dirLocal=$:n.dirSSH=$,B();return}if(E==="ls"){let $=H.filter(K=>K.startsWith("-")).join(""),L=H.find(K=>!K.startsWith("-"))||".",q=$.includes("a"),j=$.includes("l"),F=u(L,R,G),_=R[F];if(!_){g(`ls: no se puede acceder a '${L}': No existe`,"text-danger");return}if(_.restricted&&!n.esRoot&&!O){g(`ls: '${F}': Permiso denegado (usa sudo su)`,"text-danger");return}let W=Object.entries(_.children??{}).filter(([K])=>q||!K.startsWith(".")).map(([K,ee])=>j?`${ee.type==="dir"?ee.restricted?"drwx------":"drwxr-xr-x":ee.restricted?"-rw-------":"-rw-r--r--"}  ${(ee.owner||"root").padEnd(8)} ${(ee.size||"100B").padStart(6)} ${K}`:K);g(M(W,P).join(j?`
`:"   ")||"(vac\xEDo)","text-info");return}if(E==="cat"||E.endsWith(".txt")&&H.length===0){let $=E==="cat"?U:z;if(!$){g("Uso: cat <archivo>","text-warning");return}let L=u($,R,G),q=L.lastIndexOf("/"),j=L.slice(0,q)||"/",F=L.slice(q+1),_=R[j],V=_?.children?.[F];if(!V||V.type!=="file"){g(`cat: ${$}: Archivo no encontrado`,"text-danger");return}if((V.restricted||_?.restricted)&&!n.esRoot&&!O){g(`cat: ${$}: Permiso denegado (usa sudo su o sudo cat)`,"text-danger");return}let W=M((V.content||"").split(`
`),P);g(W.join(`
`),"text-warning");return}if(E==="find"){let $=H[0]&&!H[0].startsWith("-")?u(H[0],R,G):G,L=H.indexOf("-name"),q=L>=0&&H[L+1]?H[L+1].replace(/['"*]/g,"").toLowerCase():"",{items:j,errors:F}=r(R,$,O,y),_=j.filter(W=>!q||W.name.toLowerCase().includes(q)).map(W=>W.path),V=[...M(_,P),...y?[]:F];g(V.join(`
`)||"(sin resultados)","text-info");return}if(E==="locate"){if(!U){g("Uso: locate <patron>","text-warning");return}let $=U.toLowerCase(),{items:L}=r(R,"/",n.esRoot||O,!0),q=L.filter(j=>j.path.toLowerCase().includes($)).map(j=>j.path);g(M(q,P).join(`
`)||"(sin coincidencias)","text-info");return}if(E==="grep"){let $=H.filter(F=>!F.startsWith("-")),L=($[0]||"").replace(/['"]/g,"").toLowerCase();if(!L){g("Uso: grep <patron> [archivo]","text-warning");return}let{items:q}=r(R,$[1]?u($[1],R,G):G,n.esRoot||O,!0),j=[];for(let F of q)if(F.type==="file")for(let _ of F.content.split(`
`))_.toLowerCase().includes(L)&&j.push(`${F.path}:${_}`);g(M(j,P).join(`
`)||"(sin coincidencias)","text-info");return}g(`bash: ${E}: comando no encontrado (prueba help)`,"text-danger")}),document.getElementById("lab-d4-verify-form")?.addEventListener("submit",async w=>{w.preventDefault();let x=document.getElementById("lab-d4-input").value,y=document.getElementById("lab-d4-result");try{let v=await T(`${p}/desafio4`,{method:"POST",body:{flagInput:x}});y.innerHTML=`<div class="alert alert-${v.ok?"success":"danger"} small mb-0">${l(v.message)}</div>`,v.ok&&v.flag?.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(v.flag)}catch(v){y.innerHTML=`<div class="alert alert-danger small mb-0">${l(v instanceof Error?v.message:"Error")}</div>`}}),()=>b.forEach(w=>w())}if(h==="file_upload"){let i=`${window.location.origin}/olimpiadas/api${p}/api-vulnerable`;e.innerHTML=`
      <div class="p-3 rounded bg-dark text-success border border-success font-monospace">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <div class="small text-info">Base URL: <code>${l(i)}?ruta=</code></div>
          <button type="button" id="lab-api-reset-btn" class="btn btn-xs btn-outline-danger">\u{1F504} Restablecer Usuarios</button>
        </div>
        <div class="row g-2 mb-3">
          <div class="col-md-6">
            <div class="p-2 rounded bg-black border border-secondary h-100">
              <div class="small fw-bold mb-2"><span class="badge bg-success">GET</span> /usuarios y /usuario?id=</div>
              <div class="d-flex gap-1 mb-2">
                <button type="button" id="lab-api-list" class="btn btn-xs btn-outline-success">Listar Usuarios</button>
                <input type="number" id="lab-api-get-id" class="form-control form-control-sm bg-dark text-success border-secondary" placeholder="ID (ej: 1)" style="max-width:95px;">
                <button type="button" id="lab-api-get-one" class="btn btn-xs btn-outline-info">Consultar</button>
              </div>
              <pre id="lab-api-get-out" class="small text-light mb-0" style="max-height:130px;overflow:auto;"></pre>
            </div>
          </div>
          <div class="col-md-6">
            <div class="p-2 rounded bg-black border border-secondary h-100">
              <div class="small fw-bold mb-2"><span class="badge bg-warning text-dark">POST</span> /login (JSON Auth)</div>
              <input type="text" id="lab-api-user" class="form-control form-control-sm bg-dark text-success border-secondary mb-1" placeholder="nombre (prueba payload SQLi/OR)">
              <input type="text" id="lab-api-pass" class="form-control form-control-sm bg-dark text-success border-secondary mb-2" placeholder="password">
              <button type="button" id="lab-api-login-btn" class="btn btn-xs btn-warning fw-bold w-100">Ejecutar POST /login</button>
              <pre id="lab-api-login-out" class="small text-info mt-2 mb-0" style="max-height:110px;overflow:auto;"></pre>
            </div>
          </div>
          <div class="col-md-6">
            <div class="p-2 rounded bg-black border border-secondary h-100">
              <div class="small fw-bold mb-2"><span class="badge bg-info text-dark">PUT</span> /usuario?id= (Modificar Rol)</div>
              <div class="d-flex gap-1 mb-2">
                <input type="number" id="lab-api-put-id" class="form-control form-control-sm bg-dark text-success border-secondary" placeholder="ID" value="2" style="max-width:75px;">
                <input type="text" id="lab-api-put-rol" class="form-control form-control-sm bg-dark text-success border-secondary" placeholder="nuevo rol (ej: admin)" value="admin">
                <button type="button" id="lab-api-put-btn" class="btn btn-xs btn-outline-info">PUT</button>
              </div>
              <pre id="lab-api-put-out" class="small text-light mb-0" style="max-height:90px;overflow:auto;"></pre>
            </div>
          </div>
          <div class="col-md-6">
            <div class="p-2 rounded bg-black border border-secondary h-100">
              <div class="small fw-bold mb-2"><span class="badge bg-danger">DELETE</span> /usuario?id= (Eliminar)</div>
              <div class="d-flex gap-1 mb-2">
                <input type="number" id="lab-api-del-id" class="form-control form-control-sm bg-dark text-success border-secondary" placeholder="ID a eliminar" value="4">
                <button type="button" id="lab-api-del-btn" class="btn btn-xs btn-outline-danger">DELETE</button>
              </div>
              <pre id="lab-api-del-out" class="small text-light mb-0" style="max-height:90px;overflow:auto;"></pre>
            </div>
          </div>
        </div>
        <details class="small text-secondary border border-secondary rounded p-2 bg-black">
          <summary class="text-info fw-bold" style="cursor:pointer;">\u{1F4A1} Pistas de laboratorio API REST</summary>
          <ul class="mt-2 mb-0 ps-3">
            <li>Enumera usuarios con <code>GET ?ruta=usuarios</code> y examina credenciales expuestas.</li>
            <li><code>POST ?ruta=login</code> eval\xFAa condiciones booleanas o comillas sin sanitizar en <code>nombre</code> (ej. payloads cl\xE1sicos con <code>'</code> u <code>OR</code>).</li>
            <li>Tambi\xE9n puedes modificar roles sin autenticaci\xF3n usando <code>PUT ?ruta=usuario&amp;id=2</code> o borrar registros con <code>DELETE</code>.</li>
          </ul>
        </details>
      </div>
    `;let d=async(n,u,r,C)=>{let S=C?`?ruta=${encodeURIComponent(u)}&id=${encodeURIComponent(C)}`:`?ruta=${encodeURIComponent(u)}`;return T(`${p}/api-vulnerable${S}`,{method:n,body:r})};return document.getElementById("lab-api-list")?.addEventListener("click",async()=>{let n=await d("GET","usuarios");document.getElementById("lab-api-get-out").textContent=JSON.stringify(n,null,2)}),document.getElementById("lab-api-get-one")?.addEventListener("click",async()=>{let n=document.getElementById("lab-api-get-id").value||"1",u=await d("GET","usuario",void 0,n);document.getElementById("lab-api-get-out").textContent=JSON.stringify(u,null,2)}),document.getElementById("lab-api-put-btn")?.addEventListener("click",async()=>{let n=document.getElementById("lab-api-put-id").value||"1",u=document.getElementById("lab-api-put-rol").value.trim(),r=await d("PUT","usuario",{rol:u},n);document.getElementById("lab-api-put-out").textContent=JSON.stringify(r,null,2)}),document.getElementById("lab-api-del-btn")?.addEventListener("click",async()=>{let n=document.getElementById("lab-api-del-id").value||"1",u=await d("DELETE","usuario",void 0,n);document.getElementById("lab-api-del-out").textContent=JSON.stringify(u,null,2)}),document.getElementById("lab-api-reset-btn")?.addEventListener("click",async()=>{let n=await d("POST","reset");document.getElementById("lab-api-get-out").textContent=JSON.stringify(n,null,2)}),document.getElementById("lab-api-login-btn")?.addEventListener("click",async()=>{let n=document.getElementById("lab-api-user").value,u=document.getElementById("lab-api-pass").value,r=await d("POST","login",{nombre:n,password:u});document.getElementById("lab-api-login-out").textContent=JSON.stringify(r,null,2);let C=typeof r.flag=="string"?r.flag:"";C.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(C)}),()=>b.forEach(n=>n())}if(h==="broken_auth"){let i=a.requiereArchivo||"";return e.innerHTML=`
      <div class="p-3 rounded bg-dark text-light border border-danger">
        <div class="text-center mb-3">
          ${i?`<img src="${l(i)}" alt="Evidencia hacker.png" class="img-fluid rounded border border-secondary mb-2" style="max-height:220px;"><br><a href="${l(i)}" target="_blank" rel="noopener" download="hacker.png" class="btn btn-sm btn-outline-success"><i class="bi bi-download me-1"></i>Descargar Imagen Original (hacker.png)</a>`:'<div class="alert alert-warning small">A\xFAn no se ha subido hacker.png a R2 (ejecuta npm run competencias:upload-assets).</div>'}
        </div>
        <form id="lab-estego-form">
          <label class="form-label small text-danger fw-bold">\u{1F513} Ingresa el mensaje oculto descifrado en la imagen:</label>
          <div class="input-group input-group-sm">
            <input type="text" id="lab-estego-msg" class="form-control bg-black text-success border-danger" placeholder="Mensaje extra\xEDdo de LSB..." required>
            <button type="submit" class="btn btn-danger fw-bold">Verificar Mensaje</button>
          </div>
        </form>
        <div id="lab-estego-result" class="mt-3"></div>
      </div>
    `,document.getElementById("lab-estego-form")?.addEventListener("submit",async d=>{d.preventDefault();let n=document.getElementById("lab-estego-msg").value,u=document.getElementById("lab-estego-result");try{let r=await T(`${p}/estego`,{method:"POST",body:{mensaje:n}});u.innerHTML=`<div class="alert alert-${r.exito?"success":"danger"} small mb-0">${l(r.mensaje)}</div>`,r.exito&&r.flag?.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(r.flag)}catch(r){u.innerHTML=`<div class="alert alert-danger small mb-0">${l(r instanceof Error?r.message:"Error")}</div>`}}),()=>b.forEach(d=>d())}if(h==="biometrico"){let i=[],d=0,n=null;e.innerHTML=`
      <div class="p-3 rounded bg-dark text-light border border-info text-center font-monospace">
        <div class="small text-secondary mb-2">\u{1F575}\uFE0F Nota del Esp\xEDa: El c\xF3digo Morse oculta 9 d\xEDgitos con repeticiones v\xE1lidas. Teclas: <code>1-9</code>, <code>Backspace</code>, <code>C/Esc</code>, <code>Enter</code>.</div>
        <div class="small p-2 rounded bg-black border border-warning text-warning mb-3" style="letter-spacing:3px;">
          ..... ..--- .---- ....- ..... -.... ----. ---.. .....
        </div>
        <div class="d-grid gap-2 mx-auto mb-3" style="grid-template-columns: repeat(3, 1fr); max-width: 240px;">
          ${[1,2,3,4,5,6,7,8,9].map(f=>`<button type="button" class="btn btn-outline-info fw-bold py-3 position-relative js-bio-node" data-n="${f}">
                        ${f}
                        <span class="badge bg-warning text-dark position-absolute top-0 end-0 m-1 d-none js-bio-order" style="font-size:0.65rem;"></span>
                      </button>`).join("")}
        </div>
        <div id="lab-bio-seq" class="small text-success mb-2">Toca los nodos en orden (1-9)</div>
        <div class="d-flex justify-content-center gap-2 mb-3">
          <button type="button" id="lab-bio-undo" class="btn btn-xs btn-outline-secondary">Deshacer</button>
          <button type="button" id="lab-bio-clear" class="btn btn-xs btn-outline-secondary">Limpiar</button>
          <button type="button" id="lab-bio-submit" class="btn btn-sm btn-info fw-bold">Verificar Patr\xF3n</button>
        </div>
        <div id="lab-bio-status" class="small text-secondary mb-2"></div>
        <div class="progress bg-black d-none mb-2" id="lab-bio-lock-bar-wrap" style="height: 8px;">
          <div id="lab-bio-lock-bar" class="progress-bar bg-danger" style="width: 100%;"></div>
        </div>
        <div id="lab-bio-result"></div>
      </div>
    `;let u=document.getElementById("lab-bio-seq"),r=document.getElementById("lab-bio-status"),C=document.getElementById("lab-bio-result"),S=document.getElementById("lab-bio-lock-bar-wrap"),k=document.getElementById("lab-bio-lock-bar"),g=document.getElementById("lab-bio-submit"),B=Array.from(e.querySelectorAll(".js-bio-node")),M=()=>{u.textContent=i.length>0?i.join(" \u2192 "):"Toca los nodos en orden (1-9)";for(let f of B){let O=Number(f.dataset.n),z=[];i.forEach((U,R)=>{U===O&&z.push(R+1)});let H=f.querySelector(".js-bio-order"),E=z.length>0;f.classList.toggle("btn-info",E),f.classList.toggle("btn-outline-info",!E),f.style.boxShadow=E?"0 0 12px rgba(13,202,240,0.7)":"",H&&(H.classList.toggle("d-none",!E),H.textContent=z.join(","))}},w=f=>{d>0?(g.disabled=!0,S.classList.remove("d-none"),k.style.width=`${Math.min(100,Math.round(d/15*100))}%`,r.textContent=`\u{1F512} Sistema bloqueado (${d}s restantes)`):(g.disabled=!1,S.classList.add("d-none"),f&&(r.textContent=f))},x=async()=>{try{let f=await T(`${p}/biometrico/estado`);d=f.bloqueado?Math.max(1,f.tiempoRestante):0,w(`Intentos fallidos: ${f.intentos}/3`)}catch{}},y=f=>{d>0||i.length>=20||(i.push(f),M())};B.forEach(f=>{f.addEventListener("click",()=>y(Number(f.dataset.n)))}),document.getElementById("lab-bio-undo")?.addEventListener("click",()=>{i.pop(),M()}),document.getElementById("lab-bio-clear")?.addEventListener("click",()=>{i.length=0,M()});let v=async()=>{if(!(d>0||i.length===0))try{let f=await T(`${p}/biometrico`,{method:"POST",body:{patron:i.join("-")}});C.innerHTML=`<div class="alert alert-${f.exito?"success":"warning"} small mb-0">${l(f.mensaje)}</div>`,f.exito&&f.flag?.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(f.flag),await x()}catch(f){C.innerHTML=`<div class="alert alert-danger small mb-0">${l(f instanceof Error?f.message:"Error")}</div>`}};g.addEventListener("click",()=>void v());let A=f=>{f.target instanceof HTMLInputElement||f.target instanceof HTMLTextAreaElement||(f.key>="1"&&f.key<="9"?(f.preventDefault(),y(Number(f.key))):f.key==="Backspace"||f.key==="Delete"?(f.preventDefault(),i.pop(),M()):f.key==="Escape"||f.key.toLowerCase()==="c"?(i.length=0,M()):f.key==="Enter"&&(f.preventDefault(),v()))};document.addEventListener("keydown",A),m(()=>document.removeEventListener("keydown",A)),x(),n=window.setInterval(()=>{d>0&&(d-=1,w(),d===0&&x())},1e3);let P=window.setInterval(()=>void x(),5e3);return m(()=>{n!==null&&window.clearInterval(n),window.clearInterval(P)}),()=>b.forEach(f=>f())}if(h==="xxe"){let i=null,d=null,n=()=>{i!==null&&(window.clearInterval(i),i=null),d!==null&&(window.clearInterval(d),d=null)};m(n);let u=r=>{n();let C=r.state,S=r.penalizado?Math.max(0,r.tiempoPenalizacion):0,k=Math.min(100,Math.round(C.totalVulnerado/8e5*100)),g=r.tipoMensaje==="error"?"danger":r.tipoMensaje==="warning"?"warning":r.tipoMensaje==="robo"?"info":"success",B=r.confirmationUrl?`<div class="p-3 rounded border border-warning bg-light text-dark mb-3">
             <div class="fw-bold small mb-1">\u{1F517} Confirmaci\xF3n GET vulnerable (Manipula la URL de confirmaci\xF3n):</div>
             <input type="text" id="lab-bank-url-bar" class="form-control form-control-sm font-monospace mb-2" value="${l(r.confirmationUrl)}">
             <button type="button" id="lab-bank-confirm-get" class="btn btn-sm btn-warning fw-bold">Ejecutar Confirmaci\xF3n GET</button>
           </div>`:"",M=C.usuarioActual==="mrbeast"?'<option value="hacker">Hacker (@hacker)</option>':'<option value="mrbeast">Mr. Beast (@mrbeast)</option>',w=C.transferencias.slice().reverse().slice(0,12).map(x=>`
            <tr>
              <td class="small font-monospace">${l(x.origen)} \u2192 ${l(x.destino)}</td>
              <td class="small text-end fw-semibold">$${Number(x.monto).toLocaleString()}</td>
              <td class="small"><span class="badge text-bg-${x.estado==="VULNERADO"?"info":x.estado==="PENALIZADO"?"danger":"secondary"}">${l(x.estado)}</span></td>
            </tr>
          `).join("");e.innerHTML=`
        <div class="p-3 rounded bg-white text-dark border">
          <div class="d-flex justify-content-between align-items-center p-2 rounded text-white mb-3" style="background:#002147;">
            <strong>\u{1F3E6} BANCO HACK</strong>
            <span class="small">Progreso vulnerado: <strong>$${C.totalVulnerado.toLocaleString()} / $800,000</strong> (${r.partesObtenidas}/5)</span>
          </div>
          <div class="mb-3">
            <div class="d-flex justify-content-between small text-muted mb-1">
              ${[1,2,3,4,5].map(x=>`<span class="${r.partesObtenidas>=x?"text-primary fw-bold":""}">Etapa ${x}</span>`).join("")}
            </div>
            <div class="progress" style="height: 10px;">
              <div class="progress-bar bg-primary" style="width:${k}%"></div>
            </div>
          </div>
          <div class="alert alert-dark font-monospace small text-center mb-3">
            Bandera progresiva: <strong>${l(r.flagParcial)}</strong>
          </div>
          ${r.mensaje?`<div class="alert alert-${g} small mb-3">${l(r.mensaje)}</div>`:""}
          ${S>0?`<div id="lab-bank-penalty-banner" class="alert alert-danger fw-bold text-center mb-3">\u26D4 CUENTA BLOQUEADA POR <span id="lab-bank-pen-sec">${S}</span>s</div>`:""}
          ${B}
          ${C.usuarioActual?`<div class="row g-2 mb-3">
                   <div class="col-6"><div class="p-2 rounded border bg-light small">Saldo Hacker: <strong>$${C.saldos.hacker.toLocaleString()}</strong></div></div>
                   <div class="col-6"><div class="p-2 rounded border bg-light small text-danger">Saldo Mr. Beast: <strong>$${C.saldos.mrbeast.toLocaleString()}</strong></div></div>
                 </div>
                 <form id="lab-bank-transfer" class="p-3 rounded border bg-light mb-3">
                   <div class="fw-bold small mb-2">\u{1F4B8} Iniciar Transferencia (Tope antifraude: $160,000)</div>
                   <div class="row g-2">
                     <div class="col-sm-5">
                       <select id="lab-bank-dest" class="form-select form-select-sm" required>
                         <option value="">Selecciona destinatario...</option>
                         ${M}
                       </select>
                     </div>
                     <div class="col-sm-4"><input type="number" id="lab-bank-monto" class="form-control form-control-sm" min="1" value="160000" required></div>
                     <div class="col-sm-3"><button type="submit" id="lab-bank-transfer-btn" class="btn btn-sm btn-primary w-100" ${S>0?"disabled":""}>Preparar GET</button></div>
                   </div>
                 </form>`:`<form id="lab-bank-login" class="p-3 rounded border bg-light mb-3">
                   <div class="fw-bold small mb-2">\u{1F510} Iniciar sesi\xF3n (usuario: <code>hacker</code> / clave: <code>hack123</code>)</div>
                   <div class="row g-2">
                     <div class="col-sm-5"><input type="text" id="lab-bank-u" class="form-control form-control-sm" placeholder="Usuario" required></div>
                     <div class="col-sm-5"><input type="password" id="lab-bank-p" class="form-control form-control-sm" placeholder="Contrase\xF1a" required></div>
                     <div class="col-sm-2"><button type="submit" class="btn btn-sm btn-primary w-100">Entrar</button></div>
                   </div>
                 </form>`}
          ${w?`<div class="mb-3">
                   <div class="small fw-bold text-secondary mb-1">\u{1F4DC} Historial de transferencias</div>
                   <div class="table-responsive" style="max-height:140px;">
                     <table class="table table-sm table-striped mb-0">
                       <thead><tr><th>Ruta</th><th class="text-end">Monto</th><th>Estado</th></tr></thead>
                       <tbody>${w}</tbody>
                     </table>
                   </div>
                 </div>`:""}
          <div id="lab-bank-reset-countdown" class="small text-warning fw-bold d-none mb-2"></div>
          <div class="d-flex justify-content-between">
            ${C.usuarioActual?'<button type="button" id="lab-bank-logout" class="btn btn-xs btn-outline-secondary">Cerrar sesi\xF3n banco</button>':"<span></span>"}
            <button type="button" id="lab-bank-reset" class="btn btn-xs btn-outline-danger">Reiniciar Desaf\xEDo (-15s)</button>
          </div>
        </div>
      `,C.flagRevelada&&r.flagParcial.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(r.flagParcial),S>0&&(i=window.setInterval(()=>{S-=1;let x=document.getElementById("lab-bank-pen-sec");if(x&&(x.textContent=String(Math.max(0,S))),S<=0){n(),document.getElementById("lab-bank-penalty-banner")?.remove();let v=document.getElementById("lab-bank-transfer-btn");v&&(v.disabled=!1)}},1e3)),document.getElementById("lab-bank-login")?.addEventListener("submit",async x=>{x.preventDefault();let y=document.getElementById("lab-bank-u").value,v=document.getElementById("lab-bank-p").value;u(await T(`${p}/robo-banco`,{method:"POST",body:{action:"login",usuario:y,password:v}}))}),document.getElementById("lab-bank-transfer")?.addEventListener("submit",async x=>{x.preventDefault();let y=document.getElementById("lab-bank-dest").value,v=Number(document.getElementById("lab-bank-monto").value);u(await T(`${p}/robo-banco`,{method:"POST",body:{action:"transfer",destino:y,monto:v}}))}),document.getElementById("lab-bank-confirm-get")?.addEventListener("click",async()=>{let x=document.getElementById("lab-bank-url-bar").value.trim(),y=x.startsWith("?")?x:`?${x}`;u(await T(`${p}/robo-banco${y}`))}),document.getElementById("lab-bank-logout")?.addEventListener("click",async()=>{u(await T(`${p}/robo-banco`,{method:"POST",body:{action:"logout"}}))}),document.getElementById("lab-bank-reset")?.addEventListener("click",()=>{let x=document.getElementById("lab-bank-reset"),y=document.getElementById("lab-bank-reset-countdown");if(!x||d!==null)return;let v=15;x.disabled=!0,y&&(y.classList.remove("d-none"),y.textContent=`\u23F3 Reiniciando Banco HACK en ${v}s...`),d=window.setInterval(()=>{v-=1,y&&(y.textContent=`\u23F3 Reiniciando Banco HACK en ${Math.max(0,v)}s...`),v<=0&&(n(),T(`${p}/robo-banco`,{method:"POST",body:{action:"reset"}}).then(A=>u(A)))},1e3)})};try{u(await T(`${p}/robo-banco`))}catch(r){e.innerHTML=`<div class="alert alert-danger">${l(r instanceof Error?r.message:"Error")}</div>`}return()=>b.forEach(r=>r())}if(h==="race_condition"){let i=null,d=n=>{i!==null&&window.clearInterval(i);let u=n.tiempoRestante,r=!!n.flagObtenida,C=(n.historialCodigos??[]).map(S=>`<li class="d-flex justify-content-between font-monospace small border-bottom border-secondary-subtle py-1"><span>${l(S.codigo)}</span><span class="text-muted">${l(S.hora.slice(11,19))} UTC</span></li>`).join("");e.innerHTML=`
        <div class="p-3 rounded bg-dark text-light border border-info font-monospace">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <span class="fw-bold text-info">\u{1F525} GRAN DESAF\xCDO FINAL \u2014 TOKEN ROTATIVO</span>
            <span id="lab-dyn-clock" class="badge bg-info text-dark fs-6">${J(u)}</span>
          </div>
          <div class="small text-secondary mb-3">
            Intentos: <strong>${n.intentos}/3</strong> \u2022 Pistas: <strong>${n.pistaActual}/5</strong> \u2022
            Inspecciona las cabeceras HTTP en DevTools (F12 \u2192 Red) para descubrir el Gateway secreto.
          </div>
          ${n.mensaje?`<div class="alert alert-${n.tipoMensaje==="error"?"danger":n.tipoMensaje==="warning"?"warning":"success"} small mb-3">${l(n.mensaje)}</div>`:""}
          ${n.flag?`<div class="p-3 rounded bg-success bg-opacity-25 border border-success text-center mb-3">
                   <div class="fw-bold text-success fs-6 mb-1">\u{1F4A5} \xA1N\xDACLEO FINAL DESBLOQUEADO!</div>
                   <div class="fw-bold text-warning">\u{1F3C6} ${l(n.flag)}</div>
                 </div>`:""}
          <form id="lab-dyn-form" class="mb-3">
            <div class="input-group input-group-sm">
              <input type="text" id="lab-dyn-code" class="form-control bg-black text-info border-info" placeholder="C\xF3digo hex de 16 caracteres..." ${r?"disabled":"required"}>
              <button type="submit" class="btn btn-info fw-bold" ${r?"disabled":""}>Desbloquear N\xFAcleo</button>
            </div>
          </form>
          <div class="d-flex flex-wrap gap-2 mb-3">
            <button type="button" id="lab-dyn-hint" class="btn btn-xs btn-outline-warning" ${r||n.pistaActual>=5?"disabled":""}>\u{1F4A1} Solicitar Pista (${n.pistaActual}/5)</button>
            <button type="button" id="lab-dyn-gw" class="btn btn-xs btn-outline-info" ${r?"disabled":""}>\u{1F4E1} Probar Gateway HTTP</button>
            <button type="button" id="lab-dyn-reset" class="btn btn-xs btn-outline-secondary">\u{1F504} Reiniciar</button>
          </div>
          <div id="lab-dyn-gw-out"></div>
          ${n.pistasDesbloqueadas.length>0?`<div class="p-2 rounded bg-black border border-warning-subtle small text-warning mb-2">${n.pistasDesbloqueadas.map(S=>`<div class="mb-1">${l(S)}</div>`).join("")}</div>`:""}
          ${C?`<div class="p-2 rounded bg-black border border-secondary-subtle small mt-2">
                   <div class="text-muted fw-bold mb-1">\u{1F552} C\xF3digos Expirados (Solo referencia)</div>
                   <ul class="list-unstyled mb-0">${C}</ul>
                 </div>`:""}
        </div>
      `,n.flag?.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(n.flag),i=window.setInterval(()=>{u=Math.max(0,u-1);let S=document.getElementById("lab-dyn-clock");S&&(S.textContent=J(u)),u===0&&!r&&(i!==null&&(window.clearInterval(i),i=null),T(`${p}/dynamic`).then(k=>d(k)))},1e3),m(()=>{i!==null&&window.clearInterval(i)}),document.getElementById("lab-dyn-form")?.addEventListener("submit",async S=>{S.preventDefault();let k=document.getElementById("lab-dyn-code").value;d(await T(`${p}/dynamic`,{method:"POST",body:{action:"verify",codigo:k}}))}),document.getElementById("lab-dyn-hint")?.addEventListener("click",async()=>{d(await T(`${p}/dynamic`,{method:"POST",body:{action:"hint"}}))}),document.getElementById("lab-dyn-reset")?.addEventListener("click",async()=>{d(await T(`${p}/dynamic`,{method:"POST",body:{action:"reset"}}))}),document.getElementById("lab-dyn-gw")?.addEventListener("click",async()=>{let S=document.getElementById("lab-dyn-gw-out");try{let k=await T(`${p}/dynamic?api_gateway=v2_token_endpoint`);S.innerHTML=`<pre class="small p-2 bg-black border border-secondary text-success mt-2">${l(JSON.stringify(k,null,2))}</pre>`}catch(k){S.innerHTML=`<div class="alert alert-warning small mt-2">${l(k instanceof Error?k.message:"403")}</div>`}})};try{d(await T(`${p}/dynamic`))}catch(n){e.innerHTML=`<div class="alert alert-danger">${l(n instanceof Error?n.message:"Error")}</div>`}return()=>b.forEach(n=>n())}if(h==="ctf")return e.innerHTML=`
      <!-- Credenciales v\xE1lidas hist\xF3ricas: admin / passwordsegura -->
      <div class="p-3 rounded border bg-light text-dark">
        <p class="small text-muted mb-2">Sistema de Acceso de Empleados (2025). Prueba una inyecci\xF3n SQL cl\xE1sica o inspecciona el c\xF3digo fuente.</p>
        <form id="lab-2025-ctf-form">
          <input type="text" id="lab-2025-u" class="form-control form-control-sm mb-2" placeholder="Usuario" required>
          <input type="password" id="lab-2025-p" class="form-control form-control-sm mb-2" placeholder="Contrase\xF1a" required>
          <button type="submit" class="btn btn-sm btn-primary w-100">Iniciar Sesi\xF3n</button>
        </form>
        <div id="lab-2025-res" class="mt-3"></div>
      </div>
    `,document.getElementById("lab-2025-ctf-form")?.addEventListener("submit",async i=>{i.preventDefault();let d=document.getElementById("lab-2025-u").value,n=document.getElementById("lab-2025-p").value,u=document.getElementById("lab-2025-res"),r=await T(`${p}/ctf-2025`,{method:"POST",body:{usuario:d,contrasena:n}});u.innerHTML=`<div class="alert alert-${r.ok?"success":"danger"} small mb-0">${l(r.message)}</div>`}),()=>b.forEach(i=>i());if(h==="url"){let i=[{n:1,param:"p1=FL",note:"Redirecci\xF3n inicial hacia /nivel4.php?p1=FL"},{n:2,param:"p2=AG",note:"Siguiente paso a\xF1ade par\xE1metro ?p2=AG"},{n:3,param:"p3={URL",note:"Tercer salto a\xF1ade par\xE1metro ?p3={URL"},{n:4,param:"p4=_HACK}",note:"\xDAltimo nivel revela par\xE1metro ?p4=_HACK}"}],d=0,n=()=>{let u=i[d];e.innerHTML=`
        <div class="p-3 rounded border bg-light text-dark text-center">
          <div class="badge bg-primary mb-2">Paso ${u.n} / 4</div>
          <div class="p-2 rounded bg-dark text-info font-monospace small mb-3">
            https://uptpc.edu.ve/hackaton/2025/nivel4${u.n===1?"":String.fromCharCode(96+u.n)}.php?${l(u.param)}
          </div>
          <p class="small text-muted">${l(u.note)}</p>
          <div class="d-flex justify-content-center gap-2">
            <button type="button" id="lab-url-prev" class="btn btn-sm btn-outline-secondary" ${d===0?"disabled":""}>Anterior</button>
            <button type="button" id="lab-url-next" class="btn btn-sm btn-primary" ${d===3?"disabled":""}>Siguiente Nivel</button>
          </div>
        </div>
      `,document.getElementById("lab-url-prev")?.addEventListener("click",()=>{d>0&&(d--,n())}),document.getElementById("lab-url-next")?.addEventListener("click",()=>{d<3&&(d++,n())})};return n(),()=>b.forEach(u=>u())}return e.innerHTML=`
    <div class="p-3 rounded bg-dark text-light border border-secondary">
      <p class="small mb-2">${l(a.descripcion)}</p>
      ${a.requiereArchivo?`<a href="${l(a.requiereArchivo)}" target="_blank" rel="noopener" download class="btn btn-sm btn-outline-info mb-3"><i class="bi bi-download me-1"></i>Descargar Archivo del Reto</a>`:""}
      <div class="small text-warning">
        ${a.pistas.map(i=>`<div>\u{1F4A1} ${l(i)}</div>`).join("")}
      </div>
    </div>
  `,()=>b.forEach(i=>i())}function Se(e){if(!e.deploymentUrl)return'<span class="badge bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle">Sin despliegue</span>';let t=ye(e.deploymentPlatform),o=e.deploymentPlatform==="github-pages"?"bi-github":e.deploymentPlatform==="vercel"?"bi-triangle-fill":"bi-globe2",s=e.deploymentPlatform==="github-pages"?"btn-outline-success":e.deploymentPlatform==="vercel"?"btn-outline-info":"btn-outline-primary";return`
    <a href="${l(e.deploymentUrl)}" target="_blank" rel="noopener noreferrer"
       class="btn btn-xs js-deploy-link ${s}" title="${l(e.deploymentUrl)}">
      <i class="bi ${o} me-1"></i>Ver Despliegue (${l(t)})
    </a>
  `}var re=class{constructor(){N(this,"activo",!0);N(this,"nivelEnojo",1);N(this,"bubbleTimeout",null);N(this,"currentAudio",null);N(this,"equipoNombre",null);N(this,"banderasEquipo",0);N(this,"eventoActivo",!1);N(this,"currentChallengeSlug",null);N(this,"manifest",{});N(this,"hintIdx",{});N(this,"tauntIdx",{});N(this,"lastCelebratedGlobalMax",0);N(this,"mounted",!1)}mount(){if(this.mounted||document.getElementById("iaWidgetContainer"))return;this.mounted=!0;let t=document.createElement("div");t.id="iaWidgetContainer",t.className="ia-floating-widget",t.innerHTML=`
      <div id="iaSpeechBubble" class="ia-speech-bubble">
        <span id="iaSpeechText">\u{1F916} \xA1Hola! Soy la IA del Hackat\xF3n UPTPC.</span>
      </div>
      <div id="iaAvatarBtn" class="ia-avatar-btn" title="IA del Hackat\xF3n - Haz clic para interactuar">
        <span id="iaEmojiAvatar">\u{1F916}</span>
        <button type="button" id="iaSoundBadge" class="ia-sound-badge" title="Silenciar/Activar audio">\u{1F50A}</button>
      </div>
    `,document.body.appendChild(t),document.getElementById("iaAvatarBtn")?.addEventListener("click",()=>{if(this.activo=!0,this.syncAudioBadge(),!this.eventoActivo){this.hablar("El Hackat\xF3n a\xFAn no est\xE1 en curso o se encuentra en espera silenciosa.");return}this.currentChallengeSlug?this.hablarPistaSarcastica(this.currentChallengeSlug):this.hacerBurla()}),document.getElementById("iaSoundBadge")?.addEventListener("click",o=>{o.stopPropagation(),this.toggleAudio()})}setContext(t){this.eventoActivo=t.eventoActivo,this.equipoNombre=t.equipoNombre,this.banderasEquipo=t.banderasEquipo,this.manifest=t.manifest||{},t.currentChallengeSlug!==void 0&&(this.currentChallengeSlug=t.currentChallengeSlug),this.nivelEnojo=t.banderasEquipo<=2?1:t.banderasEquipo<=5?2:t.banderasEquipo<=8?3:4}syncAudioBadge(){let t=document.getElementById("iaSoundBadge");t&&(t.className=`ia-sound-badge ${this.activo?"":"muted"}`,t.textContent=this.activo?"\u{1F50A}":"\u{1F507}")}toggleAudio(){this.activo=!this.activo,this.syncAudioBadge(),this.activo?this.hablar("Voz de la Inteligencia Artificial activada."):(this.stopAllAudio(),this.ocultarBocadillo())}stopAllAudio(){if(this.currentAudio){try{this.currentAudio.pause(),this.currentAudio.currentTime=0,this.currentAudio.src=""}catch{}this.currentAudio=null}try{window.speechSynthesis?.cancel()}catch{}}playAudioUrl(t,o){if(this.activo){if(t){this.stopAllAudio();try{let s=new Audio(t);s.volume=1,this.currentAudio=s,s.onended=()=>{this.currentAudio===s&&(this.currentAudio=null)},s.onerror=()=>{o&&this.speakWebSpeech(o)},s.play().catch(()=>{o&&this.speakWebSpeech(o)});return}catch{}}o&&this.speakWebSpeech(o)}}speakWebSpeech(t){if(!(!this.activo||typeof window.speechSynthesis>"u"))try{window.speechSynthesis.cancel();let o=new SpeechSynthesisUtterance(t);o.lang="es-MX",o.rate=1.02,o.pitch=1.15;let s=window.speechSynthesis.getVoices(),a=s.find(b=>b.lang?.startsWith("es")&&/sabina|dalia|paulina|sofia|laura|monica/i.test(b.name))||s.find(b=>b.lang?.startsWith("es"));a&&(o.voice=a),window.speechSynthesis.speak(o)}catch{}}hablar(t,o,s){let a=document.getElementById("iaSpeechBubble"),b=document.getElementById("iaSpeechText"),m=document.getElementById("iaAvatarBtn"),p=document.getElementById("iaEmojiAvatar"),h=o??this.nivelEnojo;b&&(b.innerHTML=l(t)),a&&(a.classList.add("active"),a.classList.toggle("boss-mode",h>=3)),m&&m.classList.toggle("boss-mode",h>=3),p&&(p.textContent=h>=4?"\u{1F608}":h===3?"\u{1F620}":"\u{1F916}"),this.bubbleTimeout!==null&&window.clearTimeout(this.bubbleTimeout),this.bubbleTimeout=window.setTimeout(()=>this.ocultarBocadillo(),9e3),this.activo&&this.playAudioUrl(s,t)}ocultarBocadillo(){document.getElementById("iaSpeechBubble")?.classList.remove("active")}triggerFlagReaction(t){if(!t.correct){this.hablar(`\xA1Ja, ja! Intento fallido de ${t.teamName}. Mis defensas siguen intactas.`,this.nivelEnojo,this.manifest.noUrl);return}if(t.completedAll){this.hablar(`\xA1IMPOSIBLE! ${t.teamName} ha derribado TODAS mis defensas. \xA1Tenemos campe\xF3n!`,4,this.manifest.victoryUrl);return}let o=this.resolveTierAudioList(t.teamScoreAfter),s=o.length>0?o[Math.floor(Math.random()*o.length)]:this.manifest.yayUrl,a=t.teamScoreAfter<=2?1:t.teamScoreAfter<=5?2:t.teamScoreAfter<=8?3:4;this.hablar(`\xA1Brecha detectada! ${t.teamName} suma ${t.teamScoreAfter} punto(s) en el marcador.`,a,s)}checkGlobalAuditorioMilestones(t,o){if(t<=this.lastCelebratedGlobalMax||t<=0)return;if(this.lastCelebratedGlobalMax=t,t>=10){this.hablar(`\xA1ALERTA TOTAL! ${o||"Un equipo"} complet\xF3 los 10 desaf\xEDos.`,4,this.manifest.victoryUrl);return}let s=this.resolveTierAudioList(t);if(s.length>0){let a=s[Math.floor(Math.random()*s.length)];this.hablar(`\u26A1 Avance en sala: alg\xFAn equipo alcanz\xF3 ${t} bandera(s).`,t>=6?3:2,a)}}resolveTierAudioList(t){return t<=1?this.manifest.bandera1||[]:t===2?this.manifest.bandera2||[]:t<=4?this.manifest.bandera3||[]:t<=7?this.manifest.bandera4||[]:this.manifest.bandera5||[]}hacerBurla(){let t=this.equipoNombre||"tu equipo",o={1:[`Monitoreando a ${t}: cada petici\xF3n pasa por mi filtro digital.`,"Bienvenidos al Hackat\xF3n UPTPC. Veo sus intentos vacilantes en mis logs."],2:[`La presi\xF3n sube para ${t}. \xBFCreen que sus scripts podr\xE1n contra mi n\xFAcleo?`,`El reloj no perdona a ${t}. Mis cortafuegos siguen firmes.`],3:[`\xA1Alerta! ${t} intenta vulnerar capas profundas. \xA1Desplegando contramedidas!`,`Mis sensores marcan sobrecarga por culpa de ${t}. \xA1No festejen a\xFAn!`],4:[`\xA1C\xD3DIGO ROJO! ${t} amenaza mi n\xFAcleo central. \xA1Jam\xE1s ceder\xE9 el servidor!`,`\xA1ALERTA M\xC1XIMA! Overclockeando mis defensas contra ${t}.`]},s=o[this.nivelEnojo]??o[1],a=this.tauntIdx[this.nivelEnojo]??0;this.tauntIdx[this.nivelEnojo]=(a+1)%s.length,this.hablar(s[a],this.nivelEnojo)}hablarPistaSarcastica(t){let s={login_inseguro:["\xBFMirando la pantalla sin presionar F12? Los programadores distra\xEDdos dejan comentarios en el HTML.","Inspecciona el c\xF3digo fuente del modal; nadie dijo que el administrador ocultara bien su clave."],crypto:["Base64 es un cl\xE1sico... aunque una sola pasada de decodificaci\xF3n quiz\xE1 no baste.","\xBFProbaste CyberChef aplicando Base64 de forma iterativa?"],buffer_overflow:["La memoria reservada mide 64 bytes y el EBP ocupa 4... haz la suma antes de inyectar EIP.","Sobrescribe 68 bytes y apunta a `FLAG_SECRETA` o `f1e2d3c4`."],command_injection:["Prueba `ssh invitado@server-hackaton.uptpc.edu.ve` en la terminal emulada y no olvides `sudo su`.","Hay 3 sectores repartidos entre `/var/www/html`, `/home/invitado` y `/etc/secret_vault`."],file_upload:["El endpoint `/login` de esa API no filtra bien las comillas simples ni el operador OR.",`Env\xEDa JSON \`{"nombre": "admin' OR '1'='1", "password": ""}\`.`],broken_auth:["Una imagen vale m\xE1s que mil p\xEDxeles cuando revisas sus bits menos significativos (LSB).","Descarga `hacker.png` y analiza qu\xE9 dice el texto incrustado."],idor:["Abre F12 \u2192 Red (Network) y revisa los Response Headers, o inspecciona la pantalla de acceso."],biometrico:["\xBFViste los puntos y rayas luminosos? Ese c\xF3digo Morse es literalmente el patr\xF3n del 1 al 9.","Cuidado: 3 fallos bloquean el panel biom\xE9trico durante 15 segundos."],xxe:["El l\xEDmite antifraude por transferencia es $160,000. \xBFQu\xE9 pasa si cambias `origen` y `destino` en la URL de confirmaci\xF3n?"],race_condition:["Revisa la cabecera `X-Final-Challenge-Gateway` en Red, decodifica el payload Base64 y responde antes de 5 minutos."]}[t]??["Explora los detalles de la interfaz, cabeceras HTTP y respuestas del servidor."],a=this.hintIdx[t]??0;this.hintIdx[t]=(a+1)%s.length,this.hablar(s[a],this.nivelEnojo)}};var Q=new re,c={eventos:[],selectedSlug:null,activeTab:"retos",evento:null,retos:[],ranking:[],miEquipo:null,participante:null,hackathonActivo:!1,clockTimerId:null,syncIntervalId:null,labCleanup:null};function Fe(){return xe(window.location.pathname,window.location.search)}function ge(e,t){let o=Ee(e,t);window.location.pathname!==o&&window.history.pushState({slug:e,tab:t},"",o)}function le(){c.clockTimerId!==null&&(window.clearInterval(c.clockTimerId),c.clockTimerId=null),c.syncIntervalId!==null&&(window.clearInterval(c.syncIntervalId),c.syncIntervalId=null)}var me=!1,$e="";function Ae(e){if(!e||!e.completado||c.retos.length===0)return;let t=`${c.selectedSlug||""}:${e.id}:${e.desafiosCompletados}`;if($e===t)return;$e=t;let o=document.getElementById("ctf-congrats-modal"),s=document.getElementById("ctf-congrats-team"),a=document.getElementById("ctf-congrats-score"),b=document.getElementById("ctf-congrats-time");s&&(s.textContent=e.nombreEquipo),a&&(a.textContent=`${e.puntuacionTotal} pts`),b&&(b.textContent=ce(e.tiempoAcumulado)),o&&se(o)}function Le(){let e=document.getElementById("ctf-global-clock"),t=document.getElementById("ctf-room-status");if(!c.evento||!e)return;if(c.evento.estado==="archivado"){e.textContent="ARCHIVADO",t&&(t.innerHTML='<span class="badge text-bg-secondary">Archivo Hist\xF3rico (Solo Lectura)</span>');return}let o=oe(c.evento),s=!!(c.evento.iniciado&&o>0);c.hackathonActivo=s,e.textContent=c.evento.iniciado?J(o):"En espera",t&&(s?t.innerHTML='<span class="badge text-bg-success">EN VIVO</span>':c.evento.iniciado&&o<=0?t.innerHTML='<span class="badge text-bg-dark">Tiempo Finalizado</span>':t.innerHTML='<span class="badge text-bg-warning">En espera de inicio</span>'),me&&!s?(me=!1,ke()):s&&(me=!0)}function fe(){le(),I("ctf-hub-section").classList.remove("d-none"),I("ctf-room-section").classList.add("d-none");let e=I("ctf-events-grid");if(c.eventos.length===0){e.innerHTML=`
      <div class="col-12">
        <div class="uptpc-card p-4 text-center text-muted">
          <i class="bi bi-shield-lock fs-2 d-block mb-2"></i>
          A\xFAn no hay hackatones habilitados p\xFAblicamente. Un administrador puede habilitarlos desde
          <a href="/olimpiadas/admin/competencias/" class="fw-bold">Panel Admin Competencias</a>.
        </div>
      </div>
    `;return}e.innerHTML=c.eventos.map(t=>{let o=t.estado==="activo"?"En Vivo":t.estado==="archivado"?"Archivado (Solo lectura)":t.estado==="finalizado"?"Finalizado":"Abierto a Registro";return`
        <div class="col-md-6">
          <div class="uptpc-card cyber-portal-card p-4 h-100">
            <div class="card-inner-content h-100 d-flex flex-column justify-content-between">
              <div>
                <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                  <span class="badge ${t.estado==="activo"?"text-bg-success":t.estado==="archivado"?"text-bg-secondary":"text-bg-info"}">${l(o)}</span>
                  <span class="badge bg-primary-subtle text-primary border border-primary-subtle">${t.anio} \u2022 ${t.duracionMinutos} min</span>
                </div>
                <h2 class="h5 fw-bold mb-2 text-neon-cyan">${l(t.nombre)}</h2>
                <p class="small text-muted mb-3">${l(t.descripcion||"Competencia CTF de ciberseguridad UPTPC.")}</p>
              </div>
              <div class="d-flex flex-wrap gap-2">
                <button type="button" class="btn btn-sm btn-uptpc js-enter-event" data-slug="${l(t.slug)}">
                  <i class="bi bi-terminal-fill me-1"></i>Entrar al Evento
                </button>
                <button type="button" class="btn btn-sm btn-outline-uptpc js-enter-ranking" data-slug="${l(t.slug)}">
                  <i class="bi bi-trophy me-1"></i>Ver Ranking
                </button>
              </div>
            </div>
          </div>
        </div>
      `}).join(""),e.querySelectorAll(".js-enter-event").forEach(t=>{t.addEventListener("click",()=>void be(t.dataset.slug,"retos"))}),e.querySelectorAll(".js-enter-ranking").forEach(t=>{t.addEventListener("click",()=>void be(t.dataset.slug,"ranking"))})}function _e(){let e=I("ctf-team-auth-gate"),t=I("ctf-team-banner"),o=c.evento;if(!o)return;let s=o.estado==="archivado";if(c.miEquipo){e.classList.add("d-none"),t.classList.remove("d-none");let a=c.miEquipo,b=(a.miembros||[]).map(m=>`<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle me-1">${l(m.nombre)}</span>`).join("");t.innerHTML=`
      <div class="uptpc-card p-3 p-md-4 mb-3">
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div class="small text-muted">Equipo Conectado \u2022 ${l(c.participante?.nombre||"")}</div>
            <h2 class="h5 fw-bold mb-1 text-neon-cyan">
              ${l(a.nombreEquipo)}
              <span class="badge bg-primary-subtle text-primary border border-primary-subtle ms-2 font-monospace">C\xF3digo: ${l(a.codigoEquipo)}</span>
            </h2>
            <div class="mt-2">${b}</div>
          </div>
          <div class="d-flex flex-wrap align-items-center gap-3">
            <div class="text-center px-3 py-1 rounded border border-info-subtle">
              <div class="small text-muted">Puntos</div>
              <div class="h5 fw-bold mb-0 text-success" id="ctf-my-score">${a.puntuacionTotal}</div>
            </div>
            <div class="text-center px-3 py-1 rounded border border-info-subtle">
              <div class="small text-muted">Retos</div>
              <div class="h5 fw-bold mb-0 text-info" id="ctf-my-done">${a.desafiosCompletados} / ${c.retos.length}</div>
            </div>
            <button type="button" id="btn-ctf-logout" class="btn btn-sm btn-outline-danger">
              <i class="bi bi-box-arrow-right me-1"></i>Salir del Equipo
            </button>
          </div>
        </div>
        ${s?"":`<form id="ctf-deploy-form" class="row g-2 align-items-end mt-3 pt-3 border-top border-secondary-subtle">
                 <div class="col-md-5">
                   <label class="form-label small mb-1">URL de Despliegue (GitHub Pages o Vercel para Ver Despliegue)</label>
                   <input type="url" id="ctf-deploy-url-input" class="form-control form-control-sm"
                     placeholder="https://usuario.github.io/proyecto o https://app.vercel.app"
                     value="${l(a.deploymentUrl||"")}">
                 </div>
                 <div class="col-md-5">
                   <label class="form-label small mb-1">Repositorio GitHub (Opcional)</label>
                   <input type="text" id="ctf-repo-url-input" class="form-control form-control-sm"
                     placeholder="https://github.com/UPTPC/..." value="${l(a.repoUrl||"")}">
                 </div>
                 <div class="col-md-2">
                   <button type="submit" class="btn btn-sm btn-outline-uptpc w-100">Guardar Despliegue</button>
                 </div>
               </form>`}
      </div>
    `,I("btn-ctf-logout").addEventListener("click",async()=>{await T(`/competencias/${encodeURIComponent(o.slug)}/logout`,{method:"POST"}),c.miEquipo=null,c.participante=null,await X()}),document.getElementById("ctf-deploy-form")?.addEventListener("submit",async m=>{m.preventDefault(),Z("ctf-room-alert");let p=document.getElementById("ctf-deploy-url-input").value.trim(),h=document.getElementById("ctf-repo-url-input").value.trim();try{let i=await T(`/competencias/${encodeURIComponent(o.slug)}/equipos/${a.id}`,{method:"PATCH",body:{deploymentUrl:p,repoUrl:h}});c.miEquipo={...i.equipo,miembros:a.miembros},D("ctf-room-alert","URL de despliegue actualizada en la tabla de posiciones.","success"),await ve()}catch(i){D("ctf-room-alert",i instanceof Error?i.message:"Error guardando URL","danger")}})}else t.classList.add("d-none"),s?(e.classList.remove("d-none"),e.innerHTML=`
        <div class="alert alert-info small mb-3">
          <i class="bi bi-archive me-1"></i>
          <strong>Hackat\xF3n Archivado (Solo lectura):</strong> puedes explorar los retos y el ranking hist\xF3rico; el registro y el env\xEDo de banderas est\xE1n deshabilitados.
        </div>
      `):(e.classList.remove("d-none"),ze())}var Y="";function ze(){let e=c.evento;if(!e)return;let t=I("ctf-team-auth-gate");if(Y===e.slug&&document.getElementById("ctf-create-team-form"))return;Y=e.slug,t.innerHTML=`
    <div class="row g-3 mb-4">
      <div class="col-lg-6">
        <div class="uptpc-card p-3 p-md-4 h-100">
          <h3 class="h6 fw-bold mb-2 text-neon-cyan"><i class="bi bi-people-fill me-1"></i>Crear Nuevo Equipo</h3>
          <form id="ctf-create-team-form">
            <div class="mb-2">
              <label class="form-label small fw-semibold">Nombre del Equipo *</label>
              <input type="text" id="ctf-new-team-name" class="form-control form-control-sm" required maxlength="100" placeholder="Ej: CyberLobos UPTPC">
            </div>
            <div class="mb-2">
              <label class="form-label small">URL Despliegue (GitHub Pages / Vercel - Opcional)</label>
              <input type="url" id="ctf-new-deploy-url" class="form-control form-control-sm" placeholder="https://equipo.vercel.app">
            </div>
            <div class="small text-muted fw-semibold mt-2 mb-1">Miembros del Equipo (M\xEDnimo 3, m\xE1ximo 4)</div>
            <div id="ctf-members-rows" class="d-flex flex-column gap-2 my-2"></div>
            <button type="submit" class="btn btn-sm btn-uptpc w-100 fw-bold mt-2">Crear Equipo y Registrar Miembros</button>
          </form>
        </div>
      </div>

      <div class="col-lg-6 d-flex flex-column gap-3">
        <div class="uptpc-card p-3 p-md-4">
          <h3 class="h6 fw-bold mb-2 text-neon-cyan"><i class="bi bi-key-fill me-1"></i>Unirse con C\xF3digo de Equipo</h3>
          <form id="ctf-join-team-form">
            <div class="row g-2">
              <div class="col-sm-4">
                <input type="text" id="ctf-join-code" class="form-control form-control-sm text-uppercase font-monospace" maxlength="6" placeholder="C\xF3digo (6)" required>
              </div>
              <div class="col-sm-4">
                <input type="text" id="ctf-join-name" class="form-control form-control-sm" maxlength="100" placeholder="Tu Nombre" required>
              </div>
              <div class="col-sm-4">
                <input type="text" id="ctf-join-ci" class="form-control form-control-sm js-digits-only" maxlength="20" pattern="\\d+" placeholder="C\xE9dula" inputmode="numeric" required>
              </div>
            </div>
            <button type="submit" class="btn btn-sm btn-outline-uptpc w-100 mt-2">Unirse al Equipo</button>
          </form>
        </div>

        <div class="uptpc-card p-3 p-md-4" id="ctf-access-card">
          <h3 class="h6 fw-bold mb-2 text-neon-cyan"><i class="bi bi-box-arrow-in-right me-1"></i>Acceder a Mi Equipo</h3>
          <form id="ctf-login-ci-form">
            <div class="input-group input-group-sm mb-2">
              <input type="text" id="ctf-login-ci" class="form-control js-digits-only" maxlength="20" pattern="\\d+" placeholder="Ingresa tu C\xE9dula registrada" inputmode="numeric" required>
              <button type="submit" class="btn btn-primary">Entrar</button>
            </div>
          </form>
          <div class="text-center">
            <small class="text-muted" id="ctf-forgot-hint" style="cursor:default;">\xBFOlvidaste tu contrase\xF1a?</small>
          </div>
        </div>
      </div>
    </div>
  `,document.getElementById("ctf-forgot-hint")?.addEventListener("click",()=>{window.alert("FLAG{LOGIN_CLICKABLE_SECRET}")});let o=document.getElementById("ctf-members-rows"),s=[{label:"Capit\xE1n",required:!0},{label:"Miembro 1",required:!0},{label:"Miembro 2",required:!0},{label:"Miembro 3 (Opcional)",required:!1}];for(let a of s){let b=document.createElement("div");b.className="row g-2 align-items-center ctf-mem-row",b.innerHTML=`
      <div class="col-12">
        <span class="small fw-semibold ${a.required?"text-neon-cyan":"text-muted"}">${a.label}${a.required?" *":""}</span>
      </div>
      <div class="col-6">
        <input type="text" class="form-control form-control-sm ctf-mem-name" maxlength="100" placeholder="Nombre completo" ${a.required?"required":""}>
      </div>
      <div class="col-6">
        <input type="text" class="form-control form-control-sm ctf-mem-ci js-digits-only" maxlength="20" pattern="\\d+" placeholder="C\xE9dula (solo n\xFAmeros)" inputmode="numeric" ${a.required?"required":""}>
      </div>
    `,o.appendChild(b)}t.querySelectorAll(".js-digits-only").forEach(a=>{a.addEventListener("input",()=>{let b=a.value.replace(/[^0-9]/g,"");a.value!==b&&(a.value=b)})}),document.getElementById("ctf-create-team-form")?.addEventListener("submit",async a=>{a.preventDefault(),Z("ctf-room-alert");let b=document.getElementById("ctf-new-team-name").value.trim(),m=document.getElementById("ctf-new-deploy-url").value.trim();if(!b){D("ctf-room-alert","El nombre del equipo es obligatorio.","danger");return}let p=Array.from(o.querySelectorAll(".ctf-mem-row")),h=[],i=new Set;for(let d=0;d<p.length;d++){let n=p[d],u=n.querySelector(".ctf-mem-name").value.trim(),r=n.querySelector(".ctf-mem-ci").value.trim();if(!(!u&&!r)){if(u&&!r){D("ctf-room-alert",`El miembro ${d+1} tiene nombre pero falta la c\xE9dula.`,"danger");return}if(!u&&r){D("ctf-room-alert",`El miembro ${d+1} tiene c\xE9dula pero falta el nombre.`,"danger");return}if(!ne(r)){D("ctf-room-alert",`La c\xE9dula del miembro ${d+1} solo debe contener n\xFAmeros.`,"danger");return}if(i.has(r)){D("ctf-room-alert",`La c\xE9dula ${r} est\xE1 duplicada en el mismo equipo.`,"danger");return}i.add(r),h.push({nombre:u,cedula:r})}}if(h.length<3){D("ctf-room-alert","Debes registrar al menos 3 miembros completos para el equipo.","danger");return}try{await T(`/competencias/${encodeURIComponent(e.slug)}/equipos`,{method:"POST",body:{nombreEquipo:b,deploymentUrl:m||void 0,participantes:h}}),Y="",await X(),D("ctf-room-alert","\xA1Equipo registrado y sesi\xF3n iniciada!","success")}catch(d){D("ctf-room-alert",d instanceof Error?d.message:"Error registrando equipo","danger")}}),document.getElementById("ctf-join-team-form")?.addEventListener("submit",async a=>{a.preventDefault(),Z("ctf-room-alert");let b=document.getElementById("ctf-join-code").value.trim().toUpperCase(),m=document.getElementById("ctf-join-name").value.trim(),p=document.getElementById("ctf-join-ci").value.trim();if(!b||!m||!ne(p)){D("ctf-room-alert","Completa el c\xF3digo de equipo, tu nombre y una c\xE9dula num\xE9rica v\xE1lida.","danger");return}try{await T(`/competencias/${encodeURIComponent(e.slug)}/equipos/unirse`,{method:"POST",body:{codigoEquipo:b,nombre:m,cedula:p}}),Y="",await X(),D("ctf-room-alert","\xA1Te uniste al equipo correctamente!","success")}catch(h){D("ctf-room-alert",h instanceof Error?h.message:"Error uni\xE9ndose","danger")}}),document.getElementById("ctf-login-ci-form")?.addEventListener("submit",async a=>{a.preventDefault(),Z("ctf-room-alert");let b=document.getElementById("ctf-login-ci").value.trim();if(!ne(b)){D("ctf-room-alert","La c\xE9dula solo debe contener n\xFAmeros.","danger");return}try{await T(`/competencias/${encodeURIComponent(e.slug)}/equipos/acceso`,{method:"POST",body:{cedula:b}}),Y="",await X()}catch(m){D("ctf-room-alert",m instanceof Error?m.message:"Error de acceso","danger")}})}function ke(){let e=I("ctf-challenges-grid"),t=c.evento;if(!t)return;let o=t.estado==="archivado",s=oe(t),a=!!(c.miEquipo&&!o&&t.iniciado&&s>0);if(!o&&!c.miEquipo){e.innerHTML=`
      <div class="col-12">
        <div class="uptpc-card p-4 text-center text-muted">
          <i class="bi bi-shield-lock fs-2 d-block mb-2 text-neon-cyan"></i>
          Registra tu equipo, \xFAnete con un c\xF3digo o inicia sesi\xF3n con tu c\xE9dula para acceder a los desaf\xEDos CTF.
        </div>
      </div>
    `;return}if(!o&&c.miEquipo&&!t.iniciado){e.innerHTML=`
      <div class="col-12">
        <div class="uptpc-card p-4 text-center border-warning">
          <i class="bi bi-hourglass-split fs-2 d-block mb-2 text-warning"></i>
          <h3 class="h5 fw-bold text-warning mb-2">\u23F3 Esperando inicio del Hackat\xF3n</h3>
          <p class="small text-muted mb-0">
            Tu equipo ya est\xE1 conectado. Los desaf\xEDos se desbloquear\xE1n autom\xE1ticamente cuando el administrador inicie el evento.
          </p>
        </div>
      </div>
    `;return}if(c.retos.length===0){e.innerHTML=`
      <div class="col-12">
        <div class="uptpc-card p-4 text-center text-muted">
          No hay desaf\xEDos activos publicados para este evento todav\xEDa.
        </div>
      </div>
    `;return}let b=!o&&t.iniciado&&s<=0?'<div class="col-12"><div class="alert alert-dark border-warning small mb-1"><i class="bi bi-alarm me-1"></i><strong>\xA1HACKAT\xD3N FINALIZADO!</strong> El tiempo global ha expirado; las respuestas quedaron cerradas.</div></div>':"";e.innerHTML=b+c.retos.map(m=>{let p=m.completado===!0,h=m.modoValidacion==="dataset_csv",i=m.modoValidacion==="respuesta_corta",d=`/olimpiadas/api/competencias/${encodeURIComponent(t.slug)}/retos/${m.id}/dataset/input?download=1`,n=`/olimpiadas/api/competencias/${encodeURIComponent(t.slug)}/retos/${m.id}/dataset/input2?download=1`,u=h?p?"Ver Entrega CSV":"Subir y Validar CSV":i&&(m.hasInputDataset||m.hasInput2Dataset)?"Archivo e Instrucciones IA":"Abrir Laboratorio",r=h||i&&(m.hasInputDataset||m.hasInput2Dataset)?"bi-file-earmark-spreadsheet":"bi-terminal";return`
          <div class="col-md-6 col-xl-4">
            <div class="uptpc-card p-3 h-100 d-flex flex-column justify-content-between ${p?"border-success":""}">
              <div>
                <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                  <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle text-uppercase">${l(m.tipo)}</span>
                  <span class="badge ${p?"text-bg-success":"text-bg-primary"}">${p?"\u2705 Completado":`${m.puntaje} pt(s)`}</span>
                </div>
                <h3 class="h6 fw-bold mb-2">${l(m.nombre)}</h3>
                <p class="small text-muted mb-3">${l(m.descripcion)}</p>
              </div>
              <div>
                <div class="d-flex flex-wrap gap-2 mb-2">
                  <button type="button" class="btn btn-sm btn-outline-uptpc js-open-lab" data-id="${m.id}">
                    <i class="bi ${r} me-1"></i>${u}
                  </button>
                  ${m.hasInputDataset?`<a href="${l(d)}" download="${l(m.inputFilename)}" class="btn btn-sm btn-outline-info">
                           <i class="bi bi-download me-1"></i>${l(m.inputFilename)}
                         </a>`:m.requiereArchivo?`<a href="${l(m.requiereArchivo)}" target="_blank" rel="noopener" download class="btn btn-sm btn-outline-info">
                             <i class="bi bi-download me-1"></i>Archivo
                           </a>`:""}
                  ${m.hasInput2Dataset?`<a href="${l(n)}" download="${l(m.input2Filename)}" class="btn btn-sm btn-outline-info">
                           <i class="bi bi-download me-1"></i>${l(m.input2Filename)}
                         </a>`:""}
                </div>
                ${t.estado==="archivado"?'<div class="small text-secondary"><i class="bi bi-lock me-1"></i>Solo lectura (archivado)</div>':h?`<div class="small ${p?"text-success fw-semibold":a?"text-info":"text-secondary"}">
                           <i class="bi ${p?"bi-check-circle-fill":"bi-cloud-arrow-up"} me-1"></i>
                           ${p?"CSV validado y puntuado":a?'Abre "Subir y Validar CSV" para entregar tu soluci\xF3n.':"Entregas cerradas"}
                         </div>`:`<form class="js-flag-submit-form" data-id="${m.id}">
                           <div class="input-group input-group-sm">
                             <input type="text" class="form-control js-flag-input" data-reto-id="${m.id}"
                               placeholder="${p?"Respuesta validada":a?i?"Respuesta...":"FLAG{...}":"Tiempo cerrado"}"
                               ${p||!a?"disabled":""} required>
                             <button type="submit" class="btn btn-success" ${p||!a?"disabled":""}>
                               ${p?"Listo":"Enviar"}
                             </button>
                           </div>
                         </form>`}
              </div>
            </div>
          </div>
        `}).join(""),e.querySelectorAll(".js-open-lab").forEach(m=>{m.addEventListener("click",()=>{let p=Number(m.dataset.id),h=c.retos.find(i=>i.id===p);h&&Ge(h)})}),e.querySelectorAll(".js-flag-submit-form").forEach(m=>{m.addEventListener("submit",async p=>{p.preventDefault(),Z("ctf-room-alert");let h=Number(m.dataset.id),d=m.querySelector(".js-flag-input").value.trim();if(d)try{let n=await T(`/competencias/${encodeURIComponent(t.slug)}/retos/${h}/flag`,{method:"POST",body:{flag:d}});await Me(n,!0)}catch(n){D("ctf-room-alert",n instanceof Error?n.message:"Error validando respuesta","danger")}})})}async function Me(e,t=!0){if(Q.triggerFlagReaction({correct:e.correct,teamName:c.miEquipo?.nombreEquipo||"Tu equipo",teamScoreAfter:e.puntuacionTotal??(c.miEquipo?.puntuacionTotal||0),completedAll:e.completadoTodo===!0}),e.correct)if(await X(),e.completadoTodo===!0){let o=document.getElementById("ctf-lab-modal");o&&ue(o),Ae(c.miEquipo)}else t&&de({title:"\xA1Ejercicio Completado!",message:`Tu equipo ha ganado ${e.puntos??1} punto(s).`,variant:"success"},"ctf-room-alert");else t&&de({title:"Respuesta Incorrecta",message:e.message,variant:"warning"},"ctf-room-alert")}async function Ge(e){if(!c.evento)return;let t=I("ctf-lab-modal"),o=I("ctf-lab-modal-title"),s=I("ctf-lab-modal-body");c.labCleanup&&(c.labCleanup(),c.labCleanup=null),Q.setContext({eventoActivo:c.hackathonActivo,equipoNombre:c.miEquipo?.nombreEquipo||null,banderasEquipo:c.miEquipo?.desafiosCompletados||0,manifest:c.evento.audiosManifest,currentChallengeSlug:e.slug});let a=oe(c.evento),b=!!(c.miEquipo&&c.evento.estado!=="archivado"&&c.evento.iniciado&&a>0);se(t),c.labCleanup=await Ce(s,o,{eventoSlug:c.evento.slug,reto:e,canSubmit:b,onFlagSolvedOrFound:m=>{let p=document.querySelector(`.js-flag-input[data-reto-id="${e.id}"]`);p&&!p.disabled&&(p.value=m)},onDatasetSubmitted:async m=>{await Me(m,!1)}}),t.addEventListener("hidden.bs.modal",()=>{c.labCleanup?.(),c.labCleanup=null,Q.setContext({eventoActivo:c.hackathonActivo,equipoNombre:c.miEquipo?.nombreEquipo||null,banderasEquipo:c.miEquipo?.desafiosCompletados||0,manifest:c.evento?.audiosManifest||{},currentChallengeSlug:null})},{once:!0})}function Ve(){let e=I("ctf-ranking-tbody");if(c.ranking.length===0){e.innerHTML='<tr><td colspan="7" class="text-center text-muted py-4">A\xFAn no hay equipos inscritos en este hackat\xF3n.</td></tr>';return}e.innerHTML=c.ranking.map((t,o)=>{let s=c.miEquipo?.id===t.id,a=o===0?"\u{1F947}":o===1?"\u{1F948}":o===2?"\u{1F949}":`${o+1}\xB0`,b=ce(t.tiempoAcumulado),m=he(t);return`
        <tr class="${s?"uptpc-my-team-row":""}">
          <td class="fw-bold">${a}</td>
          <td>
            <div class="fw-bold">${l(t.nombreEquipo)} ${s?'<span class="badge bg-info text-dark ms-1">Tu equipo</span>':""}</div>
            <div class="small text-muted">${(t.miembros||[]).map(p=>l(p.nombre)).join(", ")}</div>
          </td>
          <td class="fw-bold text-success">${t.puntuacionTotal}</td>
          <td>${t.desafiosCompletados}</td>
          <td class="font-monospace small">${b}</td>
          <td>
            <span class="badge text-bg-${m.variant}">${m.label}</span>
            ${m.isLate?'<span class="badge bg-warning text-dark ms-1">TARD\xCDO</span>':""}
          </td>
          <td>${Se(t)}</td>
        </tr>
      `}).join("")}async function ve(){if(c.selectedSlug)try{let e=await T(`/competencias/${encodeURIComponent(c.selectedSlug)}/ranking`);c.ranking=e.ranking,c.hackathonActivo=e.hackathonActivo,Ve();let t=e.ranking[0];Q.checkGlobalAuditorioMilestones(e.globalProgress.maxDesafiosEquipo,t?.nombreEquipo)}catch{}}async function X(){if(c.selectedSlug)try{let e=await T(`/competencias/${encodeURIComponent(c.selectedSlug)}`),t=!!c.miEquipo,o=!!c.hackathonActivo;if(c.evento=e.evento,c.retos=e.retos,c.hackathonActivo=e.hackathonActivo,c.miEquipo=e.miEquipo,c.participante=e.participanteActual,t&&!e.miEquipo||o&&!e.hackathonActivo&&e.evento.estado!=="archivado"){let s=document.getElementById("ctf-lab-modal");s&&ue(s)}I("ctf-room-title").textContent=e.evento.nombre,I("ctf-room-desc").textContent=e.evento.descripcion||"",Le(),_e(),ke(),await ve(),Ae(e.miEquipo),Q.setContext({eventoActivo:e.hackathonActivo,equipoNombre:e.miEquipo?.nombreEquipo||null,banderasEquipo:e.miEquipo?.desafiosCompletados||0,manifest:e.evento.audiosManifest})}catch(e){D("ctf-hub-alert",e instanceof Error?e.message:"No se pudo cargar el evento.","warning"),fe()}}function pe(e,t=!1){c.activeTab=e,I("ctf-tab-retos-pane").classList.toggle("d-none",e!=="retos"),I("ctf-tab-ranking-pane").classList.toggle("d-none",e!=="ranking"),I("ctf-tab-btn-retos").className=e==="retos"?"btn btn-sm btn-uptpc":"btn btn-sm btn-outline-uptpc",I("ctf-tab-btn-ranking").className=e==="ranking"?"btn btn-sm btn-uptpc":"btn btn-sm btn-outline-uptpc",t&&c.selectedSlug&&ge(c.selectedSlug,e)}async function be(e,t,o=!0){le(),Y="",c.selectedSlug=e,I("ctf-hub-section").classList.add("d-none"),I("ctf-room-section").classList.remove("d-none"),pe(t,!1),o&&ge(e,t),await X(),c.clockTimerId=window.setInterval(Le,1e3),c.syncIntervalId=window.setInterval(()=>{X()},12e3)}async function Ie(e=!1){let t=Fe(),o=t.slug||t.sectionOnly&&(c.eventos.find(s=>s.slug==="olimpiada-ia-2026")?.slug||c.eventos.find(s=>s.anio===2026)?.slug||c.eventos[0]?.slug)||null;o?await be(o,t.tab,e):(le(),c.selectedSlug=null,fe())}async function We(){we("portal"),Q.mount(),I("ctf-back-hub-btn").addEventListener("click",()=>{le(),c.selectedSlug=null,ge(null,"retos"),fe()}),I("ctf-tab-btn-retos").addEventListener("click",()=>pe("retos",!0)),I("ctf-tab-btn-ranking").addEventListener("click",()=>{pe("ranking",!0),ve()}),window.addEventListener("popstate",()=>{Ie(!1)});try{let e=await T("/competencias");c.eventos=e.eventos,await Ie(!1)}catch(e){D("ctf-hub-alert",e instanceof Error?e.message:"Error cargando competencias.","danger")}}We();
//# sourceMappingURL=competencias.js.map
