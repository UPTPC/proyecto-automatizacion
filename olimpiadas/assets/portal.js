var Ue=Object.defineProperty;var Be=(e,a,t)=>a in e?Ue(e,a,{enumerable:!0,configurable:!0,writable:!0,value:t}):e[a]=t;var be=(e,a,t)=>Be(e,typeof a!="symbol"?a+"":a,t);var Y="UPTPC";var S=["Capit\xE1n / L\xEDder T\xE9cnico","Programador Full-Stack","Programador Backend","Programador Frontend","Dise\xF1ador UI/UX","Fusionador (Integrador Git / Merges)","Verificador / QA (Pruebas)","Remaster / Refactorizador","Arquitecto de Software","Base de Datos / DevOps","Documentador / Presentaci\xF3n","Seguridad / Auditor"],Ne=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],it=Ne[0];function Oe(e){return!Array.isArray(e)||e.length===0?null:e.find(a=>a.isCaptain)??e[0]??null}function j(e,a){let t=Oe(e);return!t||!a?!1:t.github.toLowerCase()===a.trim().replace(/^@+/,"").toLowerCase()}function k(e){if(!e)return"Sin registro";let a=e.includes("T")?e:`${e.replace(" ","T")}Z`,t=new Date(a);return Number.isNaN(t.getTime())?e:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(t)}function ge(e){let a=(e.repoSlug??"").trim().replace(/^UPTPC\//i,""),t=a.length>0,i=t?a:"<tu-repo>",r=t?(e.repoUrl||`https://github.com/${Y}/${i}`).replace(/\/+$/,""):`https://github.com/${Y}/<tu-repo>`,o=`${r}/invitations`,d=`${r}.git`,l=`git@github.com:${Y}/${i}.git`,m=e.protocol==="ssh"?"ssh":"https",u=m==="ssh"?l:d,p=(e.githubUsername??"").trim().replace(/^@+/,""),y=((e.displayName??"").trim()||p||"Tu Nombre").replace(/["`$\\]/g,"").trim()||p||"Tu Nombre",v=p?`${p}@users.noreply.github.com`:"<tu-usuario>@users.noreply.github.com",x=p?` (${p})`:"",T=[`git config --global user.name "${y}"`,`git config --global user.email "${v}"`].join(`
`),M=[`git clone ${u}`,`cd ${i}`].join(`
`),b=["git checkout -b avance","git push -u origin avance"].join(`
`),f=["git pull origin main","git add .",`git commit -m "feat: describir avance realizado${x}"`,"git push"].join(`
`),L=["git checkout main","git pull origin main","git merge avance","git push origin main"].join(`
`),R=[`# 1. Aceptar invitaci\xF3n primero en: ${o}`,"# 2. Configurar Git (solo la primera vez en tu PC)",T,"",`# 3. Descargar (clonar) el repositorio en tu PC (${m.toUpperCase()})`,M,"","# 4. Crear tu rama de trabajo opcional (avance o produccion)",b,"","# 5. Guardar tus cambios y subir avances",f,"","# 6. Consolidar entrega final en la rama oficial main (\xFAnica evaluada)",L].join(`
`);return{hasRepo:t,repoSlug:i,repoUrl:r,invitationsUrl:o,cloneUrl:u,httpsUrl:d,sshUrl:l,gitUserName:y,gitUserEmailHint:v,firstTimeConfigCommands:T,cloneCommands:M,workBranchCommands:b,saveAndPushCommands:f,deliverMainCommands:L,fullScript:R}}var je="/olimpiadas/api",_=class extends Error{constructor(t,i){super(i);be(this,"status");this.status=t}};async function w(e,a={}){let t=await fetch(`${je}${e}`,{method:a.method??"GET",credentials:"same-origin",headers:a.body!==void 0?{"Content-Type":"application/json"}:void 0,body:a.body!==void 0?JSON.stringify(a.body):void 0}),i;try{i=await t.json()}catch{throw new _(t.status,`Respuesta inv\xE1lida del servidor (HTTP ${t.status}).`)}if(!t.ok||!i.ok){let r=i.ok?`Error HTTP ${t.status}`:i.error;throw new _(t.status,r)}return i.data}function n(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function c(e){let a=document.getElementById(e);if(!a)throw new Error(`Elemento #${e} no encontrado en el DOM.`);return a}function $(e,a,t="info"){let i=document.getElementById(e);i&&(i.innerHTML=`
    <div class="alert alert-${t} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${n(a)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}var qe={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function ze(){let e=document.getElementById("uptpc-feedback-modal");return e||(e=document.createElement("div"),e.id="uptpc-feedback-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function Z(e,a){let t=e.variant??"info";a&&$(a,e.message,t);let i=qe[t],r=ze(),o=c("uptpc-fb-header"),d=c("uptpc-fb-close-x"),l=c("uptpc-fb-title"),m=c("uptpc-fb-icon"),u=c("uptpc-fb-message"),p=c("uptpc-fb-details"),g=c("uptpc-fb-ok");o.className=`modal-header ${i.headerCls}`,o.style.background=t==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",d.className=t==="warning"?"btn-close":"btn-close btn-close-white",l.textContent=e.title??i.defaultTitle,m.className=`bi ${i.iconCls}`,u.textContent=e.message,g.className=`btn btn-sm px-4 ${i.btnCls}`,e.details&&e.details.length>0?(p.classList.remove("d-none"),p.innerHTML=e.details.map(y=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${n(y.label)}:</span>
             <span class="fw-semibold text-end">${n(y.value)}</span>
           </div>`).join("")):(p.classList.add("d-none"),p.innerHTML=""),H(r)}function H(e){window.bootstrap?.Modal?.getOrCreateInstance(e).show()}function De(){let e=document.getElementById("uptpc-image-modal");if(e)return e;e=document.createElement("div"),e.id="uptpc-image-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e);let a=c("uptpc-img-modal-zoom-btn"),t=c("uptpc-img-modal-img");return a.addEventListener("click",()=>{t.dataset.zoomMode==="full"?(t.dataset.zoomMode="fit",t.style.maxWidth="100%",t.style.maxHeight="76vh",a.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)'):(t.dataset.zoomMode="full",t.style.maxWidth="none",t.style.maxHeight="none",a.innerHTML='<i class="bi bi-fullscreen-exit me-1"></i>Ajustar a pantalla')}),e}function ye(e){let a=De(),t=c("uptpc-img-modal-title"),i=c("uptpc-img-modal-meta"),r=c("uptpc-img-modal-body"),o=c("uptpc-img-modal-img"),d=c("uptpc-img-modal-zoom-btn");t.textContent=e.title||"Imagen del Evento",i.textContent=e.subtitle||"",o.dataset.zoomMode="fit",o.style.width="auto",o.style.height="auto",o.style.maxWidth="100%",o.style.maxHeight="76vh",d.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)',r.scrollTop=0,r.scrollLeft=0;let l=()=>{if(o.naturalWidth>0&&o.naturalHeight>0){let m=`${o.naturalWidth} \xD7 ${o.naturalHeight} px`;i.textContent=e.subtitle?`${e.subtitle} \u2022 ${m}`:m}};o.onload=l,o.alt=e.title||"Imagen del evento",o.src=e.imageUrl,l(),H(a)}function Ge(){let e=document.getElementById("uptpc-pdf-modal");return e||(e=document.createElement("div"),e.id="uptpc-pdf-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function ve(e){let a=Ge(),t=c("uptpc-pdf-modal-title"),i=c("uptpc-pdf-modal-subtitle"),r=c("uptpc-pdf-modal-frame"),o=c("uptpc-pdf-modal-download");t.textContent=e.title,i.textContent=e.subtitle||"",r.getAttribute("src")!==e.viewUrl&&r.setAttribute("src",e.viewUrl),o.href=e.downloadUrl,o.download=e.downloadFileName||"documento.pdf",H(a)}function fe(e){let t={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[e]??{cls:"text-bg-secondary",label:e};return`<span class="badge ${t.cls}">${n(t.label)}</span>`}function he(e,a){if(e==="BRANCH")return a==="MEMBER_CHANGE"?'<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle"><i class="bi bi-people-fill me-1"></i>BIT\xC1CORA EQUIPO</span>':a==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-trash me-1"></i>RAMA ELIMINADA</span>':a==="UPDATED"?'<span class="badge bg-indigo-subtle text-primary border border-primary-subtle" style="background-color:#EEF2FF;"><i class="bi bi-arrow-up-circle me-1"></i>RAMA ACTUALIZADA</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-diagram-2 me-1"></i>RAMA CREADA</span>';let i={COMMIT:{cls:"bg-primary-subtle text-primary border border-primary-subtle",icon:"bi-git",label:"COMMIT"},MERGE:{cls:"bg-success-subtle text-success border border-success-subtle",icon:"bi-sign-merge-left",label:"MERGE"}}[e]??{cls:"bg-secondary",icon:"bi-circle",label:e};return`<span class="badge ${i.cls}"><i class="bi ${i.icon} me-1"></i>${n(i.label)}</span>`}function xe(e){return e?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function te(e,a={}){if(e.length===0)return`
      <tr>
        <td colspan="${a.showNotes?9:8}" class="text-center text-muted py-4 small">
          ${n(a.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `;let t=a.olympiadStatus==="CLOSED";return[...e].sort((r,o)=>o.totalScore-r.totalScore||o.rubricScore-r.rubricScore||r.id-o.id).map((r,o)=>({...r,rank:o+1})).map(r=>{let o=a.inspectableTeamIds==="ALL"||a.inspectableTeamIds instanceof Set&&a.inspectableTeamIds.has(r.id),d=a.highlightTeamIds?.has(r.id)??!1,l;t?l=r.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1 Oro</span>':r.rank===2?'<span class="badge text-dark" style="background: linear-gradient(135deg, #f1f5f9, #94a3b8);"><i class="bi bi-trophy-fill me-1"></i>#2 Plata</span>':r.rank===3?'<span class="badge text-white" style="background: linear-gradient(135deg, #d97706, #92400e);"><i class="bi bi-trophy-fill me-1"></i>#3 Bronce</span>':`<span class="fw-semibold text-muted small">#${r.rank}</span>`:l=`<span class="fw-semibold text-muted small">#${r.rank}</span>`;let m=r.members.map(v=>`@${v.github}`).join(", "),u=a.showNotes?`<td class="small text-muted text-break" style="white-space: pre-line;">${n(r.evaluatorNotes||"\u2014")}</td>`:"",p=d?'<span class="badge bg-primary ms-1" style="font-size: 0.68rem;">Tu equipo</span>':"",g=o?`<div class="mt-1">
             <button type="button" class="btn btn-xs btn-outline-uptpc js-inspect-team" data-inspect-team-id="${r.id}">
               <i class="bi bi-diagram-3 me-1"></i>Ver ramas y l\xEDnea
             </button>
           </div>`:"";return`
        <tr ${o?`class="team-row-clickable ${d?"table-primary uptpc-my-team-row":""}" data-inspect-team-id="${r.id}" title="Haz clic para ver ramas, aportes y l\xEDnea de tiempo"`:d?'class="table-primary uptpc-my-team-row"':""}>
          <td class="text-center align-middle">${l}</td>
          <td class="align-middle">
            <div class="fw-bold text-break" style="font-size: 0.88rem;">${n(r.projectName)}${p}</div>
            <div class="text-muted text-break" style="font-size: 0.77rem;">Equipo: ${n(r.teamName)}</div>
            <div class="text-secondary text-break" style="font-size: 0.74rem;">${n(m)}</div>
          </td>
          <td class="align-middle">
            <a href="${n(r.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold text-break" style="color: var(--uptpc-blue); font-size: 0.82rem;">
              <i class="bi bi-github me-1"></i>UPTPC/${n(r.githubRepo)}
            </a>
            <div class="text-muted" style="font-size: 0.73rem;">Sync: ${n(k(r.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${xe(r.mainFrozen)}</td>
          <td class="text-center align-middle">
            <div class="d-inline-flex flex-wrap justify-content-center gap-1">
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${r.activity.commits} C</span>
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${r.activity.branches} R</span>
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${r.activity.merges} M</span>
            </div>
            ${g}
          </td>
          <td class="text-end align-middle fw-semibold" style="font-size: 0.84rem;">${r.rubricScore.toFixed(2)}</td>
          <td class="text-end align-middle fw-semibold text-primary" style="font-size: 0.84rem;">+${r.manualBonusScore.toFixed(2)}</td>
          <td class="text-end align-middle">
            <span class="fw-bold" style="color: var(--uptpc-blue); font-size: 0.92rem;">${r.totalScore.toFixed(2)}</span>
          </td>
          ${u}
        </tr>
      `}).join("")}var ee=new WeakMap;function Te(e,a,t){let i=ee.has(e);ee.set(e,{teams:a,onInspect:t}),!i&&e.addEventListener("click",r=>{let o=r.target;if(!o||o.closest("a"))return;let d=o.closest("[data-inspect-team-id]");if(!d)return;let l=Number(d.dataset.inspectTeamId),m=ee.get(e),u=m?.teams.find(p=>p.id===l);u&&m&&m.onInspect(u)})}function Ee(e){return Math.round(e.reduce((a,t)=>a+(Number(t.maxPoints)||0),0)*100)/100}function ae(e,a="A\xFAn no se han configurado criterios de r\xFAbrica para esta olimpiada."){return e.length===0?`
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
        <tbody>${e.map((i,r)=>`
        <tr>
          <td class="text-center align-middle fw-semibold text-muted">${r+1}</td>
          <td class="align-middle">
            <div class="fw-bold text-break">${n(i.title)}</div>
            <div class="small text-muted text-break">${n(i.description||"Sin descripci\xF3n adicional.")}</div>
          </td>
          <td class="text-end align-middle text-nowrap">
            <span class="badge bg-primary-subtle text-primary border border-primary-subtle">${Number(i.maxPoints)} pts</span>
          </td>
        </tr>`).join("")}</tbody>
      </table>
    </div>`}function we(e){return e.length===0?`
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
    </div>`}function Fe(e){let a=S.map(r=>`<option value="${n(r)}" ${e===r?"selected":""}>${n(r)}</option>`).join(""),i=e&&!S.includes(e)?`<option value="${n(e)}" selected>${n(e)}</option>`:"";return`<select class="form-select form-select-sm tm-role">${a}${i}</select>`}function Me(e,a){let t=!!e.isCaptain,i=e.role||(t?S[0]:S[1]);return`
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
          ${Fe(i)}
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
    </div>`}function ie(e,a){let t=a.idPrefix||"tm",i=`${t}-captain-radio`,r=a.team,o=a.maxMembers,d=r.members.map((v,x)=>({...v,isCaptain:r.members.some(T=>T.isCaptain)?!!v.isCaptain:x===0}));e.innerHTML=`
    <form class="tm-editor-form">
      <div class="tm-alert-box"></div>
      <div class="row g-2 mb-3 p-2 rounded border" style="background: rgba(255, 255, 255, 0.03);">
        <div class="col-md-4">
          <label for="${n(t)}-project-name" class="form-label mb-1 small fw-bold">Nombre del Proyecto *</label>
          <input type="text" id="${n(t)}-project-name" class="form-control form-control-sm tm-project-name" maxlength="100" required value="${n(r.projectName)}">
        </div>
        <div class="col-md-4">
          <label for="${n(t)}-team-name" class="form-label mb-1 small fw-bold">Nombre del Equipo *</label>
          <input type="text" id="${n(t)}-team-name" class="form-control form-control-sm tm-team-name" maxlength="80" required value="${n(r.teamName)}">
        </div>
        <div class="col-md-4">
          <label for="${n(t)}-github-repo" class="form-label mb-1 small fw-bold">Nombre del Repositorio *</label>
          <div class="input-group input-group-sm">
            <span class="input-group-text">UPTPC/</span>
            <input type="text" id="${n(t)}-github-repo" class="form-control tm-github-repo" maxlength="100" required value="${n(r.githubRepo)}">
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
        ${d.map(v=>Me(v,i)).join("")}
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
    </form>`;let l=e.querySelector(".tm-rows-container"),m=e.querySelector(".tm-add-btn"),u=e.querySelector(".tm-editor-form"),p=e.querySelector(".tm-alert-box"),g=e.querySelector(".tm-save-btn");function y(){let v=l.querySelectorAll(".tm-row");m.disabled=v.length>=o,v.forEach(x=>{let T=x.querySelector(".tm-remove");T&&(T.disabled=v.length<=1)})}y(),l.addEventListener("click",v=>{let x=v.target.closest(".tm-remove");if(!x||l.querySelectorAll(".tm-row").length<=1)return;let M=x.closest(".tm-row"),b=M?.querySelector(".tm-captain")?.checked;if(M?.remove(),b){let f=l.querySelector(".tm-captain");f&&(f.checked=!0)}y()}),m.addEventListener("click",()=>{l.querySelectorAll(".tm-row").length>=o||(l.insertAdjacentHTML("beforeend",Me({name:"",github:"",role:S[1],isCaptain:!1},i)),y())}),u.addEventListener("submit",async v=>{v.preventDefault();let x=e.querySelector(".tm-reason-input"),T=x.value.trim();if(T.length<5){p.innerHTML='<div class="alert alert-warning small py-2">Debes ingresar una justificaci\xF3n de al menos 5 caracteres.</div>';return}let M=e.querySelector(".tm-project-name")?.value.trim()||"",b=e.querySelector(".tm-team-name")?.value.trim()||"",f=(e.querySelector(".tm-github-repo")?.value.trim()||"").replace(/^UPTPC\//i,"");if(!M||!b||!f){p.innerHTML='<div class="alert alert-warning small py-2">Proyecto, equipo y repositorio son obligatorios.</div>';return}let L=[];if(l.querySelectorAll(".tm-row").forEach(E=>{let N=E.querySelector(".tm-name")?.value.trim()||"",O=(E.querySelector(".tm-github")?.value.trim()||"").replace(/^@+/,""),Q=E.querySelector(".tm-role")?.value.trim()||"",F=!!E.querySelector(".tm-captain")?.checked;N&&O&&L.push({name:N,github:O,role:Q,isCaptain:F})}),L.length===0){p.innerHTML='<div class="alert alert-warning small py-2">El equipo debe tener al menos 1 integrante v\xE1lido.</div>';return}g.disabled=!0;let R=g.innerHTML;g.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Sincronizando...',p.innerHTML="";try{let E=await w(`/teams/${r.id}/members`,{method:"PUT",body:{projectName:M,teamName:b,githubRepo:f,members:L,reason:T}}),N=E.collaborators.removed.map(P=>`<li>Salida <code>@${n(P.username)}</code> \u2014 <span class="badge ${P.status==="removed"?"bg-success":"bg-secondary"}">${n(P.status==="removed"?"Permiso revocado":P.detail||P.status)}</span></li>`).join(""),O=E.collaborators.added.map(P=>`<li>Ingreso <code>@${n(P.username)}</code> \u2014 <span class="badge ${P.status==="invited"||P.status==="already_collaborator"?"bg-success":"bg-warning text-dark"}">${n(P.status==="invited"?"Invitaci\xF3n enviada":P.status==="already_collaborator"?"Colaborador activo":P.detail||P.status)}</span></li>`).join(""),Q=E.readmeUpdated?`<div><span class="badge bg-success me-1">README.md actualizado y validado</span><code>UPTPC/${n(E.team.githubRepo)}</code> (${n(E.team.teamName)})</div>`:E.readmeWarning?`<div class="text-warning-emphasis small mt-1"><i class="bi bi-exclamation-triangle me-1"></i>${n(E.readmeWarning)}</div>`:"";p.innerHTML=`
        <div class="alert alert-success small py-2 mb-3">
          <div class="fw-bold mb-1"><i class="bi bi-check-circle-fill me-1"></i>Cambios guardados y registrados en la bit\xE1cora</div>
          ${Q}
          ${N||O?`<ul class="mb-0 mt-1 ps-3">${N}${O}</ul>`:""}
        </div>`,x.value="",r=E.team;let F=e.querySelector(".tm-github-repo");F&&(F.value=E.team.githubRepo),await a.onSaved(E.team)}catch(E){p.innerHTML=`<div class="alert alert-danger small py-2 mb-3">${n(E instanceof Error?E.message:"Error guardando cambios.")}</div>`}finally{g.disabled=!1,g.innerHTML=R}})}function _e(){let e=document.getElementById("uptpc-team-members-modal");return e||(e=document.createElement("div"),e.id="uptpc-team-members-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
    </div>`,document.body.appendChild(e),e)}function $e(e){let a=_e(),t=a.querySelector("#tm-modal-subtitle"),i=a.querySelector("#tm-modal-body-host");t&&(t.textContent=`${e.team.projectName} (${e.team.teamName}) \u2022 UPTPC/${e.team.githubRepo} \u2022 M\xE1x. ${e.maxMembers} integrantes`),ie(i,{...e,idPrefix:"tm-modal",onSaved:async r=>{t&&(t.textContent=`${r.projectName} (${r.teamName}) \u2022 UPTPC/${r.githubRepo} \u2022 M\xE1x. ${e.maxMembers} integrantes`),await e.onSaved(r)}}),H(a)}function Le(e){let a=document.getElementById("uptpc-header");a&&(a.className="uptpc-header",a.innerHTML=`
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
    `)}function se(e){let a=e.mostActiveBranch?`<span class="badge bg-warning-subtle text-dark border border-warning text-break" style="font-size: 0.78rem; line-height: 1.25;">\u2B50 ${n(e.mostActiveBranch)}</span>`:'<span class="text-muted" style="font-size: 0.9rem;">\u2014</span>';return`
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
            <div class="text-secondary mt-1" style="font-size: 0.72rem;">\xDAltima: ${n(k(t.lastActivityAt))}</div>
          </div>
        </div>`).join("")}function ne(e,a=""){return e.length===0?'<div class="col-12 small text-muted">Sin ramas sincronizadas todav\xEDa.</div>':e.map(t=>{let i=!!a&&a===t.refName,r=["branch-card","branch-card-clickable","h-100",t.status==="DELETED"?"branch-deleted":t.isMostActive?"branch-top":"",i?"branch-selected":""].filter(Boolean).join(" "),o=t.status==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle" style="font-size: 0.68rem;">Eliminada</span>':t.status==="UPDATED"?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 0.68rem;">Actualizada</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle" style="font-size: 0.68rem;">Creada / Activa</span>',d=t.isMostActive?'<span class="badge bg-warning text-dark ms-1" style="font-size: 0.68rem;">\u2B50 M\xE1s activa</span>':"";return`
        <div class="col-md-6 col-lg-4">
          <div class="${r}" data-branch="${n(t.refName)}" title="Clic para filtrar eventos de la rama ${n(t.refName)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <code class="fw-bold text-dark text-break" style="font-size: 0.8rem;">${n(t.refName)}</code>
              <div class="flex-shrink-0 text-end">${o}${d}</div>
            </div>
            <div class="text-muted mb-1" style="font-size: 0.76rem;">
              <strong>${t.commits}</strong> commits \u2022 <strong>${t.merges}</strong> merges \u2022 <strong>${t.updates}</strong> act.
            </div>
            <div class="text-secondary text-break" style="font-size: 0.72rem;">
              \xDAltimo: <strong>@${n(t.lastAuthor)}</strong> \u2022 ${n(k(t.lastActivityAt))}
            </div>
          </div>
        </div>`}).join("")}function oe(e,a){let t=e.filter(i=>!(a.typeFilter!=="ALL"&&i.activityType!==a.typeFilter||a.userFilter&&i.githubUsername.toLowerCase()!==a.userFilter.toLowerCase()||a.branchFilter&&i.refName!==a.branchFilter));return t.length===0?`
      <div class="alert alert-light border small text-muted mb-0">
        No hay eventos registrados para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para traer commits, merges y ramas de este repositorio.
      </div>`:t.map(i=>{let r="timeline-dot--commit",o="bi-git";return i.activityType==="MERGE"?(r="timeline-dot--merge",o="bi-sign-merge-left-fill"):i.activityType==="BRANCH"&&(i.eventSubtype==="MEMBER_CHANGE"?(r="timeline-dot--updated",o="bi-people-fill"):i.eventSubtype==="DELETED"?(r="timeline-dot--deleted",o="bi-trash-fill"):i.eventSubtype==="UPDATED"?(r="timeline-dot--updated",o="bi-arrow-up-circle-fill"):(r="timeline-dot--created",o="bi-diagram-2-fill")),`
        <div class="timeline-item">
          <div class="timeline-dot ${r}">
            <i class="bi ${o}"></i>
          </div>
          <div class="timeline-card">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-1 mb-1">
              <div class="d-flex flex-wrap align-items-center gap-1" style="min-width: 0;">
                ${he(i.activityType,i.eventSubtype)}
                <span class="fw-bold text-break" style="color: var(--uptpc-blue); font-size: 0.78rem;">@${n(i.githubUsername)}</span>
                <code class="text-break" style="font-size: 0.75rem;">${n(i.refName)}</code>
              </div>
              <span class="text-muted flex-shrink-0" style="font-size: 0.72rem;">${n(k(i.recordedAt))}</span>
            </div>
            <div class="text-dark fw-medium text-break" style="font-size: 0.8rem;">${n(i.summary)}</div>
          </div>
        </div>`}).join("")}var h={currentOptions:null,payload:null,filters:{typeFilter:"ALL",userFilter:"",branchFilter:""}};function U(){let e=c("uptpc-tp-loading"),a=c("uptpc-tp-error"),t=c("uptpc-tp-content");if(!h.payload){t.classList.add("d-none");return}e.classList.add("d-none"),a.classList.add("d-none"),t.classList.remove("d-none");let i=h.payload;c("uptpc-tp-kpis").innerHTML=se(i.totals);let r=c("uptpc-tp-members");r.innerHTML=re(i.userSummaries,h.filters.userFilter),r.querySelectorAll(".member-contrib-card").forEach(m=>{m.addEventListener("click",()=>{let u=m.dataset.username||"";h.filters.userFilter=h.filters.userFilter.toLowerCase()===u.toLowerCase()?"":u,U()})});let o=c("uptpc-tp-branches");o.innerHTML=ne(i.branchInsights,h.filters.branchFilter),o.querySelectorAll(".branch-card-clickable").forEach(m=>{m.addEventListener("click",()=>{let u=m.dataset.branch||"";h.filters.branchFilter=h.filters.branchFilter===u?"":u,U()})});let d=c("uptpc-tp-clear-user");d.classList.toggle("d-none",!h.filters.userFilter),d.textContent=h.filters.userFilter?`Quitar filtro @${h.filters.userFilter}`:"Todos";let l=c("uptpc-tp-clear-branch");l.classList.toggle("d-none",!h.filters.branchFilter),l.textContent=h.filters.branchFilter?`Quitar rama ${h.filters.branchFilter}`:"Todas las ramas",c("uptpc-tp-timeline").innerHTML=oe(i.logs,h.filters)}function Ve(){let e=document.getElementById("uptpc-team-progress-modal");return e||(e=document.createElement("div"),e.id="uptpc-team-progress-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),c("uptpc-tp-clear-user").addEventListener("click",()=>{h.filters.userFilter="",U()}),c("uptpc-tp-clear-branch").addEventListener("click",()=>{h.filters.branchFilter="",U()}),e.querySelectorAll(".tp-type-btn").forEach(a=>{a.addEventListener("click",()=>{e.querySelectorAll(".tp-type-btn").forEach(t=>t.classList.remove("active")),a.classList.add("active"),h.filters.typeFilter=a.dataset.type||"ALL",U()})}),c("uptpc-tp-sync-btn").addEventListener("click",async()=>{let a=h.currentOptions;if(!a)return;let t=c("uptpc-tp-sync-btn");t.disabled=!0;let i=t.innerHTML;t.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Sincronizando...';try{await w("/sync",{method:"POST",body:{olympiadId:a.olympiadId,teamId:a.teamId}}),await Pe(a),await a.onAfterSync?.()}catch(r){let o=c("uptpc-tp-error");o.textContent=r instanceof Error?r.message:"Error sincronizando GitHub.",o.classList.remove("d-none")}finally{t.disabled=!1,t.innerHTML=i}}),e)}async function Pe(e){let a=new URLSearchParams({olympiadId:String(e.olympiadId),teamId:String(e.teamId)}),t=await w(`/progress?${a.toString()}`);h.payload=t,U()}async function le(e){let a=Ve();h.currentOptions=e,h.payload=null,h.filters={typeFilter:"ALL",userFilter:"",branchFilter:""},a.querySelectorAll(".tp-type-btn").forEach(r=>{r.classList.toggle("active",r.dataset.type==="ALL")}),c("uptpc-tp-title").textContent=`${e.projectName} \u2022 ${e.teamName}`,c("uptpc-tp-subtitle").textContent=`Repositorio UPTPC/${e.githubRepo}`;let t=c("uptpc-tp-repo-link");t.href=e.githubUrl,t.innerHTML=`<i class="bi bi-github me-1"></i>UPTPC/${n(e.githubRepo)}`,c("uptpc-tp-sync-btn").classList.toggle("d-none",e.canSync===!1),c("uptpc-tp-loading").classList.remove("d-none"),c("uptpc-tp-error").classList.add("d-none"),c("uptpc-tp-content").classList.add("d-none"),H(a);try{await Pe(e)}catch(r){c("uptpc-tp-loading").classList.add("d-none");let o=c("uptpc-tp-error");o.textContent=r instanceof Error?r.message:"No se pudo cargar el progreso del repositorio.",o.classList.remove("d-none")}}var s={olympiads:[],selectedOlympiadId:null,teams:[],rubrics:[],rubricsOlympiadId:null,oauthEnabled:!1,participant:null,myTeams:[],activeMyTeamId:null,lastProgress:null,timelineTypeFilter:"ALL",timelineUserFilter:"",timelineBranchFilter:"",gitProtocolMode:"https",deployBranch:"produccion",deployPath:"/",pagesByTeamId:{},pagesErrorByTeamId:{},pagesLoadingTeamId:null,pagesSavingTeamId:null};function A(){return s.olympiads.find(e=>Number(e.id)===Number(s.selectedOlympiadId))}function B(){if(!s.selectedOlympiadId)return[];let e=Number(s.selectedOlympiadId),a=s.myTeams.filter(r=>Number(r.olympiadId)===e);if(a.length>0)return a;let t=s.participant?.githubUsername?.toLowerCase();if(!t)return[];let i=A();return s.teams.filter(r=>Number(r.olympiadId)===e&&r.members.some(o=>o.github.toLowerCase()===t)).map(r=>({...r,olympiadName:i?.name??"",olympiadCategory:i?.category??"",olympiadStatus:i?.status??"ACTIVE"}))}function pe(){return A()?.maxMembers??4}function Xe(){let e=s.participant!==null;c("participant-login-gate").classList.toggle("d-none",e),c("portal-workspace").classList.toggle("d-none",!e),c("hero-olympiad-selector").classList.toggle("d-none",!e),c("oauth-unconfigured-hint").classList.toggle("d-none",e||s.oauthEnabled)}function We(){if(!s.participant)return;let e=document.querySelector(".member-row");if(!e)return;let a=e.querySelector(".member-name"),t=e.querySelector(".member-github");a&&!a.value.trim()&&(a.value=s.participant.displayName||s.participant.githubUsername),t&&!t.value.trim()&&(t.value=s.participant.githubUsername)}function Je(){let e=pe(),a=c("members-container");c("members-heading").textContent=`Integrantes del Equipo (m\xE1ximo ${e})`;let t=Array.from(a.querySelectorAll(".member-row"));for(;t.length>e;)t.pop()?.remove();t.length===0&&V(),We(),ce()}function V(e="",a=""){let t=pe(),i=c("members-container"),r=i.querySelectorAll(".member-row").length;if(r>=t)return;let o=r+1,d=S.map((m,u)=>`<option value="${n(m)}" ${o===1&&u===0||o>1&&u===1?"selected":""}>${n(m)}</option>`).join(""),l=document.createElement("div");l.className="row g-2 align-items-center member-row",l.innerHTML=`
    <div class="col-md-4">
      <input type="text" class="form-control form-control-sm member-name" placeholder="Nombre del integrante ${o}" value="${n(e)}" maxlength="80">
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
      ${o>1?'<button type="button" class="btn btn-sm btn-outline-danger btn-remove-member"><i class="bi bi-trash"></i></button>':'<span class="badge bg-warning text-dark">Capit\xE1n</span>'}
    </div>
  `,l.querySelector(".btn-remove-member")?.addEventListener("click",()=>{l.remove(),ce()}),i.appendChild(l),ce()}function ce(){let e=pe(),t=c("members-container").querySelectorAll(".member-row").length,i=c("btn-add-member");i.disabled=t>=e}function X(){let e=c("olympiad-select"),a=c("olympiad-status-badge"),t=c("olympiad-meta"),i=c("btn-register-submit"),r=c("no-active-banner"),o=c("tab-btn-register-li"),d=c("olympiad-event-showcase"),l=s.olympiads.some(u=>u.status==="ACTIVE");if(r.classList.toggle("d-none",l),r.classList.toggle("d-flex",!l),o.classList.toggle("d-none",!l),s.olympiads.length===0){e.innerHTML='<option value="">No hay olimpiadas registradas a\xFAn</option>',a.innerHTML="",t.textContent="A\xFAn no existen ediciones activas ni resultados de olimpiadas anteriores.",d.classList.add("d-none"),i.disabled=!0,c("tab-btn-leaderboard").click();return}if(e.innerHTML=s.olympiads.map(u=>`<option value="${u.id}">${n(u.name)} \u2022 ${n(u.category)} (${n(u.status)})</option>`).join(""),!s.selectedOlympiadId||!s.olympiads.some(u=>u.id===s.selectedOlympiadId)){let u=s.myTeams.find(g=>s.olympiads.some(y=>y.id===g.olympiadId&&y.status==="ACTIVE")),p=(u?s.olympiads.find(g=>g.id===u.olympiadId):void 0)??s.olympiads.find(g=>g.status==="ACTIVE")??s.olympiads[0];s.selectedOlympiadId=p?.id??null}s.selectedOlympiadId&&(e.value=String(s.selectedOlympiadId));let m=A();if(m){a.innerHTML=fe(m.status),t.innerHTML=`
      <span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">
        <i class="bi bi-tag-fill me-1"></i>${n(m.category)}
      </span>
      <span class="badge bg-light text-dark border me-1">M\xE1x. ${m.maxMembers} integrantes</span>
      <span class="badge bg-light text-dark border me-1">M\xE1x. ${m.maxReposPerCaptain} repo(s)/capit\xE1n</span>
      Topic: <code>${n(m.githubTopic)}</code>
    `;let u=!!(m.description&&m.description.trim()),p=!!(m.imageUrl&&m.imageUrl.trim());if(d.classList.toggle("d-none",!u&&!p),u||p){let g=c("olympiad-event-image-col"),y=c("olympiad-event-info-col"),v=c("olympiad-event-image"),x=c("olympiad-event-image-trigger"),T=c("olympiad-event-image-zoom-btn"),M=c("olympiad-event-title"),b=c("olympiad-event-category-badge"),f=c("olympiad-event-description");if(M.textContent=m.name,b.innerHTML=`<i class="bi bi-tag-fill me-1"></i>${n(m.category)}`,f.textContent=u?m.description:"Sin descripci\xF3n adicional registrada para este evento.",f.classList.toggle("fst-italic",!u),p&&m.imageUrl){let L=m.imageUrl;v.src=L,v.alt=`Imagen oficial de ${m.name}`,g.classList.remove("d-none"),y.className="col-md-8 col-lg-9";let R=()=>{ye({title:m.name,imageUrl:L,subtitle:m.category})};x.onclick=R,T.onclick=R}else v.removeAttribute("src"),x.onclick=null,T.onclick=null,g.classList.add("d-none"),y.className="col-12"}i.disabled=m.status!=="ACTIVE",Je(),K(m)}C(),l||c("tab-btn-leaderboard").click()}function K(e){let a=document.getElementById("already-registered-panel"),t=document.getElementById("team-register-form"),i=document.getElementById("tab-btn-register"),r=document.getElementById("tab-register-title"),o=document.getElementById("tab-register-subtitle");if(!a||!t)return;let d=B(),l=Math.max(1,e.maxReposPerCaptain||1),m=s.participant?.githubUsername||"",u=d.filter(b=>j(b.members,m));if(d.length===0){a.classList.add("d-none"),a.innerHTML="",delete a.dataset.mountedKey,t.classList.remove("d-none"),i&&(i.innerHTML='<i class="bi bi-rocket-takeoff me-1"></i>Registrar Equipo'),r&&(r.textContent="Inscripci\xF3n Autom\xE1tica en GitHub (UPTPC)"),o&&(o.innerHTML="Al registrar tu equipo, el sistema crea el repositorio en <code>github.com/UPTPC</code> con licencia <strong>GNU GPL v3.0</strong>, el <code>README.md</code> oficial de la olimpiada y env\xEDa las invitaciones con permisos de <code>push</code>.");return}let p=d.find(b=>b.id===s.activeMyTeamId)??d[0],g=j(p.members,m),y=e.status==="ACTIVE"&&l>1&&u.length<l;i&&(i.innerHTML=y?'<i class="bi bi-plus-circle me-1"></i>Equipos / Nuevo Repo':g?'<i class="bi bi-pencil-square me-1"></i>Editar Equipo':'<i class="bi bi-people-fill me-1"></i>Mi Equipo'),r&&(r.textContent=y?`Gestionar Equipos o Crear Nuevo Repositorio (${u.length}/${l})`:g?"Editar Equipo, Integrantes, Roles y Repositorio":"Tu Equipo Inscrito en esta Olimpiada"),o&&(o.textContent=l===1?"Solo se permite 1 equipo/repositorio por integrante en cada olimpiada. Desde aqu\xED puedes revisar el equipo y (si eres Capit\xE1n) editar usuarios, roles, nombre del equipo o repositorio.":`Esta olimpiada permite hasta ${l} repositorio(s) por Capit\xE1n. Puedes editar tus equipos actuales o crear un nuevo repositorio abajo mientras tengas cupo disponible.`),t.classList.toggle("d-none",!y),a.classList.remove("d-none");let v=d.length>1?`<div class="mb-3">
           <label for="inline-team-select" class="form-label small fw-semibold mb-1">Selecciona cu\xE1l de tus equipos/repositorios editar:</label>
           <select id="inline-team-select" class="form-select form-select-sm js-active-team-select">
             ${d.map(b=>`<option value="${b.id}" ${b.id===p.id?"selected":""}>${n(b.teamName)} \u2014 UPTPC/${n(b.githubRepo)}</option>`).join("")}
           </select>
         </div>`:"",x=`${p.id}:${g?"cap":"mem"}:${y?1:0}:${l}:${u.length}:${d.length}:${p.teamName}:${p.githubRepo}:${p.projectName}:${p.members.map(b=>`${b.github}:${b.role||""}:${b.isCaptain?1:0}`).join(",")}`;if(a.dataset.mountedKey===x)return;a.dataset.mountedKey=x;let T=y?`<div class="mt-2 small fw-semibold text-success">
         <i class="bi bi-plus-circle-fill me-1"></i>Cupo como Capit\xE1n: ${u.length} de ${l} repositorio(s). Puedes registrar otro proyecto en el formulario de abajo.
       </div>`:"";if(g){a.innerHTML=`
      ${v}
      <div class="alert alert-info small py-2 mb-3">
        <i class="bi bi-star-fill text-warning me-1"></i>
        <strong>Modo Capit\xE1n activo:</strong> Editando <code>UPTPC/${n(p.githubRepo)}</code> (${u.length}/${l} repositorio(s) como capit\xE1n).
        ${T}
      </div>
      <div id="inline-team-editor-host"></div>
      ${y?'<hr class="my-4"><h3 class="h6 fw-bold mb-2" style="color: var(--uptpc-blue);"><i class="bi bi-git me-1"></i>Crear Nuevo Repositorio Adicional</h3>':""}`;let b=a.querySelector("#inline-team-editor-host");ie(b,{team:p,maxMembers:e.maxMembers,idPrefix:"tm-inline",onSaved:async()=>{await G(),await I()}});return}let M=p.members.map(b=>{let f=b.isCaptain?' <span class="badge bg-warning text-dark">Capit\xE1n</span>':"",L=b.role?` <span class="text-muted">(${n(b.role)})</span>`:"";return`<li><strong>${n(b.name)}</strong> <code>@${n(b.github)}</code>${f}${L}</li>`}).join("");a.innerHTML=`
    ${v}
    <div class="alert alert-info mb-0">
      <div class="fw-bold mb-1">
        <i class="bi bi-check-circle-fill me-1"></i>Ya est\xE1s inscrito en esta olimpiada (${d.length}/${l} permitido)
      </div>
      <div class="small mb-2">
        <strong>Proyecto:</strong> ${n(p.projectName)} &bull;
        <strong>Equipo:</strong> ${n(p.teamName)} &bull;
        <strong>Repositorio:</strong> <a href="${n(p.githubUrl)}" target="_blank" rel="noopener">UPTPC/${n(p.githubRepo)}</a>
      </div>
      <ul class="small mb-1 ps-3">${M}</ul>
      <div class="small text-muted mt-2">Solo el Capit\xE1n del equipo o un <code>SUPER_ADMIN</code> puede editar integrantes, roles, nombre del equipo o repositorio.</div>
      ${T}
    </div>
    ${y?'<hr class="my-4"><h3 class="h6 fw-bold mb-2" style="color: var(--uptpc-blue);"><i class="bi bi-git me-1"></i>Crear Nuevo Repositorio como Capit\xE1n</h3>':""}`}function Se(){let e=B(),a=c("progress-team-filter"),t=c("progress-my-team-label"),i=c("progress-no-team-banner"),r=c("progress-my-team-detail");if(e.length===0){s.activeMyTeamId=null,a.innerHTML="",a.classList.add("d-none"),t.textContent="No perteneces a ning\xFAn equipo registrado en esta olimpiada.",i.classList.remove("d-none"),r.classList.add("d-none");return}i.classList.add("d-none"),r.classList.remove("d-none"),(!s.activeMyTeamId||!e.some(d=>d.id===s.activeMyTeamId))&&(s.activeMyTeamId=e[0].id),a.innerHTML=e.map(d=>`<option value="${d.id}">${n(d.teamName)} \u2014 ${n(d.projectName)}</option>`).join(""),a.value=String(s.activeMyTeamId),a.classList.toggle("d-none",e.length<=1);let o=e.find(d=>d.id===s.activeMyTeamId)??e[0];t.innerHTML=`Equipo: <strong>${n(o.teamName)}</strong> (${n(o.projectName)}) \u2022 <a href="${n(o.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">UPTPC/${n(o.githubRepo)}</a>`}async function de(e,a,t=!1){s.selectedOlympiadId!==e&&s.olympiads.some(i=>i.id===e)&&(s.selectedOlympiadId=e,X(),await Promise.all([W(),z()])),s.activeMyTeamId=a,s.timelineUserFilter="",s.timelineBranchFilter="",t?(await w("/sync",{method:"POST",body:{olympiadId:e,teamId:a}}),await G(),await Promise.all([W(),z()])):s.rubricsOlympiadId!==s.selectedOlympiadId&&await z(),Se(),c("tab-btn-progress").click(),await J()}async function Ke(e,a){let t=e.innerHTML;try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(a);else{let i=document.createElement("textarea");i.value=a,i.style.position="fixed",i.style.opacity="0",document.body.appendChild(i),i.select(),document.execCommand("copy"),i.remove()}e.innerHTML='<i class="bi bi-check2-circle me-1"></i>\xA1Copiado!',e.disabled=!0,window.setTimeout(()=>{e.innerHTML=t,e.disabled=!1},1600)}catch{$("portal-alert","No se pudo copiar autom\xE1ticamente; selecciona el comando y copia con Ctrl+C.","warning")}}function q(e){return`
    <div class="p-3 rounded border">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
        <div class="fw-bold small">
          <span class="badge bg-primary me-1">Paso ${e.stepNumber}</span>${n(e.title)}
        </div>
        <button type="button" class="btn btn-xs btn-outline-uptpc js-copy-text" data-copy-text="${n(e.commands)}">
          <i class="bi bi-clipboard me-1"></i>Copiar
        </button>
      </div>
      <div class="small text-muted mb-2">${e.hint}</div>
      <div class="code-snippet mb-0">${n(e.commands)}</div>
    </div>`}function me(){let e=B();return e.find(a=>a.id===s.activeMyTeamId)??e[0]??null}function Qe(e){if(!e||!e.enabled)return'<span class="badge bg-warning-subtle border border-warning-subtle">Sin activar</span>';let a=(e.status??"").toLowerCase();return a==="built"?'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-check-circle-fill me-1"></i>Publicado</span>':a==="errored"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-x-octagon-fill me-1"></i>Error al compilar</span>':`<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-hourglass-split me-1"></i>${n(a?`En proceso (${a})`:"Activado (espera 1-3 min)")}</span>`}async function He(e,a=!1){if(!(!a&&(s.pagesByTeamId[e]||s.pagesLoadingTeamId===e))){s.pagesLoadingTeamId=e,delete s.pagesErrorByTeamId[e],C();try{let t=await w(`/teams/${e}/pages`);s.pagesByTeamId[e]=t.pages,t.pages.enabled&&(t.pages.branch==="produccion"||t.pages.branch==="main")&&(s.deployBranch=t.pages.branch),t.pages.enabled&&(t.pages.path==="/"||t.pages.path==="/docs")&&(s.deployPath=t.pages.path)}catch(t){s.pagesErrorByTeamId[e]=t instanceof Error?t.message:"No se pudo consultar el estado de GitHub Pages."}finally{s.pagesLoadingTeamId===e&&(s.pagesLoadingTeamId=null),C()}}}async function Ye(e){s.pagesSavingTeamId=e,delete s.pagesErrorByTeamId[e],C();try{let a=await w(`/teams/${e}/pages`,{method:"POST",body:{branch:s.deployBranch,path:s.deployPath}});s.pagesByTeamId[e]=a.pages;let t=a.pages.htmlUrl||`https://uptpc.github.io/${a.githubRepo}/`,i=a.pages.branchCreated?` Creamos autom\xE1ticamente la rama "${s.deployBranch}" desde main.`:"";$("portal-alert",`GitHub Pages configurado en ${s.deployBranch} (${s.deployPath}).${i} En 1-3 minutos estar\xE1 visible en ${t}`,"success")}catch(a){let t=a instanceof Error?a.message:"No se pudo activar GitHub Pages para este repositorio.";s.pagesErrorByTeamId[e]=t,$("portal-alert",t,"danger")}finally{s.pagesSavingTeamId===e&&(s.pagesSavingTeamId=null),C()}}function Ce(e,a){let t=document.getElementById("portal-deploy-container"),i=document.getElementById("deploy-pages-top-badge");if(!t)return;let r=e?.githubRepo||"<tu-repo>",o=`https://uptpc.github.io/${r}/`,d=e?s.pagesByTeamId[e.id]:void 0,l=e?s.pagesErrorByTeamId[e.id]:void 0,m=e!==null&&s.pagesLoadingTeamId===e.id,u=e!==null&&s.pagesSavingTeamId===e.id,p=a==="CLOSED",g=d?.htmlUrl||o,y=`# Desde la carpeta de tu repositorio clonado:
cd ${r}
# Si usas Vite/React/Astro primero compila si es necesario
npx vercel login
npx vercel --prod`;i&&(i.className="badge border",e?u?(i.classList.add("bg-info-subtle","border-info-subtle"),i.textContent="Activando GitHub Pages..."):m&&!d?(i.classList.add("bg-info-subtle","border-info-subtle"),i.textContent="Consultando GitHub Pages..."):d?.enabled?(i.classList.add("bg-success-subtle","text-success","border-success-subtle"),i.textContent=`GitHub Pages Activo (${d.branch??s.deployBranch})`):(i.classList.add("bg-warning-subtle","border-warning-subtle"),i.textContent="GitHub Pages sin activar"):(i.classList.add("bg-secondary-subtle","border-secondary-subtle"),i.textContent="Registra o selecciona un equipo"));let v=!e||u||p,x=e?`
      <div class="p-3 rounded border mb-3" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
          <span class="fw-bold small">Estado actual en UPTPC/${n(e.githubRepo)}</span>
          ${Qe(d)}
        </div>
        ${d?.enabled?`<div class="small mt-1">
                 <div class="mb-1">
                   Enlace p\xFAblico:
                   <a href="${n(g)}" target="_blank" rel="noopener" class="fw-bold text-break text-decoration-none">${n(g)}</a>
                   <button type="button" class="btn btn-xs btn-outline-uptpc ms-1 js-copy-text" data-copy-text="${n(g)}">
                     <i class="bi bi-clipboard me-1"></i>Copiar URL
                   </button>
                 </div>
                 <div class="text-muted">
                   Fuente activa: rama <code>${n(d.branch??s.deployBranch)}</code> &bull; carpeta <code>${n(d.path??s.deployPath)}</code>
                 </div>
               </div>`:`<div class="small text-muted mt-1">
                 Tu URL p\xFAblica ser\xE1: <code>${n(o)}</code>. Selecciona la rama abajo y pulsa <strong>Activar GitHub Pages</strong>.
               </div>`}
        ${d?.warning?`<div class="small text-danger mt-2"><i class="bi bi-exclamation-triangle me-1"></i>${n(d.warning)}</div>`:""}
        ${l?`<div class="small text-danger mt-2"><i class="bi bi-exclamation-octagon me-1"></i>${n(l)}</div>`:""}
      </div>`:`
      <div class="alert alert-warning small mb-3">
        <i class="bi bi-info-circle me-1"></i>
        Cuando registres tu equipo o te unas con tu Capit\xE1n en esta olimpiada, aqu\xED podr\xE1s activar GitHub Pages con un clic para <code>https://uptpc.github.io/&lt;tu-repo&gt;/</code>.
      </div>`;t.innerHTML=`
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
            ${x}
            <div class="row g-2 mb-3">
              <div class="col-sm-7">
                <label class="form-label small fw-semibold mb-1" for="deploy-pages-branch">Rama a publicar</label>
                <select id="deploy-pages-branch" class="form-select form-select-sm" ${v?"disabled":""}>
                  <option value="produccion" ${s.deployBranch==="produccion"?"selected":""}>produccion (Recomendada: no ensucia main)</option>
                  <option value="main" ${s.deployBranch==="main"?"selected":""}>main (Solo HTML/CSS/JS directo en ra\xEDz)</option>
                </select>
              </div>
              <div class="col-sm-5">
                <label class="form-label small fw-semibold mb-1" for="deploy-pages-path">Carpeta origen</label>
                <select id="deploy-pages-path" class="form-select form-select-sm" ${v?"disabled":""}>
                  <option value="/" ${s.deployPath==="/"?"selected":""}>/ (ra\xEDz)</option>
                  <option value="/docs" ${s.deployPath==="/docs"?"selected":""}>/docs</option>
                </select>
              </div>
            </div>
            <div class="d-flex flex-wrap gap-2 mb-3">
              <button type="button" id="btn-activate-pages" class="btn btn-sm btn-uptpc" ${v?"disabled":""}>
                <i class="bi bi-rocket-takeoff me-1"></i>${u?"Activando...":d?.enabled?"Actualizar GitHub Pages":"Activar GitHub Pages"}
              </button>
              <button type="button" id="btn-refresh-pages" class="btn btn-sm btn-outline-uptpc" ${!e||m||u?"disabled":""}>
                <i class="bi bi-arrow-clockwise me-1"></i>${m?"Consultando...":"Actualizar estado"}
              </button>
            </div>
            ${p?'<div class="small text-muted mb-2"><i class="bi bi-lock me-1"></i>Olimpiada cerrada: solo un administrador puede cambiar Pages.</div>':""}
          </div>
          <div class="alert alert-light border small mb-0">
            <strong><i class="bi bi-lightbulb me-1 text-warning"></i>Consejos clave para que no d\xE9 error 404 ni estilos rotos:</strong>
            <ul class="mb-0 ps-3 mt-1">
              <li>La rama elegida debe tener un archivo <code>index.html</code> dentro de la carpeta seleccionada (si usas <code>produccion</code>, cr\xE9ala o sube all\xED tu build; el bot\xF3n la crea desde <code>main</code> si no existe).</li>
              <li>Tu web cargar\xE1 bajo <code>/${n(r)}/</code>: en HTML usa rutas relativas (<code>./estilos.css</code>, <code>./app.js</code>, NO <code>/estilos.css</code>).</li>
              <li>Si usas <strong>Vite / React / Vue</strong>, configura <code>base: './'</code> en <code>vite.config.*</code> antes de compilar.</li>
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
              <span class="badge bg-info-subtle border border-info-subtle">Ideal para Node / React / Vite / Next</span>
            </div>
            <p class="small text-muted mb-3">
              El plan gratuito (<em>Hobby</em>) de Vercel <strong>bloquea importar repositorios de organizaciones de GitHub como <code>UPTPC</code></strong> desde su p\xE1gina web. Para publicar gratis en Vercel, hazlo en 2 minutos desde tu PC con <strong>Vercel CLI</strong>:
            </p>
            <div class="p-3 rounded border mb-3" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                <span class="fw-bold small">Comandos para publicar en Vercel</span>
                <button type="button" class="btn btn-xs btn-outline-uptpc js-copy-text" data-copy-text="${n(y)}">
                  <i class="bi bi-clipboard me-1"></i>Copiar comandos
                </button>
              </div>
              <div class="code-snippet mb-0">${n(y)}</div>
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
    </div>`}function C(){let e=document.getElementById("portal-repo-spotlight"),a=document.getElementById("portal-repo-spotlight-body"),t=document.getElementById("git-guide-personalized-box"),i=document.getElementById("git-mode-https"),r=document.getElementById("git-mode-ssh");if(i?.classList.toggle("active",s.gitProtocolMode==="https"),r?.classList.toggle("active",s.gitProtocolMode==="ssh"),!s.participant){e?.classList.add("d-none"),a&&(a.innerHTML=""),t&&(t.innerHTML=""),Ce(null,void 0);return}let o=A(),d=B(),l=me(),m=l?null:s.myTeams[0]??null;l&&!s.pagesByTeamId[l.id]&&s.pagesLoadingTeamId!==l.id&&!s.pagesErrorByTeamId[l.id]&&He(l.id);let u=l?s.pagesByTeamId[l.id]:void 0,p=s.participant.githubUsername,g=Math.max(1,o?.maxReposPerCaptain??1),y=d.filter(f=>j(f.members,p)).length,v=!!(o&&o.status==="ACTIVE")&&g>1&&y<g,x=s.participant.displayName||p,T=l?.members.find(f=>f.github.toLowerCase()===p.toLowerCase()),M=T?.isCaptain?"Capit\xE1n del Equipo":T?.role||"Integrante",b=ge({repoSlug:l?.githubRepo,repoUrl:l?.githubUrl,githubUsername:p,displayName:x,protocol:s.gitProtocolMode});if(e&&a&&(e.classList.remove("d-none"),l?a.innerHTML=`
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span class="badge bg-success-subtle border border-success-subtle">
                <i class="bi bi-git me-1"></i>TU REPOSITORIO DE TRABAJO
              </span>
              <span class="badge bg-primary-subtle border border-primary-subtle">
                <i class="bi bi-person-badge me-1"></i>@${n(p)} &bull; ${n(M)}
              </span>
              ${g>1?`<span class="badge bg-info-subtle border border-info-subtle">Repos capit\xE1n: ${y}/${g}</span>`:""}
              ${u?.enabled&&u.htmlUrl?`<a href="${n(u.htmlUrl)}" target="_blank" rel="noopener" class="badge bg-success-subtle text-success border border-success-subtle text-decoration-none">
                       <i class="bi bi-globe2 me-1"></i>GitHub Pages en vivo
                     </a>`:""}
            </div>
            ${d.length>1?`<div class="mb-2" style="max-width: 360px;">
                     <select class="form-select form-select-sm js-active-team-select" aria-label="Seleccionar repositorio activo">
                       ${d.map(f=>`<option value="${f.id}" ${f.id===l.id?"selected":""}>${n(f.teamName)} \u2014 UPTPC/${n(f.githubRepo)}</option>`).join("")}
                     </select>
                   </div>`:""}
            <h2 class="h4 fw-bold mb-1 text-break">
              <a href="${n(b.repoUrl)}" target="_blank" rel="noopener" class="text-decoration-none text-neon-cyan">
                <i class="bi bi-github me-2"></i>UPTPC/${n(b.repoSlug)}
              </a>
            </h2>
            <div class="small text-muted">
              Proyecto: <strong class="text-dark">${n(l.projectName)}</strong> &bull;
              Equipo: <strong class="text-dark">${n(l.teamName)}</strong>
              ${o?` &bull; ${n(o.name)}`:""}
            </div>
            <div class="small mt-2">
              <span class="text-muted">Direcci\xF3n Git (${s.gitProtocolMode.toUpperCase()}):</span>
              <code class="ms-1 text-break">${n(b.cloneUrl)}</code>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2 align-items-center">
            <a href="${n(b.invitationsUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-olimpiadas-cta">
              <i class="bi bi-envelope-check me-1"></i>1. Aceptar Invitaci\xF3n
            </a>
            <a href="${n(b.repoUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-uptpc">
              <i class="bi bi-box-arrow-up-right me-1"></i>Abrir Repositorio
            </a>
            <button type="button" class="btn btn-sm btn-outline-uptpc js-copy-text" data-copy-text="${n(b.cloneUrl)}">
              <i class="bi bi-clipboard me-1"></i>Copiar URL ${s.gitProtocolMode.toUpperCase()}
            </button>
            <button type="button" class="btn btn-sm btn-outline-uptpc js-goto-git-guide">
              <i class="bi bi-terminal me-1"></i>Ver Comandos Git
            </button>
            <button type="button" class="btn btn-sm btn-outline-uptpc js-goto-deploy-guide">
              <i class="bi bi-globe2 me-1"></i>Publicar Web (Pages/Vercel)
            </button>
            ${v?`<button type="button" class="btn btn-sm btn-outline-uptpc js-goto-register-tab">
                     <i class="bi bi-plus-circle me-1"></i>Crear otro repo (${y}/${g})
                   </button>`:""}
          </div>
        </div>`:m?a.innerHTML=`
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span class="badge bg-warning-subtle border border-warning-subtle mb-2">
              <i class="bi bi-arrow-left-right me-1"></i>EQUIPO EN OTRA OLIMPIADA
            </span>
            <div class="fw-bold">
              @${n(p)}, a\xFAn no tienes repositorio en ${o?`"${n(o.name)}"`:"esta olimpiada"}.
            </div>
            <div class="small text-muted mt-1">
              Tu repositorio activo est\xE1 en <strong>${n(m.olympiadName)}</strong>:
              <a href="${n(m.githubUrl)}" target="_blank" rel="noopener" class="fw-semibold text-decoration-none">
                UPTPC/${n(m.githubRepo)}
              </a>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-sm btn-uptpc js-switch-olympiad" data-switch-olympiad="${m.olympiadId}">
              <i class="bi bi-award me-1"></i>Cambiar a ${n(m.olympiadName)}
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
              \xA1Hola @${n(p)}! A\xFAn no tienes un repositorio asignado para trabajar.
            </div>
            <div class="small text-muted mt-1">
              Para crear tu repositorio oficial en <code>UPTPC/</code>, registra tu equipo o p\xEDdele al <strong>Capit\xE1n</strong> de tu grupo que agregue tu usuario <code>@${n(p)}</code>.
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            ${o?.status==="ACTIVE"?'<button type="button" class="btn btn-sm btn-uptpc js-goto-register-tab"><i class="bi bi-rocket-takeoff me-1"></i>Registrar Mi Equipo</button>':""}
            <button type="button" class="btn btn-sm btn-outline-uptpc js-goto-git-guide">
              <i class="bi bi-terminal me-1"></i>Ver Gu\xEDa Git
            </button>
          </div>
        </div>`),t){let f=b.hasRepo?`
        <div class="p-3 rounded border mb-3" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div class="small">
              <div class="fw-bold text-neon-cyan">
                <i class="bi bi-person-check-fill me-1"></i>Comandos listos para @${n(p)}
              </div>
              <div class="mt-1">
                Repositorio destino:
                <a href="${n(b.repoUrl)}" target="_blank" rel="noopener" class="fw-bold text-decoration-none">
                  UPTPC/${n(b.repoSlug)}
                </a>
              </div>
            </div>
            <div class="d-flex flex-wrap gap-1">
              <button type="button" class="btn btn-xs btn-uptpc js-copy-text" data-copy-text="${n(b.fullScript)}">
                <i class="bi bi-clipboard-check me-1"></i>Copiar todos los pasos
              </button>
            </div>
          </div>
        </div>`:`
        <div class="alert alert-warning small mb-3">
          <div class="fw-bold mb-1">
            <i class="bi bi-exclamation-triangle-fill me-1"></i>A\xFAn no tienes repositorio en esta olimpiada (@${n(p)})
          </div>
          <div>
            Los ejemplos debajo usan <code>&lt;tu-repo&gt;</code>. Registra tu equipo (o \xFAnete con tu Capit\xE1n) y esta gu\xEDa se actualizar\xE1 autom\xE1ticamente con el enlace real de tu proyecto.
          </div>
          ${m?`<button type="button" class="btn btn-xs btn-uptpc mt-2 js-switch-olympiad" data-switch-olympiad="${m.olympiadId}"><i class="bi bi-award me-1"></i>Usar mi repo de ${n(m.olympiadName)} (UPTPC/${n(m.githubRepo)})</button>`:""}
        </div>`,L=`
      <div class="p-3 rounded border" style="border-color: var(--uptpc-blue-border) !important;">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
          <div class="fw-bold small">
            <span class="badge bg-primary me-1">Paso 1</span>Acepta tu invitaci\xF3n en GitHub (Obligatorio)
          </div>
          <a href="${n(b.invitationsUrl)}" target="_blank" rel="noopener" class="btn btn-xs btn-olimpiadas-cta">
            <i class="bi bi-envelope-check me-1"></i>Abrir Invitaciones
          </a>
        </div>
        <div class="small text-muted">
          Antes de hacer <code>git push</code>, entra a
          <a href="${n(b.invitationsUrl)}" target="_blank" rel="noopener" class="text-break">${n(b.invitationsUrl)}</a>
          y pulsa <strong>Accept invitation</strong>. Sin esto, GitHub bloquear\xE1 tus subidas.
        </div>
      </div>`;t.innerHTML=`
      ${f}
      <div class="d-flex flex-column gap-2 mb-3">
        ${L}
        ${q({stepNumber:2,title:"Configura tu usuario (solo la primera vez en esa PC)",hint:`Si usas el correo de tu cuenta GitHub (o <code>${n(b.gitUserEmailHint)}</code>), tus commits contar\xE1n para <strong>@${n(p)}</strong> en la Tabla de Avances.`,commands:b.firstTimeConfigCommands})}
        ${q({stepNumber:3,title:`Descarga (clona) tu repositorio en tu PC (${s.gitProtocolMode.toUpperCase()})`,hint:s.gitProtocolMode==="https"?"Si Git te pide contrase\xF1a por HTTPS, pega tu <strong>Personal Access Token (PAT)</strong> de GitHub o inicia sesi\xF3n en VS Code.":"Usa este comando si ya agregaste tu llave p\xFAblica SSH en tu cuenta de GitHub.",commands:b.cloneCommands})}
        ${q({stepNumber:4,title:"Crea tu rama de trabajo (opcional: avance o produccion)",hint:"Trabajar en <code>avance</code> evita da\xF1ar <code>main</code> mientras pruebas cambios.",commands:b.workBranchCommands})}
        ${q({stepNumber:5,title:"Guarda tus cambios y s\xFAbelos a GitHub",hint:"Ejecuta estos comandos cada vez que completes una mejora.",commands:b.saveAndPushCommands})}
        ${q({stepNumber:6,title:"Entrega final en la rama oficial main (la \xFAnica que se eval\xFAa)",hint:"Antes del cierre, fusiona tu trabajo en <code>main</code> y s\xFAbelo.",commands:b.deliverMainCommands})}
      </div>
      <div class="alert alert-light border small mb-0">
        <i class="bi bi-info-circle me-1 text-primary"></i>
        Despu\xE9s de hacer <code>git push</code>, entra a <strong>Tabla de Avances</strong> y presiona <strong>Sincronizar desde GitHub</strong> para ver tus commits en Turso.
      </div>`}Ce(l,o?.status)}function ue(){Xe();let e=A();if(e&&K(e),C(),!s.participant)return;let a=c("participant-avatar");s.participant.avatarUrl?(a.src=s.participant.avatarUrl,a.classList.remove("d-none")):a.classList.add("d-none"),c("participant-identity").textContent=`${s.participant.displayName} (@${s.participant.githubUsername})`,c("participant-auth-mode").textContent=s.participant.authMode==="github_oauth"?"Conectado con GitHub \u2022 Acceso habilitado a inscripci\xF3n, l\xEDnea de tiempo y clasificaci\xF3n":"Sesi\xF3n verificada \u2022 Acceso habilitado a avances de tu repositorio";let t=c("my-teams-list");if(s.myTeams.length===0){t.innerHTML=`
      <div class="col-12 small text-muted">
        Tu usuario <code>@${n(s.participant.githubUsername)}</code> a\xFAn no pertenece a un equipo inscrito. Completa el formulario de <strong>Registrar Equipo</strong> abajo para crear tu repositorio en <code>UPTPC/</code>.
      </div>`;return}t.innerHTML=s.myTeams.map(i=>{let r=j(i.members,s.participant?.githubUsername||""),o=r?'<span class="badge bg-warning text-dark ms-1"><i class="bi bi-star-fill me-1"></i>Capit\xE1n</span>':"",d=r?`<button type="button" class="btn btn-sm btn-outline-uptpc btn-manage-team-members" data-olympiad-id="${i.olympiadId}" data-team-id="${i.id}">
             <i class="bi bi-people-fill me-1"></i>Gestionar Equipo
           </button>`:"";return`
    <div class="col-md-6">
      <div class="p-2 rounded border d-flex flex-wrap justify-content-between align-items-center gap-2" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
        <div class="small">
          <div class="fw-bold" style="color: var(--uptpc-blue);">${n(i.projectName)} <span class="text-muted fw-normal">(${n(i.teamName)})</span>${o}</div>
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
    </div>`}).join(""),t.querySelectorAll(".btn-view-my-progress").forEach(i=>{i.addEventListener("click",()=>{let r=i,o=Number(r.dataset.olympiadId),d=Number(r.dataset.teamId);o&&d&&de(o,d,!1)})}),t.querySelectorAll(".btn-manage-team-members").forEach(i=>{i.addEventListener("click",()=>{let o=Number(i.dataset.teamId),d=s.myTeams.find(m=>m.id===o);if(!d)return;let l=s.olympiads.find(m=>m.id===d.olympiadId);$e({team:d,maxMembers:l?.maxMembers??4,onSaved:async()=>{await G(),await I()}})})})}async function G(){let e=await w("/my-teams");s.participant=e.participant,s.myTeams=e.teams,ue()}async function Re(){let e=await w("/auth/github/status");s.oauthEnabled=e.oauthEnabled,s.participant=e.participant,s.participant?await G():ue()}function Ie(){let e=Ee(s.rubrics),a=s.rubrics.length,t=`${a} ${a===1?"criterio":"criterios"} \u2022 Total: ${e} pts`,i=document.getElementById("portal-register-rubrics-badge"),r=document.getElementById("portal-register-rubrics-list");i&&(i.textContent=`Total: ${e} pts`),r&&(r.innerHTML=we(s.rubrics));let o=document.getElementById("portal-rules-rubrics-badge"),d=document.getElementById("portal-rules-rubrics-container");o&&(o.textContent=t),d&&(d.innerHTML=ae(s.rubrics));let l=document.getElementById("portal-leaderboard-rubrics-badge"),m=document.getElementById("portal-leaderboard-rubrics-container");l&&(l.textContent=t),m&&(m.innerHTML=ae(s.rubrics))}async function z(){if(!s.selectedOlympiadId){s.rubrics=[],s.rubricsOlympiadId=null,Ie();return}let e=s.selectedOlympiadId,a=await w(`/rubrics?olympiadId=${e}`);s.rubrics=a.rubrics,s.rubricsOlympiadId=e,Ie()}async function W(){let e=c("leaderboard-body");if(!s.selectedOlympiadId){s.teams=[],e.innerHTML=te([]);return}let a=await w(`/teams?olympiadId=${s.selectedOlympiadId}`);s.teams=a.teams;let t=new Set(s.myTeams.map(i=>i.id));e.innerHTML=te(s.teams,{inspectableTeamIds:t,highlightTeamIds:t,olympiadStatus:A()?.status}),Te(e,s.teams,i=>{!s.selectedOlympiadId||!t.has(i.id)||le({olympiadId:s.selectedOlympiadId,teamId:i.id,projectName:i.projectName,teamName:i.teamName,githubRepo:i.githubRepo,githubUrl:i.githubUrl,canSync:!0,onAfterSync:()=>I()})})}function ke(){let e=c("progress-timeline-container"),a=s.lastProgress;if(!a){e.innerHTML="";return}e.innerHTML=oe(a.logs,{typeFilter:s.timelineTypeFilter,userFilter:s.timelineUserFilter,branchFilter:s.timelineBranchFilter})}function Ze(e){let a=c("progress-all-teams-summary-body");if(e.length===0){a.innerHTML=`
      <tr>
        <td colspan="6" class="text-center text-muted py-3 small">
          A\xFAn no hay grupos registrados en esta olimpiada.
        </td>
      </tr>`;return}let t=new Set(s.myTeams.map(i=>i.id));a.innerHTML=e.map(i=>{let r=t.has(i.teamId),o=r?'<span class="badge bg-primary ms-1" style="font-size: 0.68rem;">Tu equipo</span>':"",d=r?` <button type="button" class="btn btn-xs btn-outline-uptpc ms-1 js-summary-open-modal" data-team-id="${i.teamId}">
              <i class="bi bi-diagram-3 me-1"></i>Modal
            </button>`:"";return`
        <tr class="${r?"table-primary uptpc-my-team-row":""}">
          <td>
            <div class="fw-bold text-break" style="font-size: 0.86rem;">${n(i.teamName)}${o}${d}</div>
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
        </tr>`}).join(""),a.querySelectorAll(".js-summary-open-modal").forEach(i=>{i.addEventListener("click",()=>{let r=Number(i.dataset.teamId),o=e.find(d=>d.teamId===r);!o||!s.selectedOlympiadId||!t.has(r)||le({olympiadId:s.selectedOlympiadId,teamId:o.teamId,projectName:o.projectName,teamName:o.teamName,githubRepo:o.githubRepo,githubUrl:o.githubUrl,canSync:!0,onAfterSync:()=>I()})})})}function D(e,a){if(s.lastProgress=e,Ze(e.teamSummaries),!a)return;c("progress-kpis").innerHTML=se(e.totals);let t=c("progress-members-cards");c("btn-clear-user-filter").classList.toggle("d-none",!s.timelineUserFilter),t.innerHTML=re(e.userSummaries,s.timelineUserFilter),t.querySelectorAll(".member-contrib-card").forEach(d=>{d.addEventListener("click",()=>{let l=d.dataset.username||"";s.timelineUserFilter=s.timelineUserFilter.toLowerCase()===l.toLowerCase()?"":l,D(e,!0)})});let r=c("progress-branches-cards");c("btn-clear-branch-filter").classList.toggle("d-none",!s.timelineBranchFilter),r.innerHTML=ne(e.branchInsights,s.timelineBranchFilter),r.querySelectorAll(".branch-card-clickable").forEach(d=>{d.addEventListener("click",()=>{let l=d.dataset.branch||"";s.timelineBranchFilter=s.timelineBranchFilter===l?"":l,D(e,!0)})}),ke()}async function J(){if(!s.selectedOlympiadId)return;Se();let e=s.activeMyTeamId,a=new URLSearchParams({olympiadId:String(s.selectedOlympiadId)});e&&a.set("teamId",String(e));let t=await w(`/progress?${a.toString()}`);D(t,!!e)}async function et(e){if(e.preventDefault(),!s.selectedOlympiadId){$("portal-alert","Debes seleccionar una olimpiada activa.","warning");return}let a=c("reg-project-name").value.trim(),t=c("reg-team-name").value.trim(),i=c("reg-description").value.trim(),r=[];document.querySelectorAll(".member-row").forEach((l,m)=>{let u=l.querySelector(".member-name").value.trim(),p=l.querySelector(".member-github").value.trim().replace(/^@+/,""),g=l.querySelector(".member-role")?.value.trim()||"";u&&p&&r.push({name:u,github:p,...g?{role:g}:{},...m===0?{isCaptain:!0}:{}})});let o=c("btn-register-submit"),d=c("register-loading");o.disabled=!0,d.classList.remove("d-none");try{let l=await w("/teams/register",{method:"POST",body:{olympiadId:s.selectedOlympiadId,projectName:a,teamName:t,description:i,members:r}}),m=l.collaborators.map(p=>{let g=p.status==="invited"||p.status==="already_collaborator"?"bg-success":"bg-warning text-dark",y=p.status==="invited"?"Invitaci\xF3n enviada":p.status==="already_collaborator"?"Colaborador activo":p.detail||p.status;return`<li><code>@${n(p.username)}</code> \u2014 <span class="badge ${g}">${n(y)}</span></li>`}).join(""),u=c("register-result");u.classList.remove("d-none"),u.innerHTML=`
      <div class="alert alert-success border-success-subtle">
        <h3 class="h6 fw-bold mb-2"><i class="bi bi-check-circle-fill me-1"></i>\xA1Equipo registrado y repositorio creado en UPTPC!</h3>
        <p class="small mb-2">
          Repositorio oficial:
          <a href="${n(l.team.githubUrl)}" target="_blank" rel="noopener" class="fw-bold">${n(l.team.githubUrl)}</a>
        </p>
        <p class="small mb-2">
          <strong>Paso obligatorio para cada integrante:</strong> aceptar la invitaci\xF3n en
          <a href="${n(l.invitationsUrl)}" target="_blank" rel="noopener" class="fw-bold">${n(l.invitationsUrl)}</a>
        </p>
        <ul class="small mb-3">${m}</ul>
        <div class="code-snippet mb-0">git clone ${n(l.team.githubUrl)}.git
cd ${n(l.team.githubRepo)}
git checkout -b avance
git push -u origin avance</div>
      </div>
    `,c("team-register-form").reset(),s.activeMyTeamId=l.team.id,await Re(),await I(),Z({title:"\xA1Equipo Registrado en UPTPC!",message:`Repositorio creado y vinculado a tu sesi\xF3n de GitHub. Ya puedes ver la l\xEDnea de tiempo y avances de "${l.team.teamName}".`,variant:"success",details:[{label:"Proyecto",value:l.team.projectName},{label:"Equipo",value:l.team.teamName},{label:"Repositorio",value:`UPTPC/${l.team.githubRepo}`}]},"portal-alert")}catch(l){Z({title:"No se pudo registrar el equipo",message:l instanceof Error?l.message:"Error registrando equipo.",variant:"danger"},"portal-alert")}finally{o.disabled=A()?.status!=="ACTIVE",d.classList.add("d-none")}}async function I(){await Promise.all([W(),z()]);let e=A();e&&K(e),C(),await J()}async function tt(){Le("portal"),V(),V(),c("btn-add-member").addEventListener("click",()=>V()),c("team-register-form").addEventListener("submit",i=>void et(i)),c("olympiad-select").addEventListener("change",i=>{let r=Number(i.target.value);s.selectedOlympiadId=r||null,s.activeMyTeamId=null,s.timelineUserFilter="",s.timelineBranchFilter="",X(),I()}),c("progress-team-filter").addEventListener("change",i=>{s.activeMyTeamId=Number(i.target.value)||null,s.timelineUserFilter="",s.timelineBranchFilter="",J()}),c("btn-clear-user-filter").addEventListener("click",()=>{s.timelineUserFilter="",s.lastProgress&&D(s.lastProgress,!!s.activeMyTeamId)}),c("btn-clear-branch-filter").addEventListener("click",()=>{s.timelineBranchFilter="",s.lastProgress&&D(s.lastProgress,!!s.activeMyTeamId)}),document.querySelectorAll(".timeline-type-btn").forEach(i=>{i.addEventListener("click",()=>{document.querySelectorAll(".timeline-type-btn").forEach(r=>r.classList.remove("active")),i.classList.add("active"),s.timelineTypeFilter=i.dataset.type||"ALL",ke()})}),c("btn-participant-logout").addEventListener("click",async()=>{await w("/auth/github/logout",{method:"POST"}),s.participant=null,s.myTeams=[],s.activeMyTeamId=null,s.rubrics=[],s.rubricsOlympiadId=null,s.pagesByTeamId={},s.pagesErrorByTeamId={},s.pagesLoadingTeamId=null,s.pagesSavingTeamId=null,ue()}),c("btn-sync-my-teams").addEventListener("click",async()=>{let r=B()[0]??s.myTeams[0];if(!r)return;let o=c("btn-sync-my-teams");o.disabled=!0;try{await de(r.olympiadId,r.id,!0),$("portal-alert","Commits, merges y ramas sincronizados desde GitHub hacia Turso.","success")}catch(d){$("portal-alert",d instanceof Error?d.message:"Error sincronizando avances.","danger")}finally{o.disabled=!1}}),c("btn-refresh-leaderboard").addEventListener("click",()=>void Promise.all([W(),z()]));let e=i=>{c("tab-btn-rules").click(),window.setTimeout(()=>{document.getElementById(i)?.scrollIntoView({behavior:"smooth",block:"start"})},150)};document.querySelectorAll(".js-goto-rules-rubrics").forEach(i=>{i.addEventListener("click",()=>e("portal-rules-rubrics-card"))}),c("git-mode-https").addEventListener("click",()=>{s.gitProtocolMode="https",C()}),c("git-mode-ssh").addEventListener("click",()=>{s.gitProtocolMode="ssh",C()}),document.addEventListener("click",i=>{let r=i.target;if(!r)return;let o=r.closest(".js-copy-text");if(o){let l=o.dataset.copyText??"";l&&Ke(o,l);return}if(r.closest("#btn-activate-pages")){let l=me();l&&Ye(l.id);return}if(r.closest("#btn-refresh-pages")){let l=me();l&&He(l.id,!0);return}if(r.closest(".js-goto-deploy-guide")){e("portal-deploy-card");return}if(r.closest(".js-goto-git-guide")){e("portal-git-guide-card");return}if(r.closest(".js-goto-register-tab")){c("tab-btn-register").click(),window.setTimeout(()=>{document.getElementById("tab-register")?.scrollIntoView({behavior:"smooth",block:"start"})},150);return}let d=r.closest(".js-switch-olympiad");if(d){let l=Number(d.dataset.switchOlympiad);l&&s.olympiads.some(m=>m.id===l)&&(s.selectedOlympiadId=l,s.activeMyTeamId=null,s.timelineUserFilter="",s.timelineBranchFilter="",X(),I())}}),document.addEventListener("change",i=>{let r=i.target;if(!r)return;if(r.id==="deploy-pages-branch"){let m=r.value;s.deployBranch=m==="main"?"main":"produccion";return}if(r.id==="deploy-pages-path"){let m=r.value;s.deployPath=m==="/docs"?"/docs":"/";return}let o=r.closest(".js-active-team-select");if(!o)return;let d=Number(o.value);if(!d)return;s.activeMyTeamId=d,s.timelineUserFilter="",s.timelineBranchFilter="";let l=A();l&&K(l),C(),J()}),document.querySelectorAll(".js-open-git-pdf-modal").forEach(i=>{i.addEventListener("click",()=>{ve({title:"Hoja de Referencia para GitHub Git (v1.1.1)",subtitle:"Gu\xEDa r\xE1pida oficial de comandos Git \u2022 2 p\xE1ginas",viewUrl:"/olimpiadas/api/resources/git-cheatsheet#view=FitH",downloadUrl:"/olimpiadas/api/resources/git-cheatsheet?download=1",downloadFileName:"Hoja-de-Referencia-GitHub-Git.pdf"})})}),c("btn-sync-progress").addEventListener("click",async()=>{if(!s.selectedOlympiadId)return;let i=c("btn-sync-progress");i.disabled=!0;try{let r=await w("/sync",{method:"POST",body:{olympiadId:s.selectedOlympiadId}});await I(),s.participant&&await G(),$("portal-alert",`Sincronizaci\xF3n completada: ${r.syncedTeams} equipo(s), ${r.newLogs} nuevo(s) evento(s) guardados en Turso.`,r.errors.length>0?"warning":"success")}catch(r){$("portal-alert",r instanceof Error?r.message:"Error sincronizando GitHub.","danger")}finally{i.disabled=!1}});let t=new URLSearchParams(window.location.search).get("oauth");t==="unconfigured"?$("portal-alert","Falta configurar GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET en Vercel para el inicio de sesi\xF3n OAuth con GitHub.","warning"):t==="error"&&$("portal-alert","No se pudo completar el inicio de sesi\xF3n con GitHub. Intenta nuevamente.","danger");try{if(await Re(),!s.participant)return;let i=await w("/olympiads");if(s.olympiads=i.olympiads,X(),t==="ok"&&s.myTeams.length>0){let r=B()[0]??s.myTeams[0];await de(r.olympiadId,r.id,!0),$("portal-alert",`\xA1Bienvenido @${s.participant.githubUsername}! Mostrando la l\xEDnea de tiempo y avances de "${r.teamName}".`,"success")}else await I()}catch(i){$("portal-alert",i instanceof Error?i.message:"No se pudieron cargar las olimpiadas.","danger")}}tt();
//# sourceMappingURL=portal.js.map
