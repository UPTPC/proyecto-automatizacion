var He=Object.defineProperty;var ke=(e,a,t)=>a in e?He(e,a,{enumerable:!0,configurable:!0,writable:!0,value:t}):e[a]=t;var ue=(e,a,t)=>ke(e,typeof a!="symbol"?a+"":a,t);var J="UPTPC";var A=["Capit\xE1n / L\xEDder T\xE9cnico","Programador Full-Stack","Programador Backend","Programador Frontend","Dise\xF1ador UI/UX","Fusionador (Integrador Git / Merges)","Verificador / QA (Pruebas)","Remaster / Refactorizador","Arquitecto de Software","Base de Datos / DevOps","Documentador / Presentaci\xF3n","Seguridad / Auditor"],Re=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],Je=Re[0];function Ue(e){return!Array.isArray(e)||e.length===0?null:e.find(a=>a.isCaptain)??e[0]??null}function O(e,a){let t=Ue(e);return!t||!a?!1:t.github.toLowerCase()===a.trim().replace(/^@+/,"").toLowerCase()}function k(e){if(!e)return"Sin registro";let a=e.includes("T")?e:`${e.replace(" ","T")}Z`,t=new Date(a);return Number.isNaN(t.getTime())?e:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(t)}function be(e){let a=(e.repoSlug??"").trim().replace(/^UPTPC\//i,""),t=a.length>0,i=t?a:"<tu-repo>",n=t?(e.repoUrl||`https://github.com/${J}/${i}`).replace(/\/+$/,""):`https://github.com/${J}/<tu-repo>`,o=`${n}/invitations`,d=`${n}.git`,c=`git@github.com:${J}/${i}.git`,m=e.protocol==="ssh"?"ssh":"https",p=m==="ssh"?c:d,u=(e.githubUsername??"").trim().replace(/^@+/,""),v=((e.displayName??"").trim()||u||"Tu Nombre").replace(/["`$\\]/g,"").trim()||u||"Tu Nombre",f=u?`${u}@users.noreply.github.com`:"<tu-usuario>@users.noreply.github.com",T=u?` (${u})`:"",x=[`git config --global user.name "${v}"`,`git config --global user.email "${f}"`].join(`
`),y=[`git clone ${p}`,`cd ${i}`].join(`
`),b=["git checkout -b avance","git push -u origin avance"].join(`
`),w=["git pull origin main","git add .",`git commit -m "feat: describir avance realizado${T}"`,"git push"].join(`
`),C=["git checkout main","git pull origin main","git merge avance","git push origin main"].join(`
`),H=[`# 1. Aceptar invitaci\xF3n primero en: ${o}`,"# 2. Configurar Git (solo la primera vez en tu PC)",x,"",`# 3. Descargar (clonar) el repositorio en tu PC (${m.toUpperCase()})`,y,"","# 4. Crear tu rama de trabajo opcional (avance o produccion)",b,"","# 5. Guardar tus cambios y subir avances",w,"","# 6. Consolidar entrega final en la rama oficial main (\xFAnica evaluada)",C].join(`
`);return{hasRepo:t,repoSlug:i,repoUrl:n,invitationsUrl:o,cloneUrl:p,httpsUrl:d,sshUrl:c,gitUserName:v,gitUserEmailHint:f,firstTimeConfigCommands:x,cloneCommands:y,workBranchCommands:b,saveAndPushCommands:w,deliverMainCommands:C,fullScript:H}}var Be="/olimpiadas/api",_=class extends Error{constructor(t,i){super(i);ue(this,"status");this.status=t}};async function M(e,a={}){let t=await fetch(`${Be}${e}`,{method:a.method??"GET",credentials:"same-origin",headers:a.body!==void 0?{"Content-Type":"application/json"}:void 0,body:a.body!==void 0?JSON.stringify(a.body):void 0}),i;try{i=await t.json()}catch{throw new _(t.status,`Respuesta inv\xE1lida del servidor (HTTP ${t.status}).`)}if(!t.ok||!i.ok){let n=i.ok?`Error HTTP ${t.status}`:i.error;throw new _(t.status,n)}return i.data}function r(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function l(e){let a=document.getElementById(e);if(!a)throw new Error(`Elemento #${e} no encontrado en el DOM.`);return a}function L(e,a,t="info"){let i=document.getElementById(e);i&&(i.innerHTML=`
    <div class="alert alert-${t} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${r(a)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}var Ne={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function Oe(){let e=document.getElementById("uptpc-feedback-modal");return e||(e=document.createElement("div"),e.id="uptpc-feedback-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function Z(e,a){let t=e.variant??"info";a&&L(a,e.message,t);let i=Ne[t],n=Oe(),o=l("uptpc-fb-header"),d=l("uptpc-fb-close-x"),c=l("uptpc-fb-title"),m=l("uptpc-fb-icon"),p=l("uptpc-fb-message"),u=l("uptpc-fb-details"),g=l("uptpc-fb-ok");o.className=`modal-header ${i.headerCls}`,o.style.background=t==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",d.className=t==="warning"?"btn-close":"btn-close btn-close-white",c.textContent=e.title??i.defaultTitle,m.className=`bi ${i.iconCls}`,p.textContent=e.message,g.className=`btn btn-sm px-4 ${i.btnCls}`,e.details&&e.details.length>0?(u.classList.remove("d-none"),u.innerHTML=e.details.map(v=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${r(v.label)}:</span>
             <span class="fw-semibold text-end">${r(v.value)}</span>
           </div>`).join("")):(u.classList.add("d-none"),u.innerHTML=""),S(n)}function S(e){window.bootstrap?.Modal?.getOrCreateInstance(e).show()}function je(){let e=document.getElementById("uptpc-image-modal");if(e)return e;e=document.createElement("div"),e.id="uptpc-image-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e);let a=l("uptpc-img-modal-zoom-btn"),t=l("uptpc-img-modal-img");return a.addEventListener("click",()=>{t.dataset.zoomMode==="full"?(t.dataset.zoomMode="fit",t.style.maxWidth="100%",t.style.maxHeight="76vh",a.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)'):(t.dataset.zoomMode="full",t.style.maxWidth="none",t.style.maxHeight="none",a.innerHTML='<i class="bi bi-fullscreen-exit me-1"></i>Ajustar a pantalla')}),e}function ge(e){let a=je(),t=l("uptpc-img-modal-title"),i=l("uptpc-img-modal-meta"),n=l("uptpc-img-modal-body"),o=l("uptpc-img-modal-img"),d=l("uptpc-img-modal-zoom-btn");t.textContent=e.title||"Imagen del Evento",i.textContent=e.subtitle||"",o.dataset.zoomMode="fit",o.style.width="auto",o.style.height="auto",o.style.maxWidth="100%",o.style.maxHeight="76vh",d.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)',n.scrollTop=0,n.scrollLeft=0;let c=()=>{if(o.naturalWidth>0&&o.naturalHeight>0){let m=`${o.naturalWidth} \xD7 ${o.naturalHeight} px`;i.textContent=e.subtitle?`${e.subtitle} \u2022 ${m}`:m}};o.onload=c,o.alt=e.title||"Imagen del evento",o.src=e.imageUrl,c(),S(a)}function qe(){let e=document.getElementById("uptpc-pdf-modal");return e||(e=document.createElement("div"),e.id="uptpc-pdf-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function ye(e){let a=qe(),t=l("uptpc-pdf-modal-title"),i=l("uptpc-pdf-modal-subtitle"),n=l("uptpc-pdf-modal-frame"),o=l("uptpc-pdf-modal-download");t.textContent=e.title,i.textContent=e.subtitle||"",n.getAttribute("src")!==e.viewUrl&&n.setAttribute("src",e.viewUrl),o.href=e.downloadUrl,o.download=e.downloadFileName||"documento.pdf",S(a)}function ve(e){let t={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[e]??{cls:"text-bg-secondary",label:e};return`<span class="badge ${t.cls}">${r(t.label)}</span>`}function fe(e,a){if(e==="BRANCH")return a==="MEMBER_CHANGE"?'<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle"><i class="bi bi-people-fill me-1"></i>BIT\xC1CORA EQUIPO</span>':a==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-trash me-1"></i>RAMA ELIMINADA</span>':a==="UPDATED"?'<span class="badge bg-indigo-subtle text-primary border border-primary-subtle" style="background-color:#EEF2FF;"><i class="bi bi-arrow-up-circle me-1"></i>RAMA ACTUALIZADA</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-diagram-2 me-1"></i>RAMA CREADA</span>';let i={COMMIT:{cls:"bg-primary-subtle text-primary border border-primary-subtle",icon:"bi-git",label:"COMMIT"},MERGE:{cls:"bg-success-subtle text-success border border-success-subtle",icon:"bi-sign-merge-left",label:"MERGE"}}[e]??{cls:"bg-secondary",icon:"bi-circle",label:e};return`<span class="badge ${i.cls}"><i class="bi ${i.icon} me-1"></i>${r(i.label)}</span>`}function he(e){return e?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function te(e,a={}){if(e.length===0)return`
      <tr>
        <td colspan="${a.showNotes?9:8}" class="text-center text-muted py-4 small">
          ${r(a.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `;let t=a.olympiadStatus==="CLOSED";return[...e].sort((n,o)=>o.totalScore-n.totalScore||o.rubricScore-n.rubricScore||n.id-o.id).map((n,o)=>({...n,rank:o+1})).map(n=>{let o=a.inspectableTeamIds==="ALL"||a.inspectableTeamIds instanceof Set&&a.inspectableTeamIds.has(n.id),d=a.highlightTeamIds?.has(n.id)??!1,c;t?c=n.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1 Oro</span>':n.rank===2?'<span class="badge text-dark" style="background: linear-gradient(135deg, #f1f5f9, #94a3b8);"><i class="bi bi-trophy-fill me-1"></i>#2 Plata</span>':n.rank===3?'<span class="badge text-white" style="background: linear-gradient(135deg, #d97706, #92400e);"><i class="bi bi-trophy-fill me-1"></i>#3 Bronce</span>':`<span class="fw-semibold text-muted small">#${n.rank}</span>`:c=`<span class="fw-semibold text-muted small">#${n.rank}</span>`;let m=n.members.map(f=>`@${f.github}`).join(", "),p=a.showNotes?`<td class="small text-muted text-break" style="white-space: pre-line;">${r(n.evaluatorNotes||"\u2014")}</td>`:"",u=d?'<span class="badge bg-primary ms-1" style="font-size: 0.68rem;">Tu equipo</span>':"",g=o?`<div class="mt-1">
             <button type="button" class="btn btn-xs btn-outline-uptpc js-inspect-team" data-inspect-team-id="${n.id}">
               <i class="bi bi-diagram-3 me-1"></i>Ver ramas y l\xEDnea
             </button>
           </div>`:"";return`
        <tr ${o?`class="team-row-clickable ${d?"table-primary uptpc-my-team-row":""}" data-inspect-team-id="${n.id}" title="Haz clic para ver ramas, aportes y l\xEDnea de tiempo"`:d?'class="table-primary uptpc-my-team-row"':""}>
          <td class="text-center align-middle">${c}</td>
          <td class="align-middle">
            <div class="fw-bold text-break" style="font-size: 0.88rem;">${r(n.projectName)}${u}</div>
            <div class="text-muted text-break" style="font-size: 0.77rem;">Equipo: ${r(n.teamName)}</div>
            <div class="text-secondary text-break" style="font-size: 0.74rem;">${r(m)}</div>
          </td>
          <td class="align-middle">
            <a href="${r(n.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold text-break" style="color: var(--uptpc-blue); font-size: 0.82rem;">
              <i class="bi bi-github me-1"></i>UPTPC/${r(n.githubRepo)}
            </a>
            <div class="text-muted" style="font-size: 0.73rem;">Sync: ${r(k(n.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${he(n.mainFrozen)}</td>
          <td class="text-center align-middle">
            <div class="d-inline-flex flex-wrap justify-content-center gap-1">
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${n.activity.commits} C</span>
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${n.activity.branches} R</span>
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${n.activity.merges} M</span>
            </div>
            ${g}
          </td>
          <td class="text-end align-middle fw-semibold" style="font-size: 0.84rem;">${n.rubricScore.toFixed(2)}</td>
          <td class="text-end align-middle fw-semibold text-primary" style="font-size: 0.84rem;">+${n.manualBonusScore.toFixed(2)}</td>
          <td class="text-end align-middle">
            <span class="fw-bold" style="color: var(--uptpc-blue); font-size: 0.92rem;">${n.totalScore.toFixed(2)}</span>
          </td>
          ${p}
        </tr>
      `}).join("")}var ee=new WeakMap;function Te(e,a,t){let i=ee.has(e);ee.set(e,{teams:a,onInspect:t}),!i&&e.addEventListener("click",n=>{let o=n.target;if(!o||o.closest("a"))return;let d=o.closest("[data-inspect-team-id]");if(!d)return;let c=Number(d.dataset.inspectTeamId),m=ee.get(e),p=m?.teams.find(u=>u.id===c);p&&m&&m.onInspect(p)})}function xe(e){return Math.round(e.reduce((a,t)=>a+(Number(t.maxPoints)||0),0)*100)/100}function ae(e,a="A\xFAn no se han configurado criterios de r\xFAbrica para esta olimpiada."){return e.length===0?`
      <div class="alert alert-light border small text-muted mb-0">
        <i class="bi bi-info-circle me-1 text-primary"></i>${r(a)}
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
        <tbody>${e.map((i,n)=>`
        <tr>
          <td class="text-center align-middle fw-semibold text-muted">${n+1}</td>
          <td class="align-middle">
            <div class="fw-bold text-break">${r(i.title)}</div>
            <div class="small text-muted text-break">${r(i.description||"Sin descripci\xF3n adicional.")}</div>
          </td>
          <td class="text-end align-middle text-nowrap">
            <span class="badge bg-primary-subtle text-primary border border-primary-subtle">${Number(i.maxPoints)} pts</span>
          </td>
        </tr>`).join("")}</tbody>
      </table>
    </div>`}function Ee(e){return e.length===0?`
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
              <span class="fw-semibold text-break">${t+1}. ${r(a.title)}</span>
              <span class="badge bg-primary-subtle text-primary border border-primary-subtle text-nowrap">${Number(a.maxPoints)} pts</span>
            </div>
            ${a.description?`<div class="text-muted mt-1 text-break" style="font-size: 0.76rem;">${r(a.description)}</div>`:""}
          </div>`).join("")}
    </div>`}function ze(e){let a=A.map(n=>`<option value="${r(n)}" ${e===n?"selected":""}>${r(n)}</option>`).join(""),i=e&&!A.includes(e)?`<option value="${r(e)}" selected>${r(e)}</option>`:"";return`<select class="form-select form-select-sm tm-role">${a}${i}</select>`}function Me(e,a){let t=!!e.isCaptain,i=e.role||(t?A[0]:A[1]);return`
    <div class="tm-row border rounded p-2 mb-2" style="background: rgba(255, 255, 255, 0.03);">
      <div class="row g-2 align-items-center">
        <div class="col-md-3">
          <label class="form-label mb-1" style="font-size: 0.72rem;">Nombre completo *</label>
          <input type="text" class="form-control form-control-sm tm-name" maxlength="80" required value="${r(e.name)}" placeholder="Nombre y apellido">
        </div>
        <div class="col-md-3">
          <label class="form-label mb-1" style="font-size: 0.72rem;">Usuario GitHub *</label>
          <div class="input-group input-group-sm">
            <span class="input-group-text">@</span>
            <input type="text" class="form-control tm-github" maxlength="39" required value="${r(e.github)}" placeholder="usuario">
          </div>
        </div>
        <div class="col-md-4">
          <label class="form-label mb-1" style="font-size: 0.72rem;">Rol / Tarea asignada *</label>
          ${ze(i)}
        </div>
        <div class="col-md-2 d-flex flex-column align-items-end justify-content-between gap-1">
          <div class="form-check mb-0">
            <input class="form-check-input tm-captain" type="radio" name="${r(a)}" ${t?"checked":""} title="Designar como Capit\xE1n">
            <label class="form-check-label small fw-semibold" style="font-size: 0.72rem;">Capit\xE1n</label>
          </div>
          <button type="button" class="btn btn-xs btn-outline-danger tm-remove" title="Quitar integrante">
            <i class="bi bi-trash me-1"></i>Quitar
          </button>
        </div>
      </div>
    </div>`}function ie(e,a){let t=a.idPrefix||"tm",i=`${t}-captain-radio`,n=a.team,o=a.maxMembers,d=n.members.map((f,T)=>({...f,isCaptain:n.members.some(x=>x.isCaptain)?!!f.isCaptain:T===0}));e.innerHTML=`
    <form class="tm-editor-form">
      <div class="tm-alert-box"></div>
      <div class="row g-2 mb-3 p-2 rounded border" style="background: rgba(255, 255, 255, 0.03);">
        <div class="col-md-4">
          <label for="${r(t)}-project-name" class="form-label mb-1 small fw-bold">Nombre del Proyecto *</label>
          <input type="text" id="${r(t)}-project-name" class="form-control form-control-sm tm-project-name" maxlength="100" required value="${r(n.projectName)}">
        </div>
        <div class="col-md-4">
          <label for="${r(t)}-team-name" class="form-label mb-1 small fw-bold">Nombre del Equipo *</label>
          <input type="text" id="${r(t)}-team-name" class="form-control form-control-sm tm-team-name" maxlength="80" required value="${r(n.teamName)}">
        </div>
        <div class="col-md-4">
          <label for="${r(t)}-github-repo" class="form-label mb-1 small fw-bold">Nombre del Repositorio *</label>
          <div class="input-group input-group-sm">
            <span class="input-group-text">UPTPC/</span>
            <input type="text" id="${r(t)}-github-repo" class="form-control tm-github-repo" maxlength="100" required value="${r(n.githubRepo)}">
          </div>
        </div>
        <div class="col-12 small text-muted">
          Si cambias el equipo o repositorio, se renombrar\xE1 en GitHub y se validar\xE1/actualizar\xE1 autom\xE1ticamente en <code>README.md</code>.
        </div>
      </div>

      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <div class="small text-muted">
          Al guardar, se <strong>revocan los permisos en GitHub</strong> a quienes salgan del equipo y se <strong>env\xEDa invitaci\xF3n push</strong> a los nuevos integrantes (m\xE1x. ${o}).
        </div>
        <button type="button" class="btn btn-sm btn-outline-uptpc tm-add-btn">
          <i class="bi bi-person-plus me-1"></i>Agregar integrante
        </button>
      </div>

      <div class="tm-rows-container mb-3">
        ${d.map(f=>Me(f,i)).join("")}
      </div>

      <div class="mb-3">
        <label for="${r(t)}-reason-input" class="form-label small fw-bold">
          Justificaci\xF3n del cambio (obligatorio para bit\xE1cora) *
        </label>
        <textarea id="${r(t)}-reason-input" class="form-control form-control-sm tm-reason-input" rows="2" minlength="5" maxlength="500" required
          placeholder="Ej: Reemplazo por retiro de integrante, actualizaci\xF3n de repositorio o reasignaci\xF3n de roles."></textarea>
      </div>

      <div class="d-flex justify-content-end">
        <button type="submit" class="btn btn-sm btn-uptpc px-4 tm-save-btn">
          <i class="bi bi-check2-circle me-1"></i>Guardar Cambios y Sincronizar GitHub
        </button>
      </div>
    </form>`;let c=e.querySelector(".tm-rows-container"),m=e.querySelector(".tm-add-btn"),p=e.querySelector(".tm-editor-form"),u=e.querySelector(".tm-alert-box"),g=e.querySelector(".tm-save-btn");function v(){let f=c.querySelectorAll(".tm-row");m.disabled=f.length>=o,f.forEach(T=>{let x=T.querySelector(".tm-remove");x&&(x.disabled=f.length<=1)})}v(),c.addEventListener("click",f=>{let T=f.target.closest(".tm-remove");if(!T||c.querySelectorAll(".tm-row").length<=1)return;let y=T.closest(".tm-row"),b=y?.querySelector(".tm-captain")?.checked;if(y?.remove(),b){let w=c.querySelector(".tm-captain");w&&(w.checked=!0)}v()}),m.addEventListener("click",()=>{c.querySelectorAll(".tm-row").length>=o||(c.insertAdjacentHTML("beforeend",Me({name:"",github:"",role:A[1],isCaptain:!1},i)),v())}),p.addEventListener("submit",async f=>{f.preventDefault();let T=e.querySelector(".tm-reason-input"),x=T.value.trim();if(x.length<5){u.innerHTML='<div class="alert alert-warning small py-2">Debes ingresar una justificaci\xF3n de al menos 5 caracteres.</div>';return}let y=e.querySelector(".tm-project-name")?.value.trim()||"",b=e.querySelector(".tm-team-name")?.value.trim()||"",w=(e.querySelector(".tm-github-repo")?.value.trim()||"").replace(/^UPTPC\//i,"");if(!y||!b||!w){u.innerHTML='<div class="alert alert-warning small py-2">Proyecto, equipo y repositorio son obligatorios.</div>';return}let C=[];if(c.querySelectorAll(".tm-row").forEach(E=>{let B=E.querySelector(".tm-name")?.value.trim()||"",N=(E.querySelector(".tm-github")?.value.trim()||"").replace(/^@+/,""),Y=E.querySelector(".tm-role")?.value.trim()||"",G=!!E.querySelector(".tm-captain")?.checked;B&&N&&C.push({name:B,github:N,role:Y,isCaptain:G})}),C.length===0){u.innerHTML='<div class="alert alert-warning small py-2">El equipo debe tener al menos 1 integrante v\xE1lido.</div>';return}g.disabled=!0;let H=g.innerHTML;g.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Sincronizando...',u.innerHTML="";try{let E=await M(`/teams/${n.id}/members`,{method:"PUT",body:{projectName:y,teamName:b,githubRepo:w,members:C,reason:x}}),B=E.collaborators.removed.map($=>`<li>Salida <code>@${r($.username)}</code> \u2014 <span class="badge ${$.status==="removed"?"bg-success":"bg-secondary"}">${r($.status==="removed"?"Permiso revocado":$.detail||$.status)}</span></li>`).join(""),N=E.collaborators.added.map($=>`<li>Ingreso <code>@${r($.username)}</code> \u2014 <span class="badge ${$.status==="invited"||$.status==="already_collaborator"?"bg-success":"bg-warning text-dark"}">${r($.status==="invited"?"Invitaci\xF3n enviada":$.status==="already_collaborator"?"Colaborador activo":$.detail||$.status)}</span></li>`).join(""),Y=E.readmeUpdated?`<div><span class="badge bg-success me-1">README.md actualizado y validado</span><code>UPTPC/${r(E.team.githubRepo)}</code> (${r(E.team.teamName)})</div>`:E.readmeWarning?`<div class="text-warning-emphasis small mt-1"><i class="bi bi-exclamation-triangle me-1"></i>${r(E.readmeWarning)}</div>`:"";u.innerHTML=`
        <div class="alert alert-success small py-2 mb-3">
          <div class="fw-bold mb-1"><i class="bi bi-check-circle-fill me-1"></i>Cambios guardados y registrados en la bit\xE1cora</div>
          ${Y}
          ${B||N?`<ul class="mb-0 mt-1 ps-3">${B}${N}</ul>`:""}
        </div>`,T.value="",n=E.team;let G=e.querySelector(".tm-github-repo");G&&(G.value=E.team.githubRepo),await a.onSaved(E.team)}catch(E){u.innerHTML=`<div class="alert alert-danger small py-2 mb-3">${r(E instanceof Error?E.message:"Error guardando cambios.")}</div>`}finally{g.disabled=!1,g.innerHTML=H}})}function De(){let e=document.getElementById("uptpc-team-members-modal");return e||(e=document.createElement("div"),e.id="uptpc-team-members-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
    </div>`,document.body.appendChild(e),e)}function we(e){let a=De(),t=a.querySelector("#tm-modal-subtitle"),i=a.querySelector("#tm-modal-body-host");t&&(t.textContent=`${e.team.projectName} (${e.team.teamName}) \u2022 UPTPC/${e.team.githubRepo} \u2022 M\xE1x. ${e.maxMembers} integrantes`),ie(i,{...e,idPrefix:"tm-modal",onSaved:async n=>{t&&(t.textContent=`${n.projectName} (${n.teamName}) \u2022 UPTPC/${n.githubRepo} \u2022 M\xE1x. ${e.maxMembers} integrantes`),await e.onSaved(n)}}),S(a)}function $e(e){let a=document.getElementById("uptpc-header");a&&(a.className="uptpc-header",a.innerHTML=`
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
    `)}function se(e){let a=e.mostActiveBranch?`<span class="badge bg-warning-subtle text-dark border border-warning text-break" style="font-size: 0.78rem; line-height: 1.25;">\u2B50 ${r(e.mostActiveBranch)}</span>`:'<span class="text-muted" style="font-size: 0.9rem;">\u2014</span>';return`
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
  `}function re(e,a){return e.length===0?`
      <div class="col-12">
        <div class="alert alert-light border small text-muted mb-0">
          Sin aportes registrados todav\xEDa. Haz clic en <strong>Sincronizar desde GitHub</strong> para actualizar commits y ramas.
        </div>
      </div>`:e.map(t=>`
        <div class="col-md-6 col-lg-4">
          <div class="member-contrib-card h-100 ${!!a&&a.toLowerCase()===t.githubUsername.toLowerCase()?"active":""}" data-username="${r(t.githubUsername)}" title="Haz clic para filtrar l\xEDnea de tiempo por @${r(t.githubUsername)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <div class="fw-bold text-break" style="color: var(--uptpc-blue); font-size: 0.86rem;">
                <i class="bi bi-person-circle me-1"></i>@${r(t.githubUsername)}
              </div>
              <span class="badge bg-primary rounded-pill flex-shrink-0" style="font-size: 0.72rem;">${t.commits} commits</span>
            </div>
            <div class="progress mb-2" style="height: 6px;">
              <div class="progress-bar" role="progressbar" style="width: ${t.sharePercent}%; background-color: var(--uptpc-blue);" aria-valuenow="${t.sharePercent}" aria-valuemin="0" aria-valuemax="100"></div>
            </div>
            <div class="text-muted" style="font-size: 0.76rem;">
              ${t.sharePercent}% aporte \u2022 ${t.merges} merges \u2022 ${t.branches} ramas
            </div>
            <div class="text-secondary mt-1" style="font-size: 0.72rem;">\xDAltima: ${r(k(t.lastActivityAt))}</div>
          </div>
        </div>`).join("")}function ne(e,a=""){return e.length===0?'<div class="col-12 small text-muted">Sin ramas sincronizadas todav\xEDa.</div>':e.map(t=>{let i=!!a&&a===t.refName,n=["branch-card","branch-card-clickable","h-100",t.status==="DELETED"?"branch-deleted":t.isMostActive?"branch-top":"",i?"branch-selected":""].filter(Boolean).join(" "),o=t.status==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle" style="font-size: 0.68rem;">Eliminada</span>':t.status==="UPDATED"?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 0.68rem;">Actualizada</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle" style="font-size: 0.68rem;">Creada / Activa</span>',d=t.isMostActive?'<span class="badge bg-warning text-dark ms-1" style="font-size: 0.68rem;">\u2B50 M\xE1s activa</span>':"";return`
        <div class="col-md-6 col-lg-4">
          <div class="${n}" data-branch="${r(t.refName)}" title="Clic para filtrar eventos de la rama ${r(t.refName)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <code class="fw-bold text-dark text-break" style="font-size: 0.8rem;">${r(t.refName)}</code>
              <div class="flex-shrink-0 text-end">${o}${d}</div>
            </div>
            <div class="text-muted mb-1" style="font-size: 0.76rem;">
              <strong>${t.commits}</strong> commits \u2022 <strong>${t.merges}</strong> merges \u2022 <strong>${t.updates}</strong> act.
            </div>
            <div class="text-secondary text-break" style="font-size: 0.72rem;">
              \xDAltimo: <strong>@${r(t.lastAuthor)}</strong> \u2022 ${r(k(t.lastActivityAt))}
            </div>
          </div>
        </div>`}).join("")}function oe(e,a){let t=e.filter(i=>!(a.typeFilter!=="ALL"&&i.activityType!==a.typeFilter||a.userFilter&&i.githubUsername.toLowerCase()!==a.userFilter.toLowerCase()||a.branchFilter&&i.refName!==a.branchFilter));return t.length===0?`
      <div class="alert alert-light border small text-muted mb-0">
        No hay eventos registrados para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para traer commits, merges y ramas de este repositorio.
      </div>`:t.map(i=>{let n="timeline-dot--commit",o="bi-git";return i.activityType==="MERGE"?(n="timeline-dot--merge",o="bi-sign-merge-left-fill"):i.activityType==="BRANCH"&&(i.eventSubtype==="MEMBER_CHANGE"?(n="timeline-dot--updated",o="bi-people-fill"):i.eventSubtype==="DELETED"?(n="timeline-dot--deleted",o="bi-trash-fill"):i.eventSubtype==="UPDATED"?(n="timeline-dot--updated",o="bi-arrow-up-circle-fill"):(n="timeline-dot--created",o="bi-diagram-2-fill")),`
        <div class="timeline-item">
          <div class="timeline-dot ${n}">
            <i class="bi ${o}"></i>
          </div>
          <div class="timeline-card">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-1 mb-1">
              <div class="d-flex flex-wrap align-items-center gap-1" style="min-width: 0;">
                ${fe(i.activityType,i.eventSubtype)}
                <span class="fw-bold text-break" style="color: var(--uptpc-blue); font-size: 0.78rem;">@${r(i.githubUsername)}</span>
                <code class="text-break" style="font-size: 0.75rem;">${r(i.refName)}</code>
              </div>
              <span class="text-muted flex-shrink-0" style="font-size: 0.72rem;">${r(k(i.recordedAt))}</span>
            </div>
            <div class="text-dark fw-medium text-break" style="font-size: 0.8rem;">${r(i.summary)}</div>
          </div>
        </div>`}).join("")}var h={currentOptions:null,payload:null,filters:{typeFilter:"ALL",userFilter:"",branchFilter:""}};function R(){let e=l("uptpc-tp-loading"),a=l("uptpc-tp-error"),t=l("uptpc-tp-content");if(!h.payload){t.classList.add("d-none");return}e.classList.add("d-none"),a.classList.add("d-none"),t.classList.remove("d-none");let i=h.payload;l("uptpc-tp-kpis").innerHTML=se(i.totals);let n=l("uptpc-tp-members");n.innerHTML=re(i.userSummaries,h.filters.userFilter),n.querySelectorAll(".member-contrib-card").forEach(m=>{m.addEventListener("click",()=>{let p=m.dataset.username||"";h.filters.userFilter=h.filters.userFilter.toLowerCase()===p.toLowerCase()?"":p,R()})});let o=l("uptpc-tp-branches");o.innerHTML=ne(i.branchInsights,h.filters.branchFilter),o.querySelectorAll(".branch-card-clickable").forEach(m=>{m.addEventListener("click",()=>{let p=m.dataset.branch||"";h.filters.branchFilter=h.filters.branchFilter===p?"":p,R()})});let d=l("uptpc-tp-clear-user");d.classList.toggle("d-none",!h.filters.userFilter),d.textContent=h.filters.userFilter?`Quitar filtro @${h.filters.userFilter}`:"Todos";let c=l("uptpc-tp-clear-branch");c.classList.toggle("d-none",!h.filters.branchFilter),c.textContent=h.filters.branchFilter?`Quitar rama ${h.filters.branchFilter}`:"Todas las ramas",l("uptpc-tp-timeline").innerHTML=oe(i.logs,h.filters)}function Fe(){let e=document.getElementById("uptpc-team-progress-modal");return e||(e=document.createElement("div"),e.id="uptpc-team-progress-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),l("uptpc-tp-clear-user").addEventListener("click",()=>{h.filters.userFilter="",R()}),l("uptpc-tp-clear-branch").addEventListener("click",()=>{h.filters.branchFilter="",R()}),e.querySelectorAll(".tp-type-btn").forEach(a=>{a.addEventListener("click",()=>{e.querySelectorAll(".tp-type-btn").forEach(t=>t.classList.remove("active")),a.classList.add("active"),h.filters.typeFilter=a.dataset.type||"ALL",R()})}),l("uptpc-tp-sync-btn").addEventListener("click",async()=>{let a=h.currentOptions;if(!a)return;let t=l("uptpc-tp-sync-btn");t.disabled=!0;let i=t.innerHTML;t.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Sincronizando...';try{await M("/sync",{method:"POST",body:{olympiadId:a.olympiadId,teamId:a.teamId}}),await Le(a),await a.onAfterSync?.()}catch(n){let o=l("uptpc-tp-error");o.textContent=n instanceof Error?n.message:"Error sincronizando GitHub.",o.classList.remove("d-none")}finally{t.disabled=!1,t.innerHTML=i}}),e)}async function Le(e){let a=new URLSearchParams({olympiadId:String(e.olympiadId),teamId:String(e.teamId)}),t=await M(`/progress?${a.toString()}`);h.payload=t,R()}async function le(e){let a=Fe();h.currentOptions=e,h.payload=null,h.filters={typeFilter:"ALL",userFilter:"",branchFilter:""},a.querySelectorAll(".tp-type-btn").forEach(n=>{n.classList.toggle("active",n.dataset.type==="ALL")}),l("uptpc-tp-title").textContent=`${e.projectName} \u2022 ${e.teamName}`,l("uptpc-tp-subtitle").textContent=`Repositorio UPTPC/${e.githubRepo}`;let t=l("uptpc-tp-repo-link");t.href=e.githubUrl,t.innerHTML=`<i class="bi bi-github me-1"></i>UPTPC/${r(e.githubRepo)}`,l("uptpc-tp-sync-btn").classList.toggle("d-none",e.canSync===!1),l("uptpc-tp-loading").classList.remove("d-none"),l("uptpc-tp-error").classList.add("d-none"),l("uptpc-tp-content").classList.add("d-none"),S(a);try{await Le(e)}catch(n){l("uptpc-tp-loading").classList.add("d-none");let o=l("uptpc-tp-error");o.textContent=n instanceof Error?n.message:"No se pudo cargar el progreso del repositorio.",o.classList.remove("d-none")}}var s={olympiads:[],selectedOlympiadId:null,teams:[],rubrics:[],rubricsOlympiadId:null,oauthEnabled:!1,participant:null,myTeams:[],activeMyTeamId:null,lastProgress:null,timelineTypeFilter:"ALL",timelineUserFilter:"",timelineBranchFilter:"",gitProtocolMode:"https"};function P(){return s.olympiads.find(e=>Number(e.id)===Number(s.selectedOlympiadId))}function z(){if(!s.selectedOlympiadId)return[];let e=Number(s.selectedOlympiadId),a=s.myTeams.filter(n=>Number(n.olympiadId)===e);if(a.length>0)return a;let t=s.participant?.githubUsername?.toLowerCase();if(!t)return[];let i=P();return s.teams.filter(n=>Number(n.olympiadId)===e&&n.members.some(o=>o.github.toLowerCase()===t)).map(n=>({...n,olympiadName:i?.name??"",olympiadCategory:i?.category??"",olympiadStatus:i?.status??"ACTIVE"}))}function me(){return P()?.maxMembers??4}function Ge(){let e=s.participant!==null;l("participant-login-gate").classList.toggle("d-none",e),l("portal-workspace").classList.toggle("d-none",!e),l("hero-olympiad-selector").classList.toggle("d-none",!e),l("oauth-unconfigured-hint").classList.toggle("d-none",e||s.oauthEnabled)}function _e(){if(!s.participant)return;let e=document.querySelector(".member-row");if(!e)return;let a=e.querySelector(".member-name"),t=e.querySelector(".member-github");a&&!a.value.trim()&&(a.value=s.participant.displayName||s.participant.githubUsername),t&&!t.value.trim()&&(t.value=s.participant.githubUsername)}function Ve(){let e=me(),a=l("members-container");l("members-heading").textContent=`Integrantes del Equipo (m\xE1ximo ${e})`;let t=Array.from(a.querySelectorAll(".member-row"));for(;t.length>e;)t.pop()?.remove();t.length===0&&V(),_e(),ce()}function V(e="",a=""){let t=me(),i=l("members-container"),n=i.querySelectorAll(".member-row").length;if(n>=t)return;let o=n+1,d=A.map((m,p)=>`<option value="${r(m)}" ${o===1&&p===0||o>1&&p===1?"selected":""}>${r(m)}</option>`).join(""),c=document.createElement("div");c.className="row g-2 align-items-center member-row",c.innerHTML=`
    <div class="col-md-4">
      <input type="text" class="form-control form-control-sm member-name" placeholder="Nombre del integrante ${o}" value="${r(e)}" maxlength="80">
    </div>
    <div class="col-md-3">
      <div class="input-group input-group-sm">
        <span class="input-group-text">@</span>
        <input type="text" class="form-control member-github" placeholder="usuario-github" value="${r(a)}" maxlength="39">
      </div>
    </div>
    <div class="col-md-3">
      <select class="form-select form-select-sm member-role" aria-label="Rol o tarea">${d}</select>
    </div>
    <div class="col-md-2 text-end">
      ${o>1?'<button type="button" class="btn btn-sm btn-outline-danger btn-remove-member"><i class="bi bi-trash"></i></button>':'<span class="badge bg-warning text-dark">Capit\xE1n</span>'}
    </div>
  `,c.querySelector(".btn-remove-member")?.addEventListener("click",()=>{c.remove(),ce()}),i.appendChild(c),ce()}function ce(){let e=me(),t=l("members-container").querySelectorAll(".member-row").length,i=l("btn-add-member");i.disabled=t>=e}function X(){let e=l("olympiad-select"),a=l("olympiad-status-badge"),t=l("olympiad-meta"),i=l("btn-register-submit"),n=l("no-active-banner"),o=l("tab-btn-register-li"),d=l("olympiad-event-showcase"),c=s.olympiads.some(p=>p.status==="ACTIVE");if(n.classList.toggle("d-none",c),n.classList.toggle("d-flex",!c),o.classList.toggle("d-none",!c),s.olympiads.length===0){e.innerHTML='<option value="">No hay olimpiadas registradas a\xFAn</option>',a.innerHTML="",t.textContent="A\xFAn no existen ediciones activas ni resultados de olimpiadas anteriores.",d.classList.add("d-none"),i.disabled=!0,l("tab-btn-leaderboard").click();return}if(e.innerHTML=s.olympiads.map(p=>`<option value="${p.id}">${r(p.name)} \u2022 ${r(p.category)} (${r(p.status)})</option>`).join(""),!s.selectedOlympiadId||!s.olympiads.some(p=>p.id===s.selectedOlympiadId)){let p=s.myTeams.find(g=>s.olympiads.some(v=>v.id===g.olympiadId&&v.status==="ACTIVE")),u=(p?s.olympiads.find(g=>g.id===p.olympiadId):void 0)??s.olympiads.find(g=>g.status==="ACTIVE")??s.olympiads[0];s.selectedOlympiadId=u?.id??null}s.selectedOlympiadId&&(e.value=String(s.selectedOlympiadId));let m=P();if(m){a.innerHTML=ve(m.status),t.innerHTML=`
      <span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">
        <i class="bi bi-tag-fill me-1"></i>${r(m.category)}
      </span>
      <span class="badge bg-light text-dark border me-1">M\xE1x. ${m.maxMembers} integrantes</span>
      <span class="badge bg-light text-dark border me-1">M\xE1x. ${m.maxReposPerCaptain} repo(s)/capit\xE1n</span>
      Topic: <code>${r(m.githubTopic)}</code>
    `;let p=!!(m.description&&m.description.trim()),u=!!(m.imageUrl&&m.imageUrl.trim());if(d.classList.toggle("d-none",!p&&!u),p||u){let g=l("olympiad-event-image-col"),v=l("olympiad-event-info-col"),f=l("olympiad-event-image"),T=l("olympiad-event-image-trigger"),x=l("olympiad-event-image-zoom-btn"),y=l("olympiad-event-title"),b=l("olympiad-event-category-badge"),w=l("olympiad-event-description");if(y.textContent=m.name,b.innerHTML=`<i class="bi bi-tag-fill me-1"></i>${r(m.category)}`,w.textContent=p?m.description:"Sin descripci\xF3n adicional registrada para este evento.",w.classList.toggle("fst-italic",!p),u&&m.imageUrl){let C=m.imageUrl;f.src=C,f.alt=`Imagen oficial de ${m.name}`,g.classList.remove("d-none"),v.className="col-md-8 col-lg-9";let H=()=>{ge({title:m.name,imageUrl:C,subtitle:m.category})};T.onclick=H,x.onclick=H}else f.removeAttribute("src"),T.onclick=null,x.onclick=null,g.classList.add("d-none"),v.className="col-12"}i.disabled=m.status!=="ACTIVE",Ve(),Q(m)}U(),c||l("tab-btn-leaderboard").click()}function Q(e){let a=document.getElementById("already-registered-panel"),t=document.getElementById("team-register-form"),i=document.getElementById("tab-btn-register"),n=document.getElementById("tab-register-title"),o=document.getElementById("tab-register-subtitle");if(!a||!t)return;let d=z(),c=Math.max(1,e.maxReposPerCaptain||1),m=s.participant?.githubUsername||"",p=d.filter(b=>O(b.members,m));if(d.length===0){a.classList.add("d-none"),a.innerHTML="",delete a.dataset.mountedKey,t.classList.remove("d-none"),i&&(i.innerHTML='<i class="bi bi-rocket-takeoff me-1"></i>Registrar Equipo'),n&&(n.textContent="Inscripci\xF3n Autom\xE1tica en GitHub (UPTPC)"),o&&(o.innerHTML="Al registrar tu equipo, el sistema crea el repositorio en <code>github.com/UPTPC</code> con licencia <strong>GNU GPL v3.0</strong>, el <code>README.md</code> oficial de la olimpiada y env\xEDa las invitaciones con permisos de <code>push</code>.");return}let u=d.find(b=>b.id===s.activeMyTeamId)??d[0],g=O(u.members,m),v=e.status==="ACTIVE"&&c>1&&p.length<c;i&&(i.innerHTML=v?'<i class="bi bi-plus-circle me-1"></i>Equipos / Nuevo Repo':g?'<i class="bi bi-pencil-square me-1"></i>Editar Equipo':'<i class="bi bi-people-fill me-1"></i>Mi Equipo'),n&&(n.textContent=v?`Gestionar Equipos o Crear Nuevo Repositorio (${p.length}/${c})`:g?"Editar Equipo, Integrantes, Roles y Repositorio":"Tu Equipo Inscrito en esta Olimpiada"),o&&(o.textContent=c===1?"Solo se permite 1 equipo/repositorio por integrante en cada olimpiada. Desde aqu\xED puedes revisar el equipo y (si eres Capit\xE1n) editar usuarios, roles, nombre del equipo o repositorio.":`Esta olimpiada permite hasta ${c} repositorio(s) por Capit\xE1n. Puedes editar tus equipos actuales o crear un nuevo repositorio abajo mientras tengas cupo disponible.`),t.classList.toggle("d-none",!v),a.classList.remove("d-none");let f=d.length>1?`<div class="mb-3">
           <label for="inline-team-select" class="form-label small fw-semibold mb-1">Selecciona cu\xE1l de tus equipos/repositorios editar:</label>
           <select id="inline-team-select" class="form-select form-select-sm js-active-team-select">
             ${d.map(b=>`<option value="${b.id}" ${b.id===u.id?"selected":""}>${r(b.teamName)} \u2014 UPTPC/${r(b.githubRepo)}</option>`).join("")}
           </select>
         </div>`:"",T=`${u.id}:${g?"cap":"mem"}:${v?1:0}:${c}:${p.length}:${d.length}:${u.teamName}:${u.githubRepo}:${u.projectName}:${u.members.map(b=>`${b.github}:${b.role||""}:${b.isCaptain?1:0}`).join(",")}`;if(a.dataset.mountedKey===T)return;a.dataset.mountedKey=T;let x=v?`<div class="mt-2 small fw-semibold text-success">
         <i class="bi bi-plus-circle-fill me-1"></i>Cupo como Capit\xE1n: ${p.length} de ${c} repositorio(s). Puedes registrar otro proyecto en el formulario de abajo.
       </div>`:"";if(g){a.innerHTML=`
      ${f}
      <div class="alert alert-info small py-2 mb-3">
        <i class="bi bi-star-fill text-warning me-1"></i>
        <strong>Modo Capit\xE1n activo:</strong> Editando <code>UPTPC/${r(u.githubRepo)}</code> (${p.length}/${c} repositorio(s) como capit\xE1n).
        ${x}
      </div>
      <div id="inline-team-editor-host"></div>
      ${v?'<hr class="my-4"><h3 class="h6 fw-bold mb-2" style="color: var(--uptpc-blue);"><i class="bi bi-git me-1"></i>Crear Nuevo Repositorio Adicional</h3>':""}`;let b=a.querySelector("#inline-team-editor-host");ie(b,{team:u,maxMembers:e.maxMembers,idPrefix:"tm-inline",onSaved:async()=>{await F(),await I()}});return}let y=u.members.map(b=>{let w=b.isCaptain?' <span class="badge bg-warning text-dark">Capit\xE1n</span>':"",C=b.role?` <span class="text-muted">(${r(b.role)})</span>`:"";return`<li><strong>${r(b.name)}</strong> <code>@${r(b.github)}</code>${w}${C}</li>`}).join("");a.innerHTML=`
    ${f}
    <div class="alert alert-info mb-0">
      <div class="fw-bold mb-1">
        <i class="bi bi-check-circle-fill me-1"></i>Ya est\xE1s inscrito en esta olimpiada (${d.length}/${c} permitido)
      </div>
      <div class="small mb-2">
        <strong>Proyecto:</strong> ${r(u.projectName)} &bull;
        <strong>Equipo:</strong> ${r(u.teamName)} &bull;
        <strong>Repositorio:</strong> <a href="${r(u.githubUrl)}" target="_blank" rel="noopener">UPTPC/${r(u.githubRepo)}</a>
      </div>
      <ul class="small mb-1 ps-3">${y}</ul>
      <div class="small text-muted mt-2">Solo el Capit\xE1n del equipo o un <code>SUPER_ADMIN</code> puede editar integrantes, roles, nombre del equipo o repositorio.</div>
      ${x}
    </div>
    ${v?'<hr class="my-4"><h3 class="h6 fw-bold mb-2" style="color: var(--uptpc-blue);"><i class="bi bi-git me-1"></i>Crear Nuevo Repositorio como Capit\xE1n</h3>':""}`}function Pe(){let e=z(),a=l("progress-team-filter"),t=l("progress-my-team-label"),i=l("progress-no-team-banner"),n=l("progress-my-team-detail");if(e.length===0){s.activeMyTeamId=null,a.innerHTML="",a.classList.add("d-none"),t.textContent="No perteneces a ning\xFAn equipo registrado en esta olimpiada.",i.classList.remove("d-none"),n.classList.add("d-none");return}i.classList.add("d-none"),n.classList.remove("d-none"),(!s.activeMyTeamId||!e.some(d=>d.id===s.activeMyTeamId))&&(s.activeMyTeamId=e[0].id),a.innerHTML=e.map(d=>`<option value="${d.id}">${r(d.teamName)} \u2014 ${r(d.projectName)}</option>`).join(""),a.value=String(s.activeMyTeamId),a.classList.toggle("d-none",e.length<=1);let o=e.find(d=>d.id===s.activeMyTeamId)??e[0];t.innerHTML=`Equipo: <strong>${r(o.teamName)}</strong> (${r(o.projectName)}) \u2022 <a href="${r(o.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">UPTPC/${r(o.githubRepo)}</a>`}async function de(e,a,t=!1){s.selectedOlympiadId!==e&&s.olympiads.some(i=>i.id===e)&&(s.selectedOlympiadId=e,X(),await Promise.all([W(),q()])),s.activeMyTeamId=a,s.timelineUserFilter="",s.timelineBranchFilter="",t?(await M("/sync",{method:"POST",body:{olympiadId:e,teamId:a}}),await F(),await Promise.all([W(),q()])):s.rubricsOlympiadId!==s.selectedOlympiadId&&await q(),Pe(),l("tab-btn-progress").click(),await K()}async function Xe(e,a){let t=e.innerHTML;try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(a);else{let i=document.createElement("textarea");i.value=a,i.style.position="fixed",i.style.opacity="0",document.body.appendChild(i),i.select(),document.execCommand("copy"),i.remove()}e.innerHTML='<i class="bi bi-check2-circle me-1"></i>\xA1Copiado!',e.disabled=!0,window.setTimeout(()=>{e.innerHTML=t,e.disabled=!1},1600)}catch{L("portal-alert","No se pudo copiar autom\xE1ticamente; selecciona el comando y copia con Ctrl+C.","warning")}}function j(e){return`
    <div class="p-3 rounded border">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
        <div class="fw-bold small">
          <span class="badge bg-primary me-1">Paso ${e.stepNumber}</span>${r(e.title)}
        </div>
        <button type="button" class="btn btn-xs btn-outline-uptpc js-copy-text" data-copy-text="${r(e.commands)}">
          <i class="bi bi-clipboard me-1"></i>Copiar
        </button>
      </div>
      <div class="small text-muted mb-2">${e.hint}</div>
      <div class="code-snippet mb-0">${r(e.commands)}</div>
    </div>`}function U(){let e=document.getElementById("portal-repo-spotlight"),a=document.getElementById("portal-repo-spotlight-body"),t=document.getElementById("git-guide-personalized-box"),i=document.getElementById("git-mode-https"),n=document.getElementById("git-mode-ssh");if(i?.classList.toggle("active",s.gitProtocolMode==="https"),n?.classList.toggle("active",s.gitProtocolMode==="ssh"),!s.participant){e?.classList.add("d-none"),a&&(a.innerHTML=""),t&&(t.innerHTML="");return}let o=P(),d=z(),c=d.find(b=>b.id===s.activeMyTeamId)??d[0]??null,m=c?null:s.myTeams[0]??null,p=s.participant.githubUsername,u=Math.max(1,o?.maxReposPerCaptain??1),g=d.filter(b=>O(b.members,p)).length,v=!!(o&&o.status==="ACTIVE")&&u>1&&g<u,f=s.participant.displayName||p,T=c?.members.find(b=>b.github.toLowerCase()===p.toLowerCase()),x=T?.isCaptain?"Capit\xE1n del Equipo":T?.role||"Integrante",y=be({repoSlug:c?.githubRepo,repoUrl:c?.githubUrl,githubUsername:p,displayName:f,protocol:s.gitProtocolMode});if(e&&a&&(e.classList.remove("d-none"),c?a.innerHTML=`
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span class="badge bg-success-subtle border border-success-subtle">
                <i class="bi bi-git me-1"></i>TU REPOSITORIO DE TRABAJO
              </span>
              <span class="badge bg-primary-subtle border border-primary-subtle">
                <i class="bi bi-person-badge me-1"></i>@${r(p)} &bull; ${r(x)}
              </span>
              ${u>1?`<span class="badge bg-info-subtle border border-info-subtle">Repos capit\xE1n: ${g}/${u}</span>`:""}
            </div>
            ${d.length>1?`<div class="mb-2" style="max-width: 360px;">
                     <select class="form-select form-select-sm js-active-team-select" aria-label="Seleccionar repositorio activo">
                       ${d.map(b=>`<option value="${b.id}" ${b.id===c.id?"selected":""}>${r(b.teamName)} \u2014 UPTPC/${r(b.githubRepo)}</option>`).join("")}
                     </select>
                   </div>`:""}
            <h2 class="h4 fw-bold mb-1 text-break">
              <a href="${r(y.repoUrl)}" target="_blank" rel="noopener" class="text-decoration-none text-neon-cyan">
                <i class="bi bi-github me-2"></i>UPTPC/${r(y.repoSlug)}
              </a>
            </h2>
            <div class="small text-muted">
              Proyecto: <strong class="text-dark">${r(c.projectName)}</strong> &bull;
              Equipo: <strong class="text-dark">${r(c.teamName)}</strong>
              ${o?` &bull; ${r(o.name)}`:""}
            </div>
            <div class="small mt-2">
              <span class="text-muted">Direcci\xF3n Git (${s.gitProtocolMode.toUpperCase()}):</span>
              <code class="ms-1 text-break">${r(y.cloneUrl)}</code>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2 align-items-center">
            <a href="${r(y.invitationsUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-olimpiadas-cta">
              <i class="bi bi-envelope-check me-1"></i>1. Aceptar Invitaci\xF3n
            </a>
            <a href="${r(y.repoUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-uptpc">
              <i class="bi bi-box-arrow-up-right me-1"></i>Abrir Repositorio
            </a>
            <button type="button" class="btn btn-sm btn-outline-uptpc js-copy-text" data-copy-text="${r(y.cloneUrl)}">
              <i class="bi bi-clipboard me-1"></i>Copiar URL ${s.gitProtocolMode.toUpperCase()}
            </button>
            <button type="button" class="btn btn-sm btn-outline-uptpc js-goto-git-guide">
              <i class="bi bi-terminal me-1"></i>Ver Comandos Git
            </button>
            ${v?`<button type="button" class="btn btn-sm btn-outline-uptpc js-goto-register-tab">
                     <i class="bi bi-plus-circle me-1"></i>Crear otro repo (${g}/${u})
                   </button>`:""}
          </div>
        </div>`:m?a.innerHTML=`
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span class="badge bg-warning-subtle border border-warning-subtle mb-2">
              <i class="bi bi-arrow-left-right me-1"></i>EQUIPO EN OTRA OLIMPIADA
            </span>
            <div class="fw-bold">
              @${r(p)}, a\xFAn no tienes repositorio en ${o?`"${r(o.name)}"`:"esta olimpiada"}.
            </div>
            <div class="small text-muted mt-1">
              Tu repositorio activo est\xE1 en <strong>${r(m.olympiadName)}</strong>:
              <a href="${r(m.githubUrl)}" target="_blank" rel="noopener" class="fw-semibold text-decoration-none">
                UPTPC/${r(m.githubRepo)}
              </a>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-sm btn-uptpc js-switch-olympiad" data-switch-olympiad="${m.olympiadId}">
              <i class="bi bi-award me-1"></i>Cambiar a ${r(m.olympiadName)}
            </button>
            ${o?.status==="ACTIVE"?'<button type="button" class="btn btn-sm btn-outline-uptpc js-goto-register-tab"><i class="bi bi-rocket-takeoff me-1"></i>Registrar aqu\xED</button>':""}
          </div>
        </div>`:a.innerHTML=`
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span class="badge bg-primary-subtle border border-primary-subtle mb-2">
              <i class="bi bi-compass me-1"></i>PRIMER PASO PARA PARTICIPAR
            </span>
            <div class="fw-bold">
              \xA1Hola @${r(p)}! A\xFAn no tienes un repositorio asignado para trabajar.
            </div>
            <div class="small text-muted mt-1">
              Para crear tu repositorio oficial en <code>UPTPC/</code>, registra tu equipo o p\xEDdele al <strong>Capit\xE1n</strong> de tu grupo que agregue tu usuario <code>@${r(p)}</code>.
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            ${o?.status==="ACTIVE"?'<button type="button" class="btn btn-sm btn-uptpc js-goto-register-tab"><i class="bi bi-rocket-takeoff me-1"></i>Registrar Mi Equipo</button>':""}
            <button type="button" class="btn btn-sm btn-outline-uptpc js-goto-git-guide">
              <i class="bi bi-terminal me-1"></i>Ver Gu\xEDa Git
            </button>
          </div>
        </div>`),t){let b=y.hasRepo?`
        <div class="p-3 rounded border mb-3" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div class="small">
              <div class="fw-bold text-neon-cyan">
                <i class="bi bi-person-check-fill me-1"></i>Comandos listos para @${r(p)}
              </div>
              <div class="mt-1">
                Repositorio destino:
                <a href="${r(y.repoUrl)}" target="_blank" rel="noopener" class="fw-bold text-decoration-none">
                  UPTPC/${r(y.repoSlug)}
                </a>
              </div>
            </div>
            <div class="d-flex flex-wrap gap-1">
              <button type="button" class="btn btn-xs btn-uptpc js-copy-text" data-copy-text="${r(y.fullScript)}">
                <i class="bi bi-clipboard-check me-1"></i>Copiar todos los pasos
              </button>
            </div>
          </div>
        </div>`:`
        <div class="alert alert-warning small mb-3">
          <div class="fw-bold mb-1">
            <i class="bi bi-exclamation-triangle-fill me-1"></i>A\xFAn no tienes repositorio en esta olimpiada (@${r(p)})
          </div>
          <div>
            Los ejemplos debajo usan <code>&lt;tu-repo&gt;</code>. Registra tu equipo (o \xFAnete con tu Capit\xE1n) y esta gu\xEDa se actualizar\xE1 autom\xE1ticamente con el enlace real de tu proyecto.
          </div>
          ${m?`<button type="button" class="btn btn-xs btn-uptpc mt-2 js-switch-olympiad" data-switch-olympiad="${m.olympiadId}"><i class="bi bi-award me-1"></i>Usar mi repo de ${r(m.olympiadName)} (UPTPC/${r(m.githubRepo)})</button>`:""}
        </div>`,w=`
      <div class="p-3 rounded border" style="border-color: var(--uptpc-blue-border) !important;">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
          <div class="fw-bold small">
            <span class="badge bg-primary me-1">Paso 1</span>Acepta tu invitaci\xF3n en GitHub (Obligatorio)
          </div>
          <a href="${r(y.invitationsUrl)}" target="_blank" rel="noopener" class="btn btn-xs btn-olimpiadas-cta">
            <i class="bi bi-envelope-check me-1"></i>Abrir Invitaciones
          </a>
        </div>
        <div class="small text-muted">
          Antes de hacer <code>git push</code>, entra a
          <a href="${r(y.invitationsUrl)}" target="_blank" rel="noopener" class="text-break">${r(y.invitationsUrl)}</a>
          y pulsa <strong>Accept invitation</strong>. Sin esto, GitHub bloquear\xE1 tus subidas.
        </div>
      </div>`;t.innerHTML=`
      ${b}
      <div class="d-flex flex-column gap-2 mb-3">
        ${w}
        ${j({stepNumber:2,title:"Configura tu usuario (solo la primera vez en esa PC)",hint:`Si usas el correo de tu cuenta GitHub (o <code>${r(y.gitUserEmailHint)}</code>), tus commits contar\xE1n para <strong>@${r(p)}</strong> en la Tabla de Avances.`,commands:y.firstTimeConfigCommands})}
        ${j({stepNumber:3,title:`Descarga (clona) tu repositorio en tu PC (${s.gitProtocolMode.toUpperCase()})`,hint:s.gitProtocolMode==="https"?"Si Git te pide contrase\xF1a por HTTPS, pega tu <strong>Personal Access Token (PAT)</strong> de GitHub o inicia sesi\xF3n en VS Code.":"Usa este comando si ya agregaste tu llave p\xFAblica SSH en tu cuenta de GitHub.",commands:y.cloneCommands})}
        ${j({stepNumber:4,title:"Crea tu rama de trabajo (opcional: avance o produccion)",hint:"Trabajar en <code>avance</code> evita da\xF1ar <code>main</code> mientras pruebas cambios.",commands:y.workBranchCommands})}
        ${j({stepNumber:5,title:"Guarda tus cambios y s\xFAbelos a GitHub",hint:"Ejecuta estos comandos cada vez que completes una mejora.",commands:y.saveAndPushCommands})}
        ${j({stepNumber:6,title:"Entrega final en la rama oficial main (la \xFAnica que se eval\xFAa)",hint:"Antes del cierre, fusiona tu trabajo en <code>main</code> y s\xFAbelo.",commands:y.deliverMainCommands})}
      </div>
      <div class="alert alert-light border small mb-0">
        <i class="bi bi-info-circle me-1 text-primary"></i>
        Despu\xE9s de hacer <code>git push</code>, entra a <strong>Tabla de Avances</strong> y presiona <strong>Sincronizar desde GitHub</strong> para ver tus commits en Turso.
      </div>`}}function pe(){Ge();let e=P();if(e&&Q(e),U(),!s.participant)return;let a=l("participant-avatar");s.participant.avatarUrl?(a.src=s.participant.avatarUrl,a.classList.remove("d-none")):a.classList.add("d-none"),l("participant-identity").textContent=`${s.participant.displayName} (@${s.participant.githubUsername})`,l("participant-auth-mode").textContent=s.participant.authMode==="github_oauth"?"Conectado con GitHub \u2022 Acceso habilitado a inscripci\xF3n, l\xEDnea de tiempo y clasificaci\xF3n":"Sesi\xF3n verificada \u2022 Acceso habilitado a avances de tu repositorio";let t=l("my-teams-list");if(s.myTeams.length===0){t.innerHTML=`
      <div class="col-12 small text-muted">
        Tu usuario <code>@${r(s.participant.githubUsername)}</code> a\xFAn no pertenece a un equipo inscrito. Completa el formulario de <strong>Registrar Equipo</strong> abajo para crear tu repositorio en <code>UPTPC/</code>.
      </div>`;return}t.innerHTML=s.myTeams.map(i=>{let n=O(i.members,s.participant?.githubUsername||""),o=n?'<span class="badge bg-warning text-dark ms-1"><i class="bi bi-star-fill me-1"></i>Capit\xE1n</span>':"",d=n?`<button type="button" class="btn btn-sm btn-outline-uptpc btn-manage-team-members" data-olympiad-id="${i.olympiadId}" data-team-id="${i.id}">
             <i class="bi bi-people-fill me-1"></i>Gestionar Equipo
           </button>`:"";return`
    <div class="col-md-6">
      <div class="p-2 rounded border d-flex flex-wrap justify-content-between align-items-center gap-2" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
        <div class="small">
          <div class="fw-bold" style="color: var(--uptpc-blue);">${r(i.projectName)} <span class="text-muted fw-normal">(${r(i.teamName)})</span>${o}</div>
          <div class="text-muted">${r(i.olympiadName)} \u2022 ${r(i.olympiadCategory)}</div>
          <div class="mt-1 d-flex flex-wrap align-items-center gap-1">
            <a href="${r(i.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold me-1">
              <i class="bi bi-github me-1"></i>UPTPC/${r(i.githubRepo)}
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
    </div>`}).join(""),t.querySelectorAll(".btn-view-my-progress").forEach(i=>{i.addEventListener("click",()=>{let n=i,o=Number(n.dataset.olympiadId),d=Number(n.dataset.teamId);o&&d&&de(o,d,!1)})}),t.querySelectorAll(".btn-manage-team-members").forEach(i=>{i.addEventListener("click",()=>{let o=Number(i.dataset.teamId),d=s.myTeams.find(m=>m.id===o);if(!d)return;let c=s.olympiads.find(m=>m.id===d.olympiadId);we({team:d,maxMembers:c?.maxMembers??4,onSaved:async()=>{await F(),await I()}})})})}async function F(){let e=await M("/my-teams");s.participant=e.participant,s.myTeams=e.teams,pe()}async function Ae(){let e=await M("/auth/github/status");s.oauthEnabled=e.oauthEnabled,s.participant=e.participant,s.participant?await F():pe()}function Ce(){let e=xe(s.rubrics),a=s.rubrics.length,t=`${a} ${a===1?"criterio":"criterios"} \u2022 Total: ${e} pts`,i=document.getElementById("portal-register-rubrics-badge"),n=document.getElementById("portal-register-rubrics-list");i&&(i.textContent=`Total: ${e} pts`),n&&(n.innerHTML=Ee(s.rubrics));let o=document.getElementById("portal-rules-rubrics-badge"),d=document.getElementById("portal-rules-rubrics-container");o&&(o.textContent=t),d&&(d.innerHTML=ae(s.rubrics));let c=document.getElementById("portal-leaderboard-rubrics-badge"),m=document.getElementById("portal-leaderboard-rubrics-container");c&&(c.textContent=t),m&&(m.innerHTML=ae(s.rubrics))}async function q(){if(!s.selectedOlympiadId){s.rubrics=[],s.rubricsOlympiadId=null,Ce();return}let e=s.selectedOlympiadId,a=await M(`/rubrics?olympiadId=${e}`);s.rubrics=a.rubrics,s.rubricsOlympiadId=e,Ce()}async function W(){let e=l("leaderboard-body");if(!s.selectedOlympiadId){s.teams=[],e.innerHTML=te([]);return}let a=await M(`/teams?olympiadId=${s.selectedOlympiadId}`);s.teams=a.teams;let t=new Set(s.myTeams.map(i=>i.id));e.innerHTML=te(s.teams,{inspectableTeamIds:t,highlightTeamIds:t,olympiadStatus:P()?.status}),Te(e,s.teams,i=>{!s.selectedOlympiadId||!t.has(i.id)||le({olympiadId:s.selectedOlympiadId,teamId:i.id,projectName:i.projectName,teamName:i.teamName,githubRepo:i.githubRepo,githubUrl:i.githubUrl,canSync:!0,onAfterSync:()=>I()})})}function Se(){let e=l("progress-timeline-container"),a=s.lastProgress;if(!a){e.innerHTML="";return}e.innerHTML=oe(a.logs,{typeFilter:s.timelineTypeFilter,userFilter:s.timelineUserFilter,branchFilter:s.timelineBranchFilter})}function We(e){let a=l("progress-all-teams-summary-body");if(e.length===0){a.innerHTML=`
      <tr>
        <td colspan="6" class="text-center text-muted py-3 small">
          A\xFAn no hay grupos registrados en esta olimpiada.
        </td>
      </tr>`;return}let t=new Set(s.myTeams.map(i=>i.id));a.innerHTML=e.map(i=>{let n=t.has(i.teamId),o=n?'<span class="badge bg-primary ms-1" style="font-size: 0.68rem;">Tu equipo</span>':"",d=n?` <button type="button" class="btn btn-xs btn-outline-uptpc ms-1 js-summary-open-modal" data-team-id="${i.teamId}">
              <i class="bi bi-diagram-3 me-1"></i>Modal
            </button>`:"";return`
        <tr class="${n?"table-primary uptpc-my-team-row":""}">
          <td>
            <div class="fw-bold text-break" style="font-size: 0.86rem;">${r(i.teamName)}${o}${d}</div>
            <div class="text-muted text-break" style="font-size: 0.76rem;">
              ${r(i.projectName)} \u2022
              <a href="${r(i.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">
                UPTPC/${r(i.githubRepo)}
              </a>
            </div>
          </td>
          <td class="text-center"><span class="badge bg-primary-subtle text-primary" style="font-size: 0.78rem;">${i.totalCommits}</span></td>
          <td class="text-center"><span class="badge bg-success-subtle text-success" style="font-size: 0.78rem;">${i.totalMerges}</span></td>
          <td class="text-center"><span class="badge bg-info-subtle text-info-emphasis" style="font-size: 0.78rem;">${i.activeBranches}</span></td>
          <td class="text-center"><span class="badge bg-danger-subtle text-danger" style="font-size: 0.78rem;">${i.deletedBranches}</span></td>
          <td class="text-break">${i.mostActiveBranch?`<code style="font-size: 0.76rem;">\u2B50 ${r(i.mostActiveBranch)}</code>`:'<span class="text-muted small">\u2014</span>'}</td>
        </tr>`}).join(""),a.querySelectorAll(".js-summary-open-modal").forEach(i=>{i.addEventListener("click",()=>{let n=Number(i.dataset.teamId),o=e.find(d=>d.teamId===n);!o||!s.selectedOlympiadId||!t.has(n)||le({olympiadId:s.selectedOlympiadId,teamId:o.teamId,projectName:o.projectName,teamName:o.teamName,githubRepo:o.githubRepo,githubUrl:o.githubUrl,canSync:!0,onAfterSync:()=>I()})})})}function D(e,a){if(s.lastProgress=e,We(e.teamSummaries),!a)return;l("progress-kpis").innerHTML=se(e.totals);let t=l("progress-members-cards");l("btn-clear-user-filter").classList.toggle("d-none",!s.timelineUserFilter),t.innerHTML=re(e.userSummaries,s.timelineUserFilter),t.querySelectorAll(".member-contrib-card").forEach(d=>{d.addEventListener("click",()=>{let c=d.dataset.username||"";s.timelineUserFilter=s.timelineUserFilter.toLowerCase()===c.toLowerCase()?"":c,D(e,!0)})});let n=l("progress-branches-cards");l("btn-clear-branch-filter").classList.toggle("d-none",!s.timelineBranchFilter),n.innerHTML=ne(e.branchInsights,s.timelineBranchFilter),n.querySelectorAll(".branch-card-clickable").forEach(d=>{d.addEventListener("click",()=>{let c=d.dataset.branch||"";s.timelineBranchFilter=s.timelineBranchFilter===c?"":c,D(e,!0)})}),Se()}async function K(){if(!s.selectedOlympiadId)return;Pe();let e=s.activeMyTeamId,a=new URLSearchParams({olympiadId:String(s.selectedOlympiadId)});e&&a.set("teamId",String(e));let t=await M(`/progress?${a.toString()}`);D(t,!!e)}async function Ke(e){if(e.preventDefault(),!s.selectedOlympiadId){L("portal-alert","Debes seleccionar una olimpiada activa.","warning");return}let a=l("reg-project-name").value.trim(),t=l("reg-team-name").value.trim(),i=l("reg-description").value.trim(),n=[];document.querySelectorAll(".member-row").forEach((c,m)=>{let p=c.querySelector(".member-name").value.trim(),u=c.querySelector(".member-github").value.trim().replace(/^@+/,""),g=c.querySelector(".member-role")?.value.trim()||"";p&&u&&n.push({name:p,github:u,...g?{role:g}:{},...m===0?{isCaptain:!0}:{}})});let o=l("btn-register-submit"),d=l("register-loading");o.disabled=!0,d.classList.remove("d-none");try{let c=await M("/teams/register",{method:"POST",body:{olympiadId:s.selectedOlympiadId,projectName:a,teamName:t,description:i,members:n}}),m=c.collaborators.map(u=>{let g=u.status==="invited"||u.status==="already_collaborator"?"bg-success":"bg-warning text-dark",v=u.status==="invited"?"Invitaci\xF3n enviada":u.status==="already_collaborator"?"Colaborador activo":u.detail||u.status;return`<li><code>@${r(u.username)}</code> \u2014 <span class="badge ${g}">${r(v)}</span></li>`}).join(""),p=l("register-result");p.classList.remove("d-none"),p.innerHTML=`
      <div class="alert alert-success border-success-subtle">
        <h3 class="h6 fw-bold mb-2"><i class="bi bi-check-circle-fill me-1"></i>\xA1Equipo registrado y repositorio creado en UPTPC!</h3>
        <p class="small mb-2">
          Repositorio oficial:
          <a href="${r(c.team.githubUrl)}" target="_blank" rel="noopener" class="fw-bold">${r(c.team.githubUrl)}</a>
        </p>
        <p class="small mb-2">
          <strong>Paso obligatorio para cada integrante:</strong> aceptar la invitaci\xF3n en
          <a href="${r(c.invitationsUrl)}" target="_blank" rel="noopener" class="fw-bold">${r(c.invitationsUrl)}</a>
        </p>
        <ul class="small mb-3">${m}</ul>
        <div class="code-snippet mb-0">git clone ${r(c.team.githubUrl)}.git
cd ${r(c.team.githubRepo)}
git checkout -b avance
git push -u origin avance</div>
      </div>
    `,l("team-register-form").reset(),s.activeMyTeamId=c.team.id,await Ae(),await I(),Z({title:"\xA1Equipo Registrado en UPTPC!",message:`Repositorio creado y vinculado a tu sesi\xF3n de GitHub. Ya puedes ver la l\xEDnea de tiempo y avances de "${c.team.teamName}".`,variant:"success",details:[{label:"Proyecto",value:c.team.projectName},{label:"Equipo",value:c.team.teamName},{label:"Repositorio",value:`UPTPC/${c.team.githubRepo}`}]},"portal-alert")}catch(c){Z({title:"No se pudo registrar el equipo",message:c instanceof Error?c.message:"Error registrando equipo.",variant:"danger"},"portal-alert")}finally{o.disabled=P()?.status!=="ACTIVE",d.classList.add("d-none")}}async function I(){await Promise.all([W(),q()]);let e=P();e&&Q(e),U(),await K()}async function Qe(){$e("portal"),V(),V(),l("btn-add-member").addEventListener("click",()=>V()),l("team-register-form").addEventListener("submit",t=>void Ke(t)),l("olympiad-select").addEventListener("change",t=>{let i=Number(t.target.value);s.selectedOlympiadId=i||null,s.activeMyTeamId=null,s.timelineUserFilter="",s.timelineBranchFilter="",X(),I()}),l("progress-team-filter").addEventListener("change",t=>{s.activeMyTeamId=Number(t.target.value)||null,s.timelineUserFilter="",s.timelineBranchFilter="",K()}),l("btn-clear-user-filter").addEventListener("click",()=>{s.timelineUserFilter="",s.lastProgress&&D(s.lastProgress,!!s.activeMyTeamId)}),l("btn-clear-branch-filter").addEventListener("click",()=>{s.timelineBranchFilter="",s.lastProgress&&D(s.lastProgress,!!s.activeMyTeamId)}),document.querySelectorAll(".timeline-type-btn").forEach(t=>{t.addEventListener("click",()=>{document.querySelectorAll(".timeline-type-btn").forEach(i=>i.classList.remove("active")),t.classList.add("active"),s.timelineTypeFilter=t.dataset.type||"ALL",Se()})}),l("btn-participant-logout").addEventListener("click",async()=>{await M("/auth/github/logout",{method:"POST"}),s.participant=null,s.myTeams=[],s.activeMyTeamId=null,s.rubrics=[],s.rubricsOlympiadId=null,pe()}),l("btn-sync-my-teams").addEventListener("click",async()=>{let i=z()[0]??s.myTeams[0];if(!i)return;let n=l("btn-sync-my-teams");n.disabled=!0;try{await de(i.olympiadId,i.id,!0),L("portal-alert","Commits, merges y ramas sincronizados desde GitHub hacia Turso.","success")}catch(o){L("portal-alert",o instanceof Error?o.message:"Error sincronizando avances.","danger")}finally{n.disabled=!1}}),l("btn-refresh-leaderboard").addEventListener("click",()=>void Promise.all([W(),q()])),document.querySelectorAll(".js-goto-rules-rubrics").forEach(t=>{t.addEventListener("click",()=>{l("tab-btn-rules").click(),window.setTimeout(()=>{document.getElementById("portal-rules-rubrics-card")?.scrollIntoView({behavior:"smooth",block:"start"})},150)})}),l("git-mode-https").addEventListener("click",()=>{s.gitProtocolMode="https",U()}),l("git-mode-ssh").addEventListener("click",()=>{s.gitProtocolMode="ssh",U()}),document.addEventListener("click",t=>{let i=t.target;if(!i)return;let n=i.closest(".js-copy-text");if(n){let d=n.dataset.copyText??"";d&&Xe(n,d);return}if(i.closest(".js-goto-git-guide")){l("tab-btn-rules").click(),window.setTimeout(()=>{document.getElementById("portal-git-guide-card")?.scrollIntoView({behavior:"smooth",block:"start"})},150);return}if(i.closest(".js-goto-register-tab")){l("tab-btn-register").click(),window.setTimeout(()=>{document.getElementById("tab-register")?.scrollIntoView({behavior:"smooth",block:"start"})},150);return}let o=i.closest(".js-switch-olympiad");if(o){let d=Number(o.dataset.switchOlympiad);d&&s.olympiads.some(c=>c.id===d)&&(s.selectedOlympiadId=d,s.activeMyTeamId=null,s.timelineUserFilter="",s.timelineBranchFilter="",X(),I())}}),document.addEventListener("change",t=>{let n=t.target?.closest(".js-active-team-select");if(!n)return;let o=Number(n.value);if(!o)return;s.activeMyTeamId=o,s.timelineUserFilter="",s.timelineBranchFilter="";let d=P();d&&Q(d),U(),K()}),document.querySelectorAll(".js-open-git-pdf-modal").forEach(t=>{t.addEventListener("click",()=>{ye({title:"Hoja de Referencia para GitHub Git (v1.1.1)",subtitle:"Gu\xEDa r\xE1pida oficial de comandos Git \u2022 2 p\xE1ginas",viewUrl:"/olimpiadas/api/resources/git-cheatsheet#view=FitH",downloadUrl:"/olimpiadas/api/resources/git-cheatsheet?download=1",downloadFileName:"Hoja-de-Referencia-GitHub-Git.pdf"})})}),l("btn-sync-progress").addEventListener("click",async()=>{if(!s.selectedOlympiadId)return;let t=l("btn-sync-progress");t.disabled=!0;try{let i=await M("/sync",{method:"POST",body:{olympiadId:s.selectedOlympiadId}});await I(),s.participant&&await F(),L("portal-alert",`Sincronizaci\xF3n completada: ${i.syncedTeams} equipo(s), ${i.newLogs} nuevo(s) evento(s) guardados en Turso.`,i.errors.length>0?"warning":"success")}catch(i){L("portal-alert",i instanceof Error?i.message:"Error sincronizando GitHub.","danger")}finally{t.disabled=!1}});let a=new URLSearchParams(window.location.search).get("oauth");a==="unconfigured"?L("portal-alert","Falta configurar GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET en Vercel para el inicio de sesi\xF3n OAuth con GitHub.","warning"):a==="error"&&L("portal-alert","No se pudo completar el inicio de sesi\xF3n con GitHub. Intenta nuevamente.","danger");try{if(await Ae(),!s.participant)return;let t=await M("/olympiads");if(s.olympiads=t.olympiads,X(),a==="ok"&&s.myTeams.length>0){let i=z()[0]??s.myTeams[0];await de(i.olympiadId,i.id,!0),L("portal-alert",`\xA1Bienvenido @${s.participant.githubUsername}! Mostrando la l\xEDnea de tiempo y avances de "${i.teamName}".`,"success")}else await I()}catch(t){L("portal-alert",t instanceof Error?t.message:"No se pudieron cargar las olimpiadas.","danger")}}Qe();
//# sourceMappingURL=portal.js.map
