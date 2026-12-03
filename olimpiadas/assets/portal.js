var Ae=Object.defineProperty;var Ce=(e,a,t)=>a in e?Ae(e,a,{enumerable:!0,configurable:!0,writable:!0,value:t}):e[a]=t;var de=(e,a,t)=>Ce(e,typeof a!="symbol"?a+"":a,t);var w=["Capit\xE1n / L\xEDder T\xE9cnico","Programador Full-Stack","Programador Backend","Programador Frontend","Dise\xF1ador UI/UX","Fusionador (Integrador Git / Merges)","Verificador / QA (Pruebas)","Remaster / Refactorizador","Arquitecto de Software","Base de Datos / DevOps","Documentador / Presentaci\xF3n","Seguridad / Auditor"],Pe=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],Xe=Pe[0];function Se(e){return!Array.isArray(e)||e.length===0?null:e.find(a=>a.isCaptain)??e[0]??null}function V(e,a){let t=Se(e);return!t||!a?!1:t.github.toLowerCase()===a.trim().replace(/^@+/,"").toLowerCase()}function H(e){if(!e)return"Sin registro";let a=e.includes("T")?e:`${e.replace(" ","T")}Z`,t=new Date(a);return Number.isNaN(t.getTime())?e:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(t)}var He="/olimpiadas/api",D=class extends Error{constructor(t,i){super(i);de(this,"status");this.status=t}};async function h(e,a={}){let t=await fetch(`${He}${e}`,{method:a.method??"GET",credentials:"same-origin",headers:a.body!==void 0?{"Content-Type":"application/json"}:void 0,body:a.body!==void 0?JSON.stringify(a.body):void 0}),i;try{i=await t.json()}catch{throw new D(t.status,`Respuesta inv\xE1lida del servidor (HTTP ${t.status}).`)}if(!t.ok||!i.ok){let s=i.ok?`Error HTTP ${t.status}`:i.error;throw new D(t.status,s)}return i.data}function n(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function o(e){let a=document.getElementById(e);if(!a)throw new Error(`Elemento #${e} no encontrado en el DOM.`);return a}function M(e,a,t="info"){let i=document.getElementById(e);i&&(i.innerHTML=`
    <div class="alert alert-${t} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${n(a)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}var ke={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function Re(){let e=document.getElementById("uptpc-feedback-modal");return e||(e=document.createElement("div"),e.id="uptpc-feedback-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function X(e,a){let t=e.variant??"info";a&&M(a,e.message,t);let i=ke[t],s=Re(),l=o("uptpc-fb-header"),d=o("uptpc-fb-close-x"),c=o("uptpc-fb-title"),m=o("uptpc-fb-icon"),p=o("uptpc-fb-message"),b=o("uptpc-fb-details"),u=o("uptpc-fb-ok");l.className=`modal-header ${i.headerCls}`,l.style.background=t==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",d.className=t==="warning"?"btn-close":"btn-close btn-close-white",c.textContent=e.title??i.defaultTitle,m.className=`bi ${i.iconCls}`,p.textContent=e.message,u.className=`btn btn-sm px-4 ${i.btnCls}`,e.details&&e.details.length>0?(b.classList.remove("d-none"),b.innerHTML=e.details.map(v=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${n(v.label)}:</span>
             <span class="fw-semibold text-end">${n(v.value)}</span>
           </div>`).join("")):(b.classList.add("d-none"),b.innerHTML=""),A(s)}function A(e){window.bootstrap?.Modal?.getOrCreateInstance(e).show()}function Be(){let e=document.getElementById("uptpc-image-modal");if(e)return e;e=document.createElement("div"),e.id="uptpc-image-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
    <div class="modal-dialog modal-xl modal-fullscreen-sm-down modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg">
        <div class="modal-header text-white" style="background: linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%);">
          <div>
            <h2 id="uptpc-img-modal-title" class="modal-title h6 fw-bold mb-0"></h2>
            <div id="uptpc-img-modal-meta" class="small text-white-50"></div>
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
  `,document.body.appendChild(e);let a=o("uptpc-img-modal-zoom-btn"),t=o("uptpc-img-modal-img");return a.addEventListener("click",()=>{t.dataset.zoomMode==="full"?(t.dataset.zoomMode="fit",t.style.maxWidth="100%",t.style.maxHeight="76vh",a.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)'):(t.dataset.zoomMode="full",t.style.maxWidth="none",t.style.maxHeight="none",a.innerHTML='<i class="bi bi-fullscreen-exit me-1"></i>Ajustar a pantalla')}),e}function me(e){let a=Be(),t=o("uptpc-img-modal-title"),i=o("uptpc-img-modal-meta"),s=o("uptpc-img-modal-body"),l=o("uptpc-img-modal-img"),d=o("uptpc-img-modal-zoom-btn");t.textContent=e.title||"Imagen del Evento",i.textContent=e.subtitle||"",l.dataset.zoomMode="fit",l.style.width="auto",l.style.height="auto",l.style.maxWidth="100%",l.style.maxHeight="76vh",d.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)',s.scrollTop=0,s.scrollLeft=0;let c=()=>{if(l.naturalWidth>0&&l.naturalHeight>0){let m=`${l.naturalWidth} \xD7 ${l.naturalHeight} px`;i.textContent=e.subtitle?`${e.subtitle} \u2022 ${m}`:m}};l.onload=c,l.alt=e.title||"Imagen del evento",l.src=e.imageUrl,c(),A(a)}function Ue(){let e=document.getElementById("uptpc-pdf-modal");return e||(e=document.createElement("div"),e.id="uptpc-pdf-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
    <div class="modal-dialog modal-xl modal-fullscreen-md-down modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg">
        <div class="modal-header text-white" style="background: linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%);">
          <div>
            <h2 id="uptpc-pdf-modal-title" class="modal-title h6 fw-bold mb-0"></h2>
            <div id="uptpc-pdf-modal-subtitle" class="small text-white-50"></div>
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
  `,document.body.appendChild(e),e)}function pe(e){let a=Ue(),t=o("uptpc-pdf-modal-title"),i=o("uptpc-pdf-modal-subtitle"),s=o("uptpc-pdf-modal-frame"),l=o("uptpc-pdf-modal-download");t.textContent=e.title,i.textContent=e.subtitle||"",s.getAttribute("src")!==e.viewUrl&&s.setAttribute("src",e.viewUrl),l.href=e.downloadUrl,l.download=e.downloadFileName||"documento.pdf",A(a)}function ue(e){let t={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[e]??{cls:"text-bg-secondary",label:e};return`<span class="badge ${t.cls}">${n(t.label)}</span>`}function be(e,a){if(e==="BRANCH")return a==="MEMBER_CHANGE"?'<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle"><i class="bi bi-people-fill me-1"></i>BIT\xC1CORA EQUIPO</span>':a==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-trash me-1"></i>RAMA ELIMINADA</span>':a==="UPDATED"?'<span class="badge bg-indigo-subtle text-primary border border-primary-subtle" style="background-color:#EEF2FF;"><i class="bi bi-arrow-up-circle me-1"></i>RAMA ACTUALIZADA</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-diagram-2 me-1"></i>RAMA CREADA</span>';let i={COMMIT:{cls:"bg-primary-subtle text-primary border border-primary-subtle",icon:"bi-git",label:"COMMIT"},MERGE:{cls:"bg-success-subtle text-success border border-success-subtle",icon:"bi-sign-merge-left",label:"MERGE"}}[e]??{cls:"bg-secondary",icon:"bi-circle",label:e};return`<span class="badge ${i.cls}"><i class="bi ${i.icon} me-1"></i>${n(i.label)}</span>`}function ge(e){return e?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function Y(e,a={}){if(e.length===0)return`
      <tr>
        <td colspan="${a.showNotes?9:8}" class="text-center text-muted py-4 small">
          ${n(a.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `;let t=a.olympiadStatus==="CLOSED";return[...e].sort((s,l)=>l.totalScore-s.totalScore||l.rubricScore-s.rubricScore||s.id-l.id).map((s,l)=>({...s,rank:l+1})).map(s=>{let l=a.inspectableTeamIds==="ALL"||a.inspectableTeamIds instanceof Set&&a.inspectableTeamIds.has(s.id),d=a.highlightTeamIds?.has(s.id)??!1,c;t?c=s.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1 Oro</span>':s.rank===2?'<span class="badge text-dark" style="background: linear-gradient(135deg, #f1f5f9, #94a3b8);"><i class="bi bi-trophy-fill me-1"></i>#2 Plata</span>':s.rank===3?'<span class="badge text-white" style="background: linear-gradient(135deg, #d97706, #92400e);"><i class="bi bi-trophy-fill me-1"></i>#3 Bronce</span>':`<span class="fw-semibold text-muted small">#${s.rank}</span>`:c=`<span class="fw-semibold text-muted small">#${s.rank}</span>`;let m=s.members.map(y=>`@${y.github}`).join(", "),p=a.showNotes?`<td class="small text-muted text-break" style="white-space: pre-line;">${n(s.evaluatorNotes||"\u2014")}</td>`:"",b=d?'<span class="badge bg-primary ms-1" style="font-size: 0.68rem;">Tu equipo</span>':"",u=l?`<div class="mt-1">
             <button type="button" class="btn btn-xs btn-outline-uptpc js-inspect-team" data-inspect-team-id="${s.id}">
               <i class="bi bi-diagram-3 me-1"></i>Ver ramas y l\xEDnea
             </button>
           </div>`:"";return`
        <tr ${l?`class="team-row-clickable ${d?"table-primary uptpc-my-team-row":""}" data-inspect-team-id="${s.id}" title="Haz clic para ver ramas, aportes y l\xEDnea de tiempo"`:d?'class="table-primary uptpc-my-team-row"':""}>
          <td class="text-center align-middle">${c}</td>
          <td class="align-middle">
            <div class="fw-bold text-break" style="font-size: 0.88rem;">${n(s.projectName)}${b}</div>
            <div class="text-muted text-break" style="font-size: 0.77rem;">Equipo: ${n(s.teamName)}</div>
            <div class="text-secondary text-break" style="font-size: 0.74rem;">${n(m)}</div>
          </td>
          <td class="align-middle">
            <a href="${n(s.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold text-break" style="color: var(--uptpc-blue); font-size: 0.82rem;">
              <i class="bi bi-github me-1"></i>UPTPC/${n(s.githubRepo)}
            </a>
            <div class="text-muted" style="font-size: 0.73rem;">Sync: ${n(H(s.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${ge(s.mainFrozen)}</td>
          <td class="text-center align-middle">
            <div class="d-inline-flex flex-wrap justify-content-center gap-1">
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${s.activity.commits} C</span>
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${s.activity.branches} R</span>
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${s.activity.merges} M</span>
            </div>
            ${u}
          </td>
          <td class="text-end align-middle fw-semibold" style="font-size: 0.84rem;">${s.rubricScore.toFixed(2)}</td>
          <td class="text-end align-middle fw-semibold text-primary" style="font-size: 0.84rem;">+${s.manualBonusScore.toFixed(2)}</td>
          <td class="text-end align-middle">
            <span class="fw-bold" style="color: var(--uptpc-blue); font-size: 0.92rem;">${s.totalScore.toFixed(2)}</span>
          </td>
          ${p}
        </tr>
      `}).join("")}var W=new WeakMap;function ye(e,a,t){let i=W.has(e);W.set(e,{teams:a,onInspect:t}),!i&&e.addEventListener("click",s=>{let l=s.target;if(!l||l.closest("a"))return;let d=l.closest("[data-inspect-team-id]");if(!d)return;let c=Number(d.dataset.inspectTeamId),m=W.get(e),p=m?.teams.find(b=>b.id===c);p&&m&&m.onInspect(p)})}function fe(e){return Math.round(e.reduce((a,t)=>a+(Number(t.maxPoints)||0),0)*100)/100}function K(e,a="A\xFAn no se han configurado criterios de r\xFAbrica para esta olimpiada."){return e.length===0?`
      <div class="alert alert-light border small text-muted mb-0">
        <i class="bi bi-info-circle me-1 text-primary"></i>${n(a)}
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
            <div class="fw-bold text-break">${n(i.title)}</div>
            <div class="small text-muted text-break">${n(i.description||"Sin descripci\xF3n adicional.")}</div>
          </td>
          <td class="text-end align-middle text-nowrap">
            <span class="badge bg-primary-subtle text-primary border border-primary-subtle">${Number(i.maxPoints)} pts</span>
          </td>
        </tr>`).join("")}</tbody>
      </table>
    </div>`}function ve(e){return e.length===0?`
      <div class="mb-2">A\xFAn no hay criterios espec\xEDficos configurados en <code>/olimpiadas/admin</code>. Aplican los criterios generales:</div>
      <ul class="mb-0 ps-3 d-flex flex-column gap-1">
        <li>Historial y claridad de los <strong>commits</strong>.</li>
        <li>Organizaci\xF3n de <strong>ramas</strong> y fusiones.</li>
        <li>Limpieza y documentaci\xF3n en producci\xF3n.</li>
        <li>Uso obligatorio de <strong>GNU GPL v3.0</strong>.</li>
        <li>Cero contenido con propiedad intelectual ajena.</li>
      </ul>`:`
    <div class="d-flex flex-column gap-2">
      ${e.map((a,t)=>`
          <div class="p-2 rounded border">
            <div class="d-flex justify-content-between align-items-start gap-2">
              <span class="fw-semibold text-break">${t+1}. ${n(a.title)}</span>
              <span class="badge bg-primary-subtle text-primary border border-primary-subtle text-nowrap">${Number(a.maxPoints)} pts</span>
            </div>
            ${a.description?`<div class="text-muted mt-1 text-break" style="font-size: 0.76rem;">${n(a.description)}</div>`:""}
          </div>`).join("")}
    </div>`}function Ne(e){let a=w.map(s=>`<option value="${n(s)}" ${e===s?"selected":""}>${n(s)}</option>`).join(""),i=e&&!w.includes(e)?`<option value="${n(e)}" selected>${n(e)}</option>`:"";return`<select class="form-select form-select-sm tm-role">${a}${i}</select>`}function he(e,a){let t=!!e.isCaptain,i=e.role||(t?w[0]:w[1]);return`
    <div class="tm-row border rounded p-2 mb-2" style="background: rgba(255, 255, 255, 0.03);">
      <div class="row g-2 align-items-center">
        <div class="col-md-3">
          <label class="form-label mb-1" style="font-size: 0.72rem;">Nombre completo *</label>
          <input type="text" class="form-control form-control-sm tm-name" maxlength="80" required value="${n(e.name)}" placeholder="Nombre y apellido">
        </div>
        <div class="col-md-3">
          <label class="form-label mb-1" style="font-size: 0.72rem;">Usuario GitHub *</label>
          <div class="input-group input-group-sm">
            <span class="input-group-text">@</span>
            <input type="text" class="form-control tm-github" maxlength="39" required value="${n(e.github)}" placeholder="usuario">
          </div>
        </div>
        <div class="col-md-4">
          <label class="form-label mb-1" style="font-size: 0.72rem;">Rol / Tarea asignada *</label>
          ${Ne(i)}
        </div>
        <div class="col-md-2 d-flex flex-column align-items-end justify-content-between gap-1">
          <div class="form-check mb-0">
            <input class="form-check-input tm-captain" type="radio" name="${n(a)}" ${t?"checked":""} title="Designar como Capit\xE1n">
            <label class="form-check-label small fw-semibold" style="font-size: 0.72rem;">Capit\xE1n</label>
          </div>
          <button type="button" class="btn btn-xs btn-outline-danger tm-remove" title="Quitar integrante">
            <i class="bi bi-trash me-1"></i>Quitar
          </button>
        </div>
      </div>
    </div>`}function Q(e,a){let t=a.idPrefix||"tm",i=`${t}-captain-radio`,s=a.team,l=a.maxMembers,d=s.members.map((y,x)=>({...y,isCaptain:s.members.some(E=>E.isCaptain)?!!y.isCaptain:x===0}));e.innerHTML=`
    <form class="tm-editor-form">
      <div class="tm-alert-box"></div>
      <div class="row g-2 mb-3 p-2 rounded border" style="background: rgba(255, 255, 255, 0.03);">
        <div class="col-md-4">
          <label for="${n(t)}-project-name" class="form-label mb-1 small fw-bold">Nombre del Proyecto *</label>
          <input type="text" id="${n(t)}-project-name" class="form-control form-control-sm tm-project-name" maxlength="100" required value="${n(s.projectName)}">
        </div>
        <div class="col-md-4">
          <label for="${n(t)}-team-name" class="form-label mb-1 small fw-bold">Nombre del Equipo *</label>
          <input type="text" id="${n(t)}-team-name" class="form-control form-control-sm tm-team-name" maxlength="80" required value="${n(s.teamName)}">
        </div>
        <div class="col-md-4">
          <label for="${n(t)}-github-repo" class="form-label mb-1 small fw-bold">Nombre del Repositorio *</label>
          <div class="input-group input-group-sm">
            <span class="input-group-text">UPTPC/</span>
            <input type="text" id="${n(t)}-github-repo" class="form-control tm-github-repo" maxlength="100" required value="${n(s.githubRepo)}">
          </div>
        </div>
        <div class="col-12 small text-muted">
          Si cambias el equipo o repositorio, se renombrar\xE1 en GitHub y se validar\xE1/actualizar\xE1 autom\xE1ticamente en <code>README.md</code>.
        </div>
      </div>

      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <div class="small text-muted">
          Al guardar, se <strong>revocan los permisos en GitHub</strong> a quienes salgan del equipo y se <strong>env\xEDa invitaci\xF3n push</strong> a los nuevos integrantes (m\xE1x. ${l}).
        </div>
        <button type="button" class="btn btn-sm btn-outline-uptpc tm-add-btn">
          <i class="bi bi-person-plus me-1"></i>Agregar integrante
        </button>
      </div>

      <div class="tm-rows-container mb-3">
        ${d.map(y=>he(y,i)).join("")}
      </div>

      <div class="mb-3">
        <label for="${n(t)}-reason-input" class="form-label small fw-bold">
          Justificaci\xF3n del cambio (obligatorio para bit\xE1cora) *
        </label>
        <textarea id="${n(t)}-reason-input" class="form-control form-control-sm tm-reason-input" rows="2" minlength="5" maxlength="500" required
          placeholder="Ej: Reemplazo por retiro de integrante, actualizaci\xF3n de repositorio o reasignaci\xF3n de roles."></textarea>
      </div>

      <div class="d-flex justify-content-end">
        <button type="submit" class="btn btn-sm btn-uptpc px-4 tm-save-btn">
          <i class="bi bi-check2-circle me-1"></i>Guardar Cambios y Sincronizar GitHub
        </button>
      </div>
    </form>`;let c=e.querySelector(".tm-rows-container"),m=e.querySelector(".tm-add-btn"),p=e.querySelector(".tm-editor-form"),b=e.querySelector(".tm-alert-box"),u=e.querySelector(".tm-save-btn");function v(){let y=c.querySelectorAll(".tm-row");m.disabled=y.length>=l,y.forEach(x=>{let E=x.querySelector(".tm-remove");E&&(E.disabled=y.length<=1)})}v(),c.addEventListener("click",y=>{let x=y.target.closest(".tm-remove");if(!x||c.querySelectorAll(".tm-row").length<=1)return;let $=x.closest(".tm-row"),P=$?.querySelector(".tm-captain")?.checked;if($?.remove(),P){let L=c.querySelector(".tm-captain");L&&(L.checked=!0)}v()}),m.addEventListener("click",()=>{c.querySelectorAll(".tm-row").length>=l||(c.insertAdjacentHTML("beforeend",he({name:"",github:"",role:w[1],isCaptain:!1},i)),v())}),p.addEventListener("submit",async y=>{y.preventDefault();let x=e.querySelector(".tm-reason-input"),E=x.value.trim();if(E.length<5){b.innerHTML='<div class="alert alert-warning small py-2">Debes ingresar una justificaci\xF3n de al menos 5 caracteres.</div>';return}let $=e.querySelector(".tm-project-name")?.value.trim()||"",P=e.querySelector(".tm-team-name")?.value.trim()||"",L=(e.querySelector(".tm-github-repo")?.value.trim()||"").replace(/^UPTPC\//i,"");if(!$||!P||!L){b.innerHTML='<div class="alert alert-warning small py-2">Proyecto, equipo y repositorio son obligatorios.</div>';return}let S=[];if(c.querySelectorAll(".tm-row").forEach(f=>{let R=f.querySelector(".tm-name")?.value.trim()||"",B=(f.querySelector(".tm-github")?.value.trim()||"").replace(/^@+/,""),_=f.querySelector(".tm-role")?.value.trim()||"",z=!!f.querySelector(".tm-captain")?.checked;R&&B&&S.push({name:R,github:B,role:_,isCaptain:z})}),S.length===0){b.innerHTML='<div class="alert alert-warning small py-2">El equipo debe tener al menos 1 integrante v\xE1lido.</div>';return}u.disabled=!0;let q=u.innerHTML;u.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Sincronizando...',b.innerHTML="";try{let f=await h(`/teams/${s.id}/members`,{method:"PUT",body:{projectName:$,teamName:P,githubRepo:L,members:S,reason:E}}),R=f.collaborators.removed.map(T=>`<li>Salida <code>@${n(T.username)}</code> \u2014 <span class="badge ${T.status==="removed"?"bg-success":"bg-secondary"}">${n(T.status==="removed"?"Permiso revocado":T.detail||T.status)}</span></li>`).join(""),B=f.collaborators.added.map(T=>`<li>Ingreso <code>@${n(T.username)}</code> \u2014 <span class="badge ${T.status==="invited"||T.status==="already_collaborator"?"bg-success":"bg-warning text-dark"}">${n(T.status==="invited"?"Invitaci\xF3n enviada":T.status==="already_collaborator"?"Colaborador activo":T.detail||T.status)}</span></li>`).join(""),_=f.readmeUpdated?`<div><span class="badge bg-success me-1">README.md actualizado y validado</span><code>UPTPC/${n(f.team.githubRepo)}</code> (${n(f.team.teamName)})</div>`:f.readmeWarning?`<div class="text-warning-emphasis small mt-1"><i class="bi bi-exclamation-triangle me-1"></i>${n(f.readmeWarning)}</div>`:"";b.innerHTML=`
        <div class="alert alert-success small py-2 mb-3">
          <div class="fw-bold mb-1"><i class="bi bi-check-circle-fill me-1"></i>Cambios guardados y registrados en la bit\xE1cora</div>
          ${_}
          ${R||B?`<ul class="mb-0 mt-1 ps-3">${R}${B}</ul>`:""}
        </div>`,x.value="",s=f.team;let z=e.querySelector(".tm-github-repo");z&&(z.value=f.team.githubRepo),await a.onSaved(f.team)}catch(f){b.innerHTML=`<div class="alert alert-danger small py-2 mb-3">${n(f instanceof Error?f.message:"Error guardando cambios.")}</div>`}finally{u.disabled=!1,u.innerHTML=q}})}function Oe(){let e=document.getElementById("uptpc-team-members-modal");return e||(e=document.createElement("div"),e.id="uptpc-team-members-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
    </div>`,document.body.appendChild(e),e)}function Te(e){let a=Oe(),t=a.querySelector("#tm-modal-subtitle"),i=a.querySelector("#tm-modal-body-host");t&&(t.textContent=`${e.team.projectName} (${e.team.teamName}) \u2022 UPTPC/${e.team.githubRepo} \u2022 M\xE1x. ${e.maxMembers} integrantes`),Q(i,{...e,idPrefix:"tm-modal",onSaved:async s=>{t&&(t.textContent=`${s.projectName} (${s.teamName}) \u2022 UPTPC/${s.githubRepo} \u2022 M\xE1x. ${e.maxMembers} integrantes`),await e.onSaved(s)}}),A(a)}function xe(e){let a=document.getElementById("uptpc-header");a&&(a.className="uptpc-header",a.innerHTML=`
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
          <a href="/olimpiadas/admin/" class="btn btn-sm btn-shimmer ${e==="admin"?"btn-uptpc":"btn-outline-uptpc"}">
            <i class="bi bi-shield-lock me-1"></i>Panel Admin / Evaluador
          </a>
          <a href="/lista" class="btn btn-sm btn-outline-secondary btn-shimmer">
            <i class="bi bi-grid-3x3-gap me-1"></i>Cat\xE1logo
          </a>
          <a href="/" class="btn btn-sm btn-outline-secondary btn-shimmer">
            <i class="bi bi-house me-1"></i>Inicio
          </a>
        </nav>
      </div>
    `);let t=document.getElementById("uptpc-footer");t&&(t.className="uptpc-footer text-center",t.innerHTML=`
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
    `)}function J(e){let a=e.mostActiveBranch?`<span class="badge bg-warning-subtle text-dark border border-warning text-break" style="font-size: 0.78rem; line-height: 1.25;">\u2B50 ${n(e.mostActiveBranch)}</span>`:'<span class="text-muted" style="font-size: 0.9rem;">\u2014</span>';return`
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
        <div class="kpi-value text-info">${e.activeBranches}</div>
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
        <div class="kpi-value mb-1">${a}</div>
        <div class="kpi-label">Rama M\xE1s Activa</div>
      </div>
    </div>
  `}function Z(e,a){return e.length===0?`
      <div class="col-12">
        <div class="alert alert-light border small text-muted mb-0">
          Sin aportes registrados todav\xEDa. Haz clic en <strong>Sincronizar desde GitHub</strong> para actualizar commits y ramas.
        </div>
      </div>`:e.map(t=>`
        <div class="col-md-6 col-lg-4">
          <div class="member-contrib-card h-100 ${!!a&&a.toLowerCase()===t.githubUsername.toLowerCase()?"active":""}" data-username="${n(t.githubUsername)}" title="Haz clic para filtrar l\xEDnea de tiempo por @${n(t.githubUsername)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <div class="fw-bold text-break" style="color: var(--uptpc-blue); font-size: 0.86rem;">
                <i class="bi bi-person-circle me-1"></i>@${n(t.githubUsername)}
              </div>
              <span class="badge bg-primary rounded-pill flex-shrink-0" style="font-size: 0.72rem;">${t.commits} commits</span>
            </div>
            <div class="progress mb-2" style="height: 6px;">
              <div class="progress-bar" role="progressbar" style="width: ${t.sharePercent}%; background-color: var(--uptpc-blue);" aria-valuenow="${t.sharePercent}" aria-valuemin="0" aria-valuemax="100"></div>
            </div>
            <div class="text-muted" style="font-size: 0.76rem;">
              ${t.sharePercent}% aporte \u2022 ${t.merges} merges \u2022 ${t.branches} ramas
            </div>
            <div class="text-secondary mt-1" style="font-size: 0.72rem;">\xDAltima: ${n(H(t.lastActivityAt))}</div>
          </div>
        </div>`).join("")}function ee(e,a=""){return e.length===0?'<div class="col-12 small text-muted">Sin ramas sincronizadas todav\xEDa.</div>':e.map(t=>{let i=!!a&&a===t.refName,s=["branch-card","branch-card-clickable","h-100",t.status==="DELETED"?"branch-deleted":t.isMostActive?"branch-top":"",i?"branch-selected":""].filter(Boolean).join(" "),l=t.status==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle" style="font-size: 0.68rem;">Eliminada</span>':t.status==="UPDATED"?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 0.68rem;">Actualizada</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle" style="font-size: 0.68rem;">Creada / Activa</span>',d=t.isMostActive?'<span class="badge bg-warning text-dark ms-1" style="font-size: 0.68rem;">\u2B50 M\xE1s activa</span>':"";return`
        <div class="col-md-6 col-lg-4">
          <div class="${s}" data-branch="${n(t.refName)}" title="Clic para filtrar eventos de la rama ${n(t.refName)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <code class="fw-bold text-dark text-break" style="font-size: 0.8rem;">${n(t.refName)}</code>
              <div class="flex-shrink-0 text-end">${l}${d}</div>
            </div>
            <div class="text-muted mb-1" style="font-size: 0.76rem;">
              <strong>${t.commits}</strong> commits \u2022 <strong>${t.merges}</strong> merges \u2022 <strong>${t.updates}</strong> act.
            </div>
            <div class="text-secondary text-break" style="font-size: 0.72rem;">
              \xDAltimo: <strong>@${n(t.lastAuthor)}</strong> \u2022 ${n(H(t.lastActivityAt))}
            </div>
          </div>
        </div>`}).join("")}function te(e,a){let t=e.filter(i=>!(a.typeFilter!=="ALL"&&i.activityType!==a.typeFilter||a.userFilter&&i.githubUsername.toLowerCase()!==a.userFilter.toLowerCase()||a.branchFilter&&i.refName!==a.branchFilter));return t.length===0?`
      <div class="alert alert-light border small text-muted mb-0">
        No hay eventos registrados para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para traer commits, merges y ramas de este repositorio.
      </div>`:t.map(i=>{let s="timeline-dot--commit",l="bi-git";return i.activityType==="MERGE"?(s="timeline-dot--merge",l="bi-sign-merge-left-fill"):i.activityType==="BRANCH"&&(i.eventSubtype==="MEMBER_CHANGE"?(s="timeline-dot--updated",l="bi-people-fill"):i.eventSubtype==="DELETED"?(s="timeline-dot--deleted",l="bi-trash-fill"):i.eventSubtype==="UPDATED"?(s="timeline-dot--updated",l="bi-arrow-up-circle-fill"):(s="timeline-dot--created",l="bi-diagram-2-fill")),`
        <div class="timeline-item">
          <div class="timeline-dot ${s}">
            <i class="bi ${l}"></i>
          </div>
          <div class="timeline-card">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-1 mb-1">
              <div class="d-flex flex-wrap align-items-center gap-1" style="min-width: 0;">
                ${be(i.activityType,i.eventSubtype)}
                <span class="fw-bold text-break" style="color: var(--uptpc-blue); font-size: 0.78rem;">@${n(i.githubUsername)}</span>
                <code class="text-break" style="font-size: 0.75rem;">${n(i.refName)}</code>
              </div>
              <span class="text-muted flex-shrink-0" style="font-size: 0.72rem;">${n(H(i.recordedAt))}</span>
            </div>
            <div class="text-dark fw-medium text-break" style="font-size: 0.8rem;">${n(i.summary)}</div>
          </div>
        </div>`}).join("")}var g={currentOptions:null,payload:null,filters:{typeFilter:"ALL",userFilter:"",branchFilter:""}};function k(){let e=o("uptpc-tp-loading"),a=o("uptpc-tp-error"),t=o("uptpc-tp-content");if(!g.payload){t.classList.add("d-none");return}e.classList.add("d-none"),a.classList.add("d-none"),t.classList.remove("d-none");let i=g.payload;o("uptpc-tp-kpis").innerHTML=J(i.totals);let s=o("uptpc-tp-members");s.innerHTML=Z(i.userSummaries,g.filters.userFilter),s.querySelectorAll(".member-contrib-card").forEach(m=>{m.addEventListener("click",()=>{let p=m.dataset.username||"";g.filters.userFilter=g.filters.userFilter.toLowerCase()===p.toLowerCase()?"":p,k()})});let l=o("uptpc-tp-branches");l.innerHTML=ee(i.branchInsights,g.filters.branchFilter),l.querySelectorAll(".branch-card-clickable").forEach(m=>{m.addEventListener("click",()=>{let p=m.dataset.branch||"";g.filters.branchFilter=g.filters.branchFilter===p?"":p,k()})});let d=o("uptpc-tp-clear-user");d.classList.toggle("d-none",!g.filters.userFilter),d.textContent=g.filters.userFilter?`Quitar filtro @${g.filters.userFilter}`:"Todos";let c=o("uptpc-tp-clear-branch");c.classList.toggle("d-none",!g.filters.branchFilter),c.textContent=g.filters.branchFilter?`Quitar rama ${g.filters.branchFilter}`:"Todas las ramas",o("uptpc-tp-timeline").innerHTML=te(i.logs,g.filters)}function qe(){let e=document.getElementById("uptpc-team-progress-modal");return e||(e=document.createElement("div"),e.id="uptpc-team-progress-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),o("uptpc-tp-clear-user").addEventListener("click",()=>{g.filters.userFilter="",k()}),o("uptpc-tp-clear-branch").addEventListener("click",()=>{g.filters.branchFilter="",k()}),e.querySelectorAll(".tp-type-btn").forEach(a=>{a.addEventListener("click",()=>{e.querySelectorAll(".tp-type-btn").forEach(t=>t.classList.remove("active")),a.classList.add("active"),g.filters.typeFilter=a.dataset.type||"ALL",k()})}),o("uptpc-tp-sync-btn").addEventListener("click",async()=>{let a=g.currentOptions;if(!a)return;let t=o("uptpc-tp-sync-btn");t.disabled=!0;let i=t.innerHTML;t.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Sincronizando...';try{await h("/sync",{method:"POST",body:{olympiadId:a.olympiadId,teamId:a.teamId}}),await Ee(a),await a.onAfterSync?.()}catch(s){let l=o("uptpc-tp-error");l.textContent=s instanceof Error?s.message:"Error sincronizando GitHub.",l.classList.remove("d-none")}finally{t.disabled=!1,t.innerHTML=i}}),e)}async function Ee(e){let a=new URLSearchParams({olympiadId:String(e.olympiadId),teamId:String(e.teamId)}),t=await h(`/progress?${a.toString()}`);g.payload=t,k()}async function ae(e){let a=qe();g.currentOptions=e,g.payload=null,g.filters={typeFilter:"ALL",userFilter:"",branchFilter:""},a.querySelectorAll(".tp-type-btn").forEach(s=>{s.classList.toggle("active",s.dataset.type==="ALL")}),o("uptpc-tp-title").textContent=`${e.projectName} \u2022 ${e.teamName}`,o("uptpc-tp-subtitle").textContent=`Repositorio UPTPC/${e.githubRepo}`;let t=o("uptpc-tp-repo-link");t.href=e.githubUrl,t.innerHTML=`<i class="bi bi-github me-1"></i>UPTPC/${n(e.githubRepo)}`,o("uptpc-tp-sync-btn").classList.toggle("d-none",e.canSync===!1),o("uptpc-tp-loading").classList.remove("d-none"),o("uptpc-tp-error").classList.add("d-none"),o("uptpc-tp-content").classList.add("d-none"),A(a);try{await Ee(e)}catch(s){o("uptpc-tp-loading").classList.add("d-none");let l=o("uptpc-tp-error");l.textContent=s instanceof Error?s.message:"No se pudo cargar el progreso del repositorio.",l.classList.remove("d-none")}}var r={olympiads:[],selectedOlympiadId:null,teams:[],rubrics:[],rubricsOlympiadId:null,oauthEnabled:!1,participant:null,myTeams:[],activeMyTeamId:null,lastProgress:null,timelineTypeFilter:"ALL",timelineUserFilter:"",timelineBranchFilter:""};function C(){return r.olympiads.find(e=>Number(e.id)===Number(r.selectedOlympiadId))}function F(){if(!r.selectedOlympiadId)return[];let e=Number(r.selectedOlympiadId),a=r.myTeams.filter(s=>Number(s.olympiadId)===e);if(a.length>0)return a;let t=r.participant?.githubUsername?.toLowerCase();if(!t)return[];let i=C();return r.teams.filter(s=>Number(s.olympiadId)===e&&s.members.some(l=>l.github.toLowerCase()===t)).map(s=>({...s,olympiadName:i?.name??"",olympiadCategory:i?.category??"",olympiadStatus:i?.status??"ACTIVE"}))}function ne(){return C()?.maxMembers??4}function ze(){let e=r.participant!==null;o("participant-login-gate").classList.toggle("d-none",e),o("portal-workspace").classList.toggle("d-none",!e),o("hero-olympiad-selector").classList.toggle("d-none",!e),o("oauth-unconfigured-hint").classList.toggle("d-none",e||r.oauthEnabled)}function De(){if(!r.participant)return;let e=document.querySelector(".member-row");if(!e)return;let a=e.querySelector(".member-name"),t=e.querySelector(".member-github");a&&!a.value.trim()&&(a.value=r.participant.displayName||r.participant.githubUsername),t&&!t.value.trim()&&(t.value=r.participant.githubUsername)}function je(){let e=ne(),a=o("members-container");o("members-heading").textContent=`Integrantes del Equipo (m\xE1ximo ${e})`;let t=Array.from(a.querySelectorAll(".member-row"));for(;t.length>e;)t.pop()?.remove();t.length===0&&j(),De(),ie()}function j(e="",a=""){let t=ne(),i=o("members-container"),s=i.querySelectorAll(".member-row").length;if(s>=t)return;let l=s+1,d=w.map((m,p)=>`<option value="${n(m)}" ${l===1&&p===0||l>1&&p===1?"selected":""}>${n(m)}</option>`).join(""),c=document.createElement("div");c.className="row g-2 align-items-center member-row",c.innerHTML=`
    <div class="col-md-4">
      <input type="text" class="form-control form-control-sm member-name" placeholder="Nombre del integrante ${l}" value="${n(e)}" maxlength="80">
    </div>
    <div class="col-md-3">
      <div class="input-group input-group-sm">
        <span class="input-group-text">@</span>
        <input type="text" class="form-control member-github" placeholder="usuario-github" value="${n(a)}" maxlength="39">
      </div>
    </div>
    <div class="col-md-3">
      <select class="form-select form-select-sm member-role" aria-label="Rol o tarea">${d}</select>
    </div>
    <div class="col-md-2 text-end">
      ${l>1?'<button type="button" class="btn btn-sm btn-outline-danger btn-remove-member"><i class="bi bi-trash"></i></button>':'<span class="badge bg-warning text-dark">Capit\xE1n</span>'}
    </div>
  `,c.querySelector(".btn-remove-member")?.addEventListener("click",()=>{c.remove(),ie()}),i.appendChild(c),ie()}function ie(){let e=ne(),t=o("members-container").querySelectorAll(".member-row").length,i=o("btn-add-member");i.disabled=t>=e}function re(){let e=o("olympiad-select"),a=o("olympiad-status-badge"),t=o("olympiad-meta"),i=o("btn-register-submit"),s=o("no-active-banner"),l=o("tab-btn-register-li"),d=o("olympiad-event-showcase"),c=r.olympiads.some(p=>p.status==="ACTIVE");if(s.classList.toggle("d-none",c),s.classList.toggle("d-flex",!c),l.classList.toggle("d-none",!c),r.olympiads.length===0){e.innerHTML='<option value="">No hay olimpiadas registradas a\xFAn</option>',a.innerHTML="",t.textContent="A\xFAn no existen ediciones activas ni resultados de olimpiadas anteriores.",d.classList.add("d-none"),i.disabled=!0,o("tab-btn-leaderboard").click();return}if(e.innerHTML=r.olympiads.map(p=>`<option value="${p.id}">${n(p.name)} \u2022 ${n(p.category)} (${n(p.status)})</option>`).join(""),!r.selectedOlympiadId||!r.olympiads.some(p=>p.id===r.selectedOlympiadId)){let p=r.myTeams.find(u=>r.olympiads.some(v=>v.id===u.olympiadId&&v.status==="ACTIVE")),b=(p?r.olympiads.find(u=>u.id===p.olympiadId):void 0)??r.olympiads.find(u=>u.status==="ACTIVE")??r.olympiads[0];r.selectedOlympiadId=b?.id??null}r.selectedOlympiadId&&(e.value=String(r.selectedOlympiadId));let m=C();if(m){a.innerHTML=ue(m.status),t.innerHTML=`
      <span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">
        <i class="bi bi-tag-fill me-1"></i>${n(m.category)}
      </span>
      <span class="badge bg-light text-dark border me-1">M\xE1x. ${m.maxMembers} integrantes</span>
      Topic: <code>${n(m.githubTopic)}</code>
    `;let p=!!(m.description&&m.description.trim()),b=!!(m.imageUrl&&m.imageUrl.trim());if(d.classList.toggle("d-none",!p&&!b),p||b){let u=o("olympiad-event-image-col"),v=o("olympiad-event-info-col"),y=o("olympiad-event-image"),x=o("olympiad-event-image-trigger"),E=o("olympiad-event-image-zoom-btn"),$=o("olympiad-event-title"),P=o("olympiad-event-category-badge"),L=o("olympiad-event-description");if($.textContent=m.name,P.innerHTML=`<i class="bi bi-tag-fill me-1"></i>${n(m.category)}`,L.textContent=p?m.description:"Sin descripci\xF3n adicional registrada para este evento.",L.classList.toggle("fst-italic",!p),b&&m.imageUrl){let S=m.imageUrl;y.src=S,y.alt=`Imagen oficial de ${m.name}`,u.classList.remove("d-none"),v.className="col-md-8 col-lg-9";let q=()=>{me({title:m.name,imageUrl:S,subtitle:m.category})};x.onclick=q,E.onclick=q}else y.removeAttribute("src"),x.onclick=null,E.onclick=null,u.classList.add("d-none"),v.className="col-12"}i.disabled=m.status!=="ACTIVE",je(),oe(m)}c||o("tab-btn-leaderboard").click()}function oe(e){let a=document.getElementById("already-registered-panel"),t=document.getElementById("team-register-form"),i=document.getElementById("tab-btn-register"),s=document.getElementById("tab-register-title"),l=document.getElementById("tab-register-subtitle");if(!a||!t)return;let d=F();if(d.length===0){a.classList.add("d-none"),a.innerHTML="",delete a.dataset.mountedKey,t.classList.remove("d-none"),i&&(i.innerHTML='<i class="bi bi-rocket-takeoff me-1"></i>Registrar Equipo'),s&&(s.textContent="Inscripci\xF3n Autom\xE1tica en GitHub (UPTPC)"),l&&(l.innerHTML="Al registrar tu equipo, el sistema crea el repositorio en <code>github.com/UPTPC</code> con licencia <strong>GNU GPL v3.0</strong>, el <code>README.md</code> oficial de la olimpiada y env\xEDa las invitaciones con permisos de <code>push</code>.");return}let c=d[0],m=V(c.members,r.participant?.githubUsername||"");i&&(i.innerHTML=m?'<i class="bi bi-pencil-square me-1"></i>Editar Equipo':'<i class="bi bi-people-fill me-1"></i>Mi Equipo'),s&&(s.textContent=m?"Editar Equipo, Integrantes, Roles y Repositorio":"Tu Equipo Inscrito en esta Olimpiada"),l&&(l.textContent="Solo se permite 1 equipo por integrante en cada olimpiada. Desde aqu\xED puedes revisar el equipo y (si eres Capit\xE1n) editar usuarios, roles, nombre del equipo o repositorio."),t.classList.add("d-none"),a.classList.remove("d-none");let p=`${c.id}:${m?"cap":"mem"}:${c.teamName}:${c.githubRepo}:${c.projectName}:${c.members.map(u=>`${u.github}:${u.role||""}:${u.isCaptain?1:0}`).join(",")}`;if(a.dataset.mountedKey===p)return;if(a.dataset.mountedKey=p,m){a.innerHTML=`
      <div class="alert alert-info small py-2 mb-3">
        <i class="bi bi-star-fill text-warning me-1"></i>
        <strong>Modo Capit\xE1n activo:</strong> Ya est\xE1s inscrito en esta olimpiada (1 equipo por participante). Edita abajo tu proyecto, nombre del equipo, repositorio (<code>UPTPC/${n(c.githubRepo)}</code>) o integrantes con sus roles.
      </div>
      <div id="inline-team-editor-host"></div>`;let u=a.querySelector("#inline-team-editor-host");Q(u,{team:c,maxMembers:e.maxMembers,idPrefix:"tm-inline",onSaved:async()=>{await O(),await I()}});return}let b=c.members.map(u=>{let v=u.isCaptain?' <span class="badge bg-warning text-dark">Capit\xE1n</span>':"",y=u.role?` <span class="text-muted">(${n(u.role)})</span>`:"";return`<li><strong>${n(u.name)}</strong> <code>@${n(u.github)}</code>${v}${y}</li>`}).join("");a.innerHTML=`
    <div class="alert alert-info mb-0">
      <div class="fw-bold mb-1">
        <i class="bi bi-check-circle-fill me-1"></i>Ya est\xE1s inscrito en esta olimpiada (m\xE1ximo 1 equipo por participante)
      </div>
      <div class="small mb-2">
        <strong>Proyecto:</strong> ${n(c.projectName)} &bull;
        <strong>Equipo:</strong> ${n(c.teamName)} &bull;
        <strong>Repositorio:</strong> <a href="${n(c.githubUrl)}" target="_blank" rel="noopener">UPTPC/${n(c.githubRepo)}</a>
      </div>
      <ul class="small mb-1 ps-3">${b}</ul>
      <div class="small text-muted mt-2">Solo el Capit\xE1n del equipo o un <code>SUPER_ADMIN</code> puede editar integrantes, roles, nombre del equipo o repositorio.</div>
    </div>`}function we(){let e=F(),a=o("progress-team-filter"),t=o("progress-my-team-label"),i=o("progress-no-team-banner"),s=o("progress-my-team-detail");if(e.length===0){r.activeMyTeamId=null,a.innerHTML="",a.classList.add("d-none"),t.textContent="No perteneces a ning\xFAn equipo registrado en esta olimpiada.",i.classList.remove("d-none"),s.classList.add("d-none");return}i.classList.add("d-none"),s.classList.remove("d-none"),(!r.activeMyTeamId||!e.some(d=>d.id===r.activeMyTeamId))&&(r.activeMyTeamId=e[0].id),a.innerHTML=e.map(d=>`<option value="${d.id}">${n(d.teamName)} \u2014 ${n(d.projectName)}</option>`).join(""),a.value=String(r.activeMyTeamId),a.classList.toggle("d-none",e.length<=1);let l=e.find(d=>d.id===r.activeMyTeamId)??e[0];t.innerHTML=`Equipo: <strong>${n(l.teamName)}</strong> (${n(l.projectName)}) \u2022 <a href="${n(l.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">UPTPC/${n(l.githubRepo)}</a>`}async function se(e,a,t=!1){r.selectedOlympiadId!==e&&r.olympiads.some(i=>i.id===e)&&(r.selectedOlympiadId=e,re(),await Promise.all([G(),U()])),r.activeMyTeamId=a,r.timelineUserFilter="",r.timelineBranchFilter="",t?(await h("/sync",{method:"POST",body:{olympiadId:e,teamId:a}}),await O(),await Promise.all([G(),U()])):r.rubricsOlympiadId!==r.selectedOlympiadId&&await U(),we(),o("tab-btn-progress").click(),await ce()}function le(){ze();let e=C();if(e&&oe(e),!r.participant)return;let a=o("participant-avatar");r.participant.avatarUrl?(a.src=r.participant.avatarUrl,a.classList.remove("d-none")):a.classList.add("d-none"),o("participant-identity").textContent=`${r.participant.displayName} (@${r.participant.githubUsername})`,o("participant-auth-mode").textContent=r.participant.authMode==="github_oauth"?"Conectado con GitHub \u2022 Acceso habilitado a inscripci\xF3n, l\xEDnea de tiempo y clasificaci\xF3n":"Sesi\xF3n verificada \u2022 Acceso habilitado a avances de tu repositorio";let t=o("my-teams-list");if(r.myTeams.length===0){t.innerHTML=`
      <div class="col-12 small text-muted">
        Tu usuario <code>@${n(r.participant.githubUsername)}</code> a\xFAn no pertenece a un equipo inscrito. Completa el formulario de <strong>Registrar Equipo</strong> abajo para crear tu repositorio en <code>UPTPC/</code>.
      </div>`;return}t.innerHTML=r.myTeams.map(i=>{let s=V(i.members,r.participant?.githubUsername||""),l=s?'<span class="badge bg-warning text-dark ms-1"><i class="bi bi-star-fill me-1"></i>Capit\xE1n</span>':"",d=s?`<button type="button" class="btn btn-sm btn-outline-uptpc btn-manage-team-members" data-olympiad-id="${i.olympiadId}" data-team-id="${i.id}">
             <i class="bi bi-people-fill me-1"></i>Gestionar Equipo
           </button>`:"";return`
    <div class="col-md-6">
      <div class="p-2 rounded border d-flex flex-wrap justify-content-between align-items-center gap-2" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
        <div class="small">
          <div class="fw-bold" style="color: var(--uptpc-blue);">${n(i.projectName)} <span class="text-muted fw-normal">(${n(i.teamName)})</span>${l}</div>
          <div class="text-muted">${n(i.olympiadName)} \u2022 ${n(i.olympiadCategory)}</div>
          <div class="mt-1 d-flex flex-wrap align-items-center gap-1">
            <a href="${n(i.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold me-1">
              <i class="bi bi-github me-1"></i>UPTPC/${n(i.githubRepo)}
            </a>
            <span class="badge bg-primary-subtle text-primary">${i.activity.commits} Commits</span>
            <span class="badge bg-info-subtle text-info-emphasis">${i.activity.branches} Ramas</span>
            <span class="badge bg-success-subtle text-success">${i.activity.merges} Merges</span>
          </div>
        </div>
        <div class="d-flex flex-wrap gap-1">
          ${d}
          <button type="button" class="btn btn-sm btn-uptpc btn-view-my-progress" data-olympiad-id="${i.olympiadId}" data-team-id="${i.id}">
            <i class="bi bi-clock-history me-1"></i>L\xEDnea de Tiempo
          </button>
        </div>
      </div>
    </div>`}).join(""),t.querySelectorAll(".btn-view-my-progress").forEach(i=>{i.addEventListener("click",()=>{let s=i,l=Number(s.dataset.olympiadId),d=Number(s.dataset.teamId);l&&d&&se(l,d,!1)})}),t.querySelectorAll(".btn-manage-team-members").forEach(i=>{i.addEventListener("click",()=>{let l=Number(i.dataset.teamId),d=r.myTeams.find(m=>m.id===l);if(!d)return;let c=r.olympiads.find(m=>m.id===d.olympiadId);Te({team:d,maxMembers:c?.maxMembers??4,onSaved:async()=>{await O(),await I()}})})})}async function O(){let e=await h("/my-teams");r.participant=e.participant,r.myTeams=e.teams,le()}async function Ie(){let e=await h("/auth/github/status");r.oauthEnabled=e.oauthEnabled,r.participant=e.participant,r.participant?await O():le()}function Me(){let e=fe(r.rubrics),a=r.rubrics.length,t=`${a} ${a===1?"criterio":"criterios"} \u2022 Total: ${e} pts`,i=document.getElementById("portal-register-rubrics-badge"),s=document.getElementById("portal-register-rubrics-list");i&&(i.textContent=`Total: ${e} pts`),s&&(s.innerHTML=ve(r.rubrics));let l=document.getElementById("portal-rules-rubrics-badge"),d=document.getElementById("portal-rules-rubrics-container");l&&(l.textContent=t),d&&(d.innerHTML=K(r.rubrics));let c=document.getElementById("portal-leaderboard-rubrics-badge"),m=document.getElementById("portal-leaderboard-rubrics-container");c&&(c.textContent=t),m&&(m.innerHTML=K(r.rubrics))}async function U(){if(!r.selectedOlympiadId){r.rubrics=[],r.rubricsOlympiadId=null,Me();return}let e=r.selectedOlympiadId,a=await h(`/rubrics?olympiadId=${e}`);r.rubrics=a.rubrics,r.rubricsOlympiadId=e,Me()}async function G(){let e=o("leaderboard-body");if(!r.selectedOlympiadId){r.teams=[],e.innerHTML=Y([]);return}let a=await h(`/teams?olympiadId=${r.selectedOlympiadId}`);r.teams=a.teams;let t=new Set(r.myTeams.map(i=>i.id));e.innerHTML=Y(r.teams,{inspectableTeamIds:t,highlightTeamIds:t,olympiadStatus:C()?.status}),ye(e,r.teams,i=>{!r.selectedOlympiadId||!t.has(i.id)||ae({olympiadId:r.selectedOlympiadId,teamId:i.id,projectName:i.projectName,teamName:i.teamName,githubRepo:i.githubRepo,githubUrl:i.githubUrl,canSync:!0,onAfterSync:()=>I()})})}function $e(){let e=o("progress-timeline-container"),a=r.lastProgress;if(!a){e.innerHTML="";return}e.innerHTML=te(a.logs,{typeFilter:r.timelineTypeFilter,userFilter:r.timelineUserFilter,branchFilter:r.timelineBranchFilter})}function Fe(e){let a=o("progress-all-teams-summary-body");if(e.length===0){a.innerHTML=`
      <tr>
        <td colspan="6" class="text-center text-muted py-3 small">
          A\xFAn no hay grupos registrados en esta olimpiada.
        </td>
      </tr>`;return}let t=new Set(r.myTeams.map(i=>i.id));a.innerHTML=e.map(i=>{let s=t.has(i.teamId),l=s?'<span class="badge bg-primary ms-1" style="font-size: 0.68rem;">Tu equipo</span>':"",d=s?` <button type="button" class="btn btn-xs btn-outline-uptpc ms-1 js-summary-open-modal" data-team-id="${i.teamId}">
              <i class="bi bi-diagram-3 me-1"></i>Modal
            </button>`:"";return`
        <tr class="${s?"table-primary uptpc-my-team-row":""}">
          <td>
            <div class="fw-bold text-break" style="font-size: 0.86rem;">${n(i.teamName)}${l}${d}</div>
            <div class="text-muted text-break" style="font-size: 0.76rem;">
              ${n(i.projectName)} \u2022
              <a href="${n(i.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">
                UPTPC/${n(i.githubRepo)}
              </a>
            </div>
          </td>
          <td class="text-center"><span class="badge bg-primary-subtle text-primary" style="font-size: 0.78rem;">${i.totalCommits}</span></td>
          <td class="text-center"><span class="badge bg-success-subtle text-success" style="font-size: 0.78rem;">${i.totalMerges}</span></td>
          <td class="text-center"><span class="badge bg-info-subtle text-info-emphasis" style="font-size: 0.78rem;">${i.activeBranches}</span></td>
          <td class="text-center"><span class="badge bg-danger-subtle text-danger" style="font-size: 0.78rem;">${i.deletedBranches}</span></td>
          <td class="text-break">${i.mostActiveBranch?`<code style="font-size: 0.76rem;">\u2B50 ${n(i.mostActiveBranch)}</code>`:'<span class="text-muted small">\u2014</span>'}</td>
        </tr>`}).join(""),a.querySelectorAll(".js-summary-open-modal").forEach(i=>{i.addEventListener("click",()=>{let s=Number(i.dataset.teamId),l=e.find(d=>d.teamId===s);!l||!r.selectedOlympiadId||!t.has(s)||ae({olympiadId:r.selectedOlympiadId,teamId:l.teamId,projectName:l.projectName,teamName:l.teamName,githubRepo:l.githubRepo,githubUrl:l.githubUrl,canSync:!0,onAfterSync:()=>I()})})})}function N(e,a){if(r.lastProgress=e,Fe(e.teamSummaries),!a)return;o("progress-kpis").innerHTML=J(e.totals);let t=o("progress-members-cards");o("btn-clear-user-filter").classList.toggle("d-none",!r.timelineUserFilter),t.innerHTML=Z(e.userSummaries,r.timelineUserFilter),t.querySelectorAll(".member-contrib-card").forEach(d=>{d.addEventListener("click",()=>{let c=d.dataset.username||"";r.timelineUserFilter=r.timelineUserFilter.toLowerCase()===c.toLowerCase()?"":c,N(e,!0)})});let s=o("progress-branches-cards");o("btn-clear-branch-filter").classList.toggle("d-none",!r.timelineBranchFilter),s.innerHTML=ee(e.branchInsights,r.timelineBranchFilter),s.querySelectorAll(".branch-card-clickable").forEach(d=>{d.addEventListener("click",()=>{let c=d.dataset.branch||"";r.timelineBranchFilter=r.timelineBranchFilter===c?"":c,N(e,!0)})}),$e()}async function ce(){if(!r.selectedOlympiadId)return;we();let e=r.activeMyTeamId,a=new URLSearchParams({olympiadId:String(r.selectedOlympiadId)});e&&a.set("teamId",String(e));let t=await h(`/progress?${a.toString()}`);N(t,!!e)}async function Ge(e){if(e.preventDefault(),!r.selectedOlympiadId){M("portal-alert","Debes seleccionar una olimpiada activa.","warning");return}let a=o("reg-project-name").value.trim(),t=o("reg-team-name").value.trim(),i=o("reg-description").value.trim(),s=[];document.querySelectorAll(".member-row").forEach((c,m)=>{let p=c.querySelector(".member-name").value.trim(),b=c.querySelector(".member-github").value.trim().replace(/^@+/,""),u=c.querySelector(".member-role")?.value.trim()||"";p&&b&&s.push({name:p,github:b,...u?{role:u}:{},...m===0?{isCaptain:!0}:{}})});let l=o("btn-register-submit"),d=o("register-loading");l.disabled=!0,d.classList.remove("d-none");try{let c=await h("/teams/register",{method:"POST",body:{olympiadId:r.selectedOlympiadId,projectName:a,teamName:t,description:i,members:s}}),m=c.collaborators.map(b=>{let u=b.status==="invited"||b.status==="already_collaborator"?"bg-success":"bg-warning text-dark",v=b.status==="invited"?"Invitaci\xF3n enviada":b.status==="already_collaborator"?"Colaborador activo":b.detail||b.status;return`<li><code>@${n(b.username)}</code> \u2014 <span class="badge ${u}">${n(v)}</span></li>`}).join(""),p=o("register-result");p.classList.remove("d-none"),p.innerHTML=`
      <div class="alert alert-success border-success-subtle">
        <h3 class="h6 fw-bold mb-2"><i class="bi bi-check-circle-fill me-1"></i>\xA1Equipo registrado y repositorio creado en UPTPC!</h3>
        <p class="small mb-2">
          Repositorio oficial:
          <a href="${n(c.team.githubUrl)}" target="_blank" rel="noopener" class="fw-bold">${n(c.team.githubUrl)}</a>
        </p>
        <p class="small mb-2">
          <strong>Paso obligatorio para cada integrante:</strong> aceptar la invitaci\xF3n en
          <a href="${n(c.invitationsUrl)}" target="_blank" rel="noopener" class="fw-bold">${n(c.invitationsUrl)}</a>
        </p>
        <ul class="small mb-3">${m}</ul>
        <div class="code-snippet mb-0">git clone ${n(c.team.githubUrl)}.git
cd ${n(c.team.githubRepo)}
git checkout -b avance
git push -u origin avance</div>
      </div>
    `,o("team-register-form").reset(),r.activeMyTeamId=c.team.id,await Ie(),await I(),X({title:"\xA1Equipo Registrado en UPTPC!",message:`Repositorio creado y vinculado a tu sesi\xF3n de GitHub. Ya puedes ver la l\xEDnea de tiempo y avances de "${c.team.teamName}".`,variant:"success",details:[{label:"Proyecto",value:c.team.projectName},{label:"Equipo",value:c.team.teamName},{label:"Repositorio",value:`UPTPC/${c.team.githubRepo}`}]},"portal-alert")}catch(c){X({title:"No se pudo registrar el equipo",message:c instanceof Error?c.message:"Error registrando equipo.",variant:"danger"},"portal-alert")}finally{l.disabled=C()?.status!=="ACTIVE",d.classList.add("d-none")}}async function I(){await Promise.all([G(),U()]);let e=C();e&&oe(e),await ce()}async function _e(){xe("portal"),j(),j(),o("btn-add-member").addEventListener("click",()=>j()),o("team-register-form").addEventListener("submit",t=>void Ge(t)),o("olympiad-select").addEventListener("change",t=>{let i=Number(t.target.value);r.selectedOlympiadId=i||null,r.activeMyTeamId=null,r.timelineUserFilter="",r.timelineBranchFilter="",re(),I()}),o("progress-team-filter").addEventListener("change",t=>{r.activeMyTeamId=Number(t.target.value)||null,r.timelineUserFilter="",r.timelineBranchFilter="",ce()}),o("btn-clear-user-filter").addEventListener("click",()=>{r.timelineUserFilter="",r.lastProgress&&N(r.lastProgress,!!r.activeMyTeamId)}),o("btn-clear-branch-filter").addEventListener("click",()=>{r.timelineBranchFilter="",r.lastProgress&&N(r.lastProgress,!!r.activeMyTeamId)}),document.querySelectorAll(".timeline-type-btn").forEach(t=>{t.addEventListener("click",()=>{document.querySelectorAll(".timeline-type-btn").forEach(i=>i.classList.remove("active")),t.classList.add("active"),r.timelineTypeFilter=t.dataset.type||"ALL",$e()})}),o("btn-participant-logout").addEventListener("click",async()=>{await h("/auth/github/logout",{method:"POST"}),r.participant=null,r.myTeams=[],r.activeMyTeamId=null,r.rubrics=[],r.rubricsOlympiadId=null,le()}),o("btn-sync-my-teams").addEventListener("click",async()=>{let i=F()[0]??r.myTeams[0];if(!i)return;let s=o("btn-sync-my-teams");s.disabled=!0;try{await se(i.olympiadId,i.id,!0),M("portal-alert","Commits, merges y ramas sincronizados desde GitHub hacia Turso.","success")}catch(l){M("portal-alert",l instanceof Error?l.message:"Error sincronizando avances.","danger")}finally{s.disabled=!1}}),o("btn-refresh-leaderboard").addEventListener("click",()=>void Promise.all([G(),U()])),document.querySelectorAll(".js-goto-rules-rubrics").forEach(t=>{t.addEventListener("click",()=>{o("tab-btn-rules").click(),window.setTimeout(()=>{document.getElementById("portal-rules-rubrics-card")?.scrollIntoView({behavior:"smooth",block:"start"})},150)})}),document.querySelectorAll(".js-open-git-pdf-modal").forEach(t=>{t.addEventListener("click",()=>{pe({title:"Hoja de Referencia para GitHub Git (v1.1.1)",subtitle:"Gu\xEDa r\xE1pida oficial de comandos Git \u2022 2 p\xE1ginas",viewUrl:"/olimpiadas/api/resources/git-cheatsheet#view=FitH",downloadUrl:"/olimpiadas/api/resources/git-cheatsheet?download=1",downloadFileName:"Hoja-de-Referencia-GitHub-Git.pdf"})})}),o("btn-sync-progress").addEventListener("click",async()=>{if(!r.selectedOlympiadId)return;let t=o("btn-sync-progress");t.disabled=!0;try{let i=await h("/sync",{method:"POST",body:{olympiadId:r.selectedOlympiadId}});await I(),r.participant&&await O(),M("portal-alert",`Sincronizaci\xF3n completada: ${i.syncedTeams} equipo(s), ${i.newLogs} nuevo(s) evento(s) guardados en Turso.`,i.errors.length>0?"warning":"success")}catch(i){M("portal-alert",i instanceof Error?i.message:"Error sincronizando GitHub.","danger")}finally{t.disabled=!1}});let a=new URLSearchParams(window.location.search).get("oauth");a==="unconfigured"?M("portal-alert","Falta configurar GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET en Vercel para el inicio de sesi\xF3n OAuth con GitHub.","warning"):a==="error"&&M("portal-alert","No se pudo completar el inicio de sesi\xF3n con GitHub. Intenta nuevamente.","danger");try{if(await Ie(),!r.participant)return;let t=await h("/olympiads");if(r.olympiads=t.olympiads,re(),a==="ok"&&r.myTeams.length>0){let i=F()[0]??r.myTeams[0];await se(i.olympiadId,i.id,!0),M("portal-alert",`\xA1Bienvenido @${r.participant.githubUsername}! Mostrando la l\xEDnea de tiempo y avances de "${i.teamName}".`,"success")}else await I()}catch(t){M("portal-alert",t instanceof Error?t.message:"No se pudieron cargar las olimpiadas.","danger")}}_e();
//# sourceMappingURL=portal.js.map
