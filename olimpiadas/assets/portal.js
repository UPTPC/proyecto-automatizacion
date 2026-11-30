var de=Object.defineProperty;var me=(e,a,t)=>a in e?de(e,a,{enumerable:!0,configurable:!0,writable:!0,value:t}):e[a]=t;var Z=(e,a,t)=>me(e,typeof a!="symbol"?a+"":a,t);var pe=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],Ae=pe[0];function h(e){if(!e)return"Sin registro";let a=e.includes("T")?e:`${e.replace(" ","T")}Z`,t=new Date(a);return Number.isNaN(t.getTime())?e:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(t)}var ue="/olimpiadas/api",L=class extends Error{constructor(t,i){super(i);Z(this,"status");this.status=t}};async function y(e,a={}){let t=await fetch(`${ue}${e}`,{method:a.method??"GET",credentials:"same-origin",headers:a.body!==void 0?{"Content-Type":"application/json"}:void 0,body:a.body!==void 0?JSON.stringify(a.body):void 0}),i;try{i=await t.json()}catch{throw new L(t.status,`Respuesta inv\xE1lida del servidor (HTTP ${t.status}).`)}if(!t.ok||!i.ok){let l=i.ok?`Error HTTP ${t.status}`:i.error;throw new L(t.status,l)}return i.data}function o(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function n(e){let a=document.getElementById(e);if(!a)throw new Error(`Elemento #${e} no encontrado en el DOM.`);return a}function f(e,a,t="info"){let i=document.getElementById(e);i&&(i.innerHTML=`
    <div class="alert alert-${t} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${o(a)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}var be={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function ge(){let e=document.getElementById("uptpc-feedback-modal");return e||(e=document.createElement("div"),e.id="uptpc-feedback-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function P(e,a){let t=e.variant??"info";a&&f(a,e.message,t);let i=be[t],l=ge(),r=n("uptpc-fb-header"),c=n("uptpc-fb-close-x"),d=n("uptpc-fb-title"),m=n("uptpc-fb-icon"),p=n("uptpc-fb-message"),b=n("uptpc-fb-details"),g=n("uptpc-fb-ok");r.className=`modal-header ${i.headerCls}`,r.style.background=t==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",c.className=t==="warning"?"btn-close":"btn-close btn-close-white",d.textContent=e.title??i.defaultTitle,m.className=`bi ${i.iconCls}`,p.textContent=e.message,g.className=`btn btn-sm px-4 ${i.btnCls}`,e.details&&e.details.length>0?(b.classList.remove("d-none"),b.innerHTML=e.details.map(v=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${o(v.label)}:</span>
             <span class="fw-semibold text-end">${o(v.value)}</span>
           </div>`).join("")):(b.classList.add("d-none"),b.innerHTML=""),E(l)}function E(e){window.bootstrap?.Modal?.getOrCreateInstance(e).show()}function ye(){let e=document.getElementById("uptpc-image-modal");if(e)return e;e=document.createElement("div"),e.id="uptpc-image-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e);let a=n("uptpc-img-modal-zoom-btn"),t=n("uptpc-img-modal-img");return a.addEventListener("click",()=>{t.dataset.zoomMode==="full"?(t.dataset.zoomMode="fit",t.style.maxWidth="100%",t.style.maxHeight="76vh",a.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)'):(t.dataset.zoomMode="full",t.style.maxWidth="none",t.style.maxHeight="none",a.innerHTML='<i class="bi bi-fullscreen-exit me-1"></i>Ajustar a pantalla')}),e}function J(e){let a=ye(),t=n("uptpc-img-modal-title"),i=n("uptpc-img-modal-meta"),l=n("uptpc-img-modal-body"),r=n("uptpc-img-modal-img"),c=n("uptpc-img-modal-zoom-btn");t.textContent=e.title||"Imagen del Evento",i.textContent=e.subtitle||"",r.dataset.zoomMode="fit",r.style.width="auto",r.style.height="auto",r.style.maxWidth="100%",r.style.maxHeight="76vh",c.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)',l.scrollTop=0,l.scrollLeft=0;let d=()=>{if(r.naturalWidth>0&&r.naturalHeight>0){let m=`${r.naturalWidth} \xD7 ${r.naturalHeight} px`;i.textContent=e.subtitle?`${e.subtitle} \u2022 ${m}`:m}};r.onload=d,r.alt=e.title||"Imagen del evento",r.src=e.imageUrl,d(),E(a)}function fe(){let e=document.getElementById("uptpc-pdf-modal");return e||(e=document.createElement("div"),e.id="uptpc-pdf-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function K(e){let a=fe(),t=n("uptpc-pdf-modal-title"),i=n("uptpc-pdf-modal-subtitle"),l=n("uptpc-pdf-modal-frame"),r=n("uptpc-pdf-modal-download");t.textContent=e.title,i.textContent=e.subtitle||"",l.getAttribute("src")!==e.viewUrl&&l.setAttribute("src",e.viewUrl),r.href=e.downloadUrl,r.download=e.downloadFileName||"documento.pdf",E(a)}function Q(e){let t={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[e]??{cls:"text-bg-secondary",label:e};return`<span class="badge ${t.cls}">${o(t.label)}</span>`}function ee(e,a){if(e==="BRANCH")return a==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-trash me-1"></i>RAMA ELIMINADA</span>':a==="UPDATED"?'<span class="badge bg-indigo-subtle text-primary border border-primary-subtle" style="background-color:#EEF2FF;"><i class="bi bi-arrow-up-circle me-1"></i>RAMA ACTUALIZADA</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-diagram-2 me-1"></i>RAMA CREADA</span>';let i={COMMIT:{cls:"bg-primary-subtle text-primary border border-primary-subtle",icon:"bi-git",label:"COMMIT"},MERGE:{cls:"bg-success-subtle text-success border border-success-subtle",icon:"bi-sign-merge-left",label:"MERGE"}}[e]??{cls:"bg-secondary",icon:"bi-circle",label:e};return`<span class="badge ${i.cls}"><i class="bi ${i.icon} me-1"></i>${o(i.label)}</span>`}function te(e){return e?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function $(e,a={}){return e.length===0?`
      <tr>
        <td colspan="${a.showNotes?9:8}" class="text-center text-muted py-4 small">
          ${o(a.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `:e.map(t=>{let i=a.inspectableTeamIds==="ALL"||a.inspectableTeamIds instanceof Set&&a.inspectableTeamIds.has(t.id),l=a.highlightTeamIds?.has(t.id)??!1,r=t.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>':t.rank===2?'<span class="badge bg-secondary">#2</span>':t.rank===3?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>':`<span class="fw-semibold text-muted small">#${t.rank}</span>`,c=t.members.map(g=>`@${g.github}`).join(", "),d=a.showNotes?`<td class="small text-muted text-break">${o(t.evaluatorNotes||"\u2014")}</td>`:"",m=l?'<span class="badge bg-primary ms-1" style="font-size: 0.68rem;">Tu equipo</span>':"",p=i?`<div class="mt-1">
             <button type="button" class="btn btn-xs btn-outline-uptpc js-inspect-team" data-inspect-team-id="${t.id}">
               <i class="bi bi-diagram-3 me-1"></i>Ver ramas y l\xEDnea
             </button>
           </div>`:"";return`
        <tr ${i?`class="team-row-clickable ${l?"table-primary bg-opacity-10":""}" data-inspect-team-id="${t.id}" title="Haz clic para ver ramas, aportes y l\xEDnea de tiempo"`:l?'class="table-primary bg-opacity-10"':""}>
          <td class="text-center align-middle">${r}</td>
          <td class="align-middle">
            <div class="fw-bold text-break" style="font-size: 0.88rem;">${o(t.projectName)}${m}</div>
            <div class="text-muted text-break" style="font-size: 0.77rem;">Equipo: ${o(t.teamName)}</div>
            <div class="text-secondary text-break" style="font-size: 0.74rem;">${o(c)}</div>
          </td>
          <td class="align-middle">
            <a href="${o(t.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold text-break" style="color: var(--uptpc-blue); font-size: 0.82rem;">
              <i class="bi bi-github me-1"></i>UPTPC/${o(t.githubRepo)}
            </a>
            <div class="text-muted" style="font-size: 0.73rem;">Sync: ${o(h(t.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${te(t.mainFrozen)}</td>
          <td class="text-center align-middle">
            <div class="d-inline-flex flex-wrap justify-content-center gap-1">
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${t.activity.commits} C</span>
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${t.activity.branches} R</span>
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${t.activity.merges} M</span>
            </div>
            ${p}
          </td>
          <td class="text-end align-middle fw-semibold" style="font-size: 0.84rem;">${t.rubricScore.toFixed(2)}</td>
          <td class="text-end align-middle fw-semibold text-primary" style="font-size: 0.84rem;">+${t.manualBonusScore.toFixed(2)}</td>
          <td class="text-end align-middle">
            <span class="fw-bold" style="color: var(--uptpc-blue); font-size: 0.92rem;">${t.totalScore.toFixed(2)}</span>
          </td>
          ${d}
        </tr>
      `}).join("")}var C=new WeakMap;function ae(e,a,t){let i=C.has(e);C.set(e,{teams:a,onInspect:t}),!i&&e.addEventListener("click",l=>{let r=l.target;if(!r||r.closest("a"))return;let c=r.closest("[data-inspect-team-id]");if(!c)return;let d=Number(c.dataset.inspectTeamId),m=C.get(e),p=m?.teams.find(b=>b.id===d);p&&m&&m.onInspect(p)})}function ie(e){let a=document.getElementById("uptpc-header");a&&(a.className="uptpc-header",a.innerHTML=`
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
    `)}function S(e){let a=e.mostActiveBranch?`<span class="badge bg-warning-subtle text-dark border border-warning text-break" style="font-size: 0.78rem; line-height: 1.25;">\u2B50 ${o(e.mostActiveBranch)}</span>`:'<span class="text-muted" style="font-size: 0.9rem;">\u2014</span>';return`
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
  `}function H(e,a){return e.length===0?`
      <div class="col-12">
        <div class="alert alert-light border small text-muted mb-0">
          Sin aportes registrados todav\xEDa. Haz clic en <strong>Sincronizar desde GitHub</strong> para actualizar commits y ramas.
        </div>
      </div>`:e.map(t=>`
        <div class="col-md-6 col-lg-4">
          <div class="member-contrib-card h-100 ${!!a&&a.toLowerCase()===t.githubUsername.toLowerCase()?"active":""}" data-username="${o(t.githubUsername)}" title="Haz clic para filtrar l\xEDnea de tiempo por @${o(t.githubUsername)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <div class="fw-bold text-break" style="color: var(--uptpc-blue); font-size: 0.86rem;">
                <i class="bi bi-person-circle me-1"></i>@${o(t.githubUsername)}
              </div>
              <span class="badge bg-primary rounded-pill flex-shrink-0" style="font-size: 0.72rem;">${t.commits} commits</span>
            </div>
            <div class="progress mb-2" style="height: 6px;">
              <div class="progress-bar" role="progressbar" style="width: ${t.sharePercent}%; background-color: var(--uptpc-blue);" aria-valuenow="${t.sharePercent}" aria-valuemin="0" aria-valuemax="100"></div>
            </div>
            <div class="text-muted" style="font-size: 0.76rem;">
              ${t.sharePercent}% aporte \u2022 ${t.merges} merges \u2022 ${t.branches} ramas
            </div>
            <div class="text-secondary mt-1" style="font-size: 0.72rem;">\xDAltima: ${o(h(t.lastActivityAt))}</div>
          </div>
        </div>`).join("")}function k(e,a=""){return e.length===0?'<div class="col-12 small text-muted">Sin ramas sincronizadas todav\xEDa.</div>':e.map(t=>{let i=!!a&&a===t.refName,l=["branch-card","branch-card-clickable","h-100",t.status==="DELETED"?"branch-deleted":t.isMostActive?"branch-top":"",i?"branch-selected":""].filter(Boolean).join(" "),r=t.status==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle" style="font-size: 0.68rem;">Eliminada</span>':t.status==="UPDATED"?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 0.68rem;">Actualizada</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle" style="font-size: 0.68rem;">Creada / Activa</span>',c=t.isMostActive?'<span class="badge bg-warning text-dark ms-1" style="font-size: 0.68rem;">\u2B50 M\xE1s activa</span>':"";return`
        <div class="col-md-6 col-lg-4">
          <div class="${l}" data-branch="${o(t.refName)}" title="Clic para filtrar eventos de la rama ${o(t.refName)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <code class="fw-bold text-dark text-break" style="font-size: 0.8rem;">${o(t.refName)}</code>
              <div class="flex-shrink-0 text-end">${r}${c}</div>
            </div>
            <div class="text-muted mb-1" style="font-size: 0.76rem;">
              <strong>${t.commits}</strong> commits \u2022 <strong>${t.merges}</strong> merges \u2022 <strong>${t.updates}</strong> act.
            </div>
            <div class="text-secondary text-break" style="font-size: 0.72rem;">
              \xDAltimo: <strong>@${o(t.lastAuthor)}</strong> \u2022 ${o(h(t.lastActivityAt))}
            </div>
          </div>
        </div>`}).join("")}function U(e,a){let t=e.filter(i=>!(a.typeFilter!=="ALL"&&i.activityType!==a.typeFilter||a.userFilter&&i.githubUsername.toLowerCase()!==a.userFilter.toLowerCase()||a.branchFilter&&i.refName!==a.branchFilter));return t.length===0?`
      <div class="alert alert-light border small text-muted mb-0">
        No hay eventos registrados para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para traer commits, merges y ramas de este repositorio.
      </div>`:t.map(i=>{let l="timeline-dot--commit",r="bi-git";return i.activityType==="MERGE"?(l="timeline-dot--merge",r="bi-sign-merge-left-fill"):i.activityType==="BRANCH"&&(i.eventSubtype==="DELETED"?(l="timeline-dot--deleted",r="bi-trash-fill"):i.eventSubtype==="UPDATED"?(l="timeline-dot--updated",r="bi-arrow-up-circle-fill"):(l="timeline-dot--created",r="bi-diagram-2-fill")),`
        <div class="timeline-item">
          <div class="timeline-dot ${l}">
            <i class="bi ${r}"></i>
          </div>
          <div class="timeline-card">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-1 mb-1">
              <div class="d-flex flex-wrap align-items-center gap-1" style="min-width: 0;">
                ${ee(i.activityType,i.eventSubtype)}
                <span class="fw-bold text-break" style="color: var(--uptpc-blue); font-size: 0.78rem;">@${o(i.githubUsername)}</span>
                <code class="text-break" style="font-size: 0.75rem;">${o(i.refName)}</code>
              </div>
              <span class="text-muted flex-shrink-0" style="font-size: 0.72rem;">${o(h(i.recordedAt))}</span>
            </div>
            <div class="text-dark fw-medium text-break" style="font-size: 0.8rem;">${o(i.summary)}</div>
          </div>
        </div>`}).join("")}var u={currentOptions:null,payload:null,filters:{typeFilter:"ALL",userFilter:"",branchFilter:""}};function T(){let e=n("uptpc-tp-loading"),a=n("uptpc-tp-error"),t=n("uptpc-tp-content");if(!u.payload){t.classList.add("d-none");return}e.classList.add("d-none"),a.classList.add("d-none"),t.classList.remove("d-none");let i=u.payload;n("uptpc-tp-kpis").innerHTML=S(i.totals);let l=n("uptpc-tp-members");l.innerHTML=H(i.userSummaries,u.filters.userFilter),l.querySelectorAll(".member-contrib-card").forEach(m=>{m.addEventListener("click",()=>{let p=m.dataset.username||"";u.filters.userFilter=u.filters.userFilter.toLowerCase()===p.toLowerCase()?"":p,T()})});let r=n("uptpc-tp-branches");r.innerHTML=k(i.branchInsights,u.filters.branchFilter),r.querySelectorAll(".branch-card-clickable").forEach(m=>{m.addEventListener("click",()=>{let p=m.dataset.branch||"";u.filters.branchFilter=u.filters.branchFilter===p?"":p,T()})});let c=n("uptpc-tp-clear-user");c.classList.toggle("d-none",!u.filters.userFilter),c.textContent=u.filters.userFilter?`Quitar filtro @${u.filters.userFilter}`:"Todos";let d=n("uptpc-tp-clear-branch");d.classList.toggle("d-none",!u.filters.branchFilter),d.textContent=u.filters.branchFilter?`Quitar rama ${u.filters.branchFilter}`:"Todas las ramas",n("uptpc-tp-timeline").innerHTML=U(i.logs,u.filters)}function ve(){let e=document.getElementById("uptpc-team-progress-modal");return e||(e=document.createElement("div"),e.id="uptpc-team-progress-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),n("uptpc-tp-clear-user").addEventListener("click",()=>{u.filters.userFilter="",T()}),n("uptpc-tp-clear-branch").addEventListener("click",()=>{u.filters.branchFilter="",T()}),e.querySelectorAll(".tp-type-btn").forEach(a=>{a.addEventListener("click",()=>{e.querySelectorAll(".tp-type-btn").forEach(t=>t.classList.remove("active")),a.classList.add("active"),u.filters.typeFilter=a.dataset.type||"ALL",T()})}),n("uptpc-tp-sync-btn").addEventListener("click",async()=>{let a=u.currentOptions;if(!a)return;let t=n("uptpc-tp-sync-btn");t.disabled=!0;let i=t.innerHTML;t.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Sincronizando...';try{await y("/sync",{method:"POST",body:{olympiadId:a.olympiadId,teamId:a.teamId}}),await se(a),await a.onAfterSync?.()}catch(l){let r=n("uptpc-tp-error");r.textContent=l instanceof Error?l.message:"Error sincronizando GitHub.",r.classList.remove("d-none")}finally{t.disabled=!1,t.innerHTML=i}}),e)}async function se(e){let a=new URLSearchParams({olympiadId:String(e.olympiadId),teamId:String(e.teamId)}),t=await y(`/progress?${a.toString()}`);u.payload=t,T()}async function R(e){let a=ve();u.currentOptions=e,u.payload=null,u.filters={typeFilter:"ALL",userFilter:"",branchFilter:""},a.querySelectorAll(".tp-type-btn").forEach(l=>{l.classList.toggle("active",l.dataset.type==="ALL")}),n("uptpc-tp-title").textContent=`${e.projectName} \u2022 ${e.teamName}`,n("uptpc-tp-subtitle").textContent=`Repositorio UPTPC/${e.githubRepo}`;let t=n("uptpc-tp-repo-link");t.href=e.githubUrl,t.innerHTML=`<i class="bi bi-github me-1"></i>UPTPC/${o(e.githubRepo)}`,n("uptpc-tp-sync-btn").classList.toggle("d-none",e.canSync===!1),n("uptpc-tp-loading").classList.remove("d-none"),n("uptpc-tp-error").classList.add("d-none"),n("uptpc-tp-content").classList.add("d-none"),E(a);try{await se(e)}catch(l){n("uptpc-tp-loading").classList.add("d-none");let r=n("uptpc-tp-error");r.textContent=l instanceof Error?l.message:"No se pudo cargar el progreso del repositorio.",r.classList.remove("d-none")}}var s={olympiads:[],selectedOlympiadId:null,teams:[],oauthEnabled:!1,participant:null,myTeams:[],activeMyTeamId:null,lastProgress:null,timelineTypeFilter:"ALL",timelineUserFilter:"",timelineBranchFilter:""};function O(){return s.olympiads.find(e=>e.id===s.selectedOlympiadId)}function B(){return s.myTeams.filter(e=>e.olympiadId===s.selectedOlympiadId)}function D(){return O()?.maxMembers??4}function Te(){let e=s.participant!==null;n("participant-login-gate").classList.toggle("d-none",e),n("portal-workspace").classList.toggle("d-none",!e),n("hero-olympiad-selector").classList.toggle("d-none",!e),n("oauth-unconfigured-hint").classList.toggle("d-none",e||s.oauthEnabled)}function xe(){if(!s.participant)return;let e=document.querySelector(".member-row");if(!e)return;let a=e.querySelector(".member-name"),t=e.querySelector(".member-github");a&&!a.value.trim()&&(a.value=s.participant.displayName||s.participant.githubUsername),t&&!t.value.trim()&&(t.value=s.participant.githubUsername)}function Ee(){let e=D(),a=n("members-container");n("members-heading").textContent=`Integrantes del Equipo (m\xE1ximo ${e})`;let t=Array.from(a.querySelectorAll(".member-row"));for(;t.length>e;)t.pop()?.remove();t.length===0&&w(),xe(),N()}function w(e="",a=""){let t=D(),i=n("members-container"),l=i.querySelectorAll(".member-row").length;if(l>=t)return;let r=l+1,c=document.createElement("div");c.className="row g-2 align-items-center member-row",c.innerHTML=`
    <div class="col-md-5">
      <input type="text" class="form-control form-control-sm member-name" placeholder="Nombre del integrante ${r}" value="${o(e)}" maxlength="80">
    </div>
    <div class="col-md-5">
      <div class="input-group input-group-sm">
        <span class="input-group-text">@</span>
        <input type="text" class="form-control member-github" placeholder="usuario-github" value="${o(a)}" maxlength="39">
      </div>
    </div>
    <div class="col-md-2 text-end">
      ${r>1?'<button type="button" class="btn btn-sm btn-outline-danger btn-remove-member"><i class="bi bi-trash"></i></button>':'<span class="small text-muted">L\xEDder</span>'}
    </div>
  `,c.querySelector(".btn-remove-member")?.addEventListener("click",()=>{c.remove(),N()}),i.appendChild(c),N()}function N(){let e=D(),t=n("members-container").querySelectorAll(".member-row").length,i=n("btn-add-member");i.disabled=t>=e}function z(){let e=n("olympiad-select"),a=n("olympiad-status-badge"),t=n("olympiad-meta"),i=n("btn-register-submit"),l=n("no-active-banner"),r=n("tab-btn-register-li"),c=n("olympiad-event-showcase"),d=s.olympiads.some(p=>p.status==="ACTIVE");if(l.classList.toggle("d-none",d),l.classList.toggle("d-flex",!d),r.classList.toggle("d-none",!d),s.olympiads.length===0){e.innerHTML='<option value="">No hay olimpiadas registradas a\xFAn</option>',a.innerHTML="",t.textContent="A\xFAn no existen ediciones activas ni resultados de olimpiadas anteriores.",c.classList.add("d-none"),i.disabled=!0,n("tab-btn-leaderboard").click();return}if(e.innerHTML=s.olympiads.map(p=>`<option value="${p.id}">${o(p.name)} \u2022 ${o(p.category)} (${o(p.status)})</option>`).join(""),!s.selectedOlympiadId||!s.olympiads.some(p=>p.id===s.selectedOlympiadId)){let p=s.myTeams.find(g=>s.olympiads.some(v=>v.id===g.olympiadId&&v.status==="ACTIVE")),b=(p?s.olympiads.find(g=>g.id===p.olympiadId):void 0)??s.olympiads.find(g=>g.status==="ACTIVE")??s.olympiads[0];s.selectedOlympiadId=b?.id??null}s.selectedOlympiadId&&(e.value=String(s.selectedOlympiadId));let m=O();if(m){a.innerHTML=Q(m.status),t.innerHTML=`
      <span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">
        <i class="bi bi-tag-fill me-1"></i>${o(m.category)}
      </span>
      <span class="badge bg-light text-dark border me-1">M\xE1x. ${m.maxMembers} integrantes</span>
      Topic: <code>${o(m.githubTopic)}</code>
    `;let p=!!(m.description&&m.description.trim()),b=!!(m.imageUrl&&m.imageUrl.trim());if(c.classList.toggle("d-none",!p&&!b),p||b){let g=n("olympiad-event-image-col"),v=n("olympiad-event-info-col"),A=n("olympiad-event-image"),G=n("olympiad-event-image-trigger"),V=n("olympiad-event-image-zoom-btn"),le=n("olympiad-event-title"),ce=n("olympiad-event-category-badge"),X=n("olympiad-event-description");if(le.textContent=m.name,ce.innerHTML=`<i class="bi bi-tag-fill me-1"></i>${o(m.category)}`,X.textContent=p?m.description:"Sin descripci\xF3n adicional registrada para este evento.",X.classList.toggle("fst-italic",!p),b&&m.imageUrl){let W=m.imageUrl;A.src=W,A.alt=`Imagen oficial de ${m.name}`,g.classList.remove("d-none"),v.className="col-md-8 col-lg-9";let Y=()=>{J({title:m.name,imageUrl:W,subtitle:m.category})};G.onclick=Y,V.onclick=Y}else A.removeAttribute("src"),G.onclick=null,V.onclick=null,g.classList.add("d-none"),v.className="col-12"}i.disabled=m.status!=="ACTIVE",Ee()}d||n("tab-btn-leaderboard").click()}function ne(){let e=B(),a=n("progress-team-filter"),t=n("progress-my-team-label"),i=n("progress-no-team-banner"),l=n("progress-my-team-detail");if(e.length===0){s.activeMyTeamId=null,a.innerHTML="",a.classList.add("d-none"),t.textContent="No perteneces a ning\xFAn equipo registrado en esta olimpiada.",i.classList.remove("d-none"),l.classList.add("d-none");return}i.classList.add("d-none"),l.classList.remove("d-none"),(!s.activeMyTeamId||!e.some(c=>c.id===s.activeMyTeamId))&&(s.activeMyTeamId=e[0].id),a.innerHTML=e.map(c=>`<option value="${c.id}">${o(c.teamName)} \u2014 ${o(c.projectName)}</option>`).join(""),a.value=String(s.activeMyTeamId),a.classList.toggle("d-none",e.length<=1);let r=e.find(c=>c.id===s.activeMyTeamId)??e[0];t.innerHTML=`Equipo: <strong>${o(r.teamName)}</strong> (${o(r.projectName)}) \u2022 <a href="${o(r.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">UPTPC/${o(r.githubRepo)}</a>`}async function F(e,a,t=!1){s.selectedOlympiadId!==e&&s.olympiads.some(i=>i.id===e)&&(s.selectedOlympiadId=e,z(),await I()),s.activeMyTeamId=a,s.timelineUserFilter="",s.timelineBranchFilter="",t&&(await y("/sync",{method:"POST",body:{olympiadId:e,teamId:a}}),await q(),await I()),ne(),n("tab-btn-progress").click(),await _()}function j(){if(Te(),!s.participant)return;let e=n("participant-avatar");s.participant.avatarUrl?(e.src=s.participant.avatarUrl,e.classList.remove("d-none")):e.classList.add("d-none"),n("participant-identity").textContent=`${s.participant.displayName} (@${s.participant.githubUsername})`,n("participant-auth-mode").textContent=s.participant.authMode==="github_oauth"?"Conectado con GitHub \u2022 Acceso habilitado a inscripci\xF3n, l\xEDnea de tiempo y clasificaci\xF3n":"Sesi\xF3n verificada \u2022 Acceso habilitado a avances de tu repositorio";let a=n("my-teams-list");if(s.myTeams.length===0){a.innerHTML=`
      <div class="col-12 small text-muted">
        Tu usuario <code>@${o(s.participant.githubUsername)}</code> a\xFAn no pertenece a un equipo inscrito. Completa el formulario de <strong>Registrar Equipo</strong> abajo para crear tu repositorio en <code>UPTPC/</code>.
      </div>`;return}a.innerHTML=s.myTeams.map(t=>`
    <div class="col-md-6">
      <div class="p-2 rounded border d-flex flex-wrap justify-content-between align-items-center gap-2" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
        <div class="small">
          <div class="fw-bold" style="color: var(--uptpc-blue);">${o(t.projectName)} <span class="text-muted fw-normal">(${o(t.teamName)})</span></div>
          <div class="text-muted">${o(t.olympiadName)} \u2022 ${o(t.olympiadCategory)}</div>
          <div class="mt-1 d-flex flex-wrap align-items-center gap-1">
            <a href="${o(t.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold me-1">
              <i class="bi bi-github me-1"></i>UPTPC/${o(t.githubRepo)}
            </a>
            <span class="badge bg-primary-subtle text-primary">${t.activity.commits} Commits</span>
            <span class="badge bg-info-subtle text-info-emphasis">${t.activity.branches} Ramas</span>
            <span class="badge bg-success-subtle text-success">${t.activity.merges} Merges</span>
          </div>
        </div>
        <button type="button" class="btn btn-sm btn-uptpc btn-view-my-progress" data-olympiad-id="${t.olympiadId}" data-team-id="${t.id}">
          <i class="bi bi-clock-history me-1"></i>L\xEDnea de Tiempo
        </button>
      </div>
    </div>`).join(""),a.querySelectorAll(".btn-view-my-progress").forEach(t=>{t.addEventListener("click",()=>{let i=t,l=Number(i.dataset.olympiadId),r=Number(i.dataset.teamId);l&&r&&F(l,r,!1)})})}async function q(){let e=await y("/my-teams");s.participant=e.participant,s.myTeams=e.teams,j()}async function re(){let e=await y("/auth/github/status");s.oauthEnabled=e.oauthEnabled,s.participant=e.participant,s.participant?await q():j()}async function I(){let e=n("leaderboard-body");if(!s.selectedOlympiadId){s.teams=[],e.innerHTML=$([]);return}let a=await y(`/teams?olympiadId=${s.selectedOlympiadId}`);s.teams=a.teams;let t=new Set(s.myTeams.map(i=>i.id));e.innerHTML=$(s.teams,{inspectableTeamIds:t,highlightTeamIds:t}),ae(e,s.teams,i=>{!s.selectedOlympiadId||!t.has(i.id)||R({olympiadId:s.selectedOlympiadId,teamId:i.id,projectName:i.projectName,teamName:i.teamName,githubRepo:i.githubRepo,githubUrl:i.githubUrl,canSync:!0,onAfterSync:()=>x()})})}function oe(){let e=n("progress-timeline-container"),a=s.lastProgress;if(!a){e.innerHTML="";return}e.innerHTML=U(a.logs,{typeFilter:s.timelineTypeFilter,userFilter:s.timelineUserFilter,branchFilter:s.timelineBranchFilter})}function Me(e){let a=n("progress-all-teams-summary-body");if(e.length===0){a.innerHTML=`
      <tr>
        <td colspan="6" class="text-center text-muted py-3 small">
          A\xFAn no hay grupos registrados en esta olimpiada.
        </td>
      </tr>`;return}let t=new Set(s.myTeams.map(i=>i.id));a.innerHTML=e.map(i=>{let l=t.has(i.teamId),r=l?'<span class="badge bg-primary ms-1" style="font-size: 0.68rem;">Tu equipo</span>':"",c=l?` <button type="button" class="btn btn-xs btn-outline-uptpc ms-1 js-summary-open-modal" data-team-id="${i.teamId}">
              <i class="bi bi-diagram-3 me-1"></i>Modal
            </button>`:"";return`
        <tr class="${l?"table-primary bg-opacity-10":""}">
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
        </tr>`}).join(""),a.querySelectorAll(".js-summary-open-modal").forEach(i=>{i.addEventListener("click",()=>{let l=Number(i.dataset.teamId),r=e.find(c=>c.teamId===l);!r||!s.selectedOlympiadId||!t.has(l)||R({olympiadId:s.selectedOlympiadId,teamId:r.teamId,projectName:r.projectName,teamName:r.teamName,githubRepo:r.githubRepo,githubUrl:r.githubUrl,canSync:!0,onAfterSync:()=>x()})})})}function M(e,a){if(s.lastProgress=e,Me(e.teamSummaries),!a)return;n("progress-kpis").innerHTML=S(e.totals);let t=n("progress-members-cards");n("btn-clear-user-filter").classList.toggle("d-none",!s.timelineUserFilter),t.innerHTML=H(e.userSummaries,s.timelineUserFilter),t.querySelectorAll(".member-contrib-card").forEach(c=>{c.addEventListener("click",()=>{let d=c.dataset.username||"";s.timelineUserFilter=s.timelineUserFilter.toLowerCase()===d.toLowerCase()?"":d,M(e,!0)})});let l=n("progress-branches-cards");n("btn-clear-branch-filter").classList.toggle("d-none",!s.timelineBranchFilter),l.innerHTML=k(e.branchInsights,s.timelineBranchFilter),l.querySelectorAll(".branch-card-clickable").forEach(c=>{c.addEventListener("click",()=>{let d=c.dataset.branch||"";s.timelineBranchFilter=s.timelineBranchFilter===d?"":d,M(e,!0)})}),oe()}async function _(){if(!s.selectedOlympiadId)return;ne();let e=s.activeMyTeamId,a=new URLSearchParams({olympiadId:String(s.selectedOlympiadId)});e&&a.set("teamId",String(e));let t=await y(`/progress?${a.toString()}`);M(t,!!e)}async function Le(e){if(e.preventDefault(),!s.selectedOlympiadId){f("portal-alert","Debes seleccionar una olimpiada activa.","warning");return}let a=n("reg-project-name").value.trim(),t=n("reg-team-name").value.trim(),i=n("reg-description").value.trim(),l=[];document.querySelectorAll(".member-row").forEach(d=>{let m=d.querySelector(".member-name").value.trim(),p=d.querySelector(".member-github").value.trim().replace(/^@+/,"");m&&p&&l.push({name:m,github:p})});let r=n("btn-register-submit"),c=n("register-loading");r.disabled=!0,c.classList.remove("d-none");try{let d=await y("/teams/register",{method:"POST",body:{olympiadId:s.selectedOlympiadId,projectName:a,teamName:t,description:i,members:l}}),m=d.collaborators.map(b=>{let g=b.status==="invited"||b.status==="already_collaborator"?"bg-success":"bg-warning text-dark",v=b.status==="invited"?"Invitaci\xF3n enviada":b.status==="already_collaborator"?"Colaborador activo":b.detail||b.status;return`<li><code>@${o(b.username)}</code> \u2014 <span class="badge ${g}">${o(v)}</span></li>`}).join(""),p=n("register-result");p.classList.remove("d-none"),p.innerHTML=`
      <div class="alert alert-success border-success-subtle">
        <h3 class="h6 fw-bold mb-2"><i class="bi bi-check-circle-fill me-1"></i>\xA1Equipo registrado y repositorio creado en UPTPC!</h3>
        <p class="small mb-2">
          Repositorio oficial:
          <a href="${o(d.team.githubUrl)}" target="_blank" rel="noopener" class="fw-bold">${o(d.team.githubUrl)}</a>
        </p>
        <p class="small mb-2">
          <strong>Paso obligatorio para cada integrante:</strong> aceptar la invitaci\xF3n en
          <a href="${o(d.invitationsUrl)}" target="_blank" rel="noopener" class="fw-bold">${o(d.invitationsUrl)}</a>
        </p>
        <ul class="small mb-3">${m}</ul>
        <div class="code-snippet mb-0">git clone ${o(d.team.githubUrl)}.git
cd ${o(d.team.githubRepo)}
git checkout -b avance
git push -u origin avance</div>
      </div>
    `,n("team-register-form").reset(),s.activeMyTeamId=d.team.id,await re(),await x(),P({title:"\xA1Equipo Registrado en UPTPC!",message:`Repositorio creado y vinculado a tu sesi\xF3n de GitHub. Ya puedes ver la l\xEDnea de tiempo y avances de "${d.team.teamName}".`,variant:"success",details:[{label:"Proyecto",value:d.team.projectName},{label:"Equipo",value:d.team.teamName},{label:"Repositorio",value:`UPTPC/${d.team.githubRepo}`}]},"portal-alert")}catch(d){P({title:"No se pudo registrar el equipo",message:d instanceof Error?d.message:"Error registrando equipo.",variant:"danger"},"portal-alert")}finally{r.disabled=O()?.status!=="ACTIVE",c.classList.add("d-none")}}async function x(){await I(),await _()}async function we(){ie("portal"),w(),w(),n("btn-add-member").addEventListener("click",()=>w()),n("team-register-form").addEventListener("submit",t=>void Le(t)),n("olympiad-select").addEventListener("change",t=>{let i=Number(t.target.value);s.selectedOlympiadId=i||null,s.activeMyTeamId=null,s.timelineUserFilter="",s.timelineBranchFilter="",z(),x()}),n("progress-team-filter").addEventListener("change",t=>{s.activeMyTeamId=Number(t.target.value)||null,s.timelineUserFilter="",s.timelineBranchFilter="",_()}),n("btn-clear-user-filter").addEventListener("click",()=>{s.timelineUserFilter="",s.lastProgress&&M(s.lastProgress,!!s.activeMyTeamId)}),n("btn-clear-branch-filter").addEventListener("click",()=>{s.timelineBranchFilter="",s.lastProgress&&M(s.lastProgress,!!s.activeMyTeamId)}),document.querySelectorAll(".timeline-type-btn").forEach(t=>{t.addEventListener("click",()=>{document.querySelectorAll(".timeline-type-btn").forEach(i=>i.classList.remove("active")),t.classList.add("active"),s.timelineTypeFilter=t.dataset.type||"ALL",oe()})}),n("btn-participant-logout").addEventListener("click",async()=>{await y("/auth/github/logout",{method:"POST"}),s.participant=null,s.myTeams=[],s.activeMyTeamId=null,j()}),n("btn-sync-my-teams").addEventListener("click",async()=>{let i=B()[0]??s.myTeams[0];if(!i)return;let l=n("btn-sync-my-teams");l.disabled=!0;try{await F(i.olympiadId,i.id,!0),f("portal-alert","Commits, merges y ramas sincronizados desde GitHub hacia Turso.","success")}catch(r){f("portal-alert",r instanceof Error?r.message:"Error sincronizando avances.","danger")}finally{l.disabled=!1}}),n("btn-refresh-leaderboard").addEventListener("click",()=>void I()),document.querySelectorAll(".js-open-git-pdf-modal").forEach(t=>{t.addEventListener("click",()=>{K({title:"Hoja de Referencia para GitHub Git (v1.1.1)",subtitle:"Gu\xEDa r\xE1pida oficial de comandos Git \u2022 2 p\xE1ginas",viewUrl:"/olimpiadas/api/resources/git-cheatsheet#view=FitH",downloadUrl:"/olimpiadas/api/resources/git-cheatsheet?download=1",downloadFileName:"Hoja-de-Referencia-GitHub-Git.pdf"})})}),n("btn-sync-progress").addEventListener("click",async()=>{if(!s.selectedOlympiadId)return;let t=n("btn-sync-progress");t.disabled=!0;try{let i=await y("/sync",{method:"POST",body:{olympiadId:s.selectedOlympiadId}});await x(),s.participant&&await q(),f("portal-alert",`Sincronizaci\xF3n completada: ${i.syncedTeams} equipo(s), ${i.newLogs} nuevo(s) evento(s) guardados en Turso.`,i.errors.length>0?"warning":"success")}catch(i){f("portal-alert",i instanceof Error?i.message:"Error sincronizando GitHub.","danger")}finally{t.disabled=!1}});let a=new URLSearchParams(window.location.search).get("oauth");a==="unconfigured"?f("portal-alert","Falta configurar GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET en Vercel para el inicio de sesi\xF3n OAuth con GitHub.","warning"):a==="error"&&f("portal-alert","No se pudo completar el inicio de sesi\xF3n con GitHub. Intenta nuevamente.","danger");try{if(await re(),!s.participant)return;let t=await y("/olympiads");if(s.olympiads=t.olympiads,z(),a==="ok"&&s.myTeams.length>0){let i=B()[0]??s.myTeams[0];await F(i.olympiadId,i.id,!0),f("portal-alert",`\xA1Bienvenido @${s.participant.githubUsername}! Mostrando la l\xEDnea de tiempo y avances de "${i.teamName}".`,"success")}else await x()}catch(t){f("portal-alert",t instanceof Error?t.message:"No se pudieron cargar las olimpiadas.","danger")}}we();
//# sourceMappingURL=portal.js.map
