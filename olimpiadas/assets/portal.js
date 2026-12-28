var Mt=Object.defineProperty;var Lt=(e,t,a)=>t in e?Mt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:a}):e[t]=a;var We=(e,t,a)=>Lt(e,typeof t!="symbol"?t+"":t,a);var ge={registro:"register",registrar:"register",reglas:"rules",rubrica:"rules",guia:"rules",avances:"progress",progreso:"progress",clasificacion:"leaderboard",podio:"leaderboard"},Pt={register:"registro",rules:"reglas",progress:"avances",leaderboard:"clasificacion"};function re(e){return e?e.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""):""}function Ct(e){return e.replace(/^\/+|\/+$/g,"").split("/").filter(Boolean).map(t=>{try{return decodeURIComponent(t)}catch{return t}}).filter(t=>t!=="index.html")}function Y(e,t=""){let a=Ct(e),i=new URLSearchParams(t),s=ge[re(i.get("seccion")||i.get("tab")||"")]??null,r=a.findIndex(m=>re(m)==="olimpiadas");if(r>=0){let m=a[r+1],l=ge[re(m)];return l?{tab:l,hasExplicitSection:!0,isShortRoot:!1}:s?{tab:s,hasExplicitSection:!0,isShortRoot:!1}:{tab:"register",hasExplicitSection:!1,isShortRoot:!1}}let c=ge[re(a[0])];return c?{tab:c,hasExplicitSection:!0,isShortRoot:!0}:{tab:s??"register",hasExplicitSection:!!s,isShortRoot:!1}}function fe(e,t=!1){let a=Pt[e];return t?`/${a}`:`/olimpiadas/${a}`}var ve="UPTPC";var j=["Capit\xE1n / L\xEDder T\xE9cnico","Programador Full-Stack","Programador Backend","Programador Frontend","Dise\xF1ador UI/UX","Fusionador (Integrador Git / Merges)","Verificador / QA (Pruebas)","Remaster / Refactorizador","Arquitecto de Software","Base de Datos / DevOps","Documentador / Presentaci\xF3n","Seguridad / Auditor"],St=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],ea=St[0];function Z(e){let t=e.trim();return t?(t=t.replace(/^https?:\/\/(?:www\.)?github\.com\//i,""),t=t.replace(/^(?:www\.)?github\.com\//i,""),t=t.split(/[/?#]/)[0]??"",t.trim().replace(/^@+/,"")):""}function Xe(e){let t=e.trim();return t?(t=t.replace(/^https?:\/\/(?:www\.)?github\.com\//i,""),t=t.replace(/^(?:www\.)?github\.com\//i,""),t=t.replace(/^UPTPC\//i,""),t=t.replace(/\.git$/i,""),t=t.replace(/^\/+|\/+$/g,""),t.trim()):""}function Ye(e){return/^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/.test(e.trim())}function ye(e){return!Array.isArray(e)||e.length===0?null:e.find(t=>t.isCaptain)??e[0]??null}function G(e,t){let a=ye(e);return!a||!t?!1:a.github.toLowerCase()===Z(t).toLowerCase()}function Q(e){if(!e)return"Sin registro";let t=e.includes("T")?e:`${e.replace(" ","T")}Z`,a=new Date(t);return Number.isNaN(a.getTime())?e:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(a)}function Qe(e){let t=(e.repoSlug??"").trim().replace(/^UPTPC\//i,""),a=t.length>0,i=a?t:"<tu-repo>",s=a?(e.repoUrl||`https://github.com/${ve}/${i}`).replace(/\/+$/,""):`https://github.com/${ve}/<tu-repo>`,r=`${s}/invitations`,c=`${s}.git`,m=`git@github.com:${ve}/${i}.git`,l=e.protocol==="ssh"?"ssh":"https",b=l==="ssh"?m:c,u=(e.githubUsername??"").trim().replace(/^@+/,""),f=((e.displayName??"").trim()||u||"Tu Nombre").replace(/["`$\\]/g,"").trim()||u||"Tu Nombre",p=u?`${u}@users.noreply.github.com`:"<tu-usuario>@users.noreply.github.com",E=u?` (${u})`:"",w=[`git config --global user.name "${f}"`,`git config --global user.email "${p}"`].join(`
`),y=[`git clone ${b}`,`cd ${i}`].join(`
`),x=["git checkout -b avance","git push -u origin avance"].join(`
`),v=["git pull origin main","git add .",`git commit -m "feat: describir avance realizado${E}"`,"git push"].join(`
`),T=["git checkout main","git pull origin main","git merge avance","git push origin main"].join(`
`),h=[`# 1. Aceptar invitaci\xF3n primero en: ${r}`,"# 2. Configurar Git (solo la primera vez en tu PC)",w,"",`# 3. Descargar (clonar) el repositorio en tu PC (${l.toUpperCase()})`,y,"","# 4. Crear tu rama de trabajo opcional (avance o produccion)",x,"","# 5. Guardar tus cambios y subir avances",v,"","# 6. Consolidar entrega final en la rama oficial main (\xFAnica evaluada)",T].join(`
`);return{hasRepo:a,repoSlug:i,repoUrl:s,invitationsUrl:r,cloneUrl:b,httpsUrl:c,sshUrl:m,gitUserName:f,gitUserEmailHint:p,firstTimeConfigCommands:w,cloneCommands:y,workBranchCommands:x,saveAndPushCommands:v,deliverMainCommands:T,fullScript:h}}function O(e){return Number.isFinite(e)?Math.max(0,Math.min(100,Math.round(e))):0}function Je(e,t=88){let a=O(e),i=Math.max(a,Math.min(99,O(t)));if(a>=i)return a;let s=i-a,r=Math.max(1,Math.min(7,Math.ceil(s*.18)));return Math.min(i,a+r)}var At="/olimpiadas/api",le=class extends Error{constructor(a,i){super(i);We(this,"status");this.status=a}};async function M(e,t={}){let a=await fetch(`${At}${e}`,{method:t.method??"GET",credentials:"same-origin",headers:t.body!==void 0?{"Content-Type":"application/json"}:void 0,body:t.body!==void 0?JSON.stringify(t.body):void 0}),i;try{i=await a.json()}catch{throw new le(a.status,`Respuesta inv\xE1lida del servidor (HTTP ${a.status}).`)}if(!a.ok||!i.ok){let s=i.ok?`Error HTTP ${a.status}`:i.error;throw new le(a.status,s)}return i.data}function o(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function d(e){let t=document.getElementById(e);if(!t)throw new Error(`Elemento #${e} no encontrado en el DOM.`);return t}function C(e,t,a="info"){let i=document.getElementById(e);i&&(i.innerHTML=`
    <div class="alert alert-${a} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${o(t)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}var It={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function Ht(){let e=document.getElementById("uptpc-feedback-modal");return e||(e=document.createElement("div"),e.id="uptpc-feedback-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function U(e,t){let a=e.variant??"info";t&&C(t,e.message,a);let i=It[a],s=Ht(),r=d("uptpc-fb-header"),c=d("uptpc-fb-close-x"),m=d("uptpc-fb-title"),l=d("uptpc-fb-icon"),b=d("uptpc-fb-message"),u=d("uptpc-fb-details"),g=d("uptpc-fb-ok");r.className=`modal-header ${i.headerCls}`,r.style.background=a==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",c.className=a==="warning"?"btn-close":"btn-close btn-close-white",m.textContent=e.title??i.defaultTitle,l.className=`bi ${i.iconCls}`,b.textContent=e.message,g.className=`btn btn-sm px-4 ${i.btnCls}`,e.details&&e.details.length>0?(u.classList.remove("d-none"),u.innerHTML=e.details.map(f=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${o(f.label)}:</span>
             <span class="fw-semibold text-end">${o(f.value)}</span>
           </div>`).join("")):(u.classList.add("d-none"),u.innerHTML=""),D(s)}function D(e){window.bootstrap?.Modal?.getOrCreateInstance(e).show()}var q=0,ce=null,de=null;function he(){ce!==null&&(window.clearInterval(ce),ce=null),de!==null&&(window.clearInterval(de),de=null)}function Rt(e){if(e<1)return"";if(e<60)return`${e}s`;let t=Math.floor(e/60),a=e%60;return`${t}m ${String(a).padStart(2,"0")}s`}function Ut(e){let t=(e||"bi-arrow-repeat").trim();return t.startsWith("bi ")?t:`bi ${t}`}function kt(){let e=document.getElementById("uptpc-loading-modal");return e||(e=document.createElement("div"),e.id="uptpc-loading-modal",e.className="uptpc-loading-overlay",e.setAttribute("role","dialog"),e.setAttribute("aria-modal","true"),e.setAttribute("aria-hidden","true"),e.setAttribute("aria-labelledby","uptpc-load-title"),e.setAttribute("aria-describedby","uptpc-load-message"),e.innerHTML=`
    <div id="uptpc-load-dialog" class="uptpc-loading-dialog" data-accent="cyan">
      <div class="uptpc-loading-header">
        <div class="d-flex align-items-center gap-2">
          <i id="uptpc-load-header-icon" class="bi bi-arrow-repeat"></i>
          <h2 id="uptpc-load-title" class="h6 fw-bold mb-0"></h2>
        </div>
        <span class="uptpc-loading-live-pill">
          <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
          <span>Procesando</span>
        </span>
      </div>
      <div class="uptpc-loading-body">
        <div class="uptpc-loading-orb-wrap mb-3" aria-hidden="true">
          <div class="uptpc-loading-orb">
            <span class="uptpc-loading-orb-ring"></span>
            <i id="uptpc-load-orb-icon" class="bi bi-arrow-repeat"></i>
          </div>
        </div>
        <p id="uptpc-load-message" class="fw-semibold mb-3 text-center"></p>
        <div class="d-flex justify-content-between align-items-center gap-2 mb-2 small">
          <span id="uptpc-load-step" class="text-muted fw-semibold"></span>
          <span id="uptpc-load-percent" class="badge bg-primary-subtle text-primary border border-primary-subtle font-monospace">0%</span>
        </div>
        <div class="progress uptpc-loading-progress" role="progressbar" aria-label="Progreso de la operaci\xF3n" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <div id="uptpc-load-bar" class="progress-bar progress-bar-striped progress-bar-animated" style="width: 0%;"></div>
        </div>
        <div class="d-flex justify-content-between align-items-center gap-2 mt-3 small text-muted">
          <span id="uptpc-load-hint"><i class="bi bi-hourglass-split me-1"></i>Espera un momento, no cierres ni recargues esta ventana.</span>
          <span id="uptpc-load-elapsed" class="font-monospace flex-shrink-0"></span>
        </div>
      </div>
    </div>
  `,document.body.appendChild(e),e)}function Bt(e){he();let t=++q,a=kt(),i=d("uptpc-load-dialog"),s=d("uptpc-load-header-icon"),r=d("uptpc-load-orb-icon"),c=d("uptpc-load-title"),m=d("uptpc-load-message"),l=d("uptpc-load-step"),b=d("uptpc-load-percent"),u=d("uptpc-load-bar"),g=u.parentElement,f=d("uptpc-load-hint"),p=d("uptpc-load-elapsed"),E=Ut(e.iconClass),w=e.accent??"cyan",y=O(e.initialPercent??12),x=Math.max(y,Math.min(96,O(e.autoCap??86))),v=Date.now(),T=L=>{let A=O(L);y=A,u.style.width=`${A}%`,b.textContent=`${A}%`,g?.setAttribute("aria-valuenow",String(A))};i.dataset.accent=w,s.className=E,r.className=E,c.textContent=e.title,m.textContent=e.message,l.textContent=e.stepLabel??"Iniciando operaci\xF3n...",f.innerHTML=`<i class="bi bi-hourglass-split me-1"></i>${o(e.hint??"Espera un momento, no cierres ni recargues esta ventana.")}`,p.textContent="",u.classList.add("progress-bar-striped","progress-bar-animated"),u.style.transition="none",T(y),u.offsetWidth,u.style.transition="",a.setAttribute("aria-hidden","false"),a.setAttribute("aria-busy","true"),a.classList.add("is-visible"),ce=window.setInterval(()=>{if(q!==t)return;let L=Je(y,x);L>y&&T(L)},450),de=window.setInterval(()=>{if(q!==t)return;let L=Math.floor((Date.now()-v)/1e3);p.textContent=Rt(L)},1e3);let h=()=>{q===t&&(he(),a.classList.remove("is-visible"),a.setAttribute("aria-hidden","true"),a.removeAttribute("aria-busy"))};return{update:(L,A,se)=>{if(q!==t)return;let ne=Math.max(y,O(L));T(ne),typeof A=="string"&&A.trim()&&(m.textContent=A),typeof se=="number"&&(x=Math.max(ne,Math.min(98,O(se))))},setStep:L=>{q===t&&(l.textContent=L)},finish:async L=>{q===t&&(he(),T(100),u.classList.remove("progress-bar-animated"),l.textContent="Completado",L&&L.trim()&&(m.textContent=L),await new Promise(A=>{window.setTimeout(A,220)}),h())},close:h}}async function _(e,t){let a=Bt(e);try{let i=await t(a);return await a.finish(e.doneMessage),i}catch(i){throw a.close(),i}}function Nt(){let e=document.getElementById("uptpc-image-modal");if(e)return e;e=document.createElement("div"),e.id="uptpc-image-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
    <div class="modal-dialog modal-xl modal-fullscreen-sm-down modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg">
        <div class="modal-header text-white" style="background: linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%);">
          <div>
            <h2 id="uptpc-img-modal-title" class="modal-title h6 fw-bold mb-0"></h2>
            <div id="uptpc-img-modal-meta" class="small text-white text-opacity-75"></div>
          </div>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
        </div>
        <div id="uptpc-img-modal-body" class="modal-body p-3 text-center bg-light" style="overflow: auto; max-height: 82vh;">
          <img id="uptpc-img-modal-img" src="" alt="Imagen ampliada del evento" class="rounded shadow-sm" style="width: auto; height: auto; max-width: 100%; max-height: 76vh;">
        </div>
        <div class="modal-footer bg-light d-flex flex-wrap justify-content-between gap-2">
          <button type="button" id="uptpc-img-modal-zoom-btn" class="btn btn-sm btn-outline-uptpc">
            <i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)
          </button>
          <button type="button" class="btn btn-sm btn-uptpc px-4" data-bs-dismiss="modal">Cerrar</button>
        </div>
      </div>
    </div>
  `,document.body.appendChild(e);let t=d("uptpc-img-modal-zoom-btn"),a=d("uptpc-img-modal-img");return t.addEventListener("click",()=>{a.dataset.zoomMode==="full"?(a.dataset.zoomMode="fit",a.style.maxWidth="100%",a.style.maxHeight="76vh",t.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)'):(a.dataset.zoomMode="full",a.style.maxWidth="none",a.style.maxHeight="none",t.innerHTML='<i class="bi bi-fullscreen-exit me-1"></i>Ajustar a pantalla')}),e}function Ke(e){let t=Nt(),a=d("uptpc-img-modal-title"),i=d("uptpc-img-modal-meta"),s=d("uptpc-img-modal-body"),r=d("uptpc-img-modal-img"),c=d("uptpc-img-modal-zoom-btn");a.textContent=e.title||"Imagen del Evento",i.textContent=e.subtitle||"",r.dataset.zoomMode="fit",r.style.width="auto",r.style.height="auto",r.style.maxWidth="100%",r.style.maxHeight="76vh",c.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)',s.scrollTop=0,s.scrollLeft=0;let m=()=>{if(r.naturalWidth>0&&r.naturalHeight>0){let l=`${r.naturalWidth} \xD7 ${r.naturalHeight} px`;i.textContent=e.subtitle?`${e.subtitle} \u2022 ${l}`:l}};r.onload=m,r.alt=e.title||"Imagen del evento",r.src=e.imageUrl,m(),D(t)}function Ot(){let e=document.getElementById("uptpc-pdf-modal");return e||(e=document.createElement("div"),e.id="uptpc-pdf-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
    <div class="modal-dialog modal-xl modal-fullscreen-md-down modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg">
        <div class="modal-header text-white" style="background: linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%);">
          <div>
            <h2 id="uptpc-pdf-modal-title" class="modal-title h6 fw-bold mb-0"></h2>
            <div id="uptpc-pdf-modal-subtitle" class="small text-white text-opacity-75"></div>
          </div>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
        </div>
        <div class="modal-body p-0 bg-dark-subtle">
          <iframe id="uptpc-pdf-modal-frame" title="Visor PDF en l\xEDnea" style="width: 100%; height: 76vh; border: 0; display: block;"></iframe>
        </div>
        <div class="modal-footer bg-light d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span class="small text-muted">
            <i class="bi bi-cloud-check me-1 text-primary"></i>Alojado en Cloudflare R2 \u2022 Si tu m\xF3vil no muestra la vista previa, usa Descargar PDF.
          </span>
          <div class="d-flex gap-2">
            <a id="uptpc-pdf-modal-download" href="#" download class="btn btn-sm btn-uptpc">
              <i class="bi bi-download me-1"></i>Descargar PDF
            </a>
            <button type="button" class="btn btn-sm btn-outline-secondary px-3" data-bs-dismiss="modal">Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  `,document.body.appendChild(e),e)}function Ze(e){let t=Ot(),a=d("uptpc-pdf-modal-title"),i=d("uptpc-pdf-modal-subtitle"),s=d("uptpc-pdf-modal-frame"),r=d("uptpc-pdf-modal-download");a.textContent=e.title,i.textContent=e.subtitle||"",s.getAttribute("src")!==e.viewUrl&&s.setAttribute("src",e.viewUrl),r.href=e.downloadUrl,r.download=e.downloadFileName||"documento.pdf",D(t)}function et(e){let a={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[e]??{cls:"text-bg-secondary",label:e};return`<span class="badge ${a.cls}">${o(a.label)}</span>`}function tt(e,t){if(e==="BRANCH")return t==="MEMBER_CHANGE"?'<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle"><i class="bi bi-people-fill me-1"></i>BIT\xC1CORA EQUIPO</span>':t==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-trash me-1"></i>RAMA ELIMINADA</span>':t==="UPDATED"?'<span class="badge uptpc-badge-updated"><i class="bi bi-arrow-up-circle me-1"></i>RAMA ACTUALIZADA</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-diagram-2 me-1"></i>RAMA CREADA</span>';let i={COMMIT:{cls:"bg-primary-subtle text-primary border border-primary-subtle",icon:"bi-git",label:"COMMIT"},MERGE:{cls:"bg-success-subtle text-success border border-success-subtle",icon:"bi-sign-merge-left",label:"MERGE"}}[e]??{cls:"bg-secondary",icon:"bi-circle",label:e};return`<span class="badge ${i.cls}"><i class="bi ${i.icon} me-1"></i>${o(i.label)}</span>`}function at(e){return e?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function xe(e,t={}){if(e.length===0)return`
      <tr>
        <td colspan="${t.showNotes?9:8}" class="text-center text-muted py-4 small">
          ${o(t.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `;let a=t.olympiadStatus==="CLOSED";return[...e].sort((s,r)=>r.totalScore-s.totalScore||r.rubricScore-s.rubricScore||s.id-r.id).map((s,r)=>({...s,rank:r+1})).map(s=>{let r=t.inspectableTeamIds==="ALL"||t.inspectableTeamIds instanceof Set&&t.inspectableTeamIds.has(s.id),c=t.highlightTeamIds?.has(s.id)??!1,m;a?m=s.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1 Oro</span>':s.rank===2?'<span class="badge" style="background: linear-gradient(135deg, #f1f5f9, #94a3b8); color: #0f172a;"><i class="bi bi-trophy-fill me-1"></i>#2 Plata</span>':s.rank===3?'<span class="badge text-white" style="background: linear-gradient(135deg, #d97706, #92400e);"><i class="bi bi-trophy-fill me-1"></i>#3 Bronce</span>':`<span class="fw-semibold text-muted small">#${s.rank}</span>`:m=`<span class="fw-semibold text-muted small">#${s.rank}</span>`;let l=s.members.map(w=>`@${w.github}`).join(", "),b=t.showNotes?`<td class="small text-muted text-break" style="white-space: pre-line;">${o(s.evaluatorNotes||"\u2014")}</td>`:"",u=c?'<span class="badge bg-primary ms-1" style="font-size: 0.68rem;">Tu equipo</span>':"",g=r?`<div class="mt-1">
             <button type="button" class="btn btn-xs btn-outline-uptpc js-inspect-team" data-inspect-team-id="${s.id}">
               <i class="bi bi-diagram-3 me-1"></i>Ver ramas y l\xEDnea
             </button>
           </div>`:"",f=r?`class="team-row-clickable ${c?"table-primary uptpc-my-team-row":""}" data-inspect-team-id="${s.id}" title="Haz clic para ver ramas, aportes y l\xEDnea de tiempo"`:c?'class="table-primary uptpc-my-team-row"':"",p=[];if(s.githubPagesUrl&&p.push(`
          <a href="${o(s.githubPagesUrl)}" target="_blank" rel="noopener" class="btn btn-xs btn-outline-success js-deploy-link js-deploy-pages" title="Abrir proyecto desplegado en GitHub Pages">
            <i class="bi bi-globe2 me-1"></i>GitHub Pages
          </a>`),s.vercelUrl){let w=(()=>{try{return new URL(s.vercelUrl).hostname.toLowerCase().endsWith(".vercel.app")}catch{return!1}})(),y=w?'<i class="bi bi-triangle-fill me-1"></i>Vercel':'<i class="bi bi-box-arrow-up-right me-1"></i>Web',x=w?"Abrir proyecto desplegado en Vercel":"Abrir sitio web de despliegue",v=`
          <a href="${o(s.vercelUrl)}" target="_blank" rel="noopener" class="btn btn-xs btn-outline-info js-deploy-link js-deploy-vercel" title="${x}">
            ${y}
          </a>`;t.allowManageVercel?p.push(`
            <span class="btn-group btn-group-xs deploy-vercel-group" role="group">
              ${v}
              <button type="button" class="btn btn-xs btn-outline-danger js-clear-vercel" data-team-id="${s.id}" title="Quitar enlace de despliegue" aria-label="Quitar enlace de despliegue">
                <i class="bi bi-x-lg"></i>
              </button>
            </span>`):p.push(v)}let E=p.length>0?`<div class="d-flex flex-wrap gap-1 mt-1">${p.join("")}</div>`:"";return`
        <tr ${f}>
          <td class="text-center align-middle">${m}</td>
          <td class="align-middle">
            <div class="fw-bold text-break" style="font-size: 0.88rem;">${o(s.projectName)}${u}</div>
            <div class="text-muted text-break" style="font-size: 0.77rem;">Equipo: ${o(s.teamName)}</div>
            <div class="text-secondary text-break" style="font-size: 0.74rem;">${o(l)}</div>
          </td>
          <td class="align-middle">
            <a href="${o(s.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold text-break" style="color: var(--uptpc-blue); font-size: 0.82rem;">
              <i class="bi bi-github me-1"></i>UPTPC/${o(s.githubRepo)}
            </a>
            <div class="text-muted" style="font-size: 0.73rem;">Sync: ${o(Q(s.lastSyncedAt))}</div>
            ${E}
          </td>
          <td class="align-middle">${at(s.mainFrozen)}</td>
          <td class="text-center align-middle">
            <div class="d-inline-flex flex-wrap justify-content-center gap-1">
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${s.activity.commits} C</span>
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${s.activity.branches} R</span>
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${s.activity.merges} M</span>
            </div>
            ${g}
          </td>
          <td class="text-end align-middle fw-semibold" style="font-size: 0.84rem;">${s.rubricScore.toFixed(2)}</td>
          <td class="text-end align-middle fw-semibold text-primary" style="font-size: 0.84rem;">+${s.manualBonusScore.toFixed(2)}</td>
          <td class="text-end align-middle">
            <span class="fw-bold" style="color: var(--uptpc-blue); font-size: 0.92rem;">${s.totalScore.toFixed(2)}</span>
          </td>
          ${b}
        </tr>
      `}).join("")}var Te=new WeakMap;function it(e,t,a){let i=Te.has(e);Te.set(e,{teams:t,onInspect:a}),!i&&e.addEventListener("click",s=>{let r=s.target;if(!r||r.closest("a, .js-clear-vercel"))return;let c=r.closest("[data-inspect-team-id]");if(!c)return;let m=Number(c.dataset.inspectTeamId),l=Te.get(e),b=l?.teams.find(u=>u.id===m);b&&l&&l.onInspect(b)})}function st(e){return Math.round(e.reduce((t,a)=>t+(Number(a.maxPoints)||0),0)*100)/100}function we(e,t="A\xFAn no se han configurado criterios de r\xFAbrica para esta olimpiada."){return e.length===0?`
      <div class="alert alert-light border small text-muted mb-0">
        <i class="bi bi-info-circle me-1 text-primary"></i>${o(t)}
      </div>`:`
    <div class="table-responsive">
      <table class="table table-hover align-middle mb-0">
        <thead>
          <tr>
            <th class="text-center" style="width: 56px;">#</th>
            <th>Criterio y Descripci\xF3n</th>
            <th class="text-end" style="width: 130px;">Puntaje M\xE1x.</th>
          </tr>
        </thead>
        <tbody>${e.map((i,s)=>`
        <tr>
          <td class="text-center align-middle fw-semibold text-muted">${s+1}</td>
          <td class="align-middle">
            <div class="fw-bold text-break">${o(i.title)}</div>
            <div class="small text-muted text-break">${o(i.description||"Sin descripci\xF3n adicional.")}</div>
          </td>
          <td class="text-end align-middle text-nowrap">
            <span class="badge bg-primary-subtle text-primary-emphasis border border-primary-subtle">${Number(i.maxPoints)} pts</span>
          </td>
        </tr>`).join("")}</tbody>
      </table>
    </div>`}function nt(e){return e.length===0?`
      <div class="mb-2">A\xFAn no hay criterios espec\xEDficos configurados en <code>/olimpiadas/admin</code>. Aplican los criterios generales:</div>
      <ul class="mb-0 ps-3 d-flex flex-column gap-1">
        <li>Historial y claridad de los <strong>commits</strong>.</li>
        <li>Organizaci\xF3n de <strong>ramas</strong> y fusiones.</li>
        <li>Limpieza y documentaci\xF3n en producci\xF3n.</li>
        <li>Uso obligatorio de <strong>GNU GPL v3.0</strong>.</li>
        <li>Cero contenido con propiedad intelectual ajena.</li>
      </ul>`:`
    <div class="d-flex flex-column gap-2">
      ${e.map((t,a)=>`
          <div class="p-2 rounded border">
            <div class="d-flex justify-content-between align-items-start gap-2">
              <span class="fw-semibold text-break">${a+1}. ${o(t.title)}</span>
              <span class="badge bg-primary-subtle text-primary-emphasis border border-primary-subtle text-nowrap">${Number(t.maxPoints)} pts</span>
            </div>
            ${t.description?`<div class="text-muted mt-1 text-break" style="font-size: 0.76rem;">${o(t.description)}</div>`:""}
          </div>`).join("")}
    </div>`}function jt(e){let t=j.map(s=>`<option value="${o(s)}" ${e===s?"selected":""}>${o(s)}</option>`).join(""),i=e&&!j.includes(e)?`<option value="${o(e)}" selected>${o(e)}</option>`:"";return`<select class="form-select form-select-sm tm-role">${t}${i}</select>`}function ot(e,t){let a=!!e.isCaptain,i=e.role||(a?j[0]:j[1]);return`
    <div class="tm-row border rounded p-2 mb-2">
      <div class="row g-2 align-items-center">
        <div class="col-md-3">
          <label class="form-label mb-1" style="font-size: 0.72rem;">Nombre completo *</label>
          <input type="text" class="form-control form-control-sm tm-name" maxlength="80" required value="${o(e.name)}" placeholder="Nombre y apellido">
        </div>
        <div class="col-md-3">
          <label class="form-label mb-1" style="font-size: 0.72rem;">Usuario GitHub *</label>
          <div class="input-group input-group-sm">
            <span class="input-group-text">@</span>
            <input type="text" class="form-control tm-github" maxlength="100" required value="${o(e.github)}" placeholder="usuario">
          </div>
        </div>
        <div class="col-md-4">
          <label class="form-label mb-1" style="font-size: 0.72rem;">Rol / Tarea asignada *</label>
          ${jt(i)}
        </div>
        <div class="col-md-2 d-flex flex-column align-items-end justify-content-between gap-1">
          <div class="form-check mb-0">
            <input class="form-check-input tm-captain" type="radio" name="${o(t)}" ${a?"checked":""} title="Designar como Capit\xE1n">
            <label class="form-check-label small fw-semibold" style="font-size: 0.72rem;">Capit\xE1n</label>
          </div>
          <button type="button" class="btn btn-xs btn-outline-danger tm-remove" title="Quitar integrante">
            <i class="bi bi-trash me-1"></i>Quitar
          </button>
        </div>
      </div>
    </div>`}function Ee(e){let a=e.collaborators.added.some(p=>p.status==="error"||p.status==="not_found")||e.collaborators.removed.some(p=>p.status==="error")||!!e.readmeWarning,i=e.collaborators.added.some(p=>p.status==="invited"),s=e.invitationsUrl||`${e.team.githubUrl}/invitations`,r=e.collaborators.removed.map(p=>{let E=p.status==="removed"?"bg-success":p.status==="error"?"bg-danger":"bg-secondary",w=p.status==="removed"?"Permiso revocado":p.detail||p.status;return`<li>Salida <code>@${o(p.username)}</code> \u2014 <span class="badge ${E}">${o(w)}</span></li>`}).join(""),c=e.collaborators.added.map(p=>{let E=p.status==="invited"||p.status==="already_collaborator"?"bg-success":p.status==="error"?"bg-danger":"bg-warning text-dark",w=p.status==="invited"?"Invitaci\xF3n push enviada":p.status==="already_collaborator"?"Colaborador activo":p.detail||p.status;return`<li>Ingreso <code>@${o(p.username)}</code> \u2014 <span class="badge ${E} text-wrap text-start">${o(w)}</span></li>`}).join(""),m=e.readmeUpdated?`<div><span class="badge bg-success me-1">README.md actualizado y validado</span><code>UPTPC/${o(e.team.githubRepo)}</code> (${o(e.team.teamName)})</div>`:e.readmeWarning?`<div class="text-warning-emphasis small mt-1"><i class="bi bi-exclamation-triangle me-1"></i>${o(e.readmeWarning)}</div>`:"",l=i?`<div class="mt-2 small">
         <strong>Paso obligatorio para los nuevos integrantes:</strong> aceptar la invitaci\xF3n en
         <a href="${o(s)}" target="_blank" rel="noopener" class="fw-bold text-break">${o(s)}</a>
       </div>`:"";return{html:`
    <div class="alert alert-${a?"warning":"success"} small py-2 mb-3">
      <div class="fw-bold mb-1"><i class="bi ${a?"bi-exclamation-triangle-fill":"bi-check-circle-fill"} me-1"></i>${a?"Cambios guardados en Turso con advertencias de sincronizaci\xF3n en GitHub":"Cambios guardados y sincronizados con GitHub correctamente"}</div>
      ${m}
      ${r||c?`<ul class="mb-0 mt-1 ps-3">${r}${c}</ul>`:""}
      ${l}
    </div>`,hasWarnings:a}}function $e(e,t){let a=t.idPrefix||"tm",i=`${a}-captain-radio`,s=t.team,r=Math.max(1,t.maxMembers||4),c=s.members.map((y,x)=>({...y,isCaptain:s.members.some(v=>v.isCaptain)?!!y.isCaptain:x===0}));e.innerHTML=`
    <form class="tm-editor-form" novalidate>
      <div class="tm-alert-box">${t.initialAlertHtml||""}</div>
      <div class="row g-2 mb-3 p-2 rounded border" style="background: rgba(255, 255, 255, 0.03);">
        <div class="col-md-4">
          <label for="${o(a)}-project-name" class="form-label mb-1 small fw-bold">Nombre del Proyecto *</label>
          <input type="text" id="${o(a)}-project-name" class="form-control form-control-sm tm-project-name" maxlength="100" required value="${o(s.projectName)}">
        </div>
        <div class="col-md-4">
          <label for="${o(a)}-team-name" class="form-label mb-1 small fw-bold">Nombre del Equipo *</label>
          <input type="text" id="${o(a)}-team-name" class="form-control form-control-sm tm-team-name" maxlength="80" required value="${o(s.teamName)}">
        </div>
        <div class="col-md-4">
          <label for="${o(a)}-github-repo" class="form-label mb-1 small fw-bold">Nombre del Repositorio *</label>
          <div class="input-group input-group-sm">
            <span class="input-group-text">UPTPC/</span>
            <input type="text" id="${o(a)}-github-repo" class="form-control tm-github-repo" maxlength="180" required value="${o(s.githubRepo)}">
          </div>
        </div>
        <div class="col-12">
          <label for="${o(a)}-description" class="form-label mb-1 small fw-semibold">Descripci\xF3n del Proyecto</label>
          <textarea id="${o(a)}-description" class="form-control form-control-sm tm-description" rows="2" maxlength="1200" placeholder="Objetivo y alcance del proyecto...">${o(s.description||"")}</textarea>
        </div>
        <div class="col-12 small text-muted">
          Si cambias el equipo o repositorio, se renombrar\xE1 en GitHub y se validar\xE1/actualizar\xE1 autom\xE1ticamente en <code>README.md</code>.
        </div>
      </div>

      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <div class="small text-muted">
          Al guardar, se <strong>revocan los permisos en GitHub</strong> a quienes salgan del equipo y se <strong>env\xEDa invitaci\xF3n push</strong> a los nuevos integrantes (m\xE1x. ${r}).
        </div>
        <button type="button" class="btn btn-sm btn-outline-uptpc tm-add-btn">
          <i class="bi bi-person-plus me-1"></i>Agregar integrante
        </button>
      </div>

      <div class="tm-rows-container mb-3">
        ${c.map(y=>ot(y,i)).join("")}
      </div>

      <div class="form-check mb-3">
        <input class="form-check-input tm-reinvite-all" type="checkbox" id="${o(a)}-reinvite-all">
        <label class="form-check-label small text-muted" for="${o(a)}-reinvite-all">
          Reenviar invitaciones <code>push</code> en GitHub a todos los integrantes actuales (\xFAtil si alguna invitaci\xF3n expir\xF3 o no lleg\xF3).
        </label>
      </div>

      <div class="mb-3">
        <label for="${o(a)}-reason-input" class="form-label small fw-bold">
          Justificaci\xF3n del cambio (obligatorio para bit\xE1cora, m\xEDn. 5 caracteres) *
        </label>
        <textarea id="${o(a)}-reason-input" class="form-control form-control-sm tm-reason-input" rows="2" minlength="5" maxlength="500" required
          placeholder="Ej: Incorporaci\xF3n de nuevo integrante, actualizaci\xF3n de repositorio o reasignaci\xF3n de roles."></textarea>
      </div>

      <div class="tm-bottom-alert-box"></div>

      <div class="d-flex justify-content-end">
        <button type="submit" class="btn btn-sm btn-uptpc px-4 tm-save-btn">
          <i class="bi bi-check2-circle me-1"></i>Guardar Cambios y Sincronizar GitHub
        </button>
      </div>
    </form>`;let m=e.querySelector(".tm-rows-container"),l=e.querySelector(".tm-add-btn"),b=e.querySelector(".tm-editor-form"),u=e.querySelector(".tm-alert-box"),g=e.querySelector(".tm-bottom-alert-box"),f=e.querySelector(".tm-save-btn");function p(y,x=!1){u.innerHTML=y,g.innerHTML=y,(x?g:u).scrollIntoView({behavior:"smooth",block:"nearest"})}function E(){u.innerHTML="",g.innerHTML=""}function w(){let y=m.querySelectorAll(".tm-row");l.disabled=y.length>=r,y.forEach(x=>{let v=x.querySelector(".tm-remove");v&&(v.disabled=y.length<=1)})}w(),m.addEventListener("click",y=>{let x=y.target.closest(".tm-remove");if(!x||m.querySelectorAll(".tm-row").length<=1)return;let T=x.closest(".tm-row"),h=T?.querySelector(".tm-captain")?.checked;if(T?.remove(),h){let I=m.querySelector(".tm-captain");I&&(I.checked=!0)}w()}),l.addEventListener("click",()=>{if(m.querySelectorAll(".tm-row").length>=r)return;m.insertAdjacentHTML("beforeend",ot({name:"",github:"",role:j[1],isCaptain:!1},i)),w(),m.querySelector(".tm-row:last-child .tm-name")?.focus()}),b.addEventListener("submit",async y=>{y.preventDefault();let x=e.querySelector(".tm-project-name"),v=e.querySelector(".tm-team-name"),T=e.querySelector(".tm-github-repo"),h=e.querySelector(".tm-description"),I=e.querySelector(".tm-reinvite-all"),k=e.querySelector(".tm-reason-input"),X=x?.value.trim()||"",L=v?.value.trim()||"",A=Xe(T?.value||""),se=h?.value.trim()||"",ne=!!I?.checked,Ge=k.value.trim();if(!X||!L||!A){p('<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>Nombre del proyecto, nombre del equipo y nombre del repositorio son obligatorios.</div>',!0),X?L?T?.focus():v?.focus():x?.focus();return}let be=[],qe=new Set,De=Array.from(m.querySelectorAll(".tm-row"));for(let P=0;P<De.length;P++){let B=De[P],_e=B.querySelector(".tm-name"),z=B.querySelector(".tm-github"),xt=B.querySelector(".tm-role"),wt=B.querySelector(".tm-captain"),oe=_e?.value.trim()||"",Fe=z?.value.trim()||"",N=Z(Fe),Et=xt?.value.trim()||"",$t=!!wt?.checked;if(!oe&&!Fe)continue;if(!oe||!N){p(`<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>Completa tanto el <strong>nombre completo</strong> como el <strong>usuario de GitHub</strong> en la fila #${P+1} (o quita la fila vac\xEDa).</div>`,!0),oe?z?.focus():_e?.focus();return}if(!Ye(N)){p(`<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>El usuario de GitHub <code>@${o(N)}</code> en la fila #${P+1} no tiene un formato v\xE1lido (usa solo letras, n\xFAmeros y guiones simples, sin espacios).</div>`,!0),z?.focus();return}let Ve=N.toLowerCase();if(qe.has(Ve)){p(`<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>El usuario <code>@${o(N)}</code> est\xE1 repetido en la lista de integrantes.</div>`,!0),z?.focus();return}qe.add(Ve),z&&z.value.trim()!==N&&(z.value=N),be.push({name:oe,github:N,role:Et,isCaptain:$t})}if(be.length===0){p('<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>El equipo debe tener al menos 1 integrante v\xE1lido.</div>',!0);return}if(Ge.length<5){p('<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>Debes escribir una <strong>justificaci\xF3n del cambio</strong> de al menos 5 caracteres antes de guardar.</div>',!0),k.focus();return}f.disabled=!0;let Tt=f.innerHTML;f.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Sincronizando...',E();try{let P=await M(`/teams/${s.id}/members`,{method:"PUT",body:{projectName:X,teamName:L,description:se,githubRepo:A,members:be,reason:Ge,reinviteAll:ne}}),{html:B}=Ee(P);p(B,!1),k.value="",I&&(I.checked=!1),s=P.team,T&&(T.value=P.team.githubRepo),x&&(x.value=P.team.projectName),v&&(v.value=P.team.teamName),h&&(h.value=P.team.description||""),await t.onSaved(P.team,P)}catch(P){let B=P instanceof Error?P.message:"Error guardando cambios.";p(`<div class="alert alert-danger small py-2 mb-3"><i class="bi bi-x-octagon-fill me-1"></i>${o(B)}</div>`,!0)}finally{f.disabled=!1,f.innerHTML=Tt}})}function zt(){let e=document.getElementById("uptpc-team-members-modal");return e||(e=document.createElement("div"),e.id="uptpc-team-members-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
    <div class="modal-dialog modal-lg modal-dialog-scrollable modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg">
        <div class="modal-header text-white" style="background: linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%);">
          <div>
            <h2 class="modal-title h6 fw-bold mb-0"><i class="bi bi-people-fill me-1"></i>Gestionar Equipo, Integrantes, Roles y Repositorio</h2>
            <div id="tm-modal-subtitle" class="small text-white-50"></div>
          </div>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
        </div>
        <div id="tm-modal-body-host" class="modal-body p-3 p-md-4"></div>
        <div class="modal-footer bg-light d-flex justify-content-end">
          <button type="button" class="btn btn-sm btn-outline-secondary" data-bs-dismiss="modal">Cerrar</button>
        </div>
      </div>
    </div>`,document.body.appendChild(e),e)}function Me(e){let t=zt(),a=t.querySelector("#tm-modal-subtitle"),i=t.querySelector("#tm-modal-body-host");a&&(a.textContent=`${e.team.projectName} (${e.team.teamName}) \u2022 UPTPC/${e.team.githubRepo} \u2022 M\xE1x. ${e.maxMembers} integrantes`),$e(i,{...e,idPrefix:"tm-modal",onSaved:async(s,r)=>{a&&(a.textContent=`${s.projectName} (${s.teamName}) \u2022 UPTPC/${s.githubRepo} \u2022 M\xE1x. ${e.maxMembers} integrantes`),await e.onSaved(s,r)}}),D(t)}function rt(e){let t=document.getElementById("uptpc-header");t&&(t.className="uptpc-header",t.innerHTML=`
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
    `)}function Le(e){let t=e.mostActiveBranch?`<span class="badge bg-warning-subtle text-dark border border-warning text-break" style="font-size: 0.78rem; line-height: 1.25;">\u2B50 ${o(e.mostActiveBranch)}</span>`:'<span class="text-muted" style="font-size: 0.9rem;">\u2014</span>';return`
    <div class="col-6 col-sm-4 col-md">
      <div class="kpi-card h-100">
        <div class="kpi-value">${e.totalCommits}</div>
        <div class="kpi-label">Total Commits</div>
      </div>
    </div>
    <div class="col-6 col-sm-4 col-md">
      <div class="kpi-card h-100">
        <div class="kpi-value text-success">${e.totalMerges}</div>
        <div class="kpi-label">Fusiones (Merges)</div>
      </div>
    </div>
    <div class="col-6 col-sm-4 col-md">
      <div class="kpi-card h-100">
        <div class="kpi-value text-info-emphasis">${e.activeBranches}</div>
        <div class="kpi-label">Ramas Activas</div>
      </div>
    </div>
    <div class="col-6 col-sm-6 col-md">
      <div class="kpi-card h-100">
        <div class="kpi-value text-danger">${e.deletedBranches}</div>
        <div class="kpi-label">Ramas Eliminadas</div>
      </div>
    </div>
    <div class="col-12 col-sm-6 col-md">
      <div class="kpi-card h-100">
        <div class="kpi-value mb-1">${t}</div>
        <div class="kpi-label">Rama M\xE1s Activa</div>
      </div>
    </div>
  `}function Pe(e,t){return e.length===0?`
      <div class="col-12">
        <div class="alert alert-light border small text-muted mb-0">
          Sin aportes registrados todav\xEDa. Haz clic en <strong>Sincronizar desde GitHub</strong> para actualizar commits y ramas.
        </div>
      </div>`:e.map(a=>`
        <div class="col-md-6 col-lg-4">
          <div class="member-contrib-card h-100 ${!!t&&t.toLowerCase()===a.githubUsername.toLowerCase()?"active":""}" data-username="${o(a.githubUsername)}" title="Haz clic para filtrar l\xEDnea de tiempo por @${o(a.githubUsername)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <div class="fw-bold text-break" style="color: var(--uptpc-blue); font-size: 0.86rem;">
                <i class="bi bi-person-circle me-1"></i>@${o(a.githubUsername)}
              </div>
              <span class="badge bg-primary rounded-pill flex-shrink-0" style="font-size: 0.72rem;">${a.commits} commits</span>
            </div>
            <div class="progress mb-2" style="height: 6px;">
              <div class="progress-bar" role="progressbar" style="width: ${a.sharePercent}%; background-color: var(--uptpc-blue);" aria-valuenow="${a.sharePercent}" aria-valuemin="0" aria-valuemax="100"></div>
            </div>
            <div class="text-muted" style="font-size: 0.76rem;">
              ${a.sharePercent}% aporte \u2022 ${a.merges} merges \u2022 ${a.branches} ramas
            </div>
            <div class="text-secondary mt-1" style="font-size: 0.72rem;">\xDAltima: ${o(Q(a.lastActivityAt))}</div>
          </div>
        </div>`).join("")}function Ce(e,t=""){return e.length===0?'<div class="col-12 small text-muted">Sin ramas sincronizadas todav\xEDa.</div>':e.map(a=>{let i=!!t&&t===a.refName,s=["branch-card","branch-card-clickable","h-100",a.status==="DELETED"?"branch-deleted":a.isMostActive?"branch-top":"",i?"branch-selected":""].filter(Boolean).join(" "),r=a.status==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle" style="font-size: 0.68rem;">Eliminada</span>':a.status==="UPDATED"?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 0.68rem;">Actualizada</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle" style="font-size: 0.68rem;">Creada / Activa</span>',c=a.isMostActive?'<span class="badge bg-warning text-dark ms-1" style="font-size: 0.68rem;">\u2B50 M\xE1s activa</span>':"";return`
        <div class="col-md-6 col-lg-4">
          <div class="${s}" data-branch="${o(a.refName)}" title="Clic para filtrar eventos de la rama ${o(a.refName)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <code class="fw-bold text-dark text-break" style="font-size: 0.8rem;">${o(a.refName)}</code>
              <div class="flex-shrink-0 text-end">${r}${c}</div>
            </div>
            <div class="text-muted mb-1" style="font-size: 0.76rem;">
              <strong>${a.commits}</strong> commits \u2022 <strong>${a.merges}</strong> merges \u2022 <strong>${a.updates}</strong> act.
            </div>
            <div class="text-secondary text-break" style="font-size: 0.72rem;">
              \xDAltimo: <strong>@${o(a.lastAuthor)}</strong> \u2022 ${o(Q(a.lastActivityAt))}
            </div>
          </div>
        </div>`}).join("")}function Se(e,t){let a=e.filter(i=>!(t.typeFilter!=="ALL"&&i.activityType!==t.typeFilter||t.userFilter&&i.githubUsername.toLowerCase()!==t.userFilter.toLowerCase()||t.branchFilter&&i.refName!==t.branchFilter));return a.length===0?`
      <div class="alert alert-light border small text-muted mb-0">
        No hay eventos registrados para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para traer commits, merges y ramas de este repositorio.
      </div>`:a.map(i=>{let s="timeline-dot--commit",r="bi-git";return i.activityType==="MERGE"?(s="timeline-dot--merge",r="bi-sign-merge-left-fill"):i.activityType==="BRANCH"&&(i.eventSubtype==="MEMBER_CHANGE"?(s="timeline-dot--updated",r="bi-people-fill"):i.eventSubtype==="DELETED"?(s="timeline-dot--deleted",r="bi-trash-fill"):i.eventSubtype==="UPDATED"?(s="timeline-dot--updated",r="bi-arrow-up-circle-fill"):(s="timeline-dot--created",r="bi-diagram-2-fill")),`
        <div class="timeline-item">
          <div class="timeline-dot ${s}">
            <i class="bi ${r}"></i>
          </div>
          <div class="timeline-card">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-1 mb-1">
              <div class="d-flex flex-wrap align-items-center gap-1" style="min-width: 0;">
                ${tt(i.activityType,i.eventSubtype)}
                <span class="fw-bold text-break" style="color: var(--uptpc-blue); font-size: 0.78rem;">@${o(i.githubUsername)}</span>
                <code class="text-break" style="font-size: 0.75rem;">${o(i.refName)}</code>
              </div>
              <span class="text-muted flex-shrink-0" style="font-size: 0.72rem;">${o(Q(i.recordedAt))}</span>
            </div>
            <div class="text-dark fw-medium text-break" style="font-size: 0.8rem;">${o(i.summary)}</div>
          </div>
        </div>`}).join("")}var $={currentOptions:null,payload:null,filters:{typeFilter:"ALL",userFilter:"",branchFilter:""}};function J(){let e=d("uptpc-tp-loading"),t=d("uptpc-tp-error"),a=d("uptpc-tp-content");if(!$.payload){a.classList.add("d-none");return}e.classList.add("d-none"),t.classList.add("d-none"),a.classList.remove("d-none");let i=$.payload;d("uptpc-tp-kpis").innerHTML=Le(i.totals);let s=d("uptpc-tp-members");s.innerHTML=Pe(i.userSummaries,$.filters.userFilter),s.querySelectorAll(".member-contrib-card").forEach(l=>{l.addEventListener("click",()=>{let b=l.dataset.username||"";$.filters.userFilter=$.filters.userFilter.toLowerCase()===b.toLowerCase()?"":b,J()})});let r=d("uptpc-tp-branches");r.innerHTML=Ce(i.branchInsights,$.filters.branchFilter),r.querySelectorAll(".branch-card-clickable").forEach(l=>{l.addEventListener("click",()=>{let b=l.dataset.branch||"";$.filters.branchFilter=$.filters.branchFilter===b?"":b,J()})});let c=d("uptpc-tp-clear-user");c.classList.toggle("d-none",!$.filters.userFilter),c.textContent=$.filters.userFilter?`Quitar filtro @${$.filters.userFilter}`:"Todos";let m=d("uptpc-tp-clear-branch");m.classList.toggle("d-none",!$.filters.branchFilter),m.textContent=$.filters.branchFilter?`Quitar rama ${$.filters.branchFilter}`:"Todas las ramas",d("uptpc-tp-timeline").innerHTML=Se(i.logs,$.filters)}function Gt(){let e=document.getElementById("uptpc-team-progress-modal");return e||(e=document.createElement("div"),e.id="uptpc-team-progress-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
    <div class="modal-dialog modal-xl modal-fullscreen-md-down modal-dialog-scrollable modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg">
        <div class="modal-header text-white py-2 px-3 px-md-4" style="background: linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%);">
          <div style="min-width: 0;">
            <h2 id="uptpc-tp-title" class="modal-title fw-bold mb-0 text-break" style="font-size: 0.98rem;"></h2>
            <div id="uptpc-tp-subtitle" class="text-white-50 text-break" style="font-size: 0.78rem;"></div>
          </div>
          <div class="d-flex align-items-center gap-2 ms-auto ps-2">
            <button type="button" id="uptpc-tp-sync-btn" class="btn btn-sm btn-light fw-semibold d-none" style="font-size: 0.76rem;">
              <i class="bi bi-arrow-repeat me-1"></i>Sincronizar GitHub
            </button>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
          </div>
        </div>
        <div class="modal-body p-3 p-md-4 bg-light">
          <div id="uptpc-tp-loading" class="text-center py-4 small text-muted">
            <div class="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
            Cargando ramas, aportes individuales y l\xEDnea de tiempo desde Turso...
          </div>
          <div id="uptpc-tp-status" class="alert alert-success small d-none mb-3 py-2"></div>
          <div id="uptpc-tp-error" class="alert alert-danger small d-none mb-0"></div>
          <div id="uptpc-tp-content" class="d-none">
            <div class="row g-2 mb-3" id="uptpc-tp-kpis"></div>

            <div class="uptpc-card p-3 mb-3">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <h3 class="fw-bold mb-0" style="color: var(--uptpc-blue); font-size: 0.88rem;">
                  <i class="bi bi-people-fill me-1"></i>Aportes y Commits por Integrante
                </h3>
                <button type="button" id="uptpc-tp-clear-user" class="btn btn-xs btn-outline-secondary d-none"></button>
              </div>
              <div class="row g-2" id="uptpc-tp-members"></div>
            </div>

            <div class="uptpc-card p-3 mb-3">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <h3 class="fw-bold mb-0" style="color: var(--uptpc-blue); font-size: 0.88rem;">
                  <i class="bi bi-diagram-3-fill me-1"></i>Ramas del Repositorio (Creadas, Actualizadas, Eliminadas y M\xE1s Activa)
                </h3>
                <button type="button" id="uptpc-tp-clear-branch" class="btn btn-xs btn-outline-secondary d-none"></button>
              </div>
              <div class="row g-2" id="uptpc-tp-branches"></div>
            </div>

            <div class="uptpc-card p-3">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <h3 class="fw-bold mb-0" style="color: var(--uptpc-blue); font-size: 0.88rem;">
                  <i class="bi bi-clock-history me-1"></i>L\xEDnea de Tiempo de Commits, Merges y Ramas
                </h3>
                <div class="btn-group btn-group-sm" role="group" aria-label="Filtrar eventos del modal">
                  <button type="button" class="btn btn-outline-primary active tp-type-btn" data-type="ALL">Todos</button>
                  <button type="button" class="btn btn-outline-primary tp-type-btn" data-type="COMMIT">Commits</button>
                  <button type="button" class="btn btn-outline-primary tp-type-btn" data-type="MERGE">Merges</button>
                  <button type="button" class="btn btn-outline-primary tp-type-btn" data-type="BRANCH">Ramas</button>
                </div>
              </div>
              <div id="uptpc-tp-timeline" class="uptpc-timeline"></div>
            </div>
          </div>
        </div>
        <div class="modal-footer bg-white py-2 px-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <a id="uptpc-tp-repo-link" href="#" target="_blank" rel="noopener" class="small text-decoration-none fw-semibold text-break" style="color: var(--uptpc-blue);">
            <i class="bi bi-github me-1"></i>Ver repositorio en GitHub
          </a>
          <button type="button" class="btn btn-sm btn-outline-secondary px-3" data-bs-dismiss="modal">Cerrar</button>
        </div>
      </div>
    </div>
  `,document.body.appendChild(e),d("uptpc-tp-clear-user").addEventListener("click",()=>{$.filters.userFilter="",J()}),d("uptpc-tp-clear-branch").addEventListener("click",()=>{$.filters.branchFilter="",J()}),e.querySelectorAll(".tp-type-btn").forEach(t=>{t.addEventListener("click",()=>{e.querySelectorAll(".tp-type-btn").forEach(a=>a.classList.remove("active")),t.classList.add("active"),$.filters.typeFilter=t.dataset.type||"ALL",J()})}),d("uptpc-tp-sync-btn").addEventListener("click",async()=>{let t=$.currentOptions;if(!t)return;let a=d("uptpc-tp-sync-btn"),i=d("uptpc-tp-error"),s=d("uptpc-tp-status");a.disabled=!0,i.classList.add("d-none"),s.classList.add("d-none");let r=a.innerHTML;a.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Sincronizando...';try{let c=await _({title:"Sincronizando Repositorio desde GitHub",message:`Consultando commits, ramas y merges de UPTPC/${t.githubRepo} en GitHub...`,stepLabel:"Paso 1 de 3 \u2022 Consultando GitHub API",iconClass:"bi-github",accent:"success",initialPercent:16,autoCap:66,doneMessage:"\xA1Repositorio actualizado desde GitHub!"},async l=>{let b=await M("/sync",{method:"POST",body:{olympiadId:t.olympiadId,teamId:t.teamId}});return l.setStep("Paso 2 de 3 \u2022 Actualizando l\xEDnea de tiempo"),l.update(72,"Cargando m\xE9tricas por integrante, ramas y eventos desde Turso...",88),await lt(t),t.onAfterSync&&(l.setStep("Paso 3 de 3 \u2022 Refrescando vista principal"),l.update(90,"Actualizando tabla principal desde Turso...",97),await t.onAfterSync()),b}),m=c.errors.length>0;s.className=`alert ${m?"alert-warning":"alert-success"} small mb-3 py-2`,s.innerHTML=m?`<i class="bi bi-exclamation-triangle-fill me-1"></i>Sincronizaci\xF3n completada con advertencias (${c.newLogs} nuevo(s) evento(s)): ${o(c.errors.slice(0,2).join(" | "))}`:`<i class="bi bi-check-circle-fill me-1"></i>Sincronizaci\xF3n completada en Turso: <strong>${c.newLogs}</strong> nuevo(s) evento(s) detectado(s) en <code>UPTPC/${o(t.githubRepo)}</code>.`}catch(c){i.textContent=c instanceof Error?c.message:"Error sincronizando GitHub.",i.classList.remove("d-none")}finally{a.disabled=!1,a.innerHTML=r}}),e)}async function lt(e){let t=new URLSearchParams({olympiadId:String(e.olympiadId),teamId:String(e.teamId)}),a=await M(`/progress?${t.toString()}`);$.payload=a,J()}async function Ae(e){let t=Gt();$.currentOptions=e,$.payload=null,$.filters={typeFilter:"ALL",userFilter:"",branchFilter:""},t.querySelectorAll(".tp-type-btn").forEach(s=>{s.classList.toggle("active",s.dataset.type==="ALL")}),d("uptpc-tp-title").textContent=`${e.projectName} \u2022 ${e.teamName}`,d("uptpc-tp-subtitle").textContent=`Repositorio UPTPC/${e.githubRepo}`;let a=d("uptpc-tp-repo-link");a.href=e.githubUrl,a.innerHTML=`<i class="bi bi-github me-1"></i>UPTPC/${o(e.githubRepo)}`,d("uptpc-tp-sync-btn").classList.toggle("d-none",e.canSync===!1),d("uptpc-tp-loading").classList.remove("d-none"),d("uptpc-tp-status").classList.add("d-none"),d("uptpc-tp-error").classList.add("d-none"),d("uptpc-tp-content").classList.add("d-none"),D(t);try{await lt(e)}catch(s){d("uptpc-tp-loading").classList.add("d-none");let r=d("uptpc-tp-error");r.textContent=s instanceof Error?s.message:"No se pudo cargar el progreso del repositorio.",r.classList.remove("d-none")}}var n={olympiads:[],selectedOlympiadId:null,teams:[],rubrics:[],rubricsOlympiadId:null,oauthEnabled:!1,participant:null,myTeams:[],activeMyTeamId:null,lastProgress:null,timelineTypeFilter:"ALL",timelineUserFilter:"",timelineBranchFilter:"",gitProtocolMode:"https",deployBranch:"produccion",deployPath:"/",deployBuildType:"auto",pagesByTeamId:{},pagesErrorByTeamId:{},pagesLoadingTeamId:null,pagesSavingTeamId:null,vercelSavingTeamId:null,inlineEditorLastAlertHtml:""};function R(){return n.olympiads.find(e=>Number(e.id)===Number(n.selectedOlympiadId))}function V(){if(!n.selectedOlympiadId)return[];let e=Number(n.selectedOlympiadId),t=n.myTeams.filter(s=>Number(s.olympiadId)===e);if(t.length>0)return t;let a=n.participant?.githubUsername?.toLowerCase();if(!a)return[];let i=R();return n.teams.filter(s=>Number(s.olympiadId)===e&&s.members.some(r=>r.github.toLowerCase()===a)).map(s=>({...s,olympiadName:i?.name??"",olympiadCategory:i?.category??"",olympiadStatus:i?.status??"ACTIVE"}))}function pt(){let e=V();if(e.length===0)return null;let t=e.find(s=>s.id===n.activeMyTeamId);if(t)return t;let a=n.participant?.githubUsername||"";return e.find(s=>G(s.members,a))??e[0]??null}function bt(e){return n.olympiads.find(a=>Number(a.id)===Number(e.olympiadId))?.maxMembers??e.olympiadMaxMembers??4}function Ne(e){if(!e)return;let{html:t,hasWarnings:a}=Ee(e);n.inlineEditorLastAlertHtml=t;let i=e.collaborators.added.map(r=>`@${r.username}: ${r.status==="invited"?"invitaci\xF3n enviada":r.status==="already_collaborator"?"colaborador activo":r.detail||r.status}`).join(" \u2022 "),s=a?`Cambios guardados en Turso con advertencias en GitHub.${i?` ${i}`:""}${e.readmeWarning?` ${e.readmeWarning}`:""}`:`Equipo "${e.team.teamName}" (UPTPC/${e.team.githubRepo}) actualizado y sincronizado con GitHub.${i?` ${i}`:""}`;C("portal-alert",s,a?"warning":"success")}function Oe(){return R()?.maxMembers??4}function qt(){let e=n.participant!==null;d("participant-login-gate").classList.toggle("d-none",e),d("portal-workspace").classList.toggle("d-none",!e),d("hero-olympiad-selector").classList.toggle("d-none",!e),d("oauth-unconfigured-hint").classList.toggle("d-none",e||n.oauthEnabled)}function Dt(){if(!n.participant)return;let e=document.querySelector(".member-row");if(!e)return;let t=e.querySelector(".member-name"),a=e.querySelector(".member-github");t&&!t.value.trim()&&(t.value=n.participant.displayName||n.participant.githubUsername),a&&!a.value.trim()&&(a.value=n.participant.githubUsername)}function gt(){let e=Oe(),t=d("members-container");d("members-heading").textContent=`Integrantes del Equipo (m\xE1ximo ${e})`;let a=Array.from(t.querySelectorAll(".member-row"));for(;a.length>e;)a.pop()?.remove();a.length===0&&me(),Dt(),Re()}function me(e="",t=""){let a=Oe(),i=d("members-container"),s=i.querySelectorAll(".member-row").length;if(s>=a)return;let r=s+1,c=j.map((l,b)=>`<option value="${o(l)}" ${r===1&&b===0||r>1&&b===1?"selected":""}>${o(l)}</option>`).join(""),m=document.createElement("div");m.className="row g-2 align-items-center member-row",m.innerHTML=`
    <div class="col-md-4">
      <input type="text" class="form-control form-control-sm member-name" placeholder="Nombre del integrante ${r}" value="${o(e)}" maxlength="80">
    </div>
    <div class="col-md-3">
      <div class="input-group input-group-sm">
        <span class="input-group-text">@</span>
        <input type="text" class="form-control member-github" placeholder="usuario-github" value="${o(t)}" maxlength="39">
      </div>
    </div>
    <div class="col-md-3">
      <select class="form-select form-select-sm member-role" aria-label="Rol o tarea">${c}</select>
    </div>
    <div class="col-md-2 text-end">
      ${r>1?'<button type="button" class="btn btn-sm btn-outline-danger btn-remove-member"><i class="bi bi-trash"></i></button>':'<span class="badge bg-warning text-dark">Capit\xE1n</span>'}
    </div>
  `,m.querySelector(".btn-remove-member")?.addEventListener("click",()=>{m.remove(),Re()}),i.appendChild(m),Re()}function Re(){let e=Oe(),a=d("members-container").querySelectorAll(".member-row").length,i=d("btn-add-member");i.disabled=a>=e}function ue(){let e=d("olympiad-select"),t=d("olympiad-status-badge"),a=d("olympiad-meta"),i=d("btn-register-submit"),s=d("no-active-banner"),r=d("tab-btn-register-li"),c=d("olympiad-event-showcase"),m=n.olympiads.some(u=>u.status==="ACTIVE");if(s.classList.toggle("d-none",m),s.classList.toggle("d-flex",!m),r.classList.toggle("d-none",!m),n.olympiads.length===0){e.innerHTML='<option value="">No hay olimpiadas registradas a\xFAn</option>',t.innerHTML="",a.textContent="A\xFAn no existen ediciones activas ni resultados de olimpiadas anteriores.",c.classList.add("d-none"),i.disabled=!0,d("tab-btn-leaderboard").click();return}if(e.innerHTML=n.olympiads.map(u=>`<option value="${u.id}">${o(u.name)} \u2022 ${o(u.category)} (${o(u.status)})</option>`).join(""),!n.selectedOlympiadId||!n.olympiads.some(u=>u.id===n.selectedOlympiadId)){let u=n.myTeams.find(f=>n.olympiads.some(p=>p.id===f.olympiadId&&p.status==="ACTIVE")),g=(u?n.olympiads.find(f=>f.id===u.olympiadId):void 0)??n.olympiads.find(f=>f.status==="ACTIVE")??n.olympiads[0];n.selectedOlympiadId=g?.id??null}n.selectedOlympiadId&&(e.value=String(n.selectedOlympiadId));let l=R();if(l){t.innerHTML=et(l.status),a.innerHTML=`
      <span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">
        <i class="bi bi-tag-fill me-1"></i>${o(l.category)}
      </span>
      <span class="badge bg-light text-dark border me-1">M\xE1x. ${l.maxMembers} integrantes</span>
      <span class="badge bg-light text-dark border me-1">M\xE1x. ${l.maxReposPerCaptain} repo(s)/capit\xE1n</span>
      Topic: <code>${o(l.githubTopic)}</code>
    `;let u=!!(l.description&&l.description.trim()),g=!!(l.imageUrl&&l.imageUrl.trim());if(c.classList.toggle("d-none",!u&&!g),u||g){let f=d("olympiad-event-image-col"),p=d("olympiad-event-info-col"),E=d("olympiad-event-image"),w=d("olympiad-event-image-trigger"),y=d("olympiad-event-image-zoom-btn"),x=d("olympiad-event-title"),v=d("olympiad-event-category-badge"),T=d("olympiad-event-description");if(x.textContent=l.name,v.innerHTML=`<i class="bi bi-tag-fill me-1"></i>${o(l.category)}`,T.textContent=u?l.description:"Sin descripci\xF3n adicional registrada para este evento.",T.classList.toggle("fst-italic",!u),g&&l.imageUrl){let h=l.imageUrl;E.src=h,E.alt=`Imagen oficial de ${l.name}`,f.classList.remove("d-none"),p.className="col-md-8 col-lg-9";let I=()=>{Ke({title:l.name,imageUrl:h,subtitle:l.category})};w.onclick=I,y.onclick=I}else E.removeAttribute("src"),w.onclick=null,y.onclick=null,f.classList.add("d-none"),p.className="col-12"}i.disabled=l.status!=="ACTIVE",gt(),ae(l)}S();let b=Y(window.location.pathname,window.location.search);!m&&(!b.hasExplicitSection||b.tab==="register")&&Be("leaderboard",!1)}function ae(e){let t=document.getElementById("already-registered-panel"),a=document.getElementById("team-register-form"),i=document.getElementById("tab-btn-register"),s=document.getElementById("tab-register-title"),r=document.getElementById("tab-register-subtitle");if(!t||!a)return;let c=V(),m=Math.max(1,e.maxReposPerCaptain||1),l=n.participant?.githubUsername||"",b=c.filter(h=>G(h.members,l));if(c.length===0){t.classList.add("d-none"),t.innerHTML="",delete t.dataset.mountedKey,a.classList.remove("d-none"),i&&(i.innerHTML='<i class="bi bi-rocket-takeoff me-1"></i>Registrar Equipo'),s&&(s.textContent="Inscripci\xF3n Autom\xE1tica en GitHub (UPTPC)"),r&&(r.innerHTML="Al registrar tu equipo, el sistema crea el repositorio en <code>github.com/UPTPC</code> con licencia <strong>GNU GPL v3.0</strong>, el <code>README.md</code> oficial de la olimpiada y env\xEDa las invitaciones con permisos de <code>push</code>.");return}let u=pt()??c[0],g=G(u.members,l),f=e.status==="ACTIVE"&&m>1&&b.length<m;i&&(i.innerHTML=f?'<i class="bi bi-plus-circle me-1"></i>Equipos / Nuevo Repo':g?'<i class="bi bi-pencil-square me-1"></i>Editar Equipo':'<i class="bi bi-people-fill me-1"></i>Mi Equipo'),s&&(s.textContent=f?`Gestionar Equipos o Crear Nuevo Repositorio (${b.length}/${m})`:g?"Editar Equipo, Integrantes, Roles y Repositorio":"Tu Equipo Inscrito en esta Olimpiada"),r&&(r.textContent=m===1?"Solo se permite 1 equipo/repositorio por integrante en cada olimpiada. Desde aqu\xED puedes revisar el equipo y (si eres Capit\xE1n) editar usuarios, roles, nombre del equipo o repositorio.":`Esta olimpiada permite hasta ${m} repositorio(s) por Capit\xE1n. Puedes editar tus equipos actuales o crear un nuevo repositorio abajo mientras tengas cupo disponible.`),a.classList.toggle("d-none",!f),t.classList.remove("d-none");let p=c.length>1?`<div class="mb-3">
           <label for="inline-team-select" class="form-label small fw-semibold mb-1">Selecciona cu\xE1l de tus equipos/repositorios editar:</label>
           <select id="inline-team-select" class="form-select form-select-sm js-active-team-select">
             ${c.map(h=>`<option value="${h.id}" ${h.id===u.id?"selected":""}>${o(h.teamName)} \u2014 UPTPC/${o(h.githubRepo)}</option>`).join("")}
           </select>
         </div>`:"",E=`${u.id}:${g?"cap":"mem"}:${f?1:0}:${e.maxMembers}:${m}:${b.length}:${c.length}:${u.teamName}:${u.githubRepo}:${u.projectName}:${u.description}:${u.members.map(h=>`${h.name}|${h.github}:${h.role||""}:${h.isCaptain?1:0}`).join(",")}:${n.inlineEditorLastAlertHtml?"alert":"clean"}`;if(t.dataset.mountedKey===E)return;t.dataset.mountedKey=E;let w=f?`<div class="mt-2 small fw-semibold text-success">
         <i class="bi bi-plus-circle-fill me-1"></i>Cupo como Capit\xE1n: ${b.length} de ${m} repositorio(s). Puedes registrar otro proyecto en el formulario de abajo.
       </div>`:"";if(g){t.innerHTML=`
      ${p}
      <div class="alert alert-info small py-2 mb-3">
        <i class="bi bi-star-fill text-warning me-1"></i>
        <strong>Modo Capit\xE1n activo:</strong> Editando <code>UPTPC/${o(u.githubRepo)}</code> (${b.length}/${m} repositorio(s) como capit\xE1n).
        ${w}
      </div>
      <div id="inline-team-editor-host"></div>
      ${f?'<hr class="my-4"><h3 class="h6 fw-bold mb-2" style="color: var(--uptpc-blue);"><i class="bi bi-git me-1"></i>Crear Nuevo Repositorio Adicional</h3>':""}`;let h=t.querySelector("#inline-team-editor-host");$e(h,{team:u,maxMembers:e.maxMembers,idPrefix:"tm-inline",initialAlertHtml:n.inlineEditorLastAlertHtml,onSaved:async(I,k)=>{Ne(k),await K(),await H()}});return}let y=ye(u.members),x=y?.github.toLowerCase()??"",v=u.members.map(h=>{let k=!!h.isCaptain||x!==""&&h.github.toLowerCase()===x?' <span class="badge bg-warning text-dark">Capit\xE1n</span>':"",X=h.role?` <span class="text-muted">(${o(h.role)})</span>`:"";return`<li><strong>${o(h.name)}</strong> <code>@${o(h.github)}</code>${k}${X}</li>`}).join(""),T=y?` (<strong>@${o(y.github)}</strong>)`:"";t.innerHTML=`
    ${p}
    <div class="alert alert-info mb-0">
      <div class="fw-bold mb-1">
        <i class="bi bi-check-circle-fill me-1"></i>Ya est\xE1s inscrito en esta olimpiada (${c.length}/${m} permitido)
      </div>
      <div class="small mb-2">
        <strong>Proyecto:</strong> ${o(u.projectName)} &bull;
        <strong>Equipo:</strong> ${o(u.teamName)} &bull;
        <strong>Repositorio:</strong> <a href="${o(u.githubUrl)}" target="_blank" rel="noopener">UPTPC/${o(u.githubRepo)}</a>
      </div>
      <ul class="small mb-1 ps-3">${v}</ul>
      <div class="small text-muted mt-2">Solo el Capit\xE1n del equipo${T} o un Administrador puede editar integrantes, roles, nombre del equipo o repositorio.</div>
      ${w}
    </div>
    ${f?'<hr class="my-4"><h3 class="h6 fw-bold mb-2" style="color: var(--uptpc-blue);"><i class="bi bi-git me-1"></i>Crear Nuevo Repositorio como Capit\xE1n</h3>':""}`}function ft(){let e=V(),t=d("progress-team-filter"),a=d("progress-my-team-label"),i=d("progress-no-team-banner"),s=d("progress-my-team-detail");if(e.length===0){n.activeMyTeamId=null,t.innerHTML="",t.classList.add("d-none"),a.textContent="No perteneces a ning\xFAn equipo registrado en esta olimpiada.",i.classList.remove("d-none"),s.classList.add("d-none");return}i.classList.add("d-none"),s.classList.remove("d-none"),(!n.activeMyTeamId||!e.some(c=>c.id===n.activeMyTeamId))&&(n.activeMyTeamId=e[0].id),t.innerHTML=e.map(c=>`<option value="${c.id}">${o(c.teamName)} \u2014 ${o(c.projectName)}</option>`).join(""),t.value=String(n.activeMyTeamId),t.classList.toggle("d-none",e.length<=1);let r=e.find(c=>c.id===n.activeMyTeamId)??e[0];a.innerHTML=`Equipo: <strong>${o(r.teamName)}</strong> (${o(r.projectName)}) \u2022 <a href="${o(r.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">UPTPC/${o(r.githubRepo)}</a>`}async function Ue(e,t,a=!1,i){n.selectedOlympiadId!==e&&n.olympiads.some(r=>r.id===e)&&(n.selectedOlympiadId=e,ue(),await Promise.all([W(),te()])),n.activeMyTeamId=t,n.timelineUserFilter="",n.timelineBranchFilter="";let s=null;return a?(i?.setStep("Paso 1 de 3 \u2022 Consultando commits y ramas en GitHub"),s=await M("/sync",{method:"POST",body:{olympiadId:e,teamId:t}}),i?.setStep("Paso 2 de 3 \u2022 Actualizando equipos y clasificaci\xF3n en Turso"),i?.update(66,"Guardando nuevos eventos y refrescando tus equipos y clasificaci\xF3n en Turso...",84),await K(),await Promise.all([W(),te()])):n.rubricsOlympiadId!==n.selectedOlympiadId&&await te(),i?.setStep("Paso 3 de 3 \u2022 Cargando l\xEDnea de tiempo y estad\xEDsticas"),i?.update(88,"Cargando conteo por integrante, ramas y l\xEDnea de tiempo...",97),ft(),d("tab-btn-progress").click(),await pe(),s}async function _t(e,t){let a=e.innerHTML;try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(t);else{let i=document.createElement("textarea");i.value=t,i.style.position="fixed",i.style.opacity="0",document.body.appendChild(i),i.select(),document.execCommand("copy"),i.remove()}e.innerHTML='<i class="bi bi-check2-circle me-1"></i>\xA1Copiado!',e.disabled=!0,window.setTimeout(()=>{e.innerHTML=a,e.disabled=!1},1600)}catch{C("portal-alert","No se pudo copiar autom\xE1ticamente; selecciona el comando y copia con Ctrl+C.","warning")}}function ee(e){return`
    <div class="p-3 rounded border">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
        <div class="fw-bold small">
          <span class="badge bg-primary me-1">Paso ${e.stepNumber}</span>${o(e.title)}
        </div>
        <button type="button" class="btn btn-xs btn-outline-uptpc js-copy-text" data-copy-text="${o(e.commands)}">
          <i class="bi bi-clipboard me-1"></i>Copiar
        </button>
      </div>
      <div class="small text-muted mb-2">${e.hint}</div>
      <div class="code-snippet mb-0">${o(e.commands)}</div>
    </div>`}function F(){return pt()}function Ft(e){if(!e||!e.enabled)return'<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">Sin activar</span>';let t=(e.status??"").toLowerCase();return t==="built"?'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-check-circle-fill me-1"></i>Publicado</span>':t==="errored"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-x-octagon-fill me-1"></i>Error al compilar</span>':`<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-hourglass-split me-1"></i>${o(t?`En proceso (${t})`:"Activado (espera 1-3 min)")}</span>`}function je(e,t){let a=n.myTeams.find(s=>s.id===e);a&&(t.githubPagesUrl!==void 0&&(a.githubPagesUrl=t.githubPagesUrl),t.vercelUrl!==void 0&&(a.vercelUrl=t.vercelUrl));let i=n.teams.find(s=>s.id===e);i&&(t.githubPagesUrl!==void 0&&(i.githubPagesUrl=t.githubPagesUrl),t.vercelUrl!==void 0&&(i.vercelUrl=t.vercelUrl))}async function vt(e,t=!1){if(!(!t&&(n.pagesByTeamId[e]||n.pagesLoadingTeamId===e))){n.pagesLoadingTeamId=e,delete n.pagesErrorByTeamId[e],S();try{let a=await M(`/teams/${e}/pages`);if(n.pagesByTeamId[e]=a.pages,a.pages.enabled&&(a.pages.branch==="produccion"||a.pages.branch==="main")&&(n.deployBranch=a.pages.branch),a.pages.enabled&&(a.pages.path==="/"||a.pages.path==="/docs")&&(n.deployPath=a.pages.path),!a.pages.warning){let i=a.pages.enabled&&a.pages.htmlUrl?a.pages.htmlUrl:null,r=((n.myTeams.find(c=>c.id===e)??n.teams.find(c=>c.id===e))?.githubPagesUrl??null)!==i;je(e,{githubPagesUrl:i}),r&&W()}}catch(a){n.pagesErrorByTeamId[e]=a instanceof Error?a.message:"No se pudo consultar el estado de GitHub Pages."}finally{n.pagesLoadingTeamId===e&&(n.pagesLoadingTeamId=null),S()}}}async function Vt(e){n.pagesSavingTeamId=e,delete n.pagesErrorByTeamId[e],S();try{let t=await M(`/teams/${e}/pages`,{method:"POST",body:{branch:n.deployBranch,path:n.deployPath,buildType:n.deployBuildType}});n.pagesByTeamId[e]=t.pages;let a=t.pages.htmlUrl||`https://uptpc.github.io/${t.githubRepo}/`;je(e,{githubPagesUrl:a});let i=t.pages.buildType==="workflow"?t.pages.workflowDispatched?"Modo GitHub Actions activado y workflow de compilaci\xF3n ejecutado.":"Modo GitHub Actions activado (se compilar\xE1 con tu workflow al hacer push).":`Configurado desde rama ${n.deployBranch} (${n.deployPath}).`,s=t.pages.branchCreated?` Creamos autom\xE1ticamente la rama "${n.deployBranch}" desde main.`:"";C("portal-alert",`GitHub Pages actualizado. ${i}${s} URL p\xFAblica: ${a}`,"success"),W()}catch(t){let a=t instanceof Error?t.message:"No se pudo activar GitHub Pages para este repositorio.";n.pagesErrorByTeamId[e]=a,C("portal-alert",a,"danger")}finally{n.pagesSavingTeamId===e&&(n.pagesSavingTeamId=null),S()}}async function ct(e,t){n.vercelSavingTeamId=e,S();try{let a=await M(`/teams/${e}/deploy-url`,{method:"PATCH",body:{vercelUrl:t}});je(e,{vercelUrl:a.team.vercelUrl}),C("portal-alert",a.team.vercelUrl?`Enlace de Vercel guardado (${a.team.vercelUrl}). Ya aparece su bot\xF3n en la tabla de posiciones.`:"Enlace de Vercel eliminado del equipo.","success"),W()}catch(a){C("portal-alert",a instanceof Error?a.message:"No se pudo guardar el enlace de Vercel.","danger")}finally{n.vercelSavingTeamId===e&&(n.vercelSavingTeamId=null),S()}}function dt(e,t){let a=document.getElementById("portal-deploy-container"),i=document.getElementById("deploy-pages-top-badge");if(!a)return;let s=e?.githubRepo||"<tu-repo>",r=`https://uptpc.github.io/${s}/`,c=e?n.pagesByTeamId[e.id]:void 0,m=e?n.pagesErrorByTeamId[e.id]:void 0,l=e!==null&&n.pagesLoadingTeamId===e.id,b=e!==null&&n.pagesSavingTeamId===e.id,u=e!==null&&n.vercelSavingTeamId===e.id,g=t==="CLOSED",f=c?.htmlUrl||e?.githubPagesUrl||r,p=e?.vercelUrl??"",E=`# Desde la carpeta de tu repositorio clonado:
cd ${s}
# Si usas Vite/React/Astro primero compila si es necesario
npx vercel login
npx vercel --prod`;if(i)if(i.className="badge border",!e)i.classList.add("bg-secondary-subtle","text-secondary-emphasis","border-secondary-subtle"),i.textContent="Registra o selecciona un equipo";else if(b)i.classList.add("bg-info-subtle","text-info-emphasis","border-info-subtle"),i.textContent="Activando GitHub Pages...";else if(l&&!c)i.classList.add("bg-info-subtle","text-info-emphasis","border-info-subtle"),i.textContent="Consultando GitHub Pages...";else if(c?.enabled||e.githubPagesUrl){i.classList.add("bg-success-subtle","text-success","border-success-subtle");let T=c?.buildType==="workflow"?"GitHub Actions":c?.branch??n.deployBranch;i.textContent=`GitHub Pages Activo (${T})`}else i.classList.add("bg-warning-subtle","text-warning-emphasis","border-warning-subtle"),i.textContent="GitHub Pages sin activar";let w=!e||b||g,y=w||n.deployBuildType==="workflow",x=!!(c?.enabled||e?.githubPagesUrl),v=e?`
      <div class="p-3 rounded border mb-3" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
          <span class="fw-bold small">Estado actual en UPTPC/${o(e.githubRepo)}</span>
          ${Ft(c)}
        </div>
        ${x?`<div class="small mt-1">
                 <div class="mb-1">
                   Enlace p\xFAblico:
                   <a href="${o(f)}" target="_blank" rel="noopener" class="fw-bold text-break text-decoration-none">${o(f)}</a>
                   <button type="button" class="btn btn-xs btn-outline-uptpc ms-1 js-copy-text" data-copy-text="${o(f)}">
                     <i class="bi bi-clipboard me-1"></i>Copiar URL
                   </button>
                 </div>
                 <div class="text-muted">
                   ${c?.buildType==="workflow"?"Fuente activa: <code>GitHub Actions</code> (compila el proyecto con tu <code>.github/workflows/*.yml</code>).":`Fuente activa: rama <code>${o(c?.branch??n.deployBranch)}</code> &bull; carpeta <code>${o(c?.path??n.deployPath)}</code> &bull; modo <code>legacy</code>.`}
                 </div>
               </div>`:`<div class="small text-muted mt-1">
                 Tu URL p\xFAblica ser\xE1: <code>${o(r)}</code>. Selecciona el modo abajo y pulsa <strong>Activar GitHub Pages</strong>.
               </div>`}
        ${c?.warning?`<div class="small text-danger mt-2"><i class="bi bi-exclamation-triangle me-1"></i>${o(c.warning)}</div>`:""}
        ${m?`<div class="small text-danger mt-2"><i class="bi bi-exclamation-octagon me-1"></i>${o(m)}</div>`:""}
      </div>`:`
      <div class="alert alert-warning small mb-3">
        <i class="bi bi-info-circle me-1"></i>
        Cuando registres tu equipo o te unas con tu Capit\xE1n en esta olimpiada, aqu\xED podr\xE1s activar GitHub Pages con un clic para <code>https://uptpc.github.io/&lt;tu-repo&gt;/</code>.
      </div>`;a.innerHTML=`
    <div class="row g-3 mt-1">
      <div class="col-md-6">
        <div class="p-3 rounded border h-100 d-flex flex-column justify-content-between">
          <div>
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
              <h3 class="h6 fw-bold mb-0" style="color: var(--uptpc-blue);">
                <i class="bi bi-github me-1"></i>Opci\xF3n 1: GitHub Pages (1 Clic desde Aqu\xED)
              </h3>
              <span class="badge bg-primary-subtle border border-primary-subtle">Gratis \u2022 Org UPTPC</span>
            </div>
            <p class="small text-muted mb-3">
              Como los repositorios pertenecen a la organizaci\xF3n <strong>UPTPC</strong>, GitHub oculta <em>Settings &rarr; Pages</em> a los participantes. Act\xEDvalo directamente desde este bot\xF3n usando el permiso del servidor.
            </p>
            ${v}
            <div class="mb-2">
              <label class="form-label small fw-semibold mb-1" for="deploy-pages-mode">Modo de compilaci\xF3n / publicaci\xF3n</label>
              <select id="deploy-pages-mode" class="form-select form-select-sm" ${w?"disabled":""}>
                <option value="auto" ${n.deployBuildType==="auto"?"selected":""}>Autom\xE1tico (Detecta GitHub Actions o Rama est\xE1tica)</option>
                <option value="workflow" ${n.deployBuildType==="workflow"?"selected":""}>GitHub Actions (Proyectos Vite / React / Phaser / Astro)</option>
                <option value="legacy" ${n.deployBuildType==="legacy"?"selected":""}>Rama est\xE1tica directa (HTML / CSS / JS ya compilado)</option>
              </select>
            </div>
            <div class="row g-2 mb-3">
              <div class="col-sm-7">
                <label class="form-label small fw-semibold mb-1" for="deploy-pages-branch">Rama origen</label>
                <select id="deploy-pages-branch" class="form-select form-select-sm" ${y?"disabled":""}>
                  <option value="produccion" ${n.deployBranch==="produccion"?"selected":""}>produccion (Recomendada: no ensucia main)</option>
                  <option value="main" ${n.deployBranch==="main"?"selected":""}>main (Solo HTML/CSS/JS directo en ra\xEDz)</option>
                </select>
              </div>
              <div class="col-sm-5">
                <label class="form-label small fw-semibold mb-1" for="deploy-pages-path">Carpeta origen</label>
                <select id="deploy-pages-path" class="form-select form-select-sm" ${y?"disabled":""}>
                  <option value="/" ${n.deployPath==="/"?"selected":""}>/ (ra\xEDz)</option>
                  <option value="/docs" ${n.deployPath==="/docs"?"selected":""}>/docs</option>
                </select>
              </div>
            </div>
            <div class="d-flex flex-wrap gap-2 mb-3">
              <button type="button" id="btn-activate-pages" class="btn btn-sm btn-uptpc" ${w?"disabled":""}>
                <i class="bi bi-rocket-takeoff me-1"></i>${b?"Activando...":x?"Actualizar GitHub Pages":"Activar GitHub Pages"}
              </button>
              <button type="button" id="btn-refresh-pages" class="btn btn-sm btn-outline-uptpc" ${!e||l||b?"disabled":""}>
                <i class="bi bi-arrow-clockwise me-1"></i>${l?"Consultando...":"Actualizar estado"}
              </button>
            </div>
            ${g?'<div class="small text-muted mb-2"><i class="bi bi-lock me-1"></i>Olimpiada cerrada: solo un administrador puede cambiar Pages.</div>':""}
          </div>
          <div class="alert alert-light border small mb-0">
            <strong><i class="bi bi-lightbulb me-1 text-warning"></i>Consejos clave para evitar errores 404:</strong>
            <ul class="mb-0 ps-3 mt-1">
              <li>Si tu proyecto usa <strong>Vite / React / Phaser</strong> con <code>.github/workflows/*.yml</code>, debe usar modo <strong>GitHub Actions</strong> (no <em>legacy</em>); de lo contrario servir\xE1 <code>/src/main.js</code> sin compilar y dar\xE1 404.</li>
              <li>Tu web cargar\xE1 bajo <code>/${o(s)}/</code>: usa rutas relativas (<code>./estilos.css</code>, <code>./favicon.ico</code>) y <code>base: './'</code> en <code>vite.config.*</code>.</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="col-md-6">
        <div class="p-3 rounded border h-100 d-flex flex-column justify-content-between">
          <div>
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
              <h3 class="h6 fw-bold mb-0" style="color: var(--uptpc-blue);">
                <i class="bi bi-triangle-fill me-1"></i>Opci\xF3n 2: Vercel (Plan Hobby Gratuito)
              </h3>
              <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">Ideal para Node / React / Vite / Next</span>
            </div>
            <p class="small text-muted mb-3">
              El plan gratuito (<em>Hobby</em>) de Vercel <strong>bloquea importar repositorios de organizaciones de GitHub como <code>UPTPC</code></strong> desde su p\xE1gina web. Para publicar gratis en Vercel, hazlo en 2 minutos desde tu PC con <strong>Vercel CLI</strong>:
            </p>
            <div class="p-3 rounded border mb-3" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                <span class="fw-bold small">Comandos para publicar en Vercel</span>
                <button type="button" class="btn btn-xs btn-outline-uptpc js-copy-text" data-copy-text="${o(E)}">
                  <i class="bi bi-clipboard me-1"></i>Copiar comandos
                </button>
              </div>
              <div class="code-snippet mb-0">${o(E)}</div>
            </div>
            <div class="p-3 rounded border mb-3">
              <label class="form-label small fw-semibold mb-1" for="deploy-vercel-url-input">
                <i class="bi bi-link-45deg me-1"></i>\xBFYa publicaste en Vercel? Pega tu enlace para mostrar el bot\xF3n en la Clasificaci\xF3n
              </label>
              <div class="input-group input-group-sm">
                <input
                  type="url"
                  id="deploy-vercel-url-input"
                  class="form-control"
                  value="${o(p)}"
                  placeholder="https://mi-proyecto.vercel.app"
                  ${!e||u||g?"disabled":""}
                >
                <button type="button" id="btn-save-vercel-url" class="btn btn-uptpc" ${!e||u||g?"disabled":""}>
                  ${u?"Guardando...":"Guardar Vercel"}
                </button>
                ${p?`<button type="button" id="btn-clear-vercel-url" class="btn btn-outline-danger" ${!e||u||g?"disabled":""} title="Quitar enlace Vercel">
                         <i class="bi bi-trash"></i>
                       </button>`:""}
              </div>
              ${p?`<div class="small mt-2">
                       Bot\xF3n activo en tabla de posiciones:
                       <a href="${o(p)}" target="_blank" rel="noopener" class="fw-bold text-decoration-none">${o(p)}</a>
                     </div>`:'<div class="small text-muted mt-1">Al guardarlo aparecer\xE1 un bot\xF3n <strong>Vercel</strong> en la tabla de posiciones (Portal y Admin).</div>'}
            </div>
          </div>
          <div class="alert alert-light border small mb-0">
            <strong><i class="bi bi-check2-all me-1 text-success"></i>\xBFC\xF3mo funciona?</strong>
            <ul class="mb-0 ps-3 mt-1">
              <li><code>npx vercel login</code> abre tu navegador una sola vez para iniciar sesi\xF3n en tu cuenta personal gratuita.</li>
              <li><code>npx vercel --prod</code> sube y compila tu proyecto al instante generando un enlace p\xFAblico <code>https://...vercel.app</code>, sin importar si el repo pertenece a la org <code>UPTPC</code>.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>`}function S(){let e=document.getElementById("portal-repo-spotlight"),t=document.getElementById("portal-repo-spotlight-body"),a=document.getElementById("git-guide-personalized-box"),i=document.getElementById("git-mode-https"),s=document.getElementById("git-mode-ssh");if(i?.classList.toggle("active",n.gitProtocolMode==="https"),s?.classList.toggle("active",n.gitProtocolMode==="ssh"),!n.participant){e?.classList.add("d-none"),t&&(t.innerHTML=""),a&&(a.innerHTML=""),dt(null,void 0);return}let r=R(),c=V(),m=F(),l=m?null:n.myTeams[0]??null;m&&!n.pagesByTeamId[m.id]&&n.pagesLoadingTeamId!==m.id&&!n.pagesErrorByTeamId[m.id]&&vt(m.id);let b=m?n.pagesByTeamId[m.id]:void 0,u=n.participant.githubUsername,g=Math.max(1,r?.maxReposPerCaptain??1),f=c.filter(T=>G(T.members,u)).length,p=!!(r&&r.status==="ACTIVE")&&g>1&&f<g,E=n.participant.displayName||u,w=m?.members.find(T=>T.github.toLowerCase()===u.toLowerCase()),y=m?G(m.members,u):!1,x=y?"Capit\xE1n del Equipo":w?.role||"Integrante",v=Qe({repoSlug:m?.githubRepo,repoUrl:m?.githubUrl,githubUsername:u,displayName:E,protocol:n.gitProtocolMode});if(e&&t&&(e.classList.remove("d-none"),m?t.innerHTML=`
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span class="badge bg-success-subtle text-success border border-success-subtle">
                <i class="bi bi-git me-1"></i>TU REPOSITORIO DE TRABAJO
              </span>
              <span class="badge bg-primary-subtle text-primary border border-primary-subtle">
                <i class="bi bi-person-badge me-1"></i>@${o(u)} &bull; ${o(x)}
              </span>
              ${g>1?`<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">Repos capit\xE1n: ${f}/${g}</span>`:""}
              ${b?.htmlUrl||m.githubPagesUrl?`<a href="${o(b?.htmlUrl||m.githubPagesUrl||"")}" target="_blank" rel="noopener" class="badge bg-success-subtle text-success border border-success-subtle text-decoration-none">
                       <i class="bi bi-globe2 me-1"></i>GitHub Pages en vivo
                     </a>`:""}
              ${m.vercelUrl?`<a href="${o(m.vercelUrl)}" target="_blank" rel="noopener" class="badge bg-info-subtle text-info-emphasis border border-info-subtle text-decoration-none">
                       <i class="bi bi-triangle-fill me-1"></i>Vercel en vivo
                     </a>`:""}
            </div>
            ${c.length>1?`<div class="mb-2" style="max-width: 360px;">
                     <select class="form-select form-select-sm js-active-team-select" aria-label="Seleccionar repositorio activo">
                       ${c.map(T=>`<option value="${T.id}" ${T.id===m.id?"selected":""}>${o(T.teamName)} \u2014 UPTPC/${o(T.githubRepo)}</option>`).join("")}
                     </select>
                   </div>`:""}
            <h2 class="h4 fw-bold mb-1 text-break">
              <a href="${o(v.repoUrl)}" target="_blank" rel="noopener" class="text-decoration-none text-neon-cyan">
                <i class="bi bi-github me-2"></i>UPTPC/${o(v.repoSlug)}
              </a>
            </h2>
            <div class="small text-muted">
              Proyecto: <strong class="text-dark">${o(m.projectName)}</strong> &bull;
              Equipo: <strong class="text-dark">${o(m.teamName)}</strong>
              ${r?` &bull; ${o(r.name)}`:""}
            </div>
            <div class="small mt-2">
              <span class="text-muted">Direcci\xF3n Git (${n.gitProtocolMode.toUpperCase()}):</span>
              <code class="ms-1 text-break">${o(v.cloneUrl)}</code>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2 align-items-center">
            <a href="${o(v.invitationsUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-olimpiadas-cta">
              <i class="bi bi-envelope-check me-1"></i>1. Aceptar Invitaci\xF3n
            </a>
            <a href="${o(v.repoUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-uptpc">
              <i class="bi bi-box-arrow-up-right me-1"></i>Abrir Repositorio
            </a>
            <button type="button" class="btn btn-sm btn-outline-uptpc js-copy-text" data-copy-text="${o(v.cloneUrl)}">
              <i class="bi bi-clipboard me-1"></i>Copiar URL ${n.gitProtocolMode.toUpperCase()}
            </button>
            <button type="button" class="btn btn-sm btn-outline-uptpc js-goto-git-guide">
              <i class="bi bi-terminal me-1"></i>Ver Comandos Git
            </button>
            <button type="button" class="btn btn-sm btn-outline-uptpc js-goto-deploy-guide">
              <i class="bi bi-globe2 me-1"></i>Publicar Web (Pages/Vercel)
            </button>
            ${y?`<button type="button" class="btn btn-sm btn-outline-uptpc js-edit-active-team" data-team-id="${m.id}">
                     <i class="bi bi-pencil-square me-1"></i>Editar Equipo / Integrantes
                   </button>`:""}
            ${p?`<button type="button" class="btn btn-sm btn-outline-uptpc js-goto-register-tab">
                     <i class="bi bi-plus-circle me-1"></i>Crear otro repo (${f}/${g})
                   </button>`:""}
          </div>
        </div>`:l?t.innerHTML=`
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle mb-2">
              <i class="bi bi-arrow-left-right me-1"></i>EQUIPO EN OTRA OLIMPIADA
            </span>
            <div class="fw-bold">
              @${o(u)}, a\xFAn no tienes repositorio en ${r?`"${o(r.name)}"`:"esta olimpiada"}.
            </div>
            <div class="small text-muted mt-1">
              Tu repositorio activo est\xE1 en <strong>${o(l.olympiadName)}</strong>:
              <a href="${o(l.githubUrl)}" target="_blank" rel="noopener" class="fw-semibold text-decoration-none">
                UPTPC/${o(l.githubRepo)}
              </a>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-sm btn-uptpc js-switch-olympiad" data-switch-olympiad="${l.olympiadId}">
              <i class="bi bi-award me-1"></i>Cambiar a ${o(l.olympiadName)}
            </button>
            ${r?.status==="ACTIVE"?'<button type="button" class="btn btn-sm btn-outline-uptpc js-goto-register-tab"><i class="bi bi-rocket-takeoff me-1"></i>Registrar aqu\xED</button>':""}
          </div>
        </div>`:t.innerHTML=`
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span class="badge bg-primary-subtle border border-primary-subtle mb-2">
              <i class="bi bi-compass me-1"></i>PRIMER PASO PARA PARTICIPAR
            </span>
            <div class="fw-bold">
              \xA1Hola @${o(u)}! A\xFAn no tienes un repositorio asignado para trabajar.
            </div>
            <div class="small text-muted mt-1">
              Para crear tu repositorio oficial en <code>UPTPC/</code>, registra tu equipo o p\xEDdele al <strong>Capit\xE1n</strong> de tu grupo que agregue tu usuario <code>@${o(u)}</code>.
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            ${r?.status==="ACTIVE"?'<button type="button" class="btn btn-sm btn-uptpc js-goto-register-tab"><i class="bi bi-rocket-takeoff me-1"></i>Registrar Mi Equipo</button>':""}
            <button type="button" class="btn btn-sm btn-outline-uptpc js-goto-git-guide">
              <i class="bi bi-terminal me-1"></i>Ver Gu\xEDa Git
            </button>
          </div>
        </div>`),a){let T=v.hasRepo?`
        <div class="p-3 rounded border mb-3" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div class="small">
              <div class="fw-bold text-neon-cyan">
                <i class="bi bi-person-check-fill me-1"></i>Comandos listos para @${o(u)}
              </div>
              <div class="mt-1">
                Repositorio destino:
                <a href="${o(v.repoUrl)}" target="_blank" rel="noopener" class="fw-bold text-decoration-none">
                  UPTPC/${o(v.repoSlug)}
                </a>
              </div>
            </div>
            <div class="d-flex flex-wrap gap-1">
              <button type="button" class="btn btn-xs btn-uptpc js-copy-text" data-copy-text="${o(v.fullScript)}">
                <i class="bi bi-clipboard-check me-1"></i>Copiar todos los pasos
              </button>
            </div>
          </div>
        </div>`:`
        <div class="alert alert-warning small mb-3">
          <div class="fw-bold mb-1">
            <i class="bi bi-exclamation-triangle-fill me-1"></i>A\xFAn no tienes repositorio en esta olimpiada (@${o(u)})
          </div>
          <div>
            Los ejemplos debajo usan <code>&lt;tu-repo&gt;</code>. Registra tu equipo (o \xFAnete con tu Capit\xE1n) y esta gu\xEDa se actualizar\xE1 autom\xE1ticamente con el enlace real de tu proyecto.
          </div>
          ${l?`<button type="button" class="btn btn-xs btn-uptpc mt-2 js-switch-olympiad" data-switch-olympiad="${l.olympiadId}"><i class="bi bi-award me-1"></i>Usar mi repo de ${o(l.olympiadName)} (UPTPC/${o(l.githubRepo)})</button>`:""}
        </div>`,h=`
      <div class="p-3 rounded border" style="border-color: var(--uptpc-blue-border) !important;">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
          <div class="fw-bold small">
            <span class="badge bg-primary me-1">Paso 1</span>Acepta tu invitaci\xF3n en GitHub (Obligatorio)
          </div>
          <a href="${o(v.invitationsUrl)}" target="_blank" rel="noopener" class="btn btn-xs btn-olimpiadas-cta">
            <i class="bi bi-envelope-check me-1"></i>Abrir Invitaciones
          </a>
        </div>
        <div class="small text-muted">
          Antes de hacer <code>git push</code>, entra a
          <a href="${o(v.invitationsUrl)}" target="_blank" rel="noopener" class="text-break">${o(v.invitationsUrl)}</a>
          y pulsa <strong>Accept invitation</strong>. Sin esto, GitHub bloquear\xE1 tus subidas.
        </div>
      </div>`;a.innerHTML=`
      ${T}
      <div class="d-flex flex-column gap-2 mb-3">
        ${h}
        ${ee({stepNumber:2,title:"Configura tu usuario (solo la primera vez en esa PC)",hint:`Si usas el correo de tu cuenta GitHub (o <code>${o(v.gitUserEmailHint)}</code>), tus commits contar\xE1n para <strong>@${o(u)}</strong> en la Tabla de Avances.`,commands:v.firstTimeConfigCommands})}
        ${ee({stepNumber:3,title:`Descarga (clona) tu repositorio en tu PC (${n.gitProtocolMode.toUpperCase()})`,hint:n.gitProtocolMode==="https"?"Si Git te pide contrase\xF1a por HTTPS, pega tu <strong>Personal Access Token (PAT)</strong> de GitHub o inicia sesi\xF3n en VS Code.":"Usa este comando si ya agregaste tu llave p\xFAblica SSH en tu cuenta de GitHub.",commands:v.cloneCommands})}
        ${ee({stepNumber:4,title:"Crea tu rama de trabajo (opcional: avance o produccion)",hint:"Trabajar en <code>avance</code> evita da\xF1ar <code>main</code> mientras pruebas cambios.",commands:v.workBranchCommands})}
        ${ee({stepNumber:5,title:"Guarda tus cambios y s\xFAbelos a GitHub",hint:"Ejecuta estos comandos cada vez que completes una mejora.",commands:v.saveAndPushCommands})}
        ${ee({stepNumber:6,title:"Entrega final en la rama oficial main (la \xFAnica que se eval\xFAa)",hint:"Antes del cierre, fusiona tu trabajo en <code>main</code> y s\xFAbelo.",commands:v.deliverMainCommands})}
      </div>
      <div class="alert alert-light border small mb-0">
        <i class="bi bi-info-circle me-1 text-primary"></i>
        Despu\xE9s de hacer <code>git push</code>, entra a <strong>Tabla de Avances</strong> y presiona <strong>Sincronizar desde GitHub</strong> para ver tus commits en Turso.
      </div>`}dt(m,r?.status)}function ze(){qt();let e=R();if(e&&ae(e),S(),!n.participant)return;let t=d("participant-avatar");n.participant.avatarUrl?(t.src=n.participant.avatarUrl,t.classList.remove("d-none")):t.classList.add("d-none"),d("participant-identity").textContent=`${n.participant.displayName} (@${n.participant.githubUsername})`,d("participant-auth-mode").textContent=n.participant.authMode==="github_oauth"?"Conectado con GitHub \u2022 Acceso habilitado a inscripci\xF3n, l\xEDnea de tiempo y clasificaci\xF3n":"Sesi\xF3n verificada \u2022 Acceso habilitado a avances de tu repositorio";let a=d("my-teams-list");if(n.myTeams.length===0){a.innerHTML=`
      <div class="col-12 small text-muted">
        Tu usuario <code>@${o(n.participant.githubUsername)}</code> a\xFAn no pertenece a un equipo inscrito. Completa el formulario de <strong>Registrar Equipo</strong> abajo para crear tu repositorio en <code>UPTPC/</code>.
      </div>`;return}a.innerHTML=n.myTeams.map(i=>{let s=G(i.members,n.participant?.githubUsername||""),r=s?'<span class="badge bg-warning text-dark ms-1"><i class="bi bi-star-fill me-1"></i>Capit\xE1n</span>':"",c=s?`<button type="button" class="btn btn-sm btn-outline-uptpc btn-manage-team-members" data-olympiad-id="${i.olympiadId}" data-team-id="${i.id}">
             <i class="bi bi-people-fill me-1"></i>Gestionar Equipo
           </button>`:"";return`
    <div class="col-md-6">
      <div class="p-2 rounded border d-flex flex-wrap justify-content-between align-items-center gap-2" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
        <div class="small">
          <div class="fw-bold" style="color: var(--uptpc-blue);">${o(i.projectName)} <span class="text-muted fw-normal">(${o(i.teamName)})</span>${r}</div>
          <div class="text-muted">${o(i.olympiadName)} \u2022 ${o(i.olympiadCategory)}</div>
          <div class="mt-1 d-flex flex-wrap align-items-center gap-1">
            <a href="${o(i.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold me-1">
              <i class="bi bi-github me-1"></i>UPTPC/${o(i.githubRepo)}
            </a>
            <span class="badge bg-primary-subtle text-primary">${i.activity.commits} Commits</span>
            <span class="badge bg-info-subtle text-info-emphasis">${i.activity.branches} Ramas</span>
            <span class="badge bg-success-subtle text-success">${i.activity.merges} Merges</span>
          </div>
        </div>
        <div class="d-flex flex-wrap gap-1">
          ${c}
          <button type="button" class="btn btn-sm btn-uptpc btn-view-my-progress" data-olympiad-id="${i.olympiadId}" data-team-id="${i.id}">
            <i class="bi bi-clock-history me-1"></i>L\xEDnea de Tiempo
          </button>
        </div>
      </div>
    </div>`}).join(""),a.querySelectorAll(".btn-view-my-progress").forEach(i=>{i.addEventListener("click",()=>{let s=i,r=Number(s.dataset.olympiadId),c=Number(s.dataset.teamId);r&&c&&Ue(r,c,!1)})}),a.querySelectorAll(".btn-manage-team-members").forEach(i=>{i.addEventListener("click",()=>{let r=Number(i.dataset.teamId),c=n.myTeams.find(m=>m.id===r);c&&Me({team:c,maxMembers:bt(c),onSaved:async(m,l)=>{Ne(l),await K(),await H()}})})})}async function K(){let e=await M("/my-teams");n.participant=e.participant,n.myTeams=e.teams,ze()}async function yt(){let e=await M("/auth/github/status");n.oauthEnabled=e.oauthEnabled,n.participant=e.participant,n.participant?await K():ze()}function mt(){let e=st(n.rubrics),t=n.rubrics.length,a=`${t} ${t===1?"criterio":"criterios"} \u2022 Total: ${e} pts`,i=document.getElementById("portal-register-rubrics-badge"),s=document.getElementById("portal-register-rubrics-list");i&&(i.textContent=`Total: ${e} pts`),s&&(s.innerHTML=nt(n.rubrics));let r=document.getElementById("portal-rules-rubrics-badge"),c=document.getElementById("portal-rules-rubrics-container");r&&(r.textContent=a),c&&(c.innerHTML=we(n.rubrics));let m=document.getElementById("portal-leaderboard-rubrics-badge"),l=document.getElementById("portal-leaderboard-rubrics-container");m&&(m.textContent=a),l&&(l.innerHTML=we(n.rubrics))}async function te(){if(!n.selectedOlympiadId){n.rubrics=[],n.rubricsOlympiadId=null,mt();return}let e=n.selectedOlympiadId,t=await M(`/rubrics?olympiadId=${e}`);n.rubrics=t.rubrics,n.rubricsOlympiadId=e,mt()}async function W(){let e=d("leaderboard-body");if(!n.selectedOlympiadId){n.teams=[],e.innerHTML=xe([]);return}let t=await M(`/teams?olympiadId=${n.selectedOlympiadId}`);n.teams=t.teams;let a=new Set(n.myTeams.map(i=>i.id));e.innerHTML=xe(n.teams,{inspectableTeamIds:a,highlightTeamIds:a,olympiadStatus:R()?.status}),it(e,n.teams,i=>{!n.selectedOlympiadId||!a.has(i.id)||Ae({olympiadId:n.selectedOlympiadId,teamId:i.id,projectName:i.projectName,teamName:i.teamName,githubRepo:i.githubRepo,githubUrl:i.githubUrl,canSync:!0,onAfterSync:()=>H()})})}function ht(){let e=d("progress-timeline-container"),t=n.lastProgress;if(!t){e.innerHTML="";return}e.innerHTML=Se(t.logs,{typeFilter:n.timelineTypeFilter,userFilter:n.timelineUserFilter,branchFilter:n.timelineBranchFilter})}function Wt(e){let t=d("progress-all-teams-summary-body");if(e.length===0){t.innerHTML=`
      <tr>
        <td colspan="6" class="text-center text-muted py-3 small">
          A\xFAn no hay grupos registrados en esta olimpiada.
        </td>
      </tr>`;return}let a=new Set(n.myTeams.map(i=>i.id));t.innerHTML=e.map(i=>{let s=a.has(i.teamId),r=s?'<span class="badge bg-primary ms-1" style="font-size: 0.68rem;">Tu equipo</span>':"",c=s?` <button type="button" class="btn btn-xs btn-outline-uptpc ms-1 js-summary-open-modal" data-team-id="${i.teamId}">
              <i class="bi bi-diagram-3 me-1"></i>Modal
            </button>`:"";return`
        <tr class="${s?"table-primary uptpc-my-team-row":""}">
          <td>
            <div class="fw-bold text-break" style="font-size: 0.86rem;">${o(i.teamName)}${r}${c}</div>
            <div class="text-muted text-break" style="font-size: 0.76rem;">
              ${o(i.projectName)} \u2022
              <a href="${o(i.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">
                UPTPC/${o(i.githubRepo)}
              </a>
            </div>
          </td>
          <td class="text-center"><span class="badge bg-primary-subtle text-primary" style="font-size: 0.78rem;">${i.totalCommits}</span></td>
          <td class="text-center"><span class="badge bg-success-subtle text-success" style="font-size: 0.78rem;">${i.totalMerges}</span></td>
          <td class="text-center"><span class="badge bg-info-subtle text-info-emphasis" style="font-size: 0.78rem;">${i.activeBranches}</span></td>
          <td class="text-center"><span class="badge bg-danger-subtle text-danger" style="font-size: 0.78rem;">${i.deletedBranches}</span></td>
          <td class="text-break">${i.mostActiveBranch?`<code style="font-size: 0.76rem;">\u2B50 ${o(i.mostActiveBranch)}</code>`:'<span class="text-muted small">\u2014</span>'}</td>
        </tr>`}).join(""),t.querySelectorAll(".js-summary-open-modal").forEach(i=>{i.addEventListener("click",()=>{let s=Number(i.dataset.teamId),r=e.find(c=>c.teamId===s);!r||!n.selectedOlympiadId||!a.has(s)||Ae({olympiadId:n.selectedOlympiadId,teamId:r.teamId,projectName:r.projectName,teamName:r.teamName,githubRepo:r.githubRepo,githubUrl:r.githubUrl,canSync:!0,onAfterSync:()=>H()})})})}function ie(e,t){if(n.lastProgress=e,Wt(e.teamSummaries),!t)return;d("progress-kpis").innerHTML=Le(e.totals);let a=d("progress-members-cards");d("btn-clear-user-filter").classList.toggle("d-none",!n.timelineUserFilter),a.innerHTML=Pe(e.userSummaries,n.timelineUserFilter),a.querySelectorAll(".member-contrib-card").forEach(c=>{c.addEventListener("click",()=>{let m=c.dataset.username||"";n.timelineUserFilter=n.timelineUserFilter.toLowerCase()===m.toLowerCase()?"":m,ie(e,!0)})});let s=d("progress-branches-cards");d("btn-clear-branch-filter").classList.toggle("d-none",!n.timelineBranchFilter),s.innerHTML=Ce(e.branchInsights,n.timelineBranchFilter),s.querySelectorAll(".branch-card-clickable").forEach(c=>{c.addEventListener("click",()=>{let m=c.dataset.branch||"";n.timelineBranchFilter=n.timelineBranchFilter===m?"":m,ie(e,!0)})}),ht()}async function pe(){if(!n.selectedOlympiadId)return;ft();let e=n.activeMyTeamId,t=new URLSearchParams({olympiadId:String(n.selectedOlympiadId)});e&&t.set("teamId",String(e));let a=await M(`/progress?${t.toString()}`);ie(a,!!e)}async function Xt(e){if(e.preventDefault(),!n.selectedOlympiadId){C("portal-alert","Debes seleccionar una olimpiada activa.","warning");return}let t=d("reg-project-name").value.trim(),a=d("reg-team-name").value.trim(),i=d("reg-description").value.trim(),s=[],r=Array.from(document.querySelectorAll(".member-row"));for(let l=0;l<r.length;l++){let b=r[l],u=b.querySelector(".member-name").value.trim(),g=b.querySelector(".member-github").value.trim(),f=Z(g),p=b.querySelector(".member-role")?.value.trim()||"";if(!(!u&&!g)){if(!u||!f){C("portal-alert",`Completa tanto el nombre completo como el usuario de GitHub en la fila de integrante #${l+1}.`,"warning");return}s.push({name:u,github:f,...p?{role:p}:{},...l===0?{isCaptain:!0}:{}})}}let c=d("btn-register-submit"),m=d("register-loading");c.disabled=!0,m.classList.remove("d-none");try{let l=await M("/teams/register",{method:"POST",body:{olympiadId:n.selectedOlympiadId,projectName:t,teamName:a,description:i,members:s}}),b=l.collaborators.map(g=>{let f=g.status==="invited"||g.status==="already_collaborator"?"bg-success":"bg-warning text-dark",p=g.status==="invited"?"Invitaci\xF3n enviada":g.status==="already_collaborator"?"Colaborador activo":g.detail||g.status;return`<li><code>@${o(g.username)}</code> \u2014 <span class="badge ${f}">${o(p)}</span></li>`}).join(""),u=d("register-result");u.classList.remove("d-none"),u.innerHTML=`
      <div class="alert alert-success border-success-subtle">
        <h3 class="h6 fw-bold mb-2"><i class="bi bi-check-circle-fill me-1"></i>\xA1Equipo registrado y repositorio creado en UPTPC!</h3>
        <p class="small mb-2">
          Repositorio oficial:
          <a href="${o(l.team.githubUrl)}" target="_blank" rel="noopener" class="fw-bold">${o(l.team.githubUrl)}</a>
        </p>
        <p class="small mb-2">
          <strong>Paso obligatorio para cada integrante:</strong> aceptar la invitaci\xF3n en
          <a href="${o(l.invitationsUrl)}" target="_blank" rel="noopener" class="fw-bold">${o(l.invitationsUrl)}</a>
        </p>
        <ul class="small mb-3">${b}</ul>
        <div class="code-snippet mb-0">git clone ${o(l.team.githubUrl)}.git
cd ${o(l.team.githubRepo)}
git checkout -b avance
git push -u origin avance</div>
      </div>
    `,d("team-register-form").reset(),gt(),n.activeMyTeamId=l.team.id,n.inlineEditorLastAlertHtml="",await yt(),await H(),U({title:"\xA1Equipo Registrado en UPTPC!",message:`Repositorio creado y vinculado a tu sesi\xF3n de GitHub. Ya puedes ver la l\xEDnea de tiempo y avances de "${l.team.teamName}".`,variant:"success",details:[{label:"Proyecto",value:l.team.projectName},{label:"Equipo",value:l.team.teamName},{label:"Repositorio",value:`UPTPC/${l.team.githubRepo}`}]},"portal-alert")}catch(l){U({title:"No se pudo registrar el equipo",message:l instanceof Error?l.message:"Error registrando equipo.",variant:"danger"},"portal-alert")}finally{c.disabled=R()?.status!=="ACTIVE",m.classList.add("d-none")}}async function H(){await Promise.all([W(),te()]);let e=R();e&&ae(e),S(),await pe()}var ke=!1,Ie=Y(window.location.pathname,window.location.search).isShortRoot,Yt={"tab-btn-register":"register","tab-btn-rules":"rules","tab-btn-progress":"progress","tab-btn-leaderboard":"leaderboard"},Qt={register:"tab-btn-register",rules:"tab-btn-rules",progress:"tab-btn-progress",leaderboard:"tab-btn-leaderboard"};function He(){let e=document.getElementById("btn-github-oauth-login");if(!e)return;let t=Y(window.location.pathname,window.location.search);if(t.hasExplicitSection){let a=fe(t.tab,t.isShortRoot);e.href=`/olimpiadas/api/auth/github/login?next=${encodeURIComponent(a)}`}else e.href="/olimpiadas/api/auth/github/login"}function Be(e,t=!1){let a=n.olympiads.some(r=>r.status==="ACTIVE"),s=d(Qt[e==="register"&&!a?"leaderboard":e]);if(t)s.click();else{ke=!0;try{s.click()}finally{ke=!1}}}async function Jt(){rt("portal"),He(),document.querySelectorAll('#portal-tabs button[data-bs-toggle="pill"]').forEach(i=>{i.addEventListener("shown.bs.tab",()=>{if(ke||!n.participant)return;let s=Yt[i.id];if(!s)return;let r=fe(s,Ie);window.location.pathname!==r&&window.history.pushState({section:s},"",r),He()})}),window.addEventListener("popstate",()=>{if(He(),!n.participant)return;let i=Y(window.location.pathname,window.location.search);Ie=i.isShortRoot,Be(i.tab,!1)}),me(),me(),d("btn-add-member").addEventListener("click",()=>me()),d("team-register-form").addEventListener("submit",i=>void Xt(i)),d("olympiad-select").addEventListener("change",i=>{let s=Number(i.target.value);n.selectedOlympiadId=s||null,n.activeMyTeamId=null,n.inlineEditorLastAlertHtml="",n.timelineUserFilter="",n.timelineBranchFilter="",ue(),H()}),d("progress-team-filter").addEventListener("change",i=>{n.activeMyTeamId=Number(i.target.value)||null,n.inlineEditorLastAlertHtml="",n.timelineUserFilter="",n.timelineBranchFilter="";let s=R();s&&ae(s),S(),pe()}),d("btn-clear-user-filter").addEventListener("click",()=>{n.timelineUserFilter="",n.lastProgress&&ie(n.lastProgress,!!n.activeMyTeamId)}),d("btn-clear-branch-filter").addEventListener("click",()=>{n.timelineBranchFilter="",n.lastProgress&&ie(n.lastProgress,!!n.activeMyTeamId)}),document.querySelectorAll(".timeline-type-btn").forEach(i=>{i.addEventListener("click",()=>{document.querySelectorAll(".timeline-type-btn").forEach(s=>s.classList.remove("active")),i.classList.add("active"),n.timelineTypeFilter=i.dataset.type||"ALL",ht()})}),d("btn-participant-logout").addEventListener("click",async()=>{await M("/auth/github/logout",{method:"POST"}),n.participant=null,n.myTeams=[],n.activeMyTeamId=null,n.rubrics=[],n.rubricsOlympiadId=null,n.pagesByTeamId={},n.pagesErrorByTeamId={},n.pagesLoadingTeamId=null,n.pagesSavingTeamId=null,n.vercelSavingTeamId=null,n.inlineEditorLastAlertHtml="",ze()}),d("btn-sync-my-teams").addEventListener("click",async()=>{let i=V(),s=F()??i[0]??n.myTeams[0];if(!s){U({title:"Sin Equipo Registrado",message:"Tu usuario de GitHub a\xFAn no pertenece a un equipo inscrito. Registra tu equipo o p\xEDdele a tu capit\xE1n que te agregue para poder sincronizar commits.",variant:"warning"},"portal-alert");return}let r=d("btn-sync-my-teams");r.disabled=!0;try{let c=await _({title:"Sincronizando Mis Commits desde GitHub",message:`Consultando commits, ramas y fusiones (merges) de UPTPC/${s.githubRepo} en GitHub...`,stepLabel:"Paso 1 de 3 \u2022 Consultando commits y ramas en GitHub",iconClass:"bi-github",accent:"success",initialPercent:14,autoCap:62,doneMessage:"\xA1Tus commits y avances fueron actualizados!"},b=>Ue(s.olympiadId,s.id,!0,b)),m=c?.errors.length??0,l=[{label:"Equipo",value:s.teamName},{label:"Repositorio",value:`UPTPC/${s.githubRepo}`},{label:"Nuevos eventos",value:String(c?.newLogs??0)}];m>0&&c&&l.push({label:"Advertencias",value:c.errors.slice(0,2).join(" | ")}),U({title:m>0?"Sincronizado con Advertencias":"Commits Sincronizados desde GitHub",message:m>0?"Se actualizaron los avances con algunas advertencias al consultar GitHub.":"Commits, merges y ramas sincronizados correctamente desde GitHub hacia Turso.",variant:m>0?"warning":"success",details:l},"portal-alert")}catch(c){U({title:"Error al Sincronizar Commits",message:c instanceof Error?c.message:"Error sincronizando avances.",variant:"danger"},"portal-alert")}finally{r.disabled=!1}}),d("btn-refresh-leaderboard").addEventListener("click",async()=>{let i=d("btn-refresh-leaderboard");i.disabled=!0;try{await _({title:"Actualizando Clasificaci\xF3n desde Turso",message:"Consultando puntajes, posiciones oficiales y criterios de r\xFAbrica en Turso...",stepLabel:"Consultando tabla de posiciones",iconClass:"bi-bar-chart-line",accent:"cyan",initialPercent:20,autoCap:88,doneMessage:"\xA1Clasificaci\xF3n actualizada!"},async()=>{await Promise.all([W(),te()])}),C("portal-alert","Clasificaci\xF3n y r\xFAbricas actualizadas correctamente desde Turso.","success")}catch(s){U({title:"Error al Actualizar Clasificaci\xF3n",message:s instanceof Error?s.message:"No se pudo actualizar la clasificaci\xF3n desde Turso.",variant:"danger"},"portal-alert")}finally{i.disabled=!1}});let e=i=>{d("tab-btn-rules").click(),window.setTimeout(()=>{document.getElementById(i)?.scrollIntoView({behavior:"smooth",block:"start"})},150)};document.querySelectorAll(".js-goto-rules-rubrics").forEach(i=>{i.addEventListener("click",()=>e("portal-rules-rubrics-card"))}),d("git-mode-https").addEventListener("click",()=>{n.gitProtocolMode="https",S()}),d("git-mode-ssh").addEventListener("click",()=>{n.gitProtocolMode="ssh",S()}),document.addEventListener("click",i=>{let s=i.target;if(!s)return;let r=s.closest(".js-copy-text");if(r){let l=r.dataset.copyText??"";l&&_t(r,l);return}if(s.closest("#btn-activate-pages")){let l=F();l&&Vt(l.id);return}if(s.closest("#btn-refresh-pages")){let l=F();l&&vt(l.id,!0);return}if(s.closest("#btn-save-vercel-url")){let l=F(),b=document.getElementById("deploy-vercel-url-input");l&&b&&ct(l.id,b.value.trim()||null);return}if(s.closest("#btn-clear-vercel-url")){let l=F();l&&ct(l.id,null);return}if(s.closest(".js-goto-deploy-guide")){e("portal-deploy-card");return}if(s.closest(".js-goto-git-guide")){e("portal-git-guide-card");return}let c=s.closest(".js-edit-active-team");if(c){let l=Number(c.dataset.teamId),b=n.myTeams.find(u=>u.id===l)??V().find(u=>u.id===l)??F();b&&Me({team:b,maxMembers:bt(b),onSaved:async(u,g)=>{Ne(g),await K(),await H()}});return}if(s.closest(".js-goto-register-tab")){d("tab-btn-register").click(),window.setTimeout(()=>{document.getElementById("tab-register")?.scrollIntoView({behavior:"smooth",block:"start"})},150);return}let m=s.closest(".js-switch-olympiad");if(m){let l=Number(m.dataset.switchOlympiad);l&&n.olympiads.some(b=>b.id===l)&&(n.selectedOlympiadId=l,n.activeMyTeamId=null,n.inlineEditorLastAlertHtml="",n.timelineUserFilter="",n.timelineBranchFilter="",ue(),H())}}),document.addEventListener("change",i=>{let s=i.target;if(!s)return;if(s.id==="deploy-pages-mode"){let l=s.value;n.deployBuildType=l==="workflow"||l==="legacy"?l:"auto",S();return}if(s.id==="deploy-pages-branch"){let l=s.value;n.deployBranch=l==="main"?"main":"produccion";return}if(s.id==="deploy-pages-path"){let l=s.value;n.deployPath=l==="/docs"?"/docs":"/";return}let r=s.closest(".js-active-team-select");if(!r)return;let c=Number(r.value);if(!c)return;n.activeMyTeamId=c,n.inlineEditorLastAlertHtml="",n.timelineUserFilter="",n.timelineBranchFilter="";let m=R();m&&ae(m),S(),pe()}),document.querySelectorAll(".js-open-git-pdf-modal").forEach(i=>{i.addEventListener("click",()=>{Ze({title:"Hoja de Referencia para GitHub Git (v1.1.1)",subtitle:"Gu\xEDa r\xE1pida oficial de comandos Git \u2022 2 p\xE1ginas",viewUrl:"/olimpiadas/api/resources/git-cheatsheet#view=FitH",downloadUrl:"/olimpiadas/api/resources/git-cheatsheet?download=1",downloadFileName:"Hoja-de-Referencia-GitHub-Git.pdf"})})}),d("btn-sync-progress").addEventListener("click",async()=>{if(!n.selectedOlympiadId)return;let i=d("btn-sync-progress");i.disabled=!0;try{let s=n.selectedOlympiadId,r=await _({title:"Sincronizando desde GitHub",message:"Consultando commits, ramas y fusiones (merges) de la olimpiada en GitHub (UPTPC)...",stepLabel:"Paso 1 de 3 \u2022 Leyendo actividad en GitHub",iconClass:"bi-arrow-repeat",accent:"success",initialPercent:14,autoCap:68,doneMessage:"\xA1Sincronizaci\xF3n completada en Turso!"},async m=>{let l=await M("/sync",{method:"POST",body:{olympiadId:s}});return m.setStep("Paso 2 de 3 \u2022 Actualizando tabla de avances y clasificaci\xF3n"),m.update(72,"Refrescando l\xEDnea de tiempo, resumen comparativo y clasificaci\xF3n desde Turso...",89),await H(),n.participant&&(m.setStep("Paso 3 de 3 \u2022 Refrescando tus equipos"),m.update(91,"Actualizando el resumen de tus equipos inscritos...",97),await K()),l}),c=[{label:"Equipos sincronizados",value:String(r.syncedTeams)},{label:"Nuevos eventos",value:String(r.newLogs)},{label:"Errores",value:String(r.errors.length)}];r.errors.length>0&&c.push({label:"Detalle",value:r.errors.slice(0,2).join(" | ")}),U({title:r.errors.length>0?"Sincronizaci\xF3n con Advertencias":"Sincronizaci\xF3n GitHub \u2192 Turso",message:`Sincronizaci\xF3n completada: ${r.syncedTeams} equipo(s), ${r.newLogs} nuevo(s) evento(s) guardados en Turso.`,variant:r.errors.length>0?"warning":"success",details:c},"portal-alert")}catch(s){U({title:"Error al Sincronizar desde GitHub",message:s instanceof Error?s.message:"Error sincronizando GitHub.",variant:"danger"},"portal-alert")}finally{i.disabled=!1}});let a=new URLSearchParams(window.location.search).get("oauth");a==="unconfigured"?C("portal-alert","Falta configurar GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET en Vercel para el inicio de sesi\xF3n OAuth con GitHub.","warning"):a==="error"&&C("portal-alert","No se pudo completar el inicio de sesi\xF3n con GitHub. Intenta nuevamente.","danger");try{if(await yt(),!n.participant)return;let i=await M("/olympiads");n.olympiads=i.olympiads,ue();let s=Y(window.location.pathname,window.location.search);if(Ie=s.isShortRoot,a==="ok"&&n.myTeams.length>0&&!s.hasExplicitSection){let r=V()[0]??n.myTeams[0];await _({title:"Sincronizando Tu Perfil y Avances",message:`Conectando con GitHub para cargar los commits y ramas de UPTPC/${r.githubRepo}...`,stepLabel:"Paso 1 de 3 \u2022 Consultando commits y ramas en GitHub",iconClass:"bi-github",accent:"success",initialPercent:16,autoCap:64,doneMessage:"\xA1Avances cargados correctamente!"},c=>Ue(r.olympiadId,r.id,!0,c)),C("portal-alert",`\xA1Bienvenido @${n.participant.githubUsername}! Mostrando la l\xEDnea de tiempo y avances de "${r.teamName}".`,"success")}else await H(),s.hasExplicitSection&&Be(s.tab,!1)}catch(i){C("portal-alert",i instanceof Error?i.message:"No se pudieron cargar las olimpiadas.","danger")}}Jt();
//# sourceMappingURL=portal.js.map
