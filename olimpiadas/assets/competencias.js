var Ie=Object.defineProperty;var Le=(t,e,o)=>e in t?Ie(t,e,{enumerable:!0,configurable:!0,writable:!0,value:o}):t[e]=o;var O=(t,e,o)=>Le(t,typeof e!="symbol"?e+"":e,o);var Ae=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],Fe=Ae[0];function te(t){return/^\d{1,20}$/.test(String(t||"").trim())}function ke(t){if(!t)return null;let e=String(t).trim();if(!e)return null;let o=!/[zZ]|[+-]\d{2}:?\d{2}$/.test(e)&&/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/.test(e)?`${e.replace(/\s+/,"T")}Z`:e,r=Date.parse(o);return Number.isFinite(r)?r:null}function ne(t,e=Date.now()){let o=Math.max(0,Math.round((t.duracionMinutos||80)*60));if(!t.iniciado||!t.tiempoInicioGlobal)return o;let r=ke(t.tiempoInicioGlobal);if(r===null)return o;let a=Math.max(0,Math.floor((e-r)/1e3));return Math.max(0,o-a)}function J(t){let e=Math.max(0,Math.floor(t)),o=Math.floor(e/60),r=e%60;return`${String(o).padStart(2,"0")}:${String(r).padStart(2,"0")}`}function ie(t){let e=Number(t??0);return!Number.isFinite(e)||e<=0?"--:--":J(e)}function be(t){return t.completado?{label:"FINALIZADO",variant:"success",isLate:!!t.inicioTardio}:t.estado===1?{label:"COMPITIENDO",variant:"info",isLate:!!t.inicioTardio}:{label:"EN ESPERA",variant:"secondary",isLate:!!t.inicioTardio}}function ge(t){switch(t){case"github-pages":return"GitHub Pages";case"vercel":return"Vercel";case"other":return"Web P\xFAblica";default:return"Sin despliegue"}}var Se="/olimpiadas/api",oe=class extends Error{constructor(o,r){super(r);O(this,"status");this.status=o}};async function C(t,e={}){let o=await fetch(`${Se}${t}`,{method:e.method??"GET",credentials:"same-origin",headers:e.body!==void 0?{"Content-Type":"application/json"}:void 0,body:e.body!==void 0?JSON.stringify(e.body):void 0}),r;try{r=await o.json()}catch{throw new oe(o.status,`Respuesta inv\xE1lida del servidor (HTTP ${o.status}).`)}if(!o.ok||!r.ok){let a=r.ok?`Error HTTP ${o.status}`:r.error;throw new oe(o.status,a)}return r.data}function l(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function L(t){let e=document.getElementById(t);if(!e)throw new Error(`Elemento #${t} no encontrado en el DOM.`);return e}function D(t,e,o="info"){let r=document.getElementById(t);r&&(r.innerHTML=`
    <div class="alert alert-${o} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${l(e)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}function Z(t){let e=document.getElementById(t);e&&(e.innerHTML="")}var Me={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function Pe(){let t=document.getElementById("uptpc-feedback-modal");return t||(t=document.createElement("div"),t.id="uptpc-feedback-modal",t.className="modal fade",t.tabIndex=-1,t.setAttribute("aria-hidden","true"),t.innerHTML=`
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
  `,document.body.appendChild(t),t)}function re(t,e){let o=t.variant??"info";e&&D(e,t.message,o);let r=Me[o],a=Pe(),p=L("uptpc-fb-header"),d=L("uptpc-fb-close-x"),b=L("uptpc-fb-title"),h=L("uptpc-fb-icon"),s=L("uptpc-fb-message"),u=L("uptpc-fb-details"),n=L("uptpc-fb-ok");p.className=`modal-header ${r.headerCls}`,p.style.background=o==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",d.className=o==="warning"?"btn-close":"btn-close btn-close-white",b.textContent=t.title??r.defaultTitle,h.className=`bi ${r.iconCls}`,s.textContent=t.message,n.className=`btn btn-sm px-4 ${r.btnCls}`,t.details&&t.details.length>0?(u.classList.remove("d-none"),u.innerHTML=t.details.map(c=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${l(c.label)}:</span>
             <span class="fw-semibold text-end">${l(c.value)}</span>
           </div>`).join("")):(u.classList.add("d-none"),u.innerHTML=""),ae(a)}function ae(t){window.bootstrap?.Modal?.getOrCreateInstance(t).show()}function le(t){window.bootstrap?.Modal?.getOrCreateInstance(t).hide()}function fe(t){let e=document.getElementById("uptpc-header");e&&(e.className="uptpc-header",e.innerHTML=`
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
    `)}function Re(t,e=!0){let o=t.replace(/^\uFEFF/,"").split(/\r?\n/).filter(d=>d.trim().length>0).slice(0,5),r=e?[",",";","	"]:[","];if(r.length===1)return",";let a=",",p=-1;for(let d of r){let h=o.map(n=>{let c=!1,i=0;for(let T=0;T<n.length;T++){let $=n[T];$==='"'?c&&n[T+1]==='"'?T++:c=!c:$===d&&!c&&i++}return i}).filter(n=>n>0);if(h.length===0)continue;let u=(h.every(n=>n===h[0])?1e3:0)+h.reduce((n,c)=>n+c,0);u>p&&(p=u,a=d)}return a}function ve(t,e){let o=String(t??"").replace(/^\uFEFF/,"").replace(/\r\n/g,`
`).replace(/\r/g,`
`);if(!o.trim())return{delimiter:",",rows:[]};let r=Re(o,e?.acceptSemicolon!==!1),a=[],p=[],d="",b=!1;for(let h=0;h<o.length;h++){let s=o[h];if(b){s==='"'?o[h+1]==='"'?(d+='"',h++):b=!1:d+=s;continue}s==='"'?b=!0:s===r?(p.push(d),d=""):s===`
`?(p.push(d),p.some(u=>u.trim()!=="")&&a.push(p),p=[],d=""):d+=s}return p.push(d),p.some(h=>h.trim()!=="")&&a.push(p),{delimiter:r,rows:a}}function Be(t){try{console.log(`%c\u{1F3AF} [${t}] \xBFAbriendo DevTools? Aqu\xED no est\xE1 la bandera en texto claro... o quiz\xE1 revisa Network/Elements \u{1F609}`,"color:#38bdf8;background:#090d16;padding:6px 10px;border:1px solid #38bdf8;font-family:monospace;")}catch{}}async function he(t,e,o){let{eventoSlug:r,reto:a}=o;e.textContent=a.nombre,Be(a.nombre);let p=[],d=s=>p.push(s),b=`/competencias/${encodeURIComponent(r)}/lab`,h=a.slug.toLowerCase();if(a.modoValidacion==="dataset_csv"||a.modoValidacion==="respuesta_corta"&&(a.hasInputDataset||a.hasInput2Dataset)){let s=o.canSubmit!==!1&&!a.completado,u=`/olimpiadas/api/competencias/${encodeURIComponent(r)}/retos/${a.id}/dataset/input`,n=`/olimpiadas/api/competencias/${encodeURIComponent(r)}/retos/${a.id}/dataset/input2`,c=g=>/\.(png|jpg|jpeg|webp)$/i.test(g),i=a.validationRules||{},T=i.acceptSemicolon!==!1?"Coma (,) o Punto y coma (;)":"Solo coma (,)",$=i.strictOrder!==!1?"Orden exacto requerido":"Orden libre";t.innerHTML=`
      <div class="p-3 rounded bg-dark text-light border border-info">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <span class="badge bg-info text-dark">\u{1F916} Estaci\xF3n IA \u2022 Resoluci\xF3n con Datos</span>
          <span class="badge ${a.completado?"text-bg-success":"text-bg-primary"}">${a.completado?"\u2705 Completado":`${a.puntaje} pt(s)`}</span>
        </div>
        <p class="small mb-3">${l(a.descripcion)}</p>

        <div class="p-2 rounded bg-black border border-secondary-subtle mb-3">
          <div class="small fw-bold text-info mb-2">Paso 1 \u2014 Descarga los archivos del reto y ap\xF3yate en tu herramienta de IA</div>
          ${a.hasInputDataset&&c(a.inputFilename)?`<div class="text-center mb-2">
                   <img src="${l(u)}" alt="${l(a.inputFilename)}" class="img-fluid rounded border border-info" style="max-height:360px;">
                 </div>`:""}
          ${a.hasInput2Dataset&&c(a.input2Filename)?`<div class="text-center mb-2">
                   <img src="${l(n)}" alt="${l(a.input2Filename)}" class="img-fluid rounded border border-info" style="max-height:360px;">
                 </div>`:""}
          <div class="d-flex flex-wrap gap-2 align-items-center">
            ${a.hasInputDataset?`<a href="${l(u)}?download=1" download="${l(a.inputFilename)}" class="btn btn-sm btn-outline-info">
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
            Reglas de validaci\xF3n: <strong>${T}</strong> \u2022 <strong>${$}</strong> \u2022 Encabezados autom\xE1ticos.
          </div>
        </div>

        ${a.pistas.length>0?`<details class="small border border-warning-subtle rounded p-2 bg-black mb-3">
                 <summary class="text-warning fw-bold" style="cursor:pointer;">\u{1F4A1} Pistas (${a.pistas.length})</summary>
                 <ul class="mt-2 mb-0 ps-3 text-warning-emphasis">${a.pistas.map(g=>`<li class="text-light">${l(g)}</li>`).join("")}</ul>
               </details>`:""}

        ${a.modoValidacion==="dataset_csv"?`<form id="lab-ia-csv-form" class="p-2 rounded bg-black border border-success-subtle">
                 <div class="small fw-bold text-success mb-2">Paso 2 \u2014 Sube o pega el archivo CSV generado</div>
                 <div class="mb-2">
                   <input type="file" id="lab-ia-csv-file" accept=".csv,.txt,text/csv" class="form-control form-control-sm bg-dark text-light border-secondary" ${s?"":"disabled"}>
                 </div>
                 <div class="mb-2">
                   <textarea id="lab-ia-csv-text" rows="6" class="form-control form-control-sm font-monospace bg-dark text-info border-secondary"
                     placeholder="O pega aqu\xED el contenido CSV resultante (Ctrl+V)..." ${s?"":"disabled"}></textarea>
                 </div>
                 <div id="lab-ia-local-preview" class="small text-secondary mb-2">Esperando archivo CSV...</div>
                 <button type="submit" id="lab-ia-csv-submit" class="btn btn-sm btn-success fw-bold w-100" ${s?"":"disabled"}>
                   ${a.completado?"\u2705 Ejercicio Completado":"Validar Archivo CSV"}
                 </button>
               </form>`:`<form id="lab-ia-short-form" class="p-2 rounded bg-black border border-success-subtle">
                 <div class="small fw-bold text-success mb-2">Paso 2 \u2014 Ingresa el resultado encontrado</div>
                 <div class="input-group input-group-sm">
                   <input type="text" id="lab-ia-short-input" class="form-control bg-dark text-info border-secondary"
                     placeholder="${a.completado?"Respuesta validada":"Ingresa tu respuesta exacta..."}" ${s?"":"disabled"} required>
                   <button type="submit" class="btn btn-success fw-bold" ${s?"":"disabled"}>Validar</button>
                 </div>
               </form>`}
        <div id="lab-ia-result" class="mt-3"></div>
      </div>
    `,document.getElementById("lab-ia-copy-prompt")?.addEventListener("click",async()=>{let B=`Analiza ${a.hasInput2Dataset?`los archivos "${a.inputFilename}" y "${a.input2Filename}"`:`el archivo "${a.inputFilename}"`} y resuelve exactamente la siguiente consigna:

${a.descripcion}`;try{await navigator.clipboard.writeText(B);let M=document.getElementById("lab-ia-copy-ok");M?.classList.remove("d-none"),window.setTimeout(()=>M?.classList.add("d-none"),2e3)}catch{}});let S=document.getElementById("lab-ia-result");if(a.modoValidacion==="dataset_csv"){let g=document.getElementById("lab-ia-csv-file"),B=document.getElementById("lab-ia-csv-text"),M=document.getElementById("lab-ia-local-preview"),x=document.getElementById("lab-ia-csv-submit"),w=()=>{let y=B.value;if(!y.trim()){M.textContent="Esperando archivo CSV...";return}let v=ve(y,{acceptSemicolon:i.acceptSemicolon!==!1}),A=v.rows[0]?.length??0,P=v.delimiter===";"?"punto y coma (;)":v.delimiter==="	"?"tabulaci\xF3n":"coma (,)";M.innerHTML=`<span class="text-info">Vista previa:</span> <strong>${v.rows.length}</strong> filas \xD7 <strong>${A}</strong> columnas \u2022 Separador detectado: <strong>${P}</strong>`};g.addEventListener("change",async()=>{let y=g.files?.[0];if(!y)return;let v=await y.text();B.value=v,w()}),B.addEventListener("input",w),document.getElementById("lab-ia-csv-form")?.addEventListener("submit",async y=>{y.preventDefault();let v=B.value;if(!v.trim()){S.innerHTML='<div class="alert alert-warning small mb-0">Adjunta un archivo CSV o pega su contenido antes de validar.</div>';return}x.disabled=!0;try{let A=await C(`/competencias/${encodeURIComponent(r)}/retos/${a.id}/flag`,{method:"POST",body:{csvText:v}}),P=A.validationReport?.errorsSample??[];S.innerHTML=`
            <div class="alert alert-${A.correct?"success":"danger"} small mb-0">
              <div class="fw-bold">${l(A.message)}</div>
              ${!A.correct&&P.length>0?`<ul class="mb-0 mt-2 ps-3">${P.map(f=>`<li>${l(f)}</li>`).join("")}</ul>`:""}
            </div>
          `,A.correct?(B.disabled=!0,g.disabled=!0,x.textContent="\u2705 Ejercicio Completado"):x.disabled=!s,await o.onDatasetSubmitted?.(A)}catch(A){x.disabled=!s,S.innerHTML=`<div class="alert alert-danger small mb-0">${l(A instanceof Error?A.message:"Error validando CSV")}</div>`}})}else document.getElementById("lab-ia-short-form")?.addEventListener("submit",async g=>{g.preventDefault();let B=document.getElementById("lab-ia-short-input").value.trim();if(B)try{let M=await C(`/competencias/${encodeURIComponent(r)}/retos/${a.id}/flag`,{method:"POST",body:{flag:B}});S.innerHTML=`<div class="alert alert-${M.correct?"success":"warning"} small mb-0">${l(M.message)}</div>`,await o.onDatasetSubmitted?.(M)}catch(M){S.innerHTML=`<div class="alert alert-danger small mb-0">${l(M instanceof Error?M.message:"Error validando respuesta")}</div>`}});return()=>p.forEach(g=>g())}if(h==="login_inseguro")return t.innerHTML=`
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
    `,document.getElementById("lab-login-inseguro-form")?.addEventListener("submit",async s=>{s.preventDefault();let u=document.getElementById("lab-li-user").value,n=document.getElementById("lab-li-pass").value,c=document.getElementById("lab-li-result");try{let i=await C(`${b}/login-inseguro`,{method:"POST",body:{usuario:u,contrasena:n}});c.innerHTML=`<div class="alert alert-${i.ok?"success":"danger"} small mb-0">${l(i.message)}</div>`,i.ok&&i.flag?.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(i.flag)}catch(i){c.innerHTML=`<div class="alert alert-danger small mb-0">${l(i instanceof Error?i.message:"Error")}</div>`}}),()=>p.forEach(s=>s());if(h==="crypto"&&o.eventoSlug.includes("2026")){t.innerHTML='<div class="text-center py-4 text-info">Cargando bloque cifrado...</div>';try{let s=await C(`${b}/crypto`);t.innerHTML=`
        <div class="p-3 rounded bg-dark text-light border border-info-subtle font-monospace">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="text-info fw-bold">\u{1F512} SECURE_ENCRYPTION_BLOB</span>
            <span class="badge bg-secondary">${s.encryptedText.length} bytes</span>
          </div>
          <pre id="lab-crypto-blob" class="p-2 rounded bg-black text-success small mb-3" style="max-height:190px;overflow:auto;white-space:pre-wrap;word-break:break-all;">${l(s.encryptedText)}</pre>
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
      `,document.getElementById("lab-copy-crypto")?.addEventListener("click",()=>{navigator.clipboard?.writeText(s.encryptedText)}),document.getElementById("lab-crypto-form")?.addEventListener("submit",async u=>{u.preventDefault();let n=document.getElementById("lab-crypto-answer").value,c=document.getElementById("lab-crypto-result");try{let i=await C(`${b}/crypto`,{method:"POST",body:{answer:n}});c.innerHTML=`<div class="alert alert-${i.ok?"success":"danger"} small mb-0">${l(i.feedback)}</div>`,i.ok&&i.flag?.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(i.flag)}catch(i){c.innerHTML=`<div class="alert alert-danger small mb-0">${l(i instanceof Error?i.message:"Error")}</div>`}})}catch(s){t.innerHTML=`<div class="alert alert-danger">${l(s instanceof Error?s.message:"Error")}</div>`}return()=>p.forEach(s=>s())}if(h==="buffer_overflow")return t.innerHTML=`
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
    `,document.getElementById("lab-bof-form")?.addEventListener("submit",async s=>{s.preventDefault();let u=document.getElementById("lab-bof-input").value,n=document.getElementById("lab-bof-result");try{let c=await C(`${b}/buffer-overflow`,{method:"POST",body:{inputData:u}}),i=c.exploited?"success":c.overflowed?"warning":"info";n.innerHTML=`<div class="alert alert-${i} small mb-0">${l(c.mensaje)}</div>`,c.exploited&&c.flag?.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(c.flag)}catch(c){n.innerHTML=`<div class="alert alert-danger small mb-0">${l(c instanceof Error?c.message:"Error")}</div>`}}),()=>p.forEach(s=>s());if(h==="command_injection"){let s={"/":{type:"dir",children:{home:{type:"dir"},etc:{type:"dir"},usr:{type:"dir"},var:{type:"dir"}}},"/home":{type:"dir",children:{hacker:{type:"dir"}}},"/home/hacker":{type:"dir",owner:"hacker",children:{Escritorio:{type:"dir"},wordlists:{type:"dir"},exploits:{type:"dir"},".bashrc":{type:"file",owner:"hacker",size:"190B",content:'export PS1="hacker@kali:~$ "'},"notes.txt":{type:"file",owner:"hacker",size:"160B",content:"NOTAS KALI \u2014 Con\xE9ctate al objetivo: ssh invitado@server-hackaton.uptpc.edu.ve"}}},"/home/hacker/Escritorio":{type:"dir",owner:"hacker",children:{"notas_kali.txt":{type:"file",owner:"hacker",size:"185B",content:`NOTAS DE KALI LINUX \u2014 HACKATHON UPTPC 2026

Para buscar archivos en el servidor del Hackathon, primero con\xE9ctate v\xEDa SSH:
  ssh invitado@server-hackaton.uptpc.edu.ve`}}}},u={"/":{type:"dir",owner:"root",children:{var:{type:"dir"},home:{type:"dir"},etc:{type:"dir"},tmp:{type:"dir"},proc:{type:"dir"},usr:{type:"dir"},root:{type:"dir",restricted:!0}}},"/proc":{type:"dir",owner:"root",children:{version:{type:"file",owner:"root",size:"96B",content:"Linux version 6.1.0-kali9-amd64 (kali@kali-builder) (gcc version 12.2.0)"},cpuinfo:{type:"file",owner:"root",size:"4.2KB",content:`processor	: 0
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
alias ll="ls -la"`}}}},n={fase:"local",dirLocal:"/home/hacker",dirSSH:"/var/www/html",esRoot:!1,connecting:!1,history:[],histIdx:0},c=(x,w,y)=>{if(!x||x===".")return y;let v=x.startsWith("/")?x:`${y==="/"?"":y}/${x}`;x==="~"&&(v=n.fase==="local"?"/home/hacker":n.esRoot?"/root":"/home/invitado");let A=[];for(let f of v.split("/"))!f||f==="."||(f===".."?A.pop():A.push(f));let P=`/${A.join("/")}`;return w[P]||A.length===0,P},i=(x,w,y,v)=>{let A=[],P=[],f=N=>{let G=x[N];if(!G)return;if(G.restricted&&!y&&!n.esRoot){v||P.push(`find: '${N}': Permiso denegado`);return}let U=G.children??{};for(let[E,H]of Object.entries(U)){let R=`${N==="/"?"":N}/${E}`;if(x[R]){let _=x[R];A.push({path:R,name:E,type:"dir",content:""}),_.restricted&&!y&&!n.esRoot?v||P.push(`find: '${R}': Permiso denegado`):f(R)}else!!(H.restricted&&!y&&!n.esRoot)?v||P.push(`find: '${R}': Permiso denegado`):A.push({path:R,name:E,type:H.type,content:H.content||""})}};return x[w]?f(w):v||P.push(`find: '${w}': No existe el directorio`),{items:A,errors:P}};t.innerHTML=`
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
    `;let T=document.getElementById("lab-kali-screen"),$=document.getElementById("lab-kali-prompt"),S=document.getElementById("lab-kali-cmd"),g=(x,w="text-light")=>{let y=document.createElement("div");y.className=w,y.style.whiteSpace="pre-wrap",y.textContent=x,T.appendChild(y),T.scrollTop=T.scrollHeight},B=()=>{if(n.fase==="local")$.textContent=`hacker@kali:${n.dirLocal==="/home/hacker"?"~":n.dirLocal}$`;else{let x=n.dirSSH==="/home/invitado"||n.dirSSH==="/root"?"~":n.dirSSH;$.textContent=n.esRoot?`root@server-hackaton:${x}#`:`invitado@server-hackaton:${x}$`}},M=(x,w)=>{if(!w)return x;let y=w.trim();if(y.startsWith("sort"))return[...x].sort();if(y.startsWith("wc"))return[String(x.length)];if(y.startsWith("head")){let v=Number(y.match(/-n\s*(\d+)/)?.[1]||5);return x.slice(0,v)}if(y.startsWith("tail")){let v=Number(y.match(/-n\s*(\d+)/)?.[1]||5);return x.slice(-v)}if(y.startsWith("grep")){let v=y.replace(/^grep\s+(-[iv]+\s+)?/,"").replace(/['"]/g,"").toLowerCase();return x.filter(A=>A.toLowerCase().includes(v))}return x};return S.addEventListener("keydown",x=>{if(x.key==="ArrowUp"){x.preventDefault(),n.histIdx>0&&(n.histIdx-=1,S.value=n.history[n.histIdx]||"");return}if(x.key==="ArrowDown"){x.preventDefault(),n.histIdx<n.history.length-1?(n.histIdx+=1,S.value=n.history[n.histIdx]||""):(n.histIdx=n.history.length,S.value="");return}if(x.key==="Tab"){x.preventDefault();let k=S.value.split(/\s+/),q=k[k.length-1]||"",j=n.fase==="local"?s:u,F=n.fase==="local"?n.dirLocal:n.dirSSH,V=["help","screenfetch","neofetch","whoami","pwd","id","uname","hostname","ifconfig","ps","ls","cd","cat","find","locate","grep","base64","sudo su","sudo cat","sudo find","history","clear","exit",...Object.keys(j[F]?.children??{})].find(W=>q&&W.startsWith(q));V&&(k[k.length-1]=V,S.value=k.join(" "));return}if(x.key!=="Enter"||(x.preventDefault(),n.connecting))return;let w=S.value.trim();if(S.value="",!w)return;n.history.push(w),n.histIdx=n.history.length,g(`${$.textContent} ${w}`,"text-secondary");let y=w.includes("2>/dev/null"),v=w.replace(/2>\/dev\/null/g,"").trim(),[A,P]=v.split(/\s*\|\s*/),f=(A||"").trim(),N=!1;/^sudo\s+/i.test(f)&&!/^sudo\s+(su|-s|-i)$/i.test(f)&&(N=!0,f=f.replace(/^sudo\s+/i,"").trim());let[G="",...U]=f.split(/\s+/),E=G.toLowerCase(),H=U.join(" ");if(E==="clear"||E==="cls"){T.innerHTML="";return}if(E==="history"){g(n.history.slice(-15).map((I,k)=>`${String(k+1).padStart(4)}  ${I}`).join(`
`),"text-secondary");return}if(E==="help"){g(n.fase==="local"?"Local (Kali): ssh invitado@server-hackaton.uptpc.edu.ve, ls [-la], cd, cat, find, screenfetch, whoami, id, pwd, clear":"SSH Remoto: ls [-la], cd, cat <archivo>, sudo su, sudo cat <archivo>, find [ruta] [-name pat], locate, grep, base64 -d, screenfetch, id, ps [aux], uname -a, ifconfig, history, exit, clear","text-info");return}let R=n.fase==="local"?s:u,_=n.fase==="local"?n.dirLocal:n.dirSSH;if(n.fase==="local"){if(E==="ssh"&&H.includes("server-hackaton.uptpc.edu.ve")){n.connecting=!0,g("SSH: Resolviendo server-hackaton.uptpc.edu.ve:22 ...","text-secondary");let I=window.setTimeout(()=>{g("Warning: Permanently added server-hackaton.uptpc.edu.ve (ECDSA).","text-warning")},350),k=window.setTimeout(()=>{n.connecting=!1,n.fase="remote",n.dirSSH="/var/www/html",n.esRoot=!1,g("\u2554\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2557","text-success"),g("\u2551 SERVIDOR UPTPC \u2014 Debian GNU/Linux 12 (bookworm)     \u2551","text-success"),g("\u255A\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u255D","text-success"),B()},750);d(()=>{window.clearTimeout(I),window.clearTimeout(k)});return}if(E==="screenfetch"||E==="neofetch"){g("Kali GNU/Linux Rolling \u2022 Host: kali-ctf \u2022 Usuario: hacker \u2022 IP: 192.168.1.42","text-info");return}if(E==="whoami"){g("hacker");return}if(E==="id"){g("uid=1000(hacker) gid=1000(hacker) grupos=1000(hacker)");return}if(E==="pwd"){g(n.dirLocal);return}if(E==="uname"){g("Linux kali 6.1.0-kali9-amd64 x86_64 GNU/Linux");return}}if(n.fase==="remote"){if(E==="exit"||E==="logout"){n.esRoot?(n.esRoot=!1,n.dirSSH="/var/www/html",g("Cerrada sesi\xF3n root.","text-warning")):(n.fase="local",g("Conexi\xF3n SSH a server-hackaton.uptpc.edu.ve cerrada.","text-warning")),B();return}if(E==="whoami"){g(N||n.esRoot?"root":"invitado","text-success");return}if(E==="id"){g(N||n.esRoot?"uid=0(root) gid=0(root) grupos=0(root)":"uid=1001(invitado) gid=1001(invitado) grupos=1001(invitado),27(sudo)","text-success");return}if(E==="pwd"){g(n.dirSSH);return}if(E==="hostname"){g("server-hackaton.uptpc.edu.ve");return}if(E==="uname"){g(H.includes("-a")||H.includes("-r")?"Linux server-hackaton 6.1.0-kali9-amd64 #1 SMP Debian 12 x86_64 GNU/Linux":"Linux");return}if(E==="ifconfig"||E==="ip"){g(`eth0: inet 10.10.0.1 netmask 255.255.255.0
lo:   inet 127.0.0.1 netmask 255.0.0.0`,"text-info");return}if(E==="ps"){let I=["  PID TTY          TIME CMD"," 1024 pts/0    00:00:00 sshd"," 1105 pts/0    00:00:00 bash"];(n.esRoot||H.includes("aux"))&&I.push("    1 ?        00:00:01 systemd","  612 ?        00:00:02 apache2"),g(M(I,P).join(`
`));return}if(E==="screenfetch"||E==="neofetch"){g("invitado@server-hackaton \u2022 Debian GNU/Linux 12 \u2022 Kernel 6.1.0-kali9-amd64 \u2022 IP: 10.10.0.1","text-info");return}if(E==="rm"||E==="cp"||E==="mv"||E==="dd"){g(`Permiso denegado: ${E} deshabilitado por pol\xEDtica del Hackat\xF3n.`,"text-danger");return}if(v==="sudo su"||v==="sudo -s"||v==="sudo -i"||v==="su root"||E==="su"){n.esRoot=!0,n.dirSSH="/root",g("\u{1F513} Privilegios elevados a ROOT. Pista: explora /etc/secret_vault/","text-success"),B();return}if(E==="echo"){if(P&&P.includes("base64")){let I=H.match(/([A-Za-z0-9+/=]{8,})/)?.[1]||"";try{g(window.atob(I),"text-success");return}catch{}}g(H.replace(/^["']|["']$/g,""));return}if(E==="base64"){let I=H.replace(/-d|--decode/gi,"").trim()||"RkxBR3tTRVJWRVJfVEVSTUlOQUxfTUFTVEVSXzIwMjZ9";try{g(window.atob(I),"text-success")}catch{g("base64: formato inv\xE1lido","text-danger")}return}}if(E==="cd"){let I=c(H||"~",R,_),k=R[I];if(!k||k.type!=="dir"){g(`bash: cd: ${H}: No existe el directorio`,"text-danger");return}if(k.restricted&&!n.esRoot&&!N){g(`bash: cd: ${I}: Permiso denegado (requiere root: sudo su)`,"text-danger");return}n.fase==="local"?n.dirLocal=I:n.dirSSH=I,B();return}if(E==="ls"){let I=U.filter(K=>K.startsWith("-")).join(""),k=U.find(K=>!K.startsWith("-"))||".",q=I.includes("a"),j=I.includes("l"),F=c(k,R,_),z=R[F];if(!z){g(`ls: no se puede acceder a '${k}': No existe`,"text-danger");return}if(z.restricted&&!n.esRoot&&!N){g(`ls: '${F}': Permiso denegado (usa sudo su)`,"text-danger");return}let W=Object.entries(z.children??{}).filter(([K])=>q||!K.startsWith(".")).map(([K,ee])=>j?`${ee.type==="dir"?ee.restricted?"drwx------":"drwxr-xr-x":ee.restricted?"-rw-------":"-rw-r--r--"}  ${(ee.owner||"root").padEnd(8)} ${(ee.size||"100B").padStart(6)} ${K}`:K);g(M(W,P).join(j?`
`:"   ")||"(vac\xEDo)","text-info");return}if(E==="cat"||E.endsWith(".txt")&&U.length===0){let I=E==="cat"?H:G;if(!I){g("Uso: cat <archivo>","text-warning");return}let k=c(I,R,_),q=k.lastIndexOf("/"),j=k.slice(0,q)||"/",F=k.slice(q+1),z=R[j],V=z?.children?.[F];if(!V||V.type!=="file"){g(`cat: ${I}: Archivo no encontrado`,"text-danger");return}if((V.restricted||z?.restricted)&&!n.esRoot&&!N){g(`cat: ${I}: Permiso denegado (usa sudo su o sudo cat)`,"text-danger");return}let W=M((V.content||"").split(`
`),P);g(W.join(`
`),"text-warning");return}if(E==="find"){let I=U[0]&&!U[0].startsWith("-")?c(U[0],R,_):_,k=U.indexOf("-name"),q=k>=0&&U[k+1]?U[k+1].replace(/['"*]/g,"").toLowerCase():"",{items:j,errors:F}=i(R,I,N,y),z=j.filter(W=>!q||W.name.toLowerCase().includes(q)).map(W=>W.path),V=[...M(z,P),...y?[]:F];g(V.join(`
`)||"(sin resultados)","text-info");return}if(E==="locate"){if(!H){g("Uso: locate <patron>","text-warning");return}let I=H.toLowerCase(),{items:k}=i(R,"/",n.esRoot||N,!0),q=k.filter(j=>j.path.toLowerCase().includes(I)).map(j=>j.path);g(M(q,P).join(`
`)||"(sin coincidencias)","text-info");return}if(E==="grep"){let I=U.filter(F=>!F.startsWith("-")),k=(I[0]||"").replace(/['"]/g,"").toLowerCase();if(!k){g("Uso: grep <patron> [archivo]","text-warning");return}let{items:q}=i(R,I[1]?c(I[1],R,_):_,n.esRoot||N,!0),j=[];for(let F of q)if(F.type==="file")for(let z of F.content.split(`
`))z.toLowerCase().includes(k)&&j.push(`${F.path}:${z}`);g(M(j,P).join(`
`)||"(sin coincidencias)","text-info");return}g(`bash: ${E}: comando no encontrado (prueba help)`,"text-danger")}),document.getElementById("lab-d4-verify-form")?.addEventListener("submit",async x=>{x.preventDefault();let w=document.getElementById("lab-d4-input").value,y=document.getElementById("lab-d4-result");try{let v=await C(`${b}/desafio4`,{method:"POST",body:{flagInput:w}});y.innerHTML=`<div class="alert alert-${v.ok?"success":"danger"} small mb-0">${l(v.message)}</div>`,v.ok&&v.flag?.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(v.flag)}catch(v){y.innerHTML=`<div class="alert alert-danger small mb-0">${l(v instanceof Error?v.message:"Error")}</div>`}}),()=>p.forEach(x=>x())}if(h==="file_upload"){let s=`${window.location.origin}/olimpiadas/api${b}/api-vulnerable`;t.innerHTML=`
      <div class="p-3 rounded bg-dark text-success border border-success font-monospace">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <div class="small text-info">Base URL: <code>${l(s)}?ruta=</code></div>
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
    `;let u=async(n,c,i,T)=>{let $=T?`?ruta=${encodeURIComponent(c)}&id=${encodeURIComponent(T)}`:`?ruta=${encodeURIComponent(c)}`;return C(`${b}/api-vulnerable${$}`,{method:n,body:i})};return document.getElementById("lab-api-list")?.addEventListener("click",async()=>{let n=await u("GET","usuarios");document.getElementById("lab-api-get-out").textContent=JSON.stringify(n,null,2)}),document.getElementById("lab-api-get-one")?.addEventListener("click",async()=>{let n=document.getElementById("lab-api-get-id").value||"1",c=await u("GET","usuario",void 0,n);document.getElementById("lab-api-get-out").textContent=JSON.stringify(c,null,2)}),document.getElementById("lab-api-put-btn")?.addEventListener("click",async()=>{let n=document.getElementById("lab-api-put-id").value||"1",c=document.getElementById("lab-api-put-rol").value.trim(),i=await u("PUT","usuario",{rol:c},n);document.getElementById("lab-api-put-out").textContent=JSON.stringify(i,null,2)}),document.getElementById("lab-api-del-btn")?.addEventListener("click",async()=>{let n=document.getElementById("lab-api-del-id").value||"1",c=await u("DELETE","usuario",void 0,n);document.getElementById("lab-api-del-out").textContent=JSON.stringify(c,null,2)}),document.getElementById("lab-api-reset-btn")?.addEventListener("click",async()=>{let n=await u("POST","reset");document.getElementById("lab-api-get-out").textContent=JSON.stringify(n,null,2)}),document.getElementById("lab-api-login-btn")?.addEventListener("click",async()=>{let n=document.getElementById("lab-api-user").value,c=document.getElementById("lab-api-pass").value,i=await u("POST","login",{nombre:n,password:c});document.getElementById("lab-api-login-out").textContent=JSON.stringify(i,null,2);let T=typeof i.flag=="string"?i.flag:"";T.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(T)}),()=>p.forEach(n=>n())}if(h==="broken_auth"){let s=a.requiereArchivo||"";return t.innerHTML=`
      <div class="p-3 rounded bg-dark text-light border border-danger">
        <div class="text-center mb-3">
          ${s?`<img src="${l(s)}" alt="Evidencia hacker.png" class="img-fluid rounded border border-secondary mb-2" style="max-height:220px;"><br><a href="${l(s)}" target="_blank" rel="noopener" download="hacker.png" class="btn btn-sm btn-outline-success"><i class="bi bi-download me-1"></i>Descargar Imagen Original (hacker.png)</a>`:'<div class="alert alert-warning small">A\xFAn no se ha subido hacker.png a R2 (ejecuta npm run competencias:upload-assets).</div>'}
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
    `,document.getElementById("lab-estego-form")?.addEventListener("submit",async u=>{u.preventDefault();let n=document.getElementById("lab-estego-msg").value,c=document.getElementById("lab-estego-result");try{let i=await C(`${b}/estego`,{method:"POST",body:{mensaje:n}});c.innerHTML=`<div class="alert alert-${i.exito?"success":"danger"} small mb-0">${l(i.mensaje)}</div>`,i.exito&&i.flag?.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(i.flag)}catch(i){c.innerHTML=`<div class="alert alert-danger small mb-0">${l(i instanceof Error?i.message:"Error")}</div>`}}),()=>p.forEach(u=>u())}if(h==="biometrico"){let s=[],u=0,n=null;t.innerHTML=`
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
    `;let c=document.getElementById("lab-bio-seq"),i=document.getElementById("lab-bio-status"),T=document.getElementById("lab-bio-result"),$=document.getElementById("lab-bio-lock-bar-wrap"),S=document.getElementById("lab-bio-lock-bar"),g=document.getElementById("lab-bio-submit"),B=Array.from(t.querySelectorAll(".js-bio-node")),M=()=>{c.textContent=s.length>0?s.join(" \u2192 "):"Toca los nodos en orden (1-9)";for(let f of B){let N=Number(f.dataset.n),G=[];s.forEach((H,R)=>{H===N&&G.push(R+1)});let U=f.querySelector(".js-bio-order"),E=G.length>0;f.classList.toggle("btn-info",E),f.classList.toggle("btn-outline-info",!E),f.style.boxShadow=E?"0 0 12px rgba(13,202,240,0.7)":"",U&&(U.classList.toggle("d-none",!E),U.textContent=G.join(","))}},x=f=>{u>0?(g.disabled=!0,$.classList.remove("d-none"),S.style.width=`${Math.min(100,Math.round(u/15*100))}%`,i.textContent=`\u{1F512} Sistema bloqueado (${u}s restantes)`):(g.disabled=!1,$.classList.add("d-none"),f&&(i.textContent=f))},w=async()=>{try{let f=await C(`${b}/biometrico/estado`);u=f.bloqueado?Math.max(1,f.tiempoRestante):0,x(`Intentos fallidos: ${f.intentos}/3`)}catch{}},y=f=>{u>0||s.length>=20||(s.push(f),M())};B.forEach(f=>{f.addEventListener("click",()=>y(Number(f.dataset.n)))}),document.getElementById("lab-bio-undo")?.addEventListener("click",()=>{s.pop(),M()}),document.getElementById("lab-bio-clear")?.addEventListener("click",()=>{s.length=0,M()});let v=async()=>{if(!(u>0||s.length===0))try{let f=await C(`${b}/biometrico`,{method:"POST",body:{patron:s.join("-")}});T.innerHTML=`<div class="alert alert-${f.exito?"success":"warning"} small mb-0">${l(f.mensaje)}</div>`,f.exito&&f.flag?.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(f.flag),await w()}catch(f){T.innerHTML=`<div class="alert alert-danger small mb-0">${l(f instanceof Error?f.message:"Error")}</div>`}};g.addEventListener("click",()=>void v());let A=f=>{f.target instanceof HTMLInputElement||f.target instanceof HTMLTextAreaElement||(f.key>="1"&&f.key<="9"?(f.preventDefault(),y(Number(f.key))):f.key==="Backspace"||f.key==="Delete"?(f.preventDefault(),s.pop(),M()):f.key==="Escape"||f.key.toLowerCase()==="c"?(s.length=0,M()):f.key==="Enter"&&(f.preventDefault(),v()))};document.addEventListener("keydown",A),d(()=>document.removeEventListener("keydown",A)),w(),n=window.setInterval(()=>{u>0&&(u-=1,x(),u===0&&w())},1e3);let P=window.setInterval(()=>void w(),5e3);return d(()=>{n!==null&&window.clearInterval(n),window.clearInterval(P)}),()=>p.forEach(f=>f())}if(h==="xxe"){let s=null,u=null,n=()=>{s!==null&&(window.clearInterval(s),s=null),u!==null&&(window.clearInterval(u),u=null)};d(n);let c=i=>{n();let T=i.state,$=i.penalizado?Math.max(0,i.tiempoPenalizacion):0,S=Math.min(100,Math.round(T.totalVulnerado/8e5*100)),g=i.tipoMensaje==="error"?"danger":i.tipoMensaje==="warning"?"warning":i.tipoMensaje==="robo"?"info":"success",B=i.confirmationUrl?`<div class="p-3 rounded border border-warning bg-light text-dark mb-3">
             <div class="fw-bold small mb-1">\u{1F517} Confirmaci\xF3n GET vulnerable (Manipula la URL de confirmaci\xF3n):</div>
             <input type="text" id="lab-bank-url-bar" class="form-control form-control-sm font-monospace mb-2" value="${l(i.confirmationUrl)}">
             <button type="button" id="lab-bank-confirm-get" class="btn btn-sm btn-warning fw-bold">Ejecutar Confirmaci\xF3n GET</button>
           </div>`:"",M=T.usuarioActual==="mrbeast"?'<option value="hacker">Hacker (@hacker)</option>':'<option value="mrbeast">Mr. Beast (@mrbeast)</option>',x=T.transferencias.slice().reverse().slice(0,12).map(w=>`
            <tr>
              <td class="small font-monospace">${l(w.origen)} \u2192 ${l(w.destino)}</td>
              <td class="small text-end fw-semibold">$${Number(w.monto).toLocaleString()}</td>
              <td class="small"><span class="badge text-bg-${w.estado==="VULNERADO"?"info":w.estado==="PENALIZADO"?"danger":"secondary"}">${l(w.estado)}</span></td>
            </tr>
          `).join("");t.innerHTML=`
        <div class="p-3 rounded bg-white text-dark border">
          <div class="d-flex justify-content-between align-items-center p-2 rounded text-white mb-3" style="background:#002147;">
            <strong>\u{1F3E6} BANCO HACK</strong>
            <span class="small">Progreso vulnerado: <strong>$${T.totalVulnerado.toLocaleString()} / $800,000</strong> (${i.partesObtenidas}/5)</span>
          </div>
          <div class="mb-3">
            <div class="d-flex justify-content-between small text-muted mb-1">
              ${[1,2,3,4,5].map(w=>`<span class="${i.partesObtenidas>=w?"text-primary fw-bold":""}">Etapa ${w}</span>`).join("")}
            </div>
            <div class="progress" style="height: 10px;">
              <div class="progress-bar bg-primary" style="width:${S}%"></div>
            </div>
          </div>
          <div class="alert alert-dark font-monospace small text-center mb-3">
            Bandera progresiva: <strong>${l(i.flagParcial)}</strong>
          </div>
          ${i.mensaje?`<div class="alert alert-${g} small mb-3">${l(i.mensaje)}</div>`:""}
          ${$>0?`<div id="lab-bank-penalty-banner" class="alert alert-danger fw-bold text-center mb-3">\u26D4 CUENTA BLOQUEADA POR <span id="lab-bank-pen-sec">${$}</span>s</div>`:""}
          ${B}
          ${T.usuarioActual?`<div class="row g-2 mb-3">
                   <div class="col-6"><div class="p-2 rounded border bg-light small">Saldo Hacker: <strong>$${T.saldos.hacker.toLocaleString()}</strong></div></div>
                   <div class="col-6"><div class="p-2 rounded border bg-light small text-danger">Saldo Mr. Beast: <strong>$${T.saldos.mrbeast.toLocaleString()}</strong></div></div>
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
                     <div class="col-sm-3"><button type="submit" id="lab-bank-transfer-btn" class="btn btn-sm btn-primary w-100" ${$>0?"disabled":""}>Preparar GET</button></div>
                   </div>
                 </form>`:`<form id="lab-bank-login" class="p-3 rounded border bg-light mb-3">
                   <div class="fw-bold small mb-2">\u{1F510} Iniciar sesi\xF3n (usuario: <code>hacker</code> / clave: <code>hack123</code>)</div>
                   <div class="row g-2">
                     <div class="col-sm-5"><input type="text" id="lab-bank-u" class="form-control form-control-sm" placeholder="Usuario" required></div>
                     <div class="col-sm-5"><input type="password" id="lab-bank-p" class="form-control form-control-sm" placeholder="Contrase\xF1a" required></div>
                     <div class="col-sm-2"><button type="submit" class="btn btn-sm btn-primary w-100">Entrar</button></div>
                   </div>
                 </form>`}
          ${x?`<div class="mb-3">
                   <div class="small fw-bold text-secondary mb-1">\u{1F4DC} Historial de transferencias</div>
                   <div class="table-responsive" style="max-height:140px;">
                     <table class="table table-sm table-striped mb-0">
                       <thead><tr><th>Ruta</th><th class="text-end">Monto</th><th>Estado</th></tr></thead>
                       <tbody>${x}</tbody>
                     </table>
                   </div>
                 </div>`:""}
          <div id="lab-bank-reset-countdown" class="small text-warning fw-bold d-none mb-2"></div>
          <div class="d-flex justify-content-between">
            ${T.usuarioActual?'<button type="button" id="lab-bank-logout" class="btn btn-xs btn-outline-secondary">Cerrar sesi\xF3n banco</button>':"<span></span>"}
            <button type="button" id="lab-bank-reset" class="btn btn-xs btn-outline-danger">Reiniciar Desaf\xEDo (-15s)</button>
          </div>
        </div>
      `,T.flagRevelada&&i.flagParcial.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(i.flagParcial),$>0&&(s=window.setInterval(()=>{$-=1;let w=document.getElementById("lab-bank-pen-sec");if(w&&(w.textContent=String(Math.max(0,$))),$<=0){n(),document.getElementById("lab-bank-penalty-banner")?.remove();let v=document.getElementById("lab-bank-transfer-btn");v&&(v.disabled=!1)}},1e3)),document.getElementById("lab-bank-login")?.addEventListener("submit",async w=>{w.preventDefault();let y=document.getElementById("lab-bank-u").value,v=document.getElementById("lab-bank-p").value;c(await C(`${b}/robo-banco`,{method:"POST",body:{action:"login",usuario:y,password:v}}))}),document.getElementById("lab-bank-transfer")?.addEventListener("submit",async w=>{w.preventDefault();let y=document.getElementById("lab-bank-dest").value,v=Number(document.getElementById("lab-bank-monto").value);c(await C(`${b}/robo-banco`,{method:"POST",body:{action:"transfer",destino:y,monto:v}}))}),document.getElementById("lab-bank-confirm-get")?.addEventListener("click",async()=>{let w=document.getElementById("lab-bank-url-bar").value.trim(),y=w.startsWith("?")?w:`?${w}`;c(await C(`${b}/robo-banco${y}`))}),document.getElementById("lab-bank-logout")?.addEventListener("click",async()=>{c(await C(`${b}/robo-banco`,{method:"POST",body:{action:"logout"}}))}),document.getElementById("lab-bank-reset")?.addEventListener("click",()=>{let w=document.getElementById("lab-bank-reset"),y=document.getElementById("lab-bank-reset-countdown");if(!w||u!==null)return;let v=15;w.disabled=!0,y&&(y.classList.remove("d-none"),y.textContent=`\u23F3 Reiniciando Banco HACK en ${v}s...`),u=window.setInterval(()=>{v-=1,y&&(y.textContent=`\u23F3 Reiniciando Banco HACK en ${Math.max(0,v)}s...`),v<=0&&(n(),C(`${b}/robo-banco`,{method:"POST",body:{action:"reset"}}).then(A=>c(A)))},1e3)})};try{c(await C(`${b}/robo-banco`))}catch(i){t.innerHTML=`<div class="alert alert-danger">${l(i instanceof Error?i.message:"Error")}</div>`}return()=>p.forEach(i=>i())}if(h==="race_condition"){let s=null,u=n=>{s!==null&&window.clearInterval(s);let c=n.tiempoRestante,i=!!n.flagObtenida,T=(n.historialCodigos??[]).map($=>`<li class="d-flex justify-content-between font-monospace small border-bottom border-secondary-subtle py-1"><span>${l($.codigo)}</span><span class="text-muted">${l($.hora.slice(11,19))} UTC</span></li>`).join("");t.innerHTML=`
        <div class="p-3 rounded bg-dark text-light border border-info font-monospace">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <span class="fw-bold text-info">\u{1F525} GRAN DESAF\xCDO FINAL \u2014 TOKEN ROTATIVO</span>
            <span id="lab-dyn-clock" class="badge bg-info text-dark fs-6">${J(c)}</span>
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
              <input type="text" id="lab-dyn-code" class="form-control bg-black text-info border-info" placeholder="C\xF3digo hex de 16 caracteres..." ${i?"disabled":"required"}>
              <button type="submit" class="btn btn-info fw-bold" ${i?"disabled":""}>Desbloquear N\xFAcleo</button>
            </div>
          </form>
          <div class="d-flex flex-wrap gap-2 mb-3">
            <button type="button" id="lab-dyn-hint" class="btn btn-xs btn-outline-warning" ${i||n.pistaActual>=5?"disabled":""}>\u{1F4A1} Solicitar Pista (${n.pistaActual}/5)</button>
            <button type="button" id="lab-dyn-gw" class="btn btn-xs btn-outline-info" ${i?"disabled":""}>\u{1F4E1} Probar Gateway HTTP</button>
            <button type="button" id="lab-dyn-reset" class="btn btn-xs btn-outline-secondary">\u{1F504} Reiniciar</button>
          </div>
          <div id="lab-dyn-gw-out"></div>
          ${n.pistasDesbloqueadas.length>0?`<div class="p-2 rounded bg-black border border-warning-subtle small text-warning mb-2">${n.pistasDesbloqueadas.map($=>`<div class="mb-1">${l($)}</div>`).join("")}</div>`:""}
          ${T?`<div class="p-2 rounded bg-black border border-secondary-subtle small mt-2">
                   <div class="text-muted fw-bold mb-1">\u{1F552} C\xF3digos Expirados (Solo referencia)</div>
                   <ul class="list-unstyled mb-0">${T}</ul>
                 </div>`:""}
        </div>
      `,n.flag?.startsWith("FLAG{")&&o.onFlagSolvedOrFound?.(n.flag),s=window.setInterval(()=>{c=Math.max(0,c-1);let $=document.getElementById("lab-dyn-clock");$&&($.textContent=J(c)),c===0&&!i&&(s!==null&&(window.clearInterval(s),s=null),C(`${b}/dynamic`).then(S=>u(S)))},1e3),d(()=>{s!==null&&window.clearInterval(s)}),document.getElementById("lab-dyn-form")?.addEventListener("submit",async $=>{$.preventDefault();let S=document.getElementById("lab-dyn-code").value;u(await C(`${b}/dynamic`,{method:"POST",body:{action:"verify",codigo:S}}))}),document.getElementById("lab-dyn-hint")?.addEventListener("click",async()=>{u(await C(`${b}/dynamic`,{method:"POST",body:{action:"hint"}}))}),document.getElementById("lab-dyn-reset")?.addEventListener("click",async()=>{u(await C(`${b}/dynamic`,{method:"POST",body:{action:"reset"}}))}),document.getElementById("lab-dyn-gw")?.addEventListener("click",async()=>{let $=document.getElementById("lab-dyn-gw-out");try{let S=await C(`${b}/dynamic?api_gateway=v2_token_endpoint`);$.innerHTML=`<pre class="small p-2 bg-black border border-secondary text-success mt-2">${l(JSON.stringify(S,null,2))}</pre>`}catch(S){$.innerHTML=`<div class="alert alert-warning small mt-2">${l(S instanceof Error?S.message:"403")}</div>`}})};try{u(await C(`${b}/dynamic`))}catch(n){t.innerHTML=`<div class="alert alert-danger">${l(n instanceof Error?n.message:"Error")}</div>`}return()=>p.forEach(n=>n())}if(h==="ctf")return t.innerHTML=`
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
    `,document.getElementById("lab-2025-ctf-form")?.addEventListener("submit",async s=>{s.preventDefault();let u=document.getElementById("lab-2025-u").value,n=document.getElementById("lab-2025-p").value,c=document.getElementById("lab-2025-res"),i=await C(`${b}/ctf-2025`,{method:"POST",body:{usuario:u,contrasena:n}});c.innerHTML=`<div class="alert alert-${i.ok?"success":"danger"} small mb-0">${l(i.message)}</div>`}),()=>p.forEach(s=>s());if(h==="url"){let s=[{n:1,param:"p1=FL",note:"Redirecci\xF3n inicial hacia /nivel4.php?p1=FL"},{n:2,param:"p2=AG",note:"Siguiente paso a\xF1ade par\xE1metro ?p2=AG"},{n:3,param:"p3={URL",note:"Tercer salto a\xF1ade par\xE1metro ?p3={URL"},{n:4,param:"p4=_HACK}",note:"\xDAltimo nivel revela par\xE1metro ?p4=_HACK}"}],u=0,n=()=>{let c=s[u];t.innerHTML=`
        <div class="p-3 rounded border bg-light text-dark text-center">
          <div class="badge bg-primary mb-2">Paso ${c.n} / 4</div>
          <div class="p-2 rounded bg-dark text-info font-monospace small mb-3">
            https://uptpc.edu.ve/hackaton/2025/nivel4${c.n===1?"":String.fromCharCode(96+c.n)}.php?${l(c.param)}
          </div>
          <p class="small text-muted">${l(c.note)}</p>
          <div class="d-flex justify-content-center gap-2">
            <button type="button" id="lab-url-prev" class="btn btn-sm btn-outline-secondary" ${u===0?"disabled":""}>Anterior</button>
            <button type="button" id="lab-url-next" class="btn btn-sm btn-primary" ${u===3?"disabled":""}>Siguiente Nivel</button>
          </div>
        </div>
      `,document.getElementById("lab-url-prev")?.addEventListener("click",()=>{u>0&&(u--,n())}),document.getElementById("lab-url-next")?.addEventListener("click",()=>{u<3&&(u++,n())})};return n(),()=>p.forEach(c=>c())}return t.innerHTML=`
    <div class="p-3 rounded bg-dark text-light border border-secondary">
      <p class="small mb-2">${l(a.descripcion)}</p>
      ${a.requiereArchivo?`<a href="${l(a.requiereArchivo)}" target="_blank" rel="noopener" download class="btn btn-sm btn-outline-info mb-3"><i class="bi bi-download me-1"></i>Descargar Archivo del Reto</a>`:""}
      <div class="small text-warning">
        ${a.pistas.map(s=>`<div>\u{1F4A1} ${l(s)}</div>`).join("")}
      </div>
    </div>
  `,()=>p.forEach(s=>s())}function ye(t){if(!t.deploymentUrl)return'<span class="badge bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle">Sin despliegue</span>';let e=ge(t.deploymentPlatform),o=t.deploymentPlatform==="github-pages"?"bi-github":t.deploymentPlatform==="vercel"?"bi-triangle-fill":"bi-globe2",r=t.deploymentPlatform==="github-pages"?"btn-outline-success":t.deploymentPlatform==="vercel"?"btn-outline-info":"btn-outline-primary";return`
    <a href="${l(t.deploymentUrl)}" target="_blank" rel="noopener noreferrer"
       class="btn btn-xs js-deploy-link ${r}" title="${l(t.deploymentUrl)}">
      <i class="bi ${o} me-1"></i>Ver Despliegue (${l(e)})
    </a>
  `}var se=class{constructor(){O(this,"activo",!0);O(this,"nivelEnojo",1);O(this,"bubbleTimeout",null);O(this,"currentAudio",null);O(this,"equipoNombre",null);O(this,"banderasEquipo",0);O(this,"eventoActivo",!1);O(this,"currentChallengeSlug",null);O(this,"manifest",{});O(this,"hintIdx",{});O(this,"tauntIdx",{});O(this,"lastCelebratedGlobalMax",0);O(this,"mounted",!1)}mount(){if(this.mounted||document.getElementById("iaWidgetContainer"))return;this.mounted=!0;let e=document.createElement("div");e.id="iaWidgetContainer",e.className="ia-floating-widget",e.innerHTML=`
      <div id="iaSpeechBubble" class="ia-speech-bubble">
        <span id="iaSpeechText">\u{1F916} \xA1Hola! Soy la IA del Hackat\xF3n UPTPC.</span>
      </div>
      <div id="iaAvatarBtn" class="ia-avatar-btn" title="IA del Hackat\xF3n - Haz clic para interactuar">
        <span id="iaEmojiAvatar">\u{1F916}</span>
        <button type="button" id="iaSoundBadge" class="ia-sound-badge" title="Silenciar/Activar audio">\u{1F50A}</button>
      </div>
    `,document.body.appendChild(e),document.getElementById("iaAvatarBtn")?.addEventListener("click",()=>{if(this.activo=!0,this.syncAudioBadge(),!this.eventoActivo){this.hablar("El Hackat\xF3n a\xFAn no est\xE1 en curso o se encuentra en espera silenciosa.");return}this.currentChallengeSlug?this.hablarPistaSarcastica(this.currentChallengeSlug):this.hacerBurla()}),document.getElementById("iaSoundBadge")?.addEventListener("click",o=>{o.stopPropagation(),this.toggleAudio()})}setContext(e){this.eventoActivo=e.eventoActivo,this.equipoNombre=e.equipoNombre,this.banderasEquipo=e.banderasEquipo,this.manifest=e.manifest||{},e.currentChallengeSlug!==void 0&&(this.currentChallengeSlug=e.currentChallengeSlug),this.nivelEnojo=e.banderasEquipo<=2?1:e.banderasEquipo<=5?2:e.banderasEquipo<=8?3:4}syncAudioBadge(){let e=document.getElementById("iaSoundBadge");e&&(e.className=`ia-sound-badge ${this.activo?"":"muted"}`,e.textContent=this.activo?"\u{1F50A}":"\u{1F507}")}toggleAudio(){this.activo=!this.activo,this.syncAudioBadge(),this.activo?this.hablar("Voz de la Inteligencia Artificial activada."):(this.stopAllAudio(),this.ocultarBocadillo())}stopAllAudio(){if(this.currentAudio){try{this.currentAudio.pause(),this.currentAudio.currentTime=0,this.currentAudio.src=""}catch{}this.currentAudio=null}try{window.speechSynthesis?.cancel()}catch{}}playAudioUrl(e,o){if(this.activo){if(e){this.stopAllAudio();try{let r=new Audio(e);r.volume=1,this.currentAudio=r,r.onended=()=>{this.currentAudio===r&&(this.currentAudio=null)},r.onerror=()=>{o&&this.speakWebSpeech(o)},r.play().catch(()=>{o&&this.speakWebSpeech(o)});return}catch{}}o&&this.speakWebSpeech(o)}}speakWebSpeech(e){if(!(!this.activo||typeof window.speechSynthesis>"u"))try{window.speechSynthesis.cancel();let o=new SpeechSynthesisUtterance(e);o.lang="es-MX",o.rate=1.02,o.pitch=1.15;let r=window.speechSynthesis.getVoices(),a=r.find(p=>p.lang?.startsWith("es")&&/sabina|dalia|paulina|sofia|laura|monica/i.test(p.name))||r.find(p=>p.lang?.startsWith("es"));a&&(o.voice=a),window.speechSynthesis.speak(o)}catch{}}hablar(e,o,r){let a=document.getElementById("iaSpeechBubble"),p=document.getElementById("iaSpeechText"),d=document.getElementById("iaAvatarBtn"),b=document.getElementById("iaEmojiAvatar"),h=o??this.nivelEnojo;p&&(p.innerHTML=l(e)),a&&(a.classList.add("active"),a.classList.toggle("boss-mode",h>=3)),d&&d.classList.toggle("boss-mode",h>=3),b&&(b.textContent=h>=4?"\u{1F608}":h===3?"\u{1F620}":"\u{1F916}"),this.bubbleTimeout!==null&&window.clearTimeout(this.bubbleTimeout),this.bubbleTimeout=window.setTimeout(()=>this.ocultarBocadillo(),9e3),this.activo&&this.playAudioUrl(r,e)}ocultarBocadillo(){document.getElementById("iaSpeechBubble")?.classList.remove("active")}triggerFlagReaction(e){if(!e.correct){this.hablar(`\xA1Ja, ja! Intento fallido de ${e.teamName}. Mis defensas siguen intactas.`,this.nivelEnojo,this.manifest.noUrl);return}if(e.completedAll){this.hablar(`\xA1IMPOSIBLE! ${e.teamName} ha derribado TODAS mis defensas. \xA1Tenemos campe\xF3n!`,4,this.manifest.victoryUrl);return}let o=this.resolveTierAudioList(e.teamScoreAfter),r=o.length>0?o[Math.floor(Math.random()*o.length)]:this.manifest.yayUrl,a=e.teamScoreAfter<=2?1:e.teamScoreAfter<=5?2:e.teamScoreAfter<=8?3:4;this.hablar(`\xA1Brecha detectada! ${e.teamName} suma ${e.teamScoreAfter} punto(s) en el marcador.`,a,r)}checkGlobalAuditorioMilestones(e,o){if(e<=this.lastCelebratedGlobalMax||e<=0)return;if(this.lastCelebratedGlobalMax=e,e>=10){this.hablar(`\xA1ALERTA TOTAL! ${o||"Un equipo"} complet\xF3 los 10 desaf\xEDos.`,4,this.manifest.victoryUrl);return}let r=this.resolveTierAudioList(e);if(r.length>0){let a=r[Math.floor(Math.random()*r.length)];this.hablar(`\u26A1 Avance en sala: alg\xFAn equipo alcanz\xF3 ${e} bandera(s).`,e>=6?3:2,a)}}resolveTierAudioList(e){return e<=1?this.manifest.bandera1||[]:e===2?this.manifest.bandera2||[]:e<=4?this.manifest.bandera3||[]:e<=7?this.manifest.bandera4||[]:this.manifest.bandera5||[]}hacerBurla(){let e=this.equipoNombre||"tu equipo",o={1:[`Monitoreando a ${e}: cada petici\xF3n pasa por mi filtro digital.`,"Bienvenidos al Hackat\xF3n UPTPC. Veo sus intentos vacilantes en mis logs."],2:[`La presi\xF3n sube para ${e}. \xBFCreen que sus scripts podr\xE1n contra mi n\xFAcleo?`,`El reloj no perdona a ${e}. Mis cortafuegos siguen firmes.`],3:[`\xA1Alerta! ${e} intenta vulnerar capas profundas. \xA1Desplegando contramedidas!`,`Mis sensores marcan sobrecarga por culpa de ${e}. \xA1No festejen a\xFAn!`],4:[`\xA1C\xD3DIGO ROJO! ${e} amenaza mi n\xFAcleo central. \xA1Jam\xE1s ceder\xE9 el servidor!`,`\xA1ALERTA M\xC1XIMA! Overclockeando mis defensas contra ${e}.`]},r=o[this.nivelEnojo]??o[1],a=this.tauntIdx[this.nivelEnojo]??0;this.tauntIdx[this.nivelEnojo]=(a+1)%r.length,this.hablar(r[a],this.nivelEnojo)}hablarPistaSarcastica(e){let r={login_inseguro:["\xBFMirando la pantalla sin presionar F12? Los programadores distra\xEDdos dejan comentarios en el HTML.","Inspecciona el c\xF3digo fuente del modal; nadie dijo que el administrador ocultara bien su clave."],crypto:["Base64 es un cl\xE1sico... aunque una sola pasada de decodificaci\xF3n quiz\xE1 no baste.","\xBFProbaste CyberChef aplicando Base64 de forma iterativa?"],buffer_overflow:["La memoria reservada mide 64 bytes y el EBP ocupa 4... haz la suma antes de inyectar EIP.","Sobrescribe 68 bytes y apunta a `FLAG_SECRETA` o `f1e2d3c4`."],command_injection:["Prueba `ssh invitado@server-hackaton.uptpc.edu.ve` en la terminal emulada y no olvides `sudo su`.","Hay 3 sectores repartidos entre `/var/www/html`, `/home/invitado` y `/etc/secret_vault`."],file_upload:["El endpoint `/login` de esa API no filtra bien las comillas simples ni el operador OR.",`Env\xEDa JSON \`{"nombre": "admin' OR '1'='1", "password": ""}\`.`],broken_auth:["Una imagen vale m\xE1s que mil p\xEDxeles cuando revisas sus bits menos significativos (LSB).","Descarga `hacker.png` y analiza qu\xE9 dice el texto incrustado."],idor:["Abre F12 \u2192 Red (Network) y revisa los Response Headers, o inspecciona la pantalla de acceso."],biometrico:["\xBFViste los puntos y rayas luminosos? Ese c\xF3digo Morse es literalmente el patr\xF3n del 1 al 9.","Cuidado: 3 fallos bloquean el panel biom\xE9trico durante 15 segundos."],xxe:["El l\xEDmite antifraude por transferencia es $160,000. \xBFQu\xE9 pasa si cambias `origen` y `destino` en la URL de confirmaci\xF3n?"],race_condition:["Revisa la cabecera `X-Final-Challenge-Gateway` en Red, decodifica el payload Base64 y responde antes de 5 minutos."]}[e]??["Explora los detalles de la interfaz, cabeceras HTTP y respuestas del servidor."],a=this.hintIdx[e]??0;this.hintIdx[e]=(a+1)%r.length,this.hablar(r[a],this.nivelEnojo)}};var Y=new se,m={eventos:[],selectedSlug:null,activeTab:"retos",evento:null,retos:[],ranking:[],miEquipo:null,participante:null,hackathonActivo:!1,clockTimerId:null,syncIntervalId:null,labCleanup:null};function De(){let e=window.location.pathname.replace(/^\/+|\/+$/g,"").split("/").filter(Boolean),o=e.indexOf("competencias");if(o>=0){let a=e[o+1]&&e[o+1]!=="index.html"?decodeURIComponent(e[o+1]):null,p=e[o+2],d=new URLSearchParams(window.location.search),b=d.get("evento")?.trim()||a,h=p==="ranking"||d.get("tab")==="ranking"?"ranking":"retos";return{slug:b||null,tab:h}}let r=new URLSearchParams(window.location.search);return{slug:r.get("evento")?.trim()||null,tab:r.get("tab")==="ranking"?"ranking":"retos"}}function Ee(){m.clockTimerId!==null&&(window.clearInterval(m.clockTimerId),m.clockTimerId=null),m.syncIntervalId!==null&&(window.clearInterval(m.syncIntervalId),m.syncIntervalId=null)}var ce=!1,we="";function xe(t){if(!t||!t.completado||m.retos.length===0)return;let e=`${m.selectedSlug||""}:${t.id}:${t.desafiosCompletados}`;if(we===e)return;we=e;let o=document.getElementById("ctf-congrats-modal"),r=document.getElementById("ctf-congrats-team"),a=document.getElementById("ctf-congrats-score"),p=document.getElementById("ctf-congrats-time");r&&(r.textContent=t.nombreEquipo),a&&(a.textContent=`${t.puntuacionTotal} pts`),p&&(p.textContent=ie(t.tiempoAcumulado)),o&&ae(o)}function Ce(){let t=document.getElementById("ctf-global-clock"),e=document.getElementById("ctf-room-status");if(!m.evento||!t)return;if(m.evento.estado==="archivado"){t.textContent="ARCHIVADO",e&&(e.innerHTML='<span class="badge text-bg-secondary">Archivo Hist\xF3rico (Solo Lectura)</span>');return}let o=ne(m.evento),r=!!(m.evento.iniciado&&o>0);m.hackathonActivo=r,t.textContent=m.evento.iniciado?J(o):"En espera",e&&(r?e.innerHTML='<span class="badge text-bg-success">EN VIVO</span>':m.evento.iniciado&&o<=0?e.innerHTML='<span class="badge text-bg-dark">Tiempo Finalizado</span>':e.innerHTML='<span class="badge text-bg-warning">En espera de inicio</span>'),ce&&!r?(ce=!1,Te()):r&&(ce=!0)}function de(){Ee(),L("ctf-hub-section").classList.remove("d-none"),L("ctf-room-section").classList.add("d-none");let t=L("ctf-events-grid");if(m.eventos.length===0){t.innerHTML=`
      <div class="col-12">
        <div class="uptpc-card p-4 text-center text-muted">
          <i class="bi bi-shield-lock fs-2 d-block mb-2"></i>
          A\xFAn no hay hackatones habilitados p\xFAblicamente. Un administrador puede habilitarlos desde
          <a href="/olimpiadas/admin/competencias/" class="fw-bold">Panel Admin Competencias</a>.
        </div>
      </div>
    `;return}t.innerHTML=m.eventos.map(e=>{let o=e.estado==="activo"?"En Vivo":e.estado==="archivado"?"Archivado (Solo lectura)":e.estado==="finalizado"?"Finalizado":"Abierto a Registro";return`
        <div class="col-md-6">
          <div class="uptpc-card cyber-portal-card p-4 h-100">
            <div class="card-inner-content h-100 d-flex flex-column justify-content-between">
              <div>
                <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                  <span class="badge ${e.estado==="activo"?"text-bg-success":e.estado==="archivado"?"text-bg-secondary":"text-bg-info"}">${l(o)}</span>
                  <span class="badge bg-primary-subtle text-primary border border-primary-subtle">${e.anio} \u2022 ${e.duracionMinutos} min</span>
                </div>
                <h2 class="h5 fw-bold mb-2 text-neon-cyan">${l(e.nombre)}</h2>
                <p class="small text-muted mb-3">${l(e.descripcion||"Competencia CTF de ciberseguridad UPTPC.")}</p>
              </div>
              <div class="d-flex flex-wrap gap-2">
                <button type="button" class="btn btn-sm btn-uptpc js-enter-event" data-slug="${l(e.slug)}">
                  <i class="bi bi-terminal-fill me-1"></i>Entrar al Evento
                </button>
                <button type="button" class="btn btn-sm btn-outline-uptpc js-enter-ranking" data-slug="${l(e.slug)}">
                  <i class="bi bi-trophy me-1"></i>Ver Ranking
                </button>
              </div>
            </div>
          </div>
        </div>
      `}).join(""),t.querySelectorAll(".js-enter-event").forEach(e=>{e.addEventListener("click",()=>void me(e.dataset.slug,"retos"))}),t.querySelectorAll(".js-enter-ranking").forEach(e=>{e.addEventListener("click",()=>void me(e.dataset.slug,"ranking"))})}function He(){let t=L("ctf-team-auth-gate"),e=L("ctf-team-banner"),o=m.evento;if(!o)return;let r=o.estado==="archivado";if(m.miEquipo){t.classList.add("d-none"),e.classList.remove("d-none");let a=m.miEquipo,p=(a.miembros||[]).map(d=>`<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle me-1">${l(d.nombre)}</span>`).join("");e.innerHTML=`
      <div class="uptpc-card p-3 p-md-4 mb-3">
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div class="small text-muted">Equipo Conectado \u2022 ${l(m.participante?.nombre||"")}</div>
            <h2 class="h5 fw-bold mb-1 text-neon-cyan">
              ${l(a.nombreEquipo)}
              <span class="badge bg-primary-subtle text-primary border border-primary-subtle ms-2 font-monospace">C\xF3digo: ${l(a.codigoEquipo)}</span>
            </h2>
            <div class="mt-2">${p}</div>
          </div>
          <div class="d-flex flex-wrap align-items-center gap-3">
            <div class="text-center px-3 py-1 rounded border border-info-subtle">
              <div class="small text-muted">Puntos</div>
              <div class="h5 fw-bold mb-0 text-success" id="ctf-my-score">${a.puntuacionTotal}</div>
            </div>
            <div class="text-center px-3 py-1 rounded border border-info-subtle">
              <div class="small text-muted">Retos</div>
              <div class="h5 fw-bold mb-0 text-info" id="ctf-my-done">${a.desafiosCompletados} / ${m.retos.length}</div>
            </div>
            <button type="button" id="btn-ctf-logout" class="btn btn-sm btn-outline-danger">
              <i class="bi bi-box-arrow-right me-1"></i>Salir del Equipo
            </button>
          </div>
        </div>
        ${r?"":`<form id="ctf-deploy-form" class="row g-2 align-items-end mt-3 pt-3 border-top border-secondary-subtle">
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
    `,L("btn-ctf-logout").addEventListener("click",async()=>{await C(`/competencias/${encodeURIComponent(o.slug)}/logout`,{method:"POST"}),m.miEquipo=null,m.participante=null,await X()}),document.getElementById("ctf-deploy-form")?.addEventListener("submit",async d=>{d.preventDefault(),Z("ctf-room-alert");let b=document.getElementById("ctf-deploy-url-input").value.trim(),h=document.getElementById("ctf-repo-url-input").value.trim();try{let s=await C(`/competencias/${encodeURIComponent(o.slug)}/equipos/${a.id}`,{method:"PATCH",body:{deploymentUrl:b,repoUrl:h}});m.miEquipo={...s.equipo,miembros:a.miembros},D("ctf-room-alert","URL de despliegue actualizada en la tabla de posiciones.","success"),await pe()}catch(s){D("ctf-room-alert",s instanceof Error?s.message:"Error guardando URL","danger")}})}else e.classList.add("d-none"),r?(t.classList.remove("d-none"),t.innerHTML=`
        <div class="alert alert-info small mb-3">
          <i class="bi bi-archive me-1"></i>
          <strong>Hackat\xF3n Archivado (Solo lectura):</strong> puedes explorar los retos y el ranking hist\xF3rico; el registro y el env\xEDo de banderas est\xE1n deshabilitados.
        </div>
      `):(t.classList.remove("d-none"),Ue())}var Q="";function Ue(){let t=m.evento;if(!t)return;let e=L("ctf-team-auth-gate");if(Q===t.slug&&document.getElementById("ctf-create-team-form"))return;Q=t.slug,e.innerHTML=`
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
  `,document.getElementById("ctf-forgot-hint")?.addEventListener("click",()=>{window.alert("FLAG{LOGIN_CLICKABLE_SECRET}")});let o=document.getElementById("ctf-members-rows"),r=[{label:"Capit\xE1n",required:!0},{label:"Miembro 1",required:!0},{label:"Miembro 2",required:!0},{label:"Miembro 3 (Opcional)",required:!1}];for(let a of r){let p=document.createElement("div");p.className="row g-2 align-items-center ctf-mem-row",p.innerHTML=`
      <div class="col-12">
        <span class="small fw-semibold ${a.required?"text-neon-cyan":"text-muted"}">${a.label}${a.required?" *":""}</span>
      </div>
      <div class="col-6">
        <input type="text" class="form-control form-control-sm ctf-mem-name" maxlength="100" placeholder="Nombre completo" ${a.required?"required":""}>
      </div>
      <div class="col-6">
        <input type="text" class="form-control form-control-sm ctf-mem-ci js-digits-only" maxlength="20" pattern="\\d+" placeholder="C\xE9dula (solo n\xFAmeros)" inputmode="numeric" ${a.required?"required":""}>
      </div>
    `,o.appendChild(p)}e.querySelectorAll(".js-digits-only").forEach(a=>{a.addEventListener("input",()=>{let p=a.value.replace(/[^0-9]/g,"");a.value!==p&&(a.value=p)})}),document.getElementById("ctf-create-team-form")?.addEventListener("submit",async a=>{a.preventDefault(),Z("ctf-room-alert");let p=document.getElementById("ctf-new-team-name").value.trim(),d=document.getElementById("ctf-new-deploy-url").value.trim();if(!p){D("ctf-room-alert","El nombre del equipo es obligatorio.","danger");return}let b=Array.from(o.querySelectorAll(".ctf-mem-row")),h=[],s=new Set;for(let u=0;u<b.length;u++){let n=b[u],c=n.querySelector(".ctf-mem-name").value.trim(),i=n.querySelector(".ctf-mem-ci").value.trim();if(!(!c&&!i)){if(c&&!i){D("ctf-room-alert",`El miembro ${u+1} tiene nombre pero falta la c\xE9dula.`,"danger");return}if(!c&&i){D("ctf-room-alert",`El miembro ${u+1} tiene c\xE9dula pero falta el nombre.`,"danger");return}if(!te(i)){D("ctf-room-alert",`La c\xE9dula del miembro ${u+1} solo debe contener n\xFAmeros.`,"danger");return}if(s.has(i)){D("ctf-room-alert",`La c\xE9dula ${i} est\xE1 duplicada en el mismo equipo.`,"danger");return}s.add(i),h.push({nombre:c,cedula:i})}}if(h.length<3){D("ctf-room-alert","Debes registrar al menos 3 miembros completos para el equipo.","danger");return}try{await C(`/competencias/${encodeURIComponent(t.slug)}/equipos`,{method:"POST",body:{nombreEquipo:p,deploymentUrl:d||void 0,participantes:h}}),Q="",await X(),D("ctf-room-alert","\xA1Equipo registrado y sesi\xF3n iniciada!","success")}catch(u){D("ctf-room-alert",u instanceof Error?u.message:"Error registrando equipo","danger")}}),document.getElementById("ctf-join-team-form")?.addEventListener("submit",async a=>{a.preventDefault(),Z("ctf-room-alert");let p=document.getElementById("ctf-join-code").value.trim().toUpperCase(),d=document.getElementById("ctf-join-name").value.trim(),b=document.getElementById("ctf-join-ci").value.trim();if(!p||!d||!te(b)){D("ctf-room-alert","Completa el c\xF3digo de equipo, tu nombre y una c\xE9dula num\xE9rica v\xE1lida.","danger");return}try{await C(`/competencias/${encodeURIComponent(t.slug)}/equipos/unirse`,{method:"POST",body:{codigoEquipo:p,nombre:d,cedula:b}}),Q="",await X(),D("ctf-room-alert","\xA1Te uniste al equipo correctamente!","success")}catch(h){D("ctf-room-alert",h instanceof Error?h.message:"Error uni\xE9ndose","danger")}}),document.getElementById("ctf-login-ci-form")?.addEventListener("submit",async a=>{a.preventDefault(),Z("ctf-room-alert");let p=document.getElementById("ctf-login-ci").value.trim();if(!te(p)){D("ctf-room-alert","La c\xE9dula solo debe contener n\xFAmeros.","danger");return}try{await C(`/competencias/${encodeURIComponent(t.slug)}/equipos/acceso`,{method:"POST",body:{cedula:p}}),Q="",await X()}catch(d){D("ctf-room-alert",d instanceof Error?d.message:"Error de acceso","danger")}})}function Te(){let t=L("ctf-challenges-grid"),e=m.evento;if(!e)return;let o=e.estado==="archivado",r=ne(e),a=!!(m.miEquipo&&!o&&e.iniciado&&r>0);if(!o&&!m.miEquipo){t.innerHTML=`
      <div class="col-12">
        <div class="uptpc-card p-4 text-center text-muted">
          <i class="bi bi-shield-lock fs-2 d-block mb-2 text-neon-cyan"></i>
          Registra tu equipo, \xFAnete con un c\xF3digo o inicia sesi\xF3n con tu c\xE9dula para acceder a los desaf\xEDos CTF.
        </div>
      </div>
    `;return}if(!o&&m.miEquipo&&!e.iniciado){t.innerHTML=`
      <div class="col-12">
        <div class="uptpc-card p-4 text-center border-warning">
          <i class="bi bi-hourglass-split fs-2 d-block mb-2 text-warning"></i>
          <h3 class="h5 fw-bold text-warning mb-2">\u23F3 Esperando inicio del Hackat\xF3n</h3>
          <p class="small text-muted mb-0">
            Tu equipo ya est\xE1 conectado. Los desaf\xEDos se desbloquear\xE1n autom\xE1ticamente cuando el administrador inicie el evento.
          </p>
        </div>
      </div>
    `;return}if(m.retos.length===0){t.innerHTML=`
      <div class="col-12">
        <div class="uptpc-card p-4 text-center text-muted">
          No hay desaf\xEDos activos publicados para este evento todav\xEDa.
        </div>
      </div>
    `;return}let p=!o&&e.iniciado&&r<=0?'<div class="col-12"><div class="alert alert-dark border-warning small mb-1"><i class="bi bi-alarm me-1"></i><strong>\xA1HACKAT\xD3N FINALIZADO!</strong> El tiempo global ha expirado; las respuestas quedaron cerradas.</div></div>':"";t.innerHTML=p+m.retos.map(d=>{let b=d.completado===!0,h=d.modoValidacion==="dataset_csv",s=d.modoValidacion==="respuesta_corta",u=`/olimpiadas/api/competencias/${encodeURIComponent(e.slug)}/retos/${d.id}/dataset/input?download=1`,n=`/olimpiadas/api/competencias/${encodeURIComponent(e.slug)}/retos/${d.id}/dataset/input2?download=1`,c=h?b?"Ver Entrega CSV":"Subir y Validar CSV":s&&(d.hasInputDataset||d.hasInput2Dataset)?"Archivo e Instrucciones IA":"Abrir Laboratorio",i=h||s&&(d.hasInputDataset||d.hasInput2Dataset)?"bi-file-earmark-spreadsheet":"bi-terminal";return`
          <div class="col-md-6 col-xl-4">
            <div class="uptpc-card p-3 h-100 d-flex flex-column justify-content-between ${b?"border-success":""}">
              <div>
                <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                  <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle text-uppercase">${l(d.tipo)}</span>
                  <span class="badge ${b?"text-bg-success":"text-bg-primary"}">${b?"\u2705 Completado":`${d.puntaje} pt(s)`}</span>
                </div>
                <h3 class="h6 fw-bold mb-2">${l(d.nombre)}</h3>
                <p class="small text-muted mb-3">${l(d.descripcion)}</p>
              </div>
              <div>
                <div class="d-flex flex-wrap gap-2 mb-2">
                  <button type="button" class="btn btn-sm btn-outline-uptpc js-open-lab" data-id="${d.id}">
                    <i class="bi ${i} me-1"></i>${c}
                  </button>
                  ${d.hasInputDataset?`<a href="${l(u)}" download="${l(d.inputFilename)}" class="btn btn-sm btn-outline-info">
                           <i class="bi bi-download me-1"></i>${l(d.inputFilename)}
                         </a>`:d.requiereArchivo?`<a href="${l(d.requiereArchivo)}" target="_blank" rel="noopener" download class="btn btn-sm btn-outline-info">
                             <i class="bi bi-download me-1"></i>Archivo
                           </a>`:""}
                  ${d.hasInput2Dataset?`<a href="${l(n)}" download="${l(d.input2Filename)}" class="btn btn-sm btn-outline-info">
                           <i class="bi bi-download me-1"></i>${l(d.input2Filename)}
                         </a>`:""}
                </div>
                ${e.estado==="archivado"?'<div class="small text-secondary"><i class="bi bi-lock me-1"></i>Solo lectura (archivado)</div>':h?`<div class="small ${b?"text-success fw-semibold":a?"text-info":"text-secondary"}">
                           <i class="bi ${b?"bi-check-circle-fill":"bi-cloud-arrow-up"} me-1"></i>
                           ${b?"CSV validado y puntuado":a?'Abre "Subir y Validar CSV" para entregar tu soluci\xF3n.':"Entregas cerradas"}
                         </div>`:`<form class="js-flag-submit-form" data-id="${d.id}">
                           <div class="input-group input-group-sm">
                             <input type="text" class="form-control js-flag-input" data-reto-id="${d.id}"
                               placeholder="${b?"Respuesta validada":a?s?"Respuesta...":"FLAG{...}":"Tiempo cerrado"}"
                               ${b||!a?"disabled":""} required>
                             <button type="submit" class="btn btn-success" ${b||!a?"disabled":""}>
                               ${b?"Listo":"Enviar"}
                             </button>
                           </div>
                         </form>`}
              </div>
            </div>
          </div>
        `}).join(""),t.querySelectorAll(".js-open-lab").forEach(d=>{d.addEventListener("click",()=>{let b=Number(d.dataset.id),h=m.retos.find(s=>s.id===b);h&&Ne(h)})}),t.querySelectorAll(".js-flag-submit-form").forEach(d=>{d.addEventListener("submit",async b=>{b.preventDefault(),Z("ctf-room-alert");let h=Number(d.dataset.id),u=d.querySelector(".js-flag-input").value.trim();if(u)try{let n=await C(`/competencias/${encodeURIComponent(e.slug)}/retos/${h}/flag`,{method:"POST",body:{flag:u}});await $e(n,!0)}catch(n){D("ctf-room-alert",n instanceof Error?n.message:"Error validando respuesta","danger")}})})}async function $e(t,e=!0){if(Y.triggerFlagReaction({correct:t.correct,teamName:m.miEquipo?.nombreEquipo||"Tu equipo",teamScoreAfter:t.puntuacionTotal??(m.miEquipo?.puntuacionTotal||0),completedAll:t.completadoTodo===!0}),t.correct)if(await X(),t.completadoTodo===!0){let o=document.getElementById("ctf-lab-modal");o&&le(o),xe(m.miEquipo)}else e&&re({title:"\xA1Ejercicio Completado!",message:`Tu equipo ha ganado ${t.puntos??1} punto(s).`,variant:"success"},"ctf-room-alert");else e&&re({title:"Respuesta Incorrecta",message:t.message,variant:"warning"},"ctf-room-alert")}async function Ne(t){if(!m.evento)return;let e=L("ctf-lab-modal"),o=L("ctf-lab-modal-title"),r=L("ctf-lab-modal-body");m.labCleanup&&(m.labCleanup(),m.labCleanup=null),Y.setContext({eventoActivo:m.hackathonActivo,equipoNombre:m.miEquipo?.nombreEquipo||null,banderasEquipo:m.miEquipo?.desafiosCompletados||0,manifest:m.evento.audiosManifest,currentChallengeSlug:t.slug});let a=ne(m.evento),p=!!(m.miEquipo&&m.evento.estado!=="archivado"&&m.evento.iniciado&&a>0);ae(e),m.labCleanup=await he(r,o,{eventoSlug:m.evento.slug,reto:t,canSubmit:p,onFlagSolvedOrFound:d=>{let b=document.querySelector(`.js-flag-input[data-reto-id="${t.id}"]`);b&&!b.disabled&&(b.value=d)},onDatasetSubmitted:async d=>{await $e(d,!1)}}),e.addEventListener("hidden.bs.modal",()=>{m.labCleanup?.(),m.labCleanup=null,Y.setContext({eventoActivo:m.hackathonActivo,equipoNombre:m.miEquipo?.nombreEquipo||null,banderasEquipo:m.miEquipo?.desafiosCompletados||0,manifest:m.evento?.audiosManifest||{},currentChallengeSlug:null})},{once:!0})}function Oe(){let t=L("ctf-ranking-tbody");if(m.ranking.length===0){t.innerHTML='<tr><td colspan="7" class="text-center text-muted py-4">A\xFAn no hay equipos inscritos en este hackat\xF3n.</td></tr>';return}t.innerHTML=m.ranking.map((e,o)=>{let r=m.miEquipo?.id===e.id,a=o===0?"\u{1F947}":o===1?"\u{1F948}":o===2?"\u{1F949}":`${o+1}\xB0`,p=ie(e.tiempoAcumulado),d=be(e);return`
        <tr class="${r?"uptpc-my-team-row":""}">
          <td class="fw-bold">${a}</td>
          <td>
            <div class="fw-bold">${l(e.nombreEquipo)} ${r?'<span class="badge bg-info text-dark ms-1">Tu equipo</span>':""}</div>
            <div class="small text-muted">${(e.miembros||[]).map(b=>l(b.nombre)).join(", ")}</div>
          </td>
          <td class="fw-bold text-success">${e.puntuacionTotal}</td>
          <td>${e.desafiosCompletados}</td>
          <td class="font-monospace small">${p}</td>
          <td>
            <span class="badge text-bg-${d.variant}">${d.label}</span>
            ${d.isLate?'<span class="badge bg-warning text-dark ms-1">TARD\xCDO</span>':""}
          </td>
          <td>${ye(e)}</td>
        </tr>
      `}).join("")}async function pe(){if(m.selectedSlug)try{let t=await C(`/competencias/${encodeURIComponent(m.selectedSlug)}/ranking`);m.ranking=t.ranking,m.hackathonActivo=t.hackathonActivo,Oe();let e=t.ranking[0];Y.checkGlobalAuditorioMilestones(t.globalProgress.maxDesafiosEquipo,e?.nombreEquipo)}catch{}}async function X(){if(m.selectedSlug)try{let t=await C(`/competencias/${encodeURIComponent(m.selectedSlug)}`),e=!!m.miEquipo,o=!!m.hackathonActivo;if(m.evento=t.evento,m.retos=t.retos,m.hackathonActivo=t.hackathonActivo,m.miEquipo=t.miEquipo,m.participante=t.participanteActual,e&&!t.miEquipo||o&&!t.hackathonActivo&&t.evento.estado!=="archivado"){let r=document.getElementById("ctf-lab-modal");r&&le(r)}L("ctf-room-title").textContent=t.evento.nombre,L("ctf-room-desc").textContent=t.evento.descripcion||"",Ce(),He(),Te(),await pe(),xe(t.miEquipo),Y.setContext({eventoActivo:t.hackathonActivo,equipoNombre:t.miEquipo?.nombreEquipo||null,banderasEquipo:t.miEquipo?.desafiosCompletados||0,manifest:t.evento.audiosManifest})}catch(t){D("ctf-hub-alert",t instanceof Error?t.message:"No se pudo cargar el evento.","warning"),de()}}function ue(t){m.activeTab=t,L("ctf-tab-retos-pane").classList.toggle("d-none",t!=="retos"),L("ctf-tab-ranking-pane").classList.toggle("d-none",t!=="ranking"),L("ctf-tab-btn-retos").className=t==="retos"?"btn btn-sm btn-uptpc":"btn btn-sm btn-outline-uptpc",L("ctf-tab-btn-ranking").className=t==="ranking"?"btn btn-sm btn-uptpc":"btn btn-sm btn-outline-uptpc"}async function me(t,e){Ee(),Q="",m.selectedSlug=t,L("ctf-hub-section").classList.add("d-none"),L("ctf-room-section").classList.remove("d-none"),ue(e),await X(),m.clockTimerId=window.setInterval(Ce,1e3),m.syncIntervalId=window.setInterval(()=>{X()},12e3)}async function je(){fe("portal"),Y.mount(),L("ctf-back-hub-btn").addEventListener("click",()=>{m.selectedSlug=null,window.history.replaceState({},"","/olimpiadas/competencias/"),de()}),L("ctf-tab-btn-retos").addEventListener("click",()=>ue("retos")),L("ctf-tab-btn-ranking").addEventListener("click",()=>{ue("ranking"),pe()});try{let t=await C("/competencias");m.eventos=t.eventos;let e=De();e.slug?await me(e.slug,e.tab):de()}catch(t){D("ctf-hub-alert",t instanceof Error?t.message:"Error cargando competencias.","danger")}}je();
//# sourceMappingURL=competencias.js.map
