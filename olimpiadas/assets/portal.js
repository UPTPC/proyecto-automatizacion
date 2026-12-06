var dt=Object.defineProperty;var mt=(e,t,a)=>t in e?dt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:a}):e[t]=a;var Se=(e,t,a)=>mt(e,typeof t!="symbol"?t+"":t,a);var se="UPTPC";var k=["Capit\xE1n / L\xEDder T\xE9cnico","Programador Full-Stack","Programador Backend","Programador Frontend","Dise\xF1ador UI/UX","Fusionador (Integrador Git / Merges)","Verificador / QA (Pruebas)","Remaster / Refactorizador","Arquitecto de Software","Base de Datos / DevOps","Documentador / Presentaci\xF3n","Seguridad / Auditor"],ut=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],At=ut[0];function V(e){let t=e.trim();return t?(t=t.replace(/^https?:\/\/(?:www\.)?github\.com\//i,""),t=t.replace(/^(?:www\.)?github\.com\//i,""),t=t.split(/[/?#]/)[0]??"",t.trim().replace(/^@+/,"")):""}function He(e){let t=e.trim();return t?(t=t.replace(/^https?:\/\/(?:www\.)?github\.com\//i,""),t=t.replace(/^(?:www\.)?github\.com\//i,""),t=t.replace(/^UPTPC\//i,""),t=t.replace(/\.git$/i,""),t=t.replace(/^\/+|\/+$/g,""),t.trim()):""}function Ue(e){return/^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/.test(e.trim())}function ne(e){return!Array.isArray(e)||e.length===0?null:e.find(t=>t.isCaptain)??e[0]??null}function N(e,t){let a=ne(e);return!a||!t?!1:a.github.toLowerCase()===V(t).toLowerCase()}function z(e){if(!e)return"Sin registro";let t=e.includes("T")?e:`${e.replace(" ","T")}Z`,a=new Date(t);return Number.isNaN(a.getTime())?e:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(a)}function ke(e){let t=(e.repoSlug??"").trim().replace(/^UPTPC\//i,""),a=t.length>0,s=a?t:"<tu-repo>",n=a?(e.repoUrl||`https://github.com/${se}/${s}`).replace(/\/+$/,""):`https://github.com/${se}/<tu-repo>`,o=`${n}/invitations`,d=`${n}.git`,m=`git@github.com:${se}/${s}.git`,l=e.protocol==="ssh"?"ssh":"https",p=l==="ssh"?m:d,u=(e.githubUsername??"").trim().replace(/^@+/,""),f=((e.displayName??"").trim()||u||"Tu Nombre").replace(/["`$\\]/g,"").trim()||u||"Tu Nombre",b=u?`${u}@users.noreply.github.com`:"<tu-usuario>@users.noreply.github.com",$=u?` (${u})`:"",w=[`git config --global user.name "${f}"`,`git config --global user.email "${b}"`].join(`
`),h=[`git clone ${p}`,`cd ${s}`].join(`
`),x=["git checkout -b avance","git push -u origin avance"].join(`
`),v=["git pull origin main","git add .",`git commit -m "feat: describir avance realizado${$}"`,"git push"].join(`
`),T=["git checkout main","git pull origin main","git merge avance","git push origin main"].join(`
`),y=[`# 1. Aceptar invitaci\xF3n primero en: ${o}`,"# 2. Configurar Git (solo la primera vez en tu PC)",w,"",`# 3. Descargar (clonar) el repositorio en tu PC (${l.toUpperCase()})`,h,"","# 4. Crear tu rama de trabajo opcional (avance o produccion)",x,"","# 5. Guardar tus cambios y subir avances",v,"","# 6. Consolidar entrega final en la rama oficial main (\xFAnica evaluada)",T].join(`
`);return{hasRepo:a,repoSlug:s,repoUrl:n,invitationsUrl:o,cloneUrl:p,httpsUrl:d,sshUrl:m,gitUserName:f,gitUserEmailHint:b,firstTimeConfigCommands:w,cloneCommands:h,workBranchCommands:x,saveAndPushCommands:v,deliverMainCommands:T,fullScript:y}}var pt="/olimpiadas/api",K=class extends Error{constructor(a,s){super(s);Se(this,"status");this.status=a}};async function M(e,t={}){let a=await fetch(`${pt}${e}`,{method:t.method??"GET",credentials:"same-origin",headers:t.body!==void 0?{"Content-Type":"application/json"}:void 0,body:t.body!==void 0?JSON.stringify(t.body):void 0}),s;try{s=await a.json()}catch{throw new K(a.status,`Respuesta inv\xE1lida del servidor (HTTP ${a.status}).`)}if(!a.ok||!s.ok){let n=s.ok?`Error HTTP ${a.status}`:s.error;throw new K(a.status,n)}return s.data}function r(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function c(e){let t=document.getElementById(e);if(!t)throw new Error(`Elemento #${e} no encontrado en el DOM.`);return t}function L(e,t,a="info"){let s=document.getElementById(e);s&&(s.innerHTML=`
    <div class="alert alert-${a} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${r(t)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}var bt={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function gt(){let e=document.getElementById("uptpc-feedback-modal");return e||(e=document.createElement("div"),e.id="uptpc-feedback-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function re(e,t){let a=e.variant??"info";t&&L(t,e.message,a);let s=bt[a],n=gt(),o=c("uptpc-fb-header"),d=c("uptpc-fb-close-x"),m=c("uptpc-fb-title"),l=c("uptpc-fb-icon"),p=c("uptpc-fb-message"),u=c("uptpc-fb-details"),g=c("uptpc-fb-ok");o.className=`modal-header ${s.headerCls}`,o.style.background=a==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",d.className=a==="warning"?"btn-close":"btn-close btn-close-white",m.textContent=e.title??s.defaultTitle,l.className=`bi ${s.iconCls}`,p.textContent=e.message,g.className=`btn btn-sm px-4 ${s.btnCls}`,e.details&&e.details.length>0?(u.classList.remove("d-none"),u.innerHTML=e.details.map(f=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${r(f.label)}:</span>
             <span class="fw-semibold text-end">${r(f.value)}</span>
           </div>`).join("")):(u.classList.add("d-none"),u.innerHTML=""),j(n)}function j(e){window.bootstrap?.Modal?.getOrCreateInstance(e).show()}function ft(){let e=document.getElementById("uptpc-image-modal");if(e)return e;e=document.createElement("div"),e.id="uptpc-image-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e);let t=c("uptpc-img-modal-zoom-btn"),a=c("uptpc-img-modal-img");return t.addEventListener("click",()=>{a.dataset.zoomMode==="full"?(a.dataset.zoomMode="fit",a.style.maxWidth="100%",a.style.maxHeight="76vh",t.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)'):(a.dataset.zoomMode="full",a.style.maxWidth="none",a.style.maxHeight="none",t.innerHTML='<i class="bi bi-fullscreen-exit me-1"></i>Ajustar a pantalla')}),e}function Re(e){let t=ft(),a=c("uptpc-img-modal-title"),s=c("uptpc-img-modal-meta"),n=c("uptpc-img-modal-body"),o=c("uptpc-img-modal-img"),d=c("uptpc-img-modal-zoom-btn");a.textContent=e.title||"Imagen del Evento",s.textContent=e.subtitle||"",o.dataset.zoomMode="fit",o.style.width="auto",o.style.height="auto",o.style.maxWidth="100%",o.style.maxHeight="76vh",d.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)',n.scrollTop=0,n.scrollLeft=0;let m=()=>{if(o.naturalWidth>0&&o.naturalHeight>0){let l=`${o.naturalWidth} \xD7 ${o.naturalHeight} px`;s.textContent=e.subtitle?`${e.subtitle} \u2022 ${l}`:l}};o.onload=m,o.alt=e.title||"Imagen del evento",o.src=e.imageUrl,m(),j(t)}function vt(){let e=document.getElementById("uptpc-pdf-modal");return e||(e=document.createElement("div"),e.id="uptpc-pdf-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function Be(e){let t=vt(),a=c("uptpc-pdf-modal-title"),s=c("uptpc-pdf-modal-subtitle"),n=c("uptpc-pdf-modal-frame"),o=c("uptpc-pdf-modal-download");a.textContent=e.title,s.textContent=e.subtitle||"",n.getAttribute("src")!==e.viewUrl&&n.setAttribute("src",e.viewUrl),o.href=e.downloadUrl,o.download=e.downloadFileName||"documento.pdf",j(t)}function Ne(e){let a={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[e]??{cls:"text-bg-secondary",label:e};return`<span class="badge ${a.cls}">${r(a.label)}</span>`}function je(e,t){if(e==="BRANCH")return t==="MEMBER_CHANGE"?'<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle"><i class="bi bi-people-fill me-1"></i>BIT\xC1CORA EQUIPO</span>':t==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-trash me-1"></i>RAMA ELIMINADA</span>':t==="UPDATED"?'<span class="badge bg-indigo-subtle text-primary border border-primary-subtle" style="background-color:#EEF2FF;"><i class="bi bi-arrow-up-circle me-1"></i>RAMA ACTUALIZADA</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-diagram-2 me-1"></i>RAMA CREADA</span>';let s={COMMIT:{cls:"bg-primary-subtle text-primary border border-primary-subtle",icon:"bi-git",label:"COMMIT"},MERGE:{cls:"bg-success-subtle text-success border border-success-subtle",icon:"bi-sign-merge-left",label:"MERGE"}}[e]??{cls:"bg-secondary",icon:"bi-circle",label:e};return`<span class="badge ${s.cls}"><i class="bi ${s.icon} me-1"></i>${r(s.label)}</span>`}function Oe(e){return e?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function le(e,t={}){if(e.length===0)return`
      <tr>
        <td colspan="${t.showNotes?9:8}" class="text-center text-muted py-4 small">
          ${r(t.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `;let a=t.olympiadStatus==="CLOSED";return[...e].sort((n,o)=>o.totalScore-n.totalScore||o.rubricScore-n.rubricScore||n.id-o.id).map((n,o)=>({...n,rank:o+1})).map(n=>{let o=t.inspectableTeamIds==="ALL"||t.inspectableTeamIds instanceof Set&&t.inspectableTeamIds.has(n.id),d=t.highlightTeamIds?.has(n.id)??!1,m;a?m=n.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1 Oro</span>':n.rank===2?'<span class="badge text-dark" style="background: linear-gradient(135deg, #f1f5f9, #94a3b8);"><i class="bi bi-trophy-fill me-1"></i>#2 Plata</span>':n.rank===3?'<span class="badge text-white" style="background: linear-gradient(135deg, #d97706, #92400e);"><i class="bi bi-trophy-fill me-1"></i>#3 Bronce</span>':`<span class="fw-semibold text-muted small">#${n.rank}</span>`:m=`<span class="fw-semibold text-muted small">#${n.rank}</span>`;let l=n.members.map(w=>`@${w.github}`).join(", "),p=t.showNotes?`<td class="small text-muted text-break" style="white-space: pre-line;">${r(n.evaluatorNotes||"\u2014")}</td>`:"",u=d?'<span class="badge bg-primary ms-1" style="font-size: 0.68rem;">Tu equipo</span>':"",g=o?`<div class="mt-1">
             <button type="button" class="btn btn-xs btn-outline-uptpc js-inspect-team" data-inspect-team-id="${n.id}">
               <i class="bi bi-diagram-3 me-1"></i>Ver ramas y l\xEDnea
             </button>
           </div>`:"",f=o?`class="team-row-clickable ${d?"table-primary uptpc-my-team-row":""}" data-inspect-team-id="${n.id}" title="Haz clic para ver ramas, aportes y l\xEDnea de tiempo"`:d?'class="table-primary uptpc-my-team-row"':"",b=[];n.githubPagesUrl&&b.push(`
          <a href="${r(n.githubPagesUrl)}" target="_blank" rel="noopener" class="btn btn-xs btn-outline-success js-deploy-link js-deploy-pages" title="Abrir proyecto desplegado en GitHub Pages">
            <i class="bi bi-globe2 me-1"></i>GitHub Pages
          </a>`),n.vercelUrl&&b.push(`
          <a href="${r(n.vercelUrl)}" target="_blank" rel="noopener" class="btn btn-xs btn-outline-info js-deploy-link js-deploy-vercel" title="Abrir proyecto desplegado en Vercel">
            <i class="bi bi-triangle-fill me-1"></i>Vercel
          </a>`);let $=b.length>0?`<div class="d-flex flex-wrap gap-1 mt-1">${b.join("")}</div>`:"";return`
        <tr ${f}>
          <td class="text-center align-middle">${m}</td>
          <td class="align-middle">
            <div class="fw-bold text-break" style="font-size: 0.88rem;">${r(n.projectName)}${u}</div>
            <div class="text-muted text-break" style="font-size: 0.77rem;">Equipo: ${r(n.teamName)}</div>
            <div class="text-secondary text-break" style="font-size: 0.74rem;">${r(l)}</div>
          </td>
          <td class="align-middle">
            <a href="${r(n.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold text-break" style="color: var(--uptpc-blue); font-size: 0.82rem;">
              <i class="bi bi-github me-1"></i>UPTPC/${r(n.githubRepo)}
            </a>
            <div class="text-muted" style="font-size: 0.73rem;">Sync: ${r(z(n.lastSyncedAt))}</div>
            ${$}
          </td>
          <td class="align-middle">${Oe(n.mainFrozen)}</td>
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
      `}).join("")}var oe=new WeakMap;function Ge(e,t,a){let s=oe.has(e);oe.set(e,{teams:t,onInspect:a}),!s&&e.addEventListener("click",n=>{let o=n.target;if(!o||o.closest("a"))return;let d=o.closest("[data-inspect-team-id]");if(!d)return;let m=Number(d.dataset.inspectTeamId),l=oe.get(e),p=l?.teams.find(u=>u.id===m);p&&l&&l.onInspect(p)})}function ze(e){return Math.round(e.reduce((t,a)=>t+(Number(a.maxPoints)||0),0)*100)/100}function ce(e,t="A\xFAn no se han configurado criterios de r\xFAbrica para esta olimpiada."){return e.length===0?`
      <div class="alert alert-light border small text-muted mb-0">
        <i class="bi bi-info-circle me-1 text-primary"></i>${r(t)}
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
        <tbody>${e.map((s,n)=>`
        <tr>
          <td class="text-center align-middle fw-semibold text-muted">${n+1}</td>
          <td class="align-middle">
            <div class="fw-bold text-break">${r(s.title)}</div>
            <div class="small text-muted text-break">${r(s.description||"Sin descripci\xF3n adicional.")}</div>
          </td>
          <td class="text-end align-middle text-nowrap">
            <span class="badge bg-primary-subtle text-primary border border-primary-subtle">${Number(s.maxPoints)} pts</span>
          </td>
        </tr>`).join("")}</tbody>
      </table>
    </div>`}function qe(e){return e.length===0?`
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
              <span class="fw-semibold text-break">${a+1}. ${r(t.title)}</span>
              <span class="badge bg-primary-subtle text-primary border border-primary-subtle text-nowrap">${Number(t.maxPoints)} pts</span>
            </div>
            ${t.description?`<div class="text-muted mt-1 text-break" style="font-size: 0.76rem;">${r(t.description)}</div>`:""}
          </div>`).join("")}
    </div>`}function yt(e){let t=k.map(n=>`<option value="${r(n)}" ${e===n?"selected":""}>${r(n)}</option>`).join(""),s=e&&!k.includes(e)?`<option value="${r(e)}" selected>${r(e)}</option>`:"";return`<select class="form-select form-select-sm tm-role">${t}${s}</select>`}function De(e,t){let a=!!e.isCaptain,s=e.role||(a?k[0]:k[1]);return`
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
            <input type="text" class="form-control tm-github" maxlength="100" required value="${r(e.github)}" placeholder="usuario">
          </div>
        </div>
        <div class="col-md-4">
          <label class="form-label mb-1" style="font-size: 0.72rem;">Rol / Tarea asignada *</label>
          ${yt(s)}
        </div>
        <div class="col-md-2 d-flex flex-column align-items-end justify-content-between gap-1">
          <div class="form-check mb-0">
            <input class="form-check-input tm-captain" type="radio" name="${r(t)}" ${a?"checked":""} title="Designar como Capit\xE1n">
            <label class="form-check-label small fw-semibold" style="font-size: 0.72rem;">Capit\xE1n</label>
          </div>
          <button type="button" class="btn btn-xs btn-outline-danger tm-remove" title="Quitar integrante">
            <i class="bi bi-trash me-1"></i>Quitar
          </button>
        </div>
      </div>
    </div>`}function de(e){let a=e.collaborators.added.some(b=>b.status==="error"||b.status==="not_found")||e.collaborators.removed.some(b=>b.status==="error")||!!e.readmeWarning,s=e.collaborators.added.some(b=>b.status==="invited"),n=e.invitationsUrl||`${e.team.githubUrl}/invitations`,o=e.collaborators.removed.map(b=>{let $=b.status==="removed"?"bg-success":b.status==="error"?"bg-danger":"bg-secondary",w=b.status==="removed"?"Permiso revocado":b.detail||b.status;return`<li>Salida <code>@${r(b.username)}</code> \u2014 <span class="badge ${$}">${r(w)}</span></li>`}).join(""),d=e.collaborators.added.map(b=>{let $=b.status==="invited"||b.status==="already_collaborator"?"bg-success":b.status==="error"?"bg-danger":"bg-warning text-dark",w=b.status==="invited"?"Invitaci\xF3n push enviada":b.status==="already_collaborator"?"Colaborador activo":b.detail||b.status;return`<li>Ingreso <code>@${r(b.username)}</code> \u2014 <span class="badge ${$} text-wrap text-start">${r(w)}</span></li>`}).join(""),m=e.readmeUpdated?`<div><span class="badge bg-success me-1">README.md actualizado y validado</span><code>UPTPC/${r(e.team.githubRepo)}</code> (${r(e.team.teamName)})</div>`:e.readmeWarning?`<div class="text-warning-emphasis small mt-1"><i class="bi bi-exclamation-triangle me-1"></i>${r(e.readmeWarning)}</div>`:"",l=s?`<div class="mt-2 small">
         <strong>Paso obligatorio para los nuevos integrantes:</strong> aceptar la invitaci\xF3n en
         <a href="${r(n)}" target="_blank" rel="noopener" class="fw-bold text-break">${r(n)}</a>
       </div>`:"";return{html:`
    <div class="alert alert-${a?"warning":"success"} small py-2 mb-3">
      <div class="fw-bold mb-1"><i class="bi ${a?"bi-exclamation-triangle-fill":"bi-check-circle-fill"} me-1"></i>${a?"Cambios guardados en Turso con advertencias de sincronizaci\xF3n en GitHub":"Cambios guardados y sincronizados con GitHub correctamente"}</div>
      ${m}
      ${o||d?`<ul class="mb-0 mt-1 ps-3">${o}${d}</ul>`:""}
      ${l}
    </div>`,hasWarnings:a}}function me(e,t){let a=t.idPrefix||"tm",s=`${a}-captain-radio`,n=t.team,o=Math.max(1,t.maxMembers||4),d=n.members.map((h,x)=>({...h,isCaptain:n.members.some(v=>v.isCaptain)?!!h.isCaptain:x===0}));e.innerHTML=`
    <form class="tm-editor-form" novalidate>
      <div class="tm-alert-box">${t.initialAlertHtml||""}</div>
      <div class="row g-2 mb-3 p-2 rounded border" style="background: rgba(255, 255, 255, 0.03);">
        <div class="col-md-4">
          <label for="${r(a)}-project-name" class="form-label mb-1 small fw-bold">Nombre del Proyecto *</label>
          <input type="text" id="${r(a)}-project-name" class="form-control form-control-sm tm-project-name" maxlength="100" required value="${r(n.projectName)}">
        </div>
        <div class="col-md-4">
          <label for="${r(a)}-team-name" class="form-label mb-1 small fw-bold">Nombre del Equipo *</label>
          <input type="text" id="${r(a)}-team-name" class="form-control form-control-sm tm-team-name" maxlength="80" required value="${r(n.teamName)}">
        </div>
        <div class="col-md-4">
          <label for="${r(a)}-github-repo" class="form-label mb-1 small fw-bold">Nombre del Repositorio *</label>
          <div class="input-group input-group-sm">
            <span class="input-group-text">UPTPC/</span>
            <input type="text" id="${r(a)}-github-repo" class="form-control tm-github-repo" maxlength="180" required value="${r(n.githubRepo)}">
          </div>
        </div>
        <div class="col-12">
          <label for="${r(a)}-description" class="form-label mb-1 small fw-semibold">Descripci\xF3n del Proyecto</label>
          <textarea id="${r(a)}-description" class="form-control form-control-sm tm-description" rows="2" maxlength="1200" placeholder="Objetivo y alcance del proyecto...">${r(n.description||"")}</textarea>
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
        ${d.map(h=>De(h,s)).join("")}
      </div>

      <div class="form-check mb-3">
        <input class="form-check-input tm-reinvite-all" type="checkbox" id="${r(a)}-reinvite-all">
        <label class="form-check-label small text-muted" for="${r(a)}-reinvite-all">
          Reenviar invitaciones <code>push</code> en GitHub a todos los integrantes actuales (\xFAtil si alguna invitaci\xF3n expir\xF3 o no lleg\xF3).
        </label>
      </div>

      <div class="mb-3">
        <label for="${r(a)}-reason-input" class="form-label small fw-bold">
          Justificaci\xF3n del cambio (obligatorio para bit\xE1cora, m\xEDn. 5 caracteres) *
        </label>
        <textarea id="${r(a)}-reason-input" class="form-control form-control-sm tm-reason-input" rows="2" minlength="5" maxlength="500" required
          placeholder="Ej: Incorporaci\xF3n de nuevo integrante, actualizaci\xF3n de repositorio o reasignaci\xF3n de roles."></textarea>
      </div>

      <div class="tm-bottom-alert-box"></div>

      <div class="d-flex justify-content-end">
        <button type="submit" class="btn btn-sm btn-uptpc px-4 tm-save-btn">
          <i class="bi bi-check2-circle me-1"></i>Guardar Cambios y Sincronizar GitHub
        </button>
      </div>
    </form>`;let m=e.querySelector(".tm-rows-container"),l=e.querySelector(".tm-add-btn"),p=e.querySelector(".tm-editor-form"),u=e.querySelector(".tm-alert-box"),g=e.querySelector(".tm-bottom-alert-box"),f=e.querySelector(".tm-save-btn");function b(h,x=!1){u.innerHTML=h,g.innerHTML=h,(x?g:u).scrollIntoView({behavior:"smooth",block:"nearest"})}function $(){u.innerHTML="",g.innerHTML=""}function w(){let h=m.querySelectorAll(".tm-row");l.disabled=h.length>=o,h.forEach(x=>{let v=x.querySelector(".tm-remove");v&&(v.disabled=h.length<=1)})}w(),m.addEventListener("click",h=>{let x=h.target.closest(".tm-remove");if(!x||m.querySelectorAll(".tm-row").length<=1)return;let T=x.closest(".tm-row"),y=T?.querySelector(".tm-captain")?.checked;if(T?.remove(),y){let S=m.querySelector(".tm-captain");S&&(S.checked=!0)}w()}),l.addEventListener("click",()=>{if(m.querySelectorAll(".tm-row").length>=o)return;m.insertAdjacentHTML("beforeend",De({name:"",github:"",role:k[1],isCaptain:!1},s)),w(),m.querySelector(".tm-row:last-child .tm-name")?.focus()}),p.addEventListener("submit",async h=>{h.preventDefault();let x=e.querySelector(".tm-project-name"),v=e.querySelector(".tm-team-name"),T=e.querySelector(".tm-github-repo"),y=e.querySelector(".tm-description"),S=e.querySelector(".tm-reinvite-all"),R=e.querySelector(".tm-reason-input"),_=x?.value.trim()||"",ae=v?.value.trim()||"",$e=He(T?.value||""),it=y?.value.trim()||"",st=!!S?.checked,Me=R.value.trim();if(!_||!ae||!$e){b('<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>Nombre del proyecto, nombre del equipo y nombre del repositorio son obligatorios.</div>',!0),_?ae?T?.focus():v?.focus():x?.focus();return}let ie=[],Le=new Set,Pe=Array.from(m.querySelectorAll(".tm-row"));for(let P=0;P<Pe.length;P++){let H=Pe[P],Ce=H.querySelector(".tm-name"),B=H.querySelector(".tm-github"),rt=H.querySelector(".tm-role"),ot=H.querySelector(".tm-captain"),Q=Ce?.value.trim()||"",Ie=B?.value.trim()||"",U=V(Ie),lt=rt?.value.trim()||"",ct=!!ot?.checked;if(!Q&&!Ie)continue;if(!Q||!U){b(`<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>Completa tanto el <strong>nombre completo</strong> como el <strong>usuario de GitHub</strong> en la fila #${P+1} (o quita la fila vac\xEDa).</div>`,!0),Q?B?.focus():Ce?.focus();return}if(!Ue(U)){b(`<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>El usuario de GitHub <code>@${r(U)}</code> en la fila #${P+1} no tiene un formato v\xE1lido (usa solo letras, n\xFAmeros y guiones simples, sin espacios).</div>`,!0),B?.focus();return}let Ae=U.toLowerCase();if(Le.has(Ae)){b(`<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>El usuario <code>@${r(U)}</code> est\xE1 repetido en la lista de integrantes.</div>`,!0),B?.focus();return}Le.add(Ae),B&&B.value.trim()!==U&&(B.value=U),ie.push({name:Q,github:U,role:lt,isCaptain:ct})}if(ie.length===0){b('<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>El equipo debe tener al menos 1 integrante v\xE1lido.</div>',!0);return}if(Me.length<5){b('<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>Debes escribir una <strong>justificaci\xF3n del cambio</strong> de al menos 5 caracteres antes de guardar.</div>',!0),R.focus();return}f.disabled=!0;let nt=f.innerHTML;f.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Sincronizando...',$();try{let P=await M(`/teams/${n.id}/members`,{method:"PUT",body:{projectName:_,teamName:ae,description:it,githubRepo:$e,members:ie,reason:Me,reinviteAll:st}}),{html:H}=de(P);b(H,!1),R.value="",S&&(S.checked=!1),n=P.team,T&&(T.value=P.team.githubRepo),x&&(x.value=P.team.projectName),v&&(v.value=P.team.teamName),y&&(y.value=P.team.description||""),await t.onSaved(P.team,P)}catch(P){let H=P instanceof Error?P.message:"Error guardando cambios.";b(`<div class="alert alert-danger small py-2 mb-3"><i class="bi bi-x-octagon-fill me-1"></i>${r(H)}</div>`,!0)}finally{f.disabled=!1,f.innerHTML=nt}})}function ht(){let e=document.getElementById("uptpc-team-members-modal");return e||(e=document.createElement("div"),e.id="uptpc-team-members-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
    </div>`,document.body.appendChild(e),e)}function ue(e){let t=ht(),a=t.querySelector("#tm-modal-subtitle"),s=t.querySelector("#tm-modal-body-host");a&&(a.textContent=`${e.team.projectName} (${e.team.teamName}) \u2022 UPTPC/${e.team.githubRepo} \u2022 M\xE1x. ${e.maxMembers} integrantes`),me(s,{...e,idPrefix:"tm-modal",onSaved:async(n,o)=>{a&&(a.textContent=`${n.projectName} (${n.teamName}) \u2022 UPTPC/${n.githubRepo} \u2022 M\xE1x. ${e.maxMembers} integrantes`),await e.onSaved(n,o)}}),j(t)}function Fe(e){let t=document.getElementById("uptpc-header");t&&(t.className="uptpc-header",t.innerHTML=`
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
    `)}function pe(e){let t=e.mostActiveBranch?`<span class="badge bg-warning-subtle text-dark border border-warning text-break" style="font-size: 0.78rem; line-height: 1.25;">\u2B50 ${r(e.mostActiveBranch)}</span>`:'<span class="text-muted" style="font-size: 0.9rem;">\u2014</span>';return`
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
        <div class="kpi-value mb-1">${t}</div>
        <div class="kpi-label">Rama M\xE1s Activa</div>
      </div>
    </div>
  `}function be(e,t){return e.length===0?`
      <div class="col-12">
        <div class="alert alert-light border small text-muted mb-0">
          Sin aportes registrados todav\xEDa. Haz clic en <strong>Sincronizar desde GitHub</strong> para actualizar commits y ramas.
        </div>
      </div>`:e.map(a=>`
        <div class="col-md-6 col-lg-4">
          <div class="member-contrib-card h-100 ${!!t&&t.toLowerCase()===a.githubUsername.toLowerCase()?"active":""}" data-username="${r(a.githubUsername)}" title="Haz clic para filtrar l\xEDnea de tiempo por @${r(a.githubUsername)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <div class="fw-bold text-break" style="color: var(--uptpc-blue); font-size: 0.86rem;">
                <i class="bi bi-person-circle me-1"></i>@${r(a.githubUsername)}
              </div>
              <span class="badge bg-primary rounded-pill flex-shrink-0" style="font-size: 0.72rem;">${a.commits} commits</span>
            </div>
            <div class="progress mb-2" style="height: 6px;">
              <div class="progress-bar" role="progressbar" style="width: ${a.sharePercent}%; background-color: var(--uptpc-blue);" aria-valuenow="${a.sharePercent}" aria-valuemin="0" aria-valuemax="100"></div>
            </div>
            <div class="text-muted" style="font-size: 0.76rem;">
              ${a.sharePercent}% aporte \u2022 ${a.merges} merges \u2022 ${a.branches} ramas
            </div>
            <div class="text-secondary mt-1" style="font-size: 0.72rem;">\xDAltima: ${r(z(a.lastActivityAt))}</div>
          </div>
        </div>`).join("")}function ge(e,t=""){return e.length===0?'<div class="col-12 small text-muted">Sin ramas sincronizadas todav\xEDa.</div>':e.map(a=>{let s=!!t&&t===a.refName,n=["branch-card","branch-card-clickable","h-100",a.status==="DELETED"?"branch-deleted":a.isMostActive?"branch-top":"",s?"branch-selected":""].filter(Boolean).join(" "),o=a.status==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle" style="font-size: 0.68rem;">Eliminada</span>':a.status==="UPDATED"?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 0.68rem;">Actualizada</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle" style="font-size: 0.68rem;">Creada / Activa</span>',d=a.isMostActive?'<span class="badge bg-warning text-dark ms-1" style="font-size: 0.68rem;">\u2B50 M\xE1s activa</span>':"";return`
        <div class="col-md-6 col-lg-4">
          <div class="${n}" data-branch="${r(a.refName)}" title="Clic para filtrar eventos de la rama ${r(a.refName)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <code class="fw-bold text-dark text-break" style="font-size: 0.8rem;">${r(a.refName)}</code>
              <div class="flex-shrink-0 text-end">${o}${d}</div>
            </div>
            <div class="text-muted mb-1" style="font-size: 0.76rem;">
              <strong>${a.commits}</strong> commits \u2022 <strong>${a.merges}</strong> merges \u2022 <strong>${a.updates}</strong> act.
            </div>
            <div class="text-secondary text-break" style="font-size: 0.72rem;">
              \xDAltimo: <strong>@${r(a.lastAuthor)}</strong> \u2022 ${r(z(a.lastActivityAt))}
            </div>
          </div>
        </div>`}).join("")}function fe(e,t){let a=e.filter(s=>!(t.typeFilter!=="ALL"&&s.activityType!==t.typeFilter||t.userFilter&&s.githubUsername.toLowerCase()!==t.userFilter.toLowerCase()||t.branchFilter&&s.refName!==t.branchFilter));return a.length===0?`
      <div class="alert alert-light border small text-muted mb-0">
        No hay eventos registrados para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para traer commits, merges y ramas de este repositorio.
      </div>`:a.map(s=>{let n="timeline-dot--commit",o="bi-git";return s.activityType==="MERGE"?(n="timeline-dot--merge",o="bi-sign-merge-left-fill"):s.activityType==="BRANCH"&&(s.eventSubtype==="MEMBER_CHANGE"?(n="timeline-dot--updated",o="bi-people-fill"):s.eventSubtype==="DELETED"?(n="timeline-dot--deleted",o="bi-trash-fill"):s.eventSubtype==="UPDATED"?(n="timeline-dot--updated",o="bi-arrow-up-circle-fill"):(n="timeline-dot--created",o="bi-diagram-2-fill")),`
        <div class="timeline-item">
          <div class="timeline-dot ${n}">
            <i class="bi ${o}"></i>
          </div>
          <div class="timeline-card">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-1 mb-1">
              <div class="d-flex flex-wrap align-items-center gap-1" style="min-width: 0;">
                ${je(s.activityType,s.eventSubtype)}
                <span class="fw-bold text-break" style="color: var(--uptpc-blue); font-size: 0.78rem;">@${r(s.githubUsername)}</span>
                <code class="text-break" style="font-size: 0.75rem;">${r(s.refName)}</code>
              </div>
              <span class="text-muted flex-shrink-0" style="font-size: 0.72rem;">${r(z(s.recordedAt))}</span>
            </div>
            <div class="text-dark fw-medium text-break" style="font-size: 0.8rem;">${r(s.summary)}</div>
          </div>
        </div>`}).join("")}var E={currentOptions:null,payload:null,filters:{typeFilter:"ALL",userFilter:"",branchFilter:""}};function q(){let e=c("uptpc-tp-loading"),t=c("uptpc-tp-error"),a=c("uptpc-tp-content");if(!E.payload){a.classList.add("d-none");return}e.classList.add("d-none"),t.classList.add("d-none"),a.classList.remove("d-none");let s=E.payload;c("uptpc-tp-kpis").innerHTML=pe(s.totals);let n=c("uptpc-tp-members");n.innerHTML=be(s.userSummaries,E.filters.userFilter),n.querySelectorAll(".member-contrib-card").forEach(l=>{l.addEventListener("click",()=>{let p=l.dataset.username||"";E.filters.userFilter=E.filters.userFilter.toLowerCase()===p.toLowerCase()?"":p,q()})});let o=c("uptpc-tp-branches");o.innerHTML=ge(s.branchInsights,E.filters.branchFilter),o.querySelectorAll(".branch-card-clickable").forEach(l=>{l.addEventListener("click",()=>{let p=l.dataset.branch||"";E.filters.branchFilter=E.filters.branchFilter===p?"":p,q()})});let d=c("uptpc-tp-clear-user");d.classList.toggle("d-none",!E.filters.userFilter),d.textContent=E.filters.userFilter?`Quitar filtro @${E.filters.userFilter}`:"Todos";let m=c("uptpc-tp-clear-branch");m.classList.toggle("d-none",!E.filters.branchFilter),m.textContent=E.filters.branchFilter?`Quitar rama ${E.filters.branchFilter}`:"Todas las ramas",c("uptpc-tp-timeline").innerHTML=fe(s.logs,E.filters)}function Tt(){let e=document.getElementById("uptpc-team-progress-modal");return e||(e=document.createElement("div"),e.id="uptpc-team-progress-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),c("uptpc-tp-clear-user").addEventListener("click",()=>{E.filters.userFilter="",q()}),c("uptpc-tp-clear-branch").addEventListener("click",()=>{E.filters.branchFilter="",q()}),e.querySelectorAll(".tp-type-btn").forEach(t=>{t.addEventListener("click",()=>{e.querySelectorAll(".tp-type-btn").forEach(a=>a.classList.remove("active")),t.classList.add("active"),E.filters.typeFilter=t.dataset.type||"ALL",q()})}),c("uptpc-tp-sync-btn").addEventListener("click",async()=>{let t=E.currentOptions;if(!t)return;let a=c("uptpc-tp-sync-btn");a.disabled=!0;let s=a.innerHTML;a.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Sincronizando...';try{await M("/sync",{method:"POST",body:{olympiadId:t.olympiadId,teamId:t.teamId}}),await _e(t),await t.onAfterSync?.()}catch(n){let o=c("uptpc-tp-error");o.textContent=n instanceof Error?n.message:"Error sincronizando GitHub.",o.classList.remove("d-none")}finally{a.disabled=!1,a.innerHTML=s}}),e)}async function _e(e){let t=new URLSearchParams({olympiadId:String(e.olympiadId),teamId:String(e.teamId)}),a=await M(`/progress?${t.toString()}`);E.payload=a,q()}async function ve(e){let t=Tt();E.currentOptions=e,E.payload=null,E.filters={typeFilter:"ALL",userFilter:"",branchFilter:""},t.querySelectorAll(".tp-type-btn").forEach(n=>{n.classList.toggle("active",n.dataset.type==="ALL")}),c("uptpc-tp-title").textContent=`${e.projectName} \u2022 ${e.teamName}`,c("uptpc-tp-subtitle").textContent=`Repositorio UPTPC/${e.githubRepo}`;let a=c("uptpc-tp-repo-link");a.href=e.githubUrl,a.innerHTML=`<i class="bi bi-github me-1"></i>UPTPC/${r(e.githubRepo)}`,c("uptpc-tp-sync-btn").classList.toggle("d-none",e.canSync===!1),c("uptpc-tp-loading").classList.remove("d-none"),c("uptpc-tp-error").classList.add("d-none"),c("uptpc-tp-content").classList.add("d-none"),j(t);try{await _e(e)}catch(n){c("uptpc-tp-loading").classList.add("d-none");let o=c("uptpc-tp-error");o.textContent=n instanceof Error?n.message:"No se pudo cargar el progreso del repositorio.",o.classList.remove("d-none")}}var i={olympiads:[],selectedOlympiadId:null,teams:[],rubrics:[],rubricsOlympiadId:null,oauthEnabled:!1,participant:null,myTeams:[],activeMyTeamId:null,lastProgress:null,timelineTypeFilter:"ALL",timelineUserFilter:"",timelineBranchFilter:"",gitProtocolMode:"https",deployBranch:"produccion",deployPath:"/",deployBuildType:"auto",pagesByTeamId:{},pagesErrorByTeamId:{},pagesLoadingTeamId:null,pagesSavingTeamId:null,vercelSavingTeamId:null,inlineEditorLastAlertHtml:""};function A(){return i.olympiads.find(e=>Number(e.id)===Number(i.selectedOlympiadId))}function O(){if(!i.selectedOlympiadId)return[];let e=Number(i.selectedOlympiadId),t=i.myTeams.filter(n=>Number(n.olympiadId)===e);if(t.length>0)return t;let a=i.participant?.githubUsername?.toLowerCase();if(!a)return[];let s=A();return i.teams.filter(n=>Number(n.olympiadId)===e&&n.members.some(o=>o.github.toLowerCase()===a)).map(n=>({...n,olympiadName:s?.name??"",olympiadCategory:s?.category??"",olympiadStatus:s?.status??"ACTIVE"}))}function Je(){let e=O();if(e.length===0)return null;let t=e.find(n=>n.id===i.activeMyTeamId);if(t)return t;let a=i.participant?.githubUsername||"";return e.find(n=>N(n.members,a))??e[0]??null}function Qe(e){return i.olympiads.find(a=>Number(a.id)===Number(e.olympiadId))?.maxMembers??e.olympiadMaxMembers??4}function Te(e){if(!e)return;let{html:t,hasWarnings:a}=de(e);i.inlineEditorLastAlertHtml=t;let s=e.collaborators.added.map(o=>`@${o.username}: ${o.status==="invited"?"invitaci\xF3n enviada":o.status==="already_collaborator"?"colaborador activo":o.detail||o.status}`).join(" \u2022 "),n=a?`Cambios guardados en Turso con advertencias en GitHub.${s?` ${s}`:""}${e.readmeWarning?` ${e.readmeWarning}`:""}`:`Equipo "${e.team.teamName}" (UPTPC/${e.team.githubRepo}) actualizado y sincronizado con GitHub.${s?` ${s}`:""}`;L("portal-alert",n,a?"warning":"success")}function xe(){return A()?.maxMembers??4}function xt(){let e=i.participant!==null;c("participant-login-gate").classList.toggle("d-none",e),c("portal-workspace").classList.toggle("d-none",!e),c("hero-olympiad-selector").classList.toggle("d-none",!e),c("oauth-unconfigured-hint").classList.toggle("d-none",e||i.oauthEnabled)}function wt(){if(!i.participant)return;let e=document.querySelector(".member-row");if(!e)return;let t=e.querySelector(".member-name"),a=e.querySelector(".member-github");t&&!t.value.trim()&&(t.value=i.participant.displayName||i.participant.githubUsername),a&&!a.value.trim()&&(a.value=i.participant.githubUsername)}function Ke(){let e=xe(),t=c("members-container");c("members-heading").textContent=`Integrantes del Equipo (m\xE1ximo ${e})`;let a=Array.from(t.querySelectorAll(".member-row"));for(;a.length>e;)a.pop()?.remove();a.length===0&&Z(),wt(),ye()}function Z(e="",t=""){let a=xe(),s=c("members-container"),n=s.querySelectorAll(".member-row").length;if(n>=a)return;let o=n+1,d=k.map((l,p)=>`<option value="${r(l)}" ${o===1&&p===0||o>1&&p===1?"selected":""}>${r(l)}</option>`).join(""),m=document.createElement("div");m.className="row g-2 align-items-center member-row",m.innerHTML=`
    <div class="col-md-4">
      <input type="text" class="form-control form-control-sm member-name" placeholder="Nombre del integrante ${o}" value="${r(e)}" maxlength="80">
    </div>
    <div class="col-md-3">
      <div class="input-group input-group-sm">
        <span class="input-group-text">@</span>
        <input type="text" class="form-control member-github" placeholder="usuario-github" value="${r(t)}" maxlength="39">
      </div>
    </div>
    <div class="col-md-3">
      <select class="form-select form-select-sm member-role" aria-label="Rol o tarea">${d}</select>
    </div>
    <div class="col-md-2 text-end">
      ${o>1?'<button type="button" class="btn btn-sm btn-outline-danger btn-remove-member"><i class="bi bi-trash"></i></button>':'<span class="badge bg-warning text-dark">Capit\xE1n</span>'}
    </div>
  `,m.querySelector(".btn-remove-member")?.addEventListener("click",()=>{m.remove(),ye()}),s.appendChild(m),ye()}function ye(){let e=xe(),a=c("members-container").querySelectorAll(".member-row").length,s=c("btn-add-member");s.disabled=a>=e}function ee(){let e=c("olympiad-select"),t=c("olympiad-status-badge"),a=c("olympiad-meta"),s=c("btn-register-submit"),n=c("no-active-banner"),o=c("tab-btn-register-li"),d=c("olympiad-event-showcase"),m=i.olympiads.some(p=>p.status==="ACTIVE");if(n.classList.toggle("d-none",m),n.classList.toggle("d-flex",!m),o.classList.toggle("d-none",!m),i.olympiads.length===0){e.innerHTML='<option value="">No hay olimpiadas registradas a\xFAn</option>',t.innerHTML="",a.textContent="A\xFAn no existen ediciones activas ni resultados de olimpiadas anteriores.",d.classList.add("d-none"),s.disabled=!0,c("tab-btn-leaderboard").click();return}if(e.innerHTML=i.olympiads.map(p=>`<option value="${p.id}">${r(p.name)} \u2022 ${r(p.category)} (${r(p.status)})</option>`).join(""),!i.selectedOlympiadId||!i.olympiads.some(p=>p.id===i.selectedOlympiadId)){let p=i.myTeams.find(g=>i.olympiads.some(f=>f.id===g.olympiadId&&f.status==="ACTIVE")),u=(p?i.olympiads.find(g=>g.id===p.olympiadId):void 0)??i.olympiads.find(g=>g.status==="ACTIVE")??i.olympiads[0];i.selectedOlympiadId=u?.id??null}i.selectedOlympiadId&&(e.value=String(i.selectedOlympiadId));let l=A();if(l){t.innerHTML=Ne(l.status),a.innerHTML=`
      <span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">
        <i class="bi bi-tag-fill me-1"></i>${r(l.category)}
      </span>
      <span class="badge bg-light text-dark border me-1">M\xE1x. ${l.maxMembers} integrantes</span>
      <span class="badge bg-light text-dark border me-1">M\xE1x. ${l.maxReposPerCaptain} repo(s)/capit\xE1n</span>
      Topic: <code>${r(l.githubTopic)}</code>
    `;let p=!!(l.description&&l.description.trim()),u=!!(l.imageUrl&&l.imageUrl.trim());if(d.classList.toggle("d-none",!p&&!u),p||u){let g=c("olympiad-event-image-col"),f=c("olympiad-event-info-col"),b=c("olympiad-event-image"),$=c("olympiad-event-image-trigger"),w=c("olympiad-event-image-zoom-btn"),h=c("olympiad-event-title"),x=c("olympiad-event-category-badge"),v=c("olympiad-event-description");if(h.textContent=l.name,x.innerHTML=`<i class="bi bi-tag-fill me-1"></i>${r(l.category)}`,v.textContent=p?l.description:"Sin descripci\xF3n adicional registrada para este evento.",v.classList.toggle("fst-italic",!p),u&&l.imageUrl){let T=l.imageUrl;b.src=T,b.alt=`Imagen oficial de ${l.name}`,g.classList.remove("d-none"),f.className="col-md-8 col-lg-9";let y=()=>{Re({title:l.name,imageUrl:T,subtitle:l.category})};$.onclick=y,w.onclick=y}else b.removeAttribute("src"),$.onclick=null,w.onclick=null,g.classList.add("d-none"),f.className="col-12"}s.disabled=l.status!=="ACTIVE",Ke(),Y(l)}C(),m||c("tab-btn-leaderboard").click()}function Y(e){let t=document.getElementById("already-registered-panel"),a=document.getElementById("team-register-form"),s=document.getElementById("tab-btn-register"),n=document.getElementById("tab-register-title"),o=document.getElementById("tab-register-subtitle");if(!t||!a)return;let d=O(),m=Math.max(1,e.maxReposPerCaptain||1),l=i.participant?.githubUsername||"",p=d.filter(y=>N(y.members,l));if(d.length===0){t.classList.add("d-none"),t.innerHTML="",delete t.dataset.mountedKey,a.classList.remove("d-none"),s&&(s.innerHTML='<i class="bi bi-rocket-takeoff me-1"></i>Registrar Equipo'),n&&(n.textContent="Inscripci\xF3n Autom\xE1tica en GitHub (UPTPC)"),o&&(o.innerHTML="Al registrar tu equipo, el sistema crea el repositorio en <code>github.com/UPTPC</code> con licencia <strong>GNU GPL v3.0</strong>, el <code>README.md</code> oficial de la olimpiada y env\xEDa las invitaciones con permisos de <code>push</code>.");return}let u=Je()??d[0],g=N(u.members,l),f=e.status==="ACTIVE"&&m>1&&p.length<m;s&&(s.innerHTML=f?'<i class="bi bi-plus-circle me-1"></i>Equipos / Nuevo Repo':g?'<i class="bi bi-pencil-square me-1"></i>Editar Equipo':'<i class="bi bi-people-fill me-1"></i>Mi Equipo'),n&&(n.textContent=f?`Gestionar Equipos o Crear Nuevo Repositorio (${p.length}/${m})`:g?"Editar Equipo, Integrantes, Roles y Repositorio":"Tu Equipo Inscrito en esta Olimpiada"),o&&(o.textContent=m===1?"Solo se permite 1 equipo/repositorio por integrante en cada olimpiada. Desde aqu\xED puedes revisar el equipo y (si eres Capit\xE1n) editar usuarios, roles, nombre del equipo o repositorio.":`Esta olimpiada permite hasta ${m} repositorio(s) por Capit\xE1n. Puedes editar tus equipos actuales o crear un nuevo repositorio abajo mientras tengas cupo disponible.`),a.classList.toggle("d-none",!f),t.classList.remove("d-none");let b=d.length>1?`<div class="mb-3">
           <label for="inline-team-select" class="form-label small fw-semibold mb-1">Selecciona cu\xE1l de tus equipos/repositorios editar:</label>
           <select id="inline-team-select" class="form-select form-select-sm js-active-team-select">
             ${d.map(y=>`<option value="${y.id}" ${y.id===u.id?"selected":""}>${r(y.teamName)} \u2014 UPTPC/${r(y.githubRepo)}</option>`).join("")}
           </select>
         </div>`:"",$=`${u.id}:${g?"cap":"mem"}:${f?1:0}:${e.maxMembers}:${m}:${p.length}:${d.length}:${u.teamName}:${u.githubRepo}:${u.projectName}:${u.description}:${u.members.map(y=>`${y.name}|${y.github}:${y.role||""}:${y.isCaptain?1:0}`).join(",")}:${i.inlineEditorLastAlertHtml?"alert":"clean"}`;if(t.dataset.mountedKey===$)return;t.dataset.mountedKey=$;let w=f?`<div class="mt-2 small fw-semibold text-success">
         <i class="bi bi-plus-circle-fill me-1"></i>Cupo como Capit\xE1n: ${p.length} de ${m} repositorio(s). Puedes registrar otro proyecto en el formulario de abajo.
       </div>`:"";if(g){t.innerHTML=`
      ${b}
      <div class="alert alert-info small py-2 mb-3">
        <i class="bi bi-star-fill text-warning me-1"></i>
        <strong>Modo Capit\xE1n activo:</strong> Editando <code>UPTPC/${r(u.githubRepo)}</code> (${p.length}/${m} repositorio(s) como capit\xE1n).
        ${w}
      </div>
      <div id="inline-team-editor-host"></div>
      ${f?'<hr class="my-4"><h3 class="h6 fw-bold mb-2" style="color: var(--uptpc-blue);"><i class="bi bi-git me-1"></i>Crear Nuevo Repositorio Adicional</h3>':""}`;let y=t.querySelector("#inline-team-editor-host");me(y,{team:u,maxMembers:e.maxMembers,idPrefix:"tm-inline",initialAlertHtml:i.inlineEditorLastAlertHtml,onSaved:async(S,R)=>{Te(R),await F(),await I()}});return}let h=ne(u.members),x=h?.github.toLowerCase()??"",v=u.members.map(y=>{let R=!!y.isCaptain||x!==""&&y.github.toLowerCase()===x?' <span class="badge bg-warning text-dark">Capit\xE1n</span>':"",_=y.role?` <span class="text-muted">(${r(y.role)})</span>`:"";return`<li><strong>${r(y.name)}</strong> <code>@${r(y.github)}</code>${R}${_}</li>`}).join(""),T=h?` (<strong>@${r(h.github)}</strong>)`:"";t.innerHTML=`
    ${b}
    <div class="alert alert-info mb-0">
      <div class="fw-bold mb-1">
        <i class="bi bi-check-circle-fill me-1"></i>Ya est\xE1s inscrito en esta olimpiada (${d.length}/${m} permitido)
      </div>
      <div class="small mb-2">
        <strong>Proyecto:</strong> ${r(u.projectName)} &bull;
        <strong>Equipo:</strong> ${r(u.teamName)} &bull;
        <strong>Repositorio:</strong> <a href="${r(u.githubUrl)}" target="_blank" rel="noopener">UPTPC/${r(u.githubRepo)}</a>
      </div>
      <ul class="small mb-1 ps-3">${v}</ul>
      <div class="small text-muted mt-2">Solo el Capit\xE1n del equipo${T} o un Administrador puede editar integrantes, roles, nombre del equipo o repositorio.</div>
      ${w}
    </div>
    ${f?'<hr class="my-4"><h3 class="h6 fw-bold mb-2" style="color: var(--uptpc-blue);"><i class="bi bi-git me-1"></i>Crear Nuevo Repositorio como Capit\xE1n</h3>':""}`}function Ze(){let e=O(),t=c("progress-team-filter"),a=c("progress-my-team-label"),s=c("progress-no-team-banner"),n=c("progress-my-team-detail");if(e.length===0){i.activeMyTeamId=null,t.innerHTML="",t.classList.add("d-none"),a.textContent="No perteneces a ning\xFAn equipo registrado en esta olimpiada.",s.classList.remove("d-none"),n.classList.add("d-none");return}s.classList.add("d-none"),n.classList.remove("d-none"),(!i.activeMyTeamId||!e.some(d=>d.id===i.activeMyTeamId))&&(i.activeMyTeamId=e[0].id),t.innerHTML=e.map(d=>`<option value="${d.id}">${r(d.teamName)} \u2014 ${r(d.projectName)}</option>`).join(""),t.value=String(i.activeMyTeamId),t.classList.toggle("d-none",e.length<=1);let o=e.find(d=>d.id===i.activeMyTeamId)??e[0];a.innerHTML=`Equipo: <strong>${r(o.teamName)}</strong> (${r(o.projectName)}) \u2022 <a href="${r(o.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">UPTPC/${r(o.githubRepo)}</a>`}async function he(e,t,a=!1){i.selectedOlympiadId!==e&&i.olympiads.some(s=>s.id===e)&&(i.selectedOlympiadId=e,ee(),await Promise.all([G(),X()])),i.activeMyTeamId=t,i.timelineUserFilter="",i.timelineBranchFilter="",a?(await M("/sync",{method:"POST",body:{olympiadId:e,teamId:t}}),await F(),await Promise.all([G(),X()])):i.rubricsOlympiadId!==i.selectedOlympiadId&&await X(),Ze(),c("tab-btn-progress").click(),await te()}async function Et(e,t){let a=e.innerHTML;try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(t);else{let s=document.createElement("textarea");s.value=t,s.style.position="fixed",s.style.opacity="0",document.body.appendChild(s),s.select(),document.execCommand("copy"),s.remove()}e.innerHTML='<i class="bi bi-check2-circle me-1"></i>\xA1Copiado!',e.disabled=!0,window.setTimeout(()=>{e.innerHTML=a,e.disabled=!1},1600)}catch{L("portal-alert","No se pudo copiar autom\xE1ticamente; selecciona el comando y copia con Ctrl+C.","warning")}}function W(e){return`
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
    </div>`}function D(){return Je()}function $t(e){if(!e||!e.enabled)return'<span class="badge bg-warning-subtle border border-warning-subtle">Sin activar</span>';let t=(e.status??"").toLowerCase();return t==="built"?'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-check-circle-fill me-1"></i>Publicado</span>':t==="errored"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-x-octagon-fill me-1"></i>Error al compilar</span>':`<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-hourglass-split me-1"></i>${r(t?`En proceso (${t})`:"Activado (espera 1-3 min)")}</span>`}function we(e,t){let a=i.myTeams.find(n=>n.id===e);a&&(t.githubPagesUrl!==void 0&&(a.githubPagesUrl=t.githubPagesUrl),t.vercelUrl!==void 0&&(a.vercelUrl=t.vercelUrl));let s=i.teams.find(n=>n.id===e);s&&(t.githubPagesUrl!==void 0&&(s.githubPagesUrl=t.githubPagesUrl),t.vercelUrl!==void 0&&(s.vercelUrl=t.vercelUrl))}async function et(e,t=!1){if(!(!t&&(i.pagesByTeamId[e]||i.pagesLoadingTeamId===e))){i.pagesLoadingTeamId=e,delete i.pagesErrorByTeamId[e],C();try{let a=await M(`/teams/${e}/pages`);if(i.pagesByTeamId[e]=a.pages,a.pages.enabled&&(a.pages.branch==="produccion"||a.pages.branch==="main")&&(i.deployBranch=a.pages.branch),a.pages.enabled&&(a.pages.path==="/"||a.pages.path==="/docs")&&(i.deployPath=a.pages.path),!a.pages.warning){let s=a.pages.enabled&&a.pages.htmlUrl?a.pages.htmlUrl:null,o=((i.myTeams.find(d=>d.id===e)??i.teams.find(d=>d.id===e))?.githubPagesUrl??null)!==s;we(e,{githubPagesUrl:s}),o&&G()}}catch(a){i.pagesErrorByTeamId[e]=a instanceof Error?a.message:"No se pudo consultar el estado de GitHub Pages."}finally{i.pagesLoadingTeamId===e&&(i.pagesLoadingTeamId=null),C()}}}async function Mt(e){i.pagesSavingTeamId=e,delete i.pagesErrorByTeamId[e],C();try{let t=await M(`/teams/${e}/pages`,{method:"POST",body:{branch:i.deployBranch,path:i.deployPath,buildType:i.deployBuildType}});i.pagesByTeamId[e]=t.pages;let a=t.pages.htmlUrl||`https://uptpc.github.io/${t.githubRepo}/`;we(e,{githubPagesUrl:a});let s=t.pages.buildType==="workflow"?t.pages.workflowDispatched?"Modo GitHub Actions activado y workflow de compilaci\xF3n ejecutado.":"Modo GitHub Actions activado (se compilar\xE1 con tu workflow al hacer push).":`Configurado desde rama ${i.deployBranch} (${i.deployPath}).`,n=t.pages.branchCreated?` Creamos autom\xE1ticamente la rama "${i.deployBranch}" desde main.`:"";L("portal-alert",`GitHub Pages actualizado. ${s}${n} URL p\xFAblica: ${a}`,"success"),G()}catch(t){let a=t instanceof Error?t.message:"No se pudo activar GitHub Pages para este repositorio.";i.pagesErrorByTeamId[e]=a,L("portal-alert",a,"danger")}finally{i.pagesSavingTeamId===e&&(i.pagesSavingTeamId=null),C()}}async function Ve(e,t){i.vercelSavingTeamId=e,C();try{let a=await M(`/teams/${e}/deploy-url`,{method:"PATCH",body:{vercelUrl:t}});we(e,{vercelUrl:a.team.vercelUrl}),L("portal-alert",a.team.vercelUrl?`Enlace de Vercel guardado (${a.team.vercelUrl}). Ya aparece su bot\xF3n en la tabla de posiciones.`:"Enlace de Vercel eliminado del equipo.","success"),G()}catch(a){L("portal-alert",a instanceof Error?a.message:"No se pudo guardar el enlace de Vercel.","danger")}finally{i.vercelSavingTeamId===e&&(i.vercelSavingTeamId=null),C()}}function We(e,t){let a=document.getElementById("portal-deploy-container"),s=document.getElementById("deploy-pages-top-badge");if(!a)return;let n=e?.githubRepo||"<tu-repo>",o=`https://uptpc.github.io/${n}/`,d=e?i.pagesByTeamId[e.id]:void 0,m=e?i.pagesErrorByTeamId[e.id]:void 0,l=e!==null&&i.pagesLoadingTeamId===e.id,p=e!==null&&i.pagesSavingTeamId===e.id,u=e!==null&&i.vercelSavingTeamId===e.id,g=t==="CLOSED",f=d?.htmlUrl||e?.githubPagesUrl||o,b=e?.vercelUrl??"",$=`# Desde la carpeta de tu repositorio clonado:
cd ${n}
# Si usas Vite/React/Astro primero compila si es necesario
npx vercel login
npx vercel --prod`;if(s)if(s.className="badge border",!e)s.classList.add("bg-secondary-subtle","border-secondary-subtle"),s.textContent="Registra o selecciona un equipo";else if(p)s.classList.add("bg-info-subtle","border-info-subtle"),s.textContent="Activando GitHub Pages...";else if(l&&!d)s.classList.add("bg-info-subtle","border-info-subtle"),s.textContent="Consultando GitHub Pages...";else if(d?.enabled||e.githubPagesUrl){s.classList.add("bg-success-subtle","text-success","border-success-subtle");let T=d?.buildType==="workflow"?"GitHub Actions":d?.branch??i.deployBranch;s.textContent=`GitHub Pages Activo (${T})`}else s.classList.add("bg-warning-subtle","border-warning-subtle"),s.textContent="GitHub Pages sin activar";let w=!e||p||g,h=w||i.deployBuildType==="workflow",x=!!(d?.enabled||e?.githubPagesUrl),v=e?`
      <div class="p-3 rounded border mb-3" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
          <span class="fw-bold small">Estado actual en UPTPC/${r(e.githubRepo)}</span>
          ${$t(d)}
        </div>
        ${x?`<div class="small mt-1">
                 <div class="mb-1">
                   Enlace p\xFAblico:
                   <a href="${r(f)}" target="_blank" rel="noopener" class="fw-bold text-break text-decoration-none">${r(f)}</a>
                   <button type="button" class="btn btn-xs btn-outline-uptpc ms-1 js-copy-text" data-copy-text="${r(f)}">
                     <i class="bi bi-clipboard me-1"></i>Copiar URL
                   </button>
                 </div>
                 <div class="text-muted">
                   ${d?.buildType==="workflow"?"Fuente activa: <code>GitHub Actions</code> (compila el proyecto con tu <code>.github/workflows/*.yml</code>).":`Fuente activa: rama <code>${r(d?.branch??i.deployBranch)}</code> &bull; carpeta <code>${r(d?.path??i.deployPath)}</code> &bull; modo <code>legacy</code>.`}
                 </div>
               </div>`:`<div class="small text-muted mt-1">
                 Tu URL p\xFAblica ser\xE1: <code>${r(o)}</code>. Selecciona el modo abajo y pulsa <strong>Activar GitHub Pages</strong>.
               </div>`}
        ${d?.warning?`<div class="small text-danger mt-2"><i class="bi bi-exclamation-triangle me-1"></i>${r(d.warning)}</div>`:""}
        ${m?`<div class="small text-danger mt-2"><i class="bi bi-exclamation-octagon me-1"></i>${r(m)}</div>`:""}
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
                <option value="auto" ${i.deployBuildType==="auto"?"selected":""}>Autom\xE1tico (Detecta GitHub Actions o Rama est\xE1tica)</option>
                <option value="workflow" ${i.deployBuildType==="workflow"?"selected":""}>GitHub Actions (Proyectos Vite / React / Phaser / Astro)</option>
                <option value="legacy" ${i.deployBuildType==="legacy"?"selected":""}>Rama est\xE1tica directa (HTML / CSS / JS ya compilado)</option>
              </select>
            </div>
            <div class="row g-2 mb-3">
              <div class="col-sm-7">
                <label class="form-label small fw-semibold mb-1" for="deploy-pages-branch">Rama origen</label>
                <select id="deploy-pages-branch" class="form-select form-select-sm" ${h?"disabled":""}>
                  <option value="produccion" ${i.deployBranch==="produccion"?"selected":""}>produccion (Recomendada: no ensucia main)</option>
                  <option value="main" ${i.deployBranch==="main"?"selected":""}>main (Solo HTML/CSS/JS directo en ra\xEDz)</option>
                </select>
              </div>
              <div class="col-sm-5">
                <label class="form-label small fw-semibold mb-1" for="deploy-pages-path">Carpeta origen</label>
                <select id="deploy-pages-path" class="form-select form-select-sm" ${h?"disabled":""}>
                  <option value="/" ${i.deployPath==="/"?"selected":""}>/ (ra\xEDz)</option>
                  <option value="/docs" ${i.deployPath==="/docs"?"selected":""}>/docs</option>
                </select>
              </div>
            </div>
            <div class="d-flex flex-wrap gap-2 mb-3">
              <button type="button" id="btn-activate-pages" class="btn btn-sm btn-uptpc" ${w?"disabled":""}>
                <i class="bi bi-rocket-takeoff me-1"></i>${p?"Activando...":x?"Actualizar GitHub Pages":"Activar GitHub Pages"}
              </button>
              <button type="button" id="btn-refresh-pages" class="btn btn-sm btn-outline-uptpc" ${!e||l||p?"disabled":""}>
                <i class="bi bi-arrow-clockwise me-1"></i>${l?"Consultando...":"Actualizar estado"}
              </button>
            </div>
            ${g?'<div class="small text-muted mb-2"><i class="bi bi-lock me-1"></i>Olimpiada cerrada: solo un administrador puede cambiar Pages.</div>':""}
          </div>
          <div class="alert alert-light border small mb-0">
            <strong><i class="bi bi-lightbulb me-1 text-warning"></i>Consejos clave para evitar errores 404:</strong>
            <ul class="mb-0 ps-3 mt-1">
              <li>Si tu proyecto usa <strong>Vite / React / Phaser</strong> con <code>.github/workflows/*.yml</code>, debe usar modo <strong>GitHub Actions</strong> (no <em>legacy</em>); de lo contrario servir\xE1 <code>/src/main.js</code> sin compilar y dar\xE1 404.</li>
              <li>Tu web cargar\xE1 bajo <code>/${r(n)}/</code>: usa rutas relativas (<code>./estilos.css</code>, <code>./favicon.ico</code>) y <code>base: './'</code> en <code>vite.config.*</code>.</li>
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
                <button type="button" class="btn btn-xs btn-outline-uptpc js-copy-text" data-copy-text="${r($)}">
                  <i class="bi bi-clipboard me-1"></i>Copiar comandos
                </button>
              </div>
              <div class="code-snippet mb-0">${r($)}</div>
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
                  value="${r(b)}"
                  placeholder="https://mi-proyecto.vercel.app"
                  ${!e||u||g?"disabled":""}
                >
                <button type="button" id="btn-save-vercel-url" class="btn btn-uptpc" ${!e||u||g?"disabled":""}>
                  ${u?"Guardando...":"Guardar Vercel"}
                </button>
                ${b?`<button type="button" id="btn-clear-vercel-url" class="btn btn-outline-danger" ${!e||u||g?"disabled":""} title="Quitar enlace Vercel">
                         <i class="bi bi-trash"></i>
                       </button>`:""}
              </div>
              ${b?`<div class="small mt-2">
                       Bot\xF3n activo en tabla de posiciones:
                       <a href="${r(b)}" target="_blank" rel="noopener" class="fw-bold text-decoration-none">${r(b)}</a>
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
    </div>`}function C(){let e=document.getElementById("portal-repo-spotlight"),t=document.getElementById("portal-repo-spotlight-body"),a=document.getElementById("git-guide-personalized-box"),s=document.getElementById("git-mode-https"),n=document.getElementById("git-mode-ssh");if(s?.classList.toggle("active",i.gitProtocolMode==="https"),n?.classList.toggle("active",i.gitProtocolMode==="ssh"),!i.participant){e?.classList.add("d-none"),t&&(t.innerHTML=""),a&&(a.innerHTML=""),We(null,void 0);return}let o=A(),d=O(),m=D(),l=m?null:i.myTeams[0]??null;m&&!i.pagesByTeamId[m.id]&&i.pagesLoadingTeamId!==m.id&&!i.pagesErrorByTeamId[m.id]&&et(m.id);let p=m?i.pagesByTeamId[m.id]:void 0,u=i.participant.githubUsername,g=Math.max(1,o?.maxReposPerCaptain??1),f=d.filter(T=>N(T.members,u)).length,b=!!(o&&o.status==="ACTIVE")&&g>1&&f<g,$=i.participant.displayName||u,w=m?.members.find(T=>T.github.toLowerCase()===u.toLowerCase()),h=m?N(m.members,u):!1,x=h?"Capit\xE1n del Equipo":w?.role||"Integrante",v=ke({repoSlug:m?.githubRepo,repoUrl:m?.githubUrl,githubUsername:u,displayName:$,protocol:i.gitProtocolMode});if(e&&t&&(e.classList.remove("d-none"),m?t.innerHTML=`
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span class="badge bg-success-subtle border border-success-subtle">
                <i class="bi bi-git me-1"></i>TU REPOSITORIO DE TRABAJO
              </span>
              <span class="badge bg-primary-subtle border border-primary-subtle">
                <i class="bi bi-person-badge me-1"></i>@${r(u)} &bull; ${r(x)}
              </span>
              ${g>1?`<span class="badge bg-info-subtle border border-info-subtle">Repos capit\xE1n: ${f}/${g}</span>`:""}
              ${p?.htmlUrl||m.githubPagesUrl?`<a href="${r(p?.htmlUrl||m.githubPagesUrl||"")}" target="_blank" rel="noopener" class="badge bg-success-subtle text-success border border-success-subtle text-decoration-none">
                       <i class="bi bi-globe2 me-1"></i>GitHub Pages en vivo
                     </a>`:""}
              ${m.vercelUrl?`<a href="${r(m.vercelUrl)}" target="_blank" rel="noopener" class="badge bg-info-subtle text-info-emphasis border border-info-subtle text-decoration-none">
                       <i class="bi bi-triangle-fill me-1"></i>Vercel en vivo
                     </a>`:""}
            </div>
            ${d.length>1?`<div class="mb-2" style="max-width: 360px;">
                     <select class="form-select form-select-sm js-active-team-select" aria-label="Seleccionar repositorio activo">
                       ${d.map(T=>`<option value="${T.id}" ${T.id===m.id?"selected":""}>${r(T.teamName)} \u2014 UPTPC/${r(T.githubRepo)}</option>`).join("")}
                     </select>
                   </div>`:""}
            <h2 class="h4 fw-bold mb-1 text-break">
              <a href="${r(v.repoUrl)}" target="_blank" rel="noopener" class="text-decoration-none text-neon-cyan">
                <i class="bi bi-github me-2"></i>UPTPC/${r(v.repoSlug)}
              </a>
            </h2>
            <div class="small text-muted">
              Proyecto: <strong class="text-dark">${r(m.projectName)}</strong> &bull;
              Equipo: <strong class="text-dark">${r(m.teamName)}</strong>
              ${o?` &bull; ${r(o.name)}`:""}
            </div>
            <div class="small mt-2">
              <span class="text-muted">Direcci\xF3n Git (${i.gitProtocolMode.toUpperCase()}):</span>
              <code class="ms-1 text-break">${r(v.cloneUrl)}</code>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2 align-items-center">
            <a href="${r(v.invitationsUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-olimpiadas-cta">
              <i class="bi bi-envelope-check me-1"></i>1. Aceptar Invitaci\xF3n
            </a>
            <a href="${r(v.repoUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-uptpc">
              <i class="bi bi-box-arrow-up-right me-1"></i>Abrir Repositorio
            </a>
            <button type="button" class="btn btn-sm btn-outline-uptpc js-copy-text" data-copy-text="${r(v.cloneUrl)}">
              <i class="bi bi-clipboard me-1"></i>Copiar URL ${i.gitProtocolMode.toUpperCase()}
            </button>
            <button type="button" class="btn btn-sm btn-outline-uptpc js-goto-git-guide">
              <i class="bi bi-terminal me-1"></i>Ver Comandos Git
            </button>
            <button type="button" class="btn btn-sm btn-outline-uptpc js-goto-deploy-guide">
              <i class="bi bi-globe2 me-1"></i>Publicar Web (Pages/Vercel)
            </button>
            ${h?`<button type="button" class="btn btn-sm btn-outline-uptpc js-edit-active-team" data-team-id="${m.id}">
                     <i class="bi bi-pencil-square me-1"></i>Editar Equipo / Integrantes
                   </button>`:""}
            ${b?`<button type="button" class="btn btn-sm btn-outline-uptpc js-goto-register-tab">
                     <i class="bi bi-plus-circle me-1"></i>Crear otro repo (${f}/${g})
                   </button>`:""}
          </div>
        </div>`:l?t.innerHTML=`
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span class="badge bg-warning-subtle border border-warning-subtle mb-2">
              <i class="bi bi-arrow-left-right me-1"></i>EQUIPO EN OTRA OLIMPIADA
            </span>
            <div class="fw-bold">
              @${r(u)}, a\xFAn no tienes repositorio en ${o?`"${r(o.name)}"`:"esta olimpiada"}.
            </div>
            <div class="small text-muted mt-1">
              Tu repositorio activo est\xE1 en <strong>${r(l.olympiadName)}</strong>:
              <a href="${r(l.githubUrl)}" target="_blank" rel="noopener" class="fw-semibold text-decoration-none">
                UPTPC/${r(l.githubRepo)}
              </a>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-sm btn-uptpc js-switch-olympiad" data-switch-olympiad="${l.olympiadId}">
              <i class="bi bi-award me-1"></i>Cambiar a ${r(l.olympiadName)}
            </button>
            ${o?.status==="ACTIVE"?'<button type="button" class="btn btn-sm btn-outline-uptpc js-goto-register-tab"><i class="bi bi-rocket-takeoff me-1"></i>Registrar aqu\xED</button>':""}
          </div>
        </div>`:t.innerHTML=`
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span class="badge bg-primary-subtle border border-primary-subtle mb-2">
              <i class="bi bi-compass me-1"></i>PRIMER PASO PARA PARTICIPAR
            </span>
            <div class="fw-bold">
              \xA1Hola @${r(u)}! A\xFAn no tienes un repositorio asignado para trabajar.
            </div>
            <div class="small text-muted mt-1">
              Para crear tu repositorio oficial en <code>UPTPC/</code>, registra tu equipo o p\xEDdele al <strong>Capit\xE1n</strong> de tu grupo que agregue tu usuario <code>@${r(u)}</code>.
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            ${o?.status==="ACTIVE"?'<button type="button" class="btn btn-sm btn-uptpc js-goto-register-tab"><i class="bi bi-rocket-takeoff me-1"></i>Registrar Mi Equipo</button>':""}
            <button type="button" class="btn btn-sm btn-outline-uptpc js-goto-git-guide">
              <i class="bi bi-terminal me-1"></i>Ver Gu\xEDa Git
            </button>
          </div>
        </div>`),a){let T=v.hasRepo?`
        <div class="p-3 rounded border mb-3" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div class="small">
              <div class="fw-bold text-neon-cyan">
                <i class="bi bi-person-check-fill me-1"></i>Comandos listos para @${r(u)}
              </div>
              <div class="mt-1">
                Repositorio destino:
                <a href="${r(v.repoUrl)}" target="_blank" rel="noopener" class="fw-bold text-decoration-none">
                  UPTPC/${r(v.repoSlug)}
                </a>
              </div>
            </div>
            <div class="d-flex flex-wrap gap-1">
              <button type="button" class="btn btn-xs btn-uptpc js-copy-text" data-copy-text="${r(v.fullScript)}">
                <i class="bi bi-clipboard-check me-1"></i>Copiar todos los pasos
              </button>
            </div>
          </div>
        </div>`:`
        <div class="alert alert-warning small mb-3">
          <div class="fw-bold mb-1">
            <i class="bi bi-exclamation-triangle-fill me-1"></i>A\xFAn no tienes repositorio en esta olimpiada (@${r(u)})
          </div>
          <div>
            Los ejemplos debajo usan <code>&lt;tu-repo&gt;</code>. Registra tu equipo (o \xFAnete con tu Capit\xE1n) y esta gu\xEDa se actualizar\xE1 autom\xE1ticamente con el enlace real de tu proyecto.
          </div>
          ${l?`<button type="button" class="btn btn-xs btn-uptpc mt-2 js-switch-olympiad" data-switch-olympiad="${l.olympiadId}"><i class="bi bi-award me-1"></i>Usar mi repo de ${r(l.olympiadName)} (UPTPC/${r(l.githubRepo)})</button>`:""}
        </div>`,y=`
      <div class="p-3 rounded border" style="border-color: var(--uptpc-blue-border) !important;">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
          <div class="fw-bold small">
            <span class="badge bg-primary me-1">Paso 1</span>Acepta tu invitaci\xF3n en GitHub (Obligatorio)
          </div>
          <a href="${r(v.invitationsUrl)}" target="_blank" rel="noopener" class="btn btn-xs btn-olimpiadas-cta">
            <i class="bi bi-envelope-check me-1"></i>Abrir Invitaciones
          </a>
        </div>
        <div class="small text-muted">
          Antes de hacer <code>git push</code>, entra a
          <a href="${r(v.invitationsUrl)}" target="_blank" rel="noopener" class="text-break">${r(v.invitationsUrl)}</a>
          y pulsa <strong>Accept invitation</strong>. Sin esto, GitHub bloquear\xE1 tus subidas.
        </div>
      </div>`;a.innerHTML=`
      ${T}
      <div class="d-flex flex-column gap-2 mb-3">
        ${y}
        ${W({stepNumber:2,title:"Configura tu usuario (solo la primera vez en esa PC)",hint:`Si usas el correo de tu cuenta GitHub (o <code>${r(v.gitUserEmailHint)}</code>), tus commits contar\xE1n para <strong>@${r(u)}</strong> en la Tabla de Avances.`,commands:v.firstTimeConfigCommands})}
        ${W({stepNumber:3,title:`Descarga (clona) tu repositorio en tu PC (${i.gitProtocolMode.toUpperCase()})`,hint:i.gitProtocolMode==="https"?"Si Git te pide contrase\xF1a por HTTPS, pega tu <strong>Personal Access Token (PAT)</strong> de GitHub o inicia sesi\xF3n en VS Code.":"Usa este comando si ya agregaste tu llave p\xFAblica SSH en tu cuenta de GitHub.",commands:v.cloneCommands})}
        ${W({stepNumber:4,title:"Crea tu rama de trabajo (opcional: avance o produccion)",hint:"Trabajar en <code>avance</code> evita da\xF1ar <code>main</code> mientras pruebas cambios.",commands:v.workBranchCommands})}
        ${W({stepNumber:5,title:"Guarda tus cambios y s\xFAbelos a GitHub",hint:"Ejecuta estos comandos cada vez que completes una mejora.",commands:v.saveAndPushCommands})}
        ${W({stepNumber:6,title:"Entrega final en la rama oficial main (la \xFAnica que se eval\xFAa)",hint:"Antes del cierre, fusiona tu trabajo en <code>main</code> y s\xFAbelo.",commands:v.deliverMainCommands})}
      </div>
      <div class="alert alert-light border small mb-0">
        <i class="bi bi-info-circle me-1 text-primary"></i>
        Despu\xE9s de hacer <code>git push</code>, entra a <strong>Tabla de Avances</strong> y presiona <strong>Sincronizar desde GitHub</strong> para ver tus commits en Turso.
      </div>`}We(m,o?.status)}function Ee(){xt();let e=A();if(e&&Y(e),C(),!i.participant)return;let t=c("participant-avatar");i.participant.avatarUrl?(t.src=i.participant.avatarUrl,t.classList.remove("d-none")):t.classList.add("d-none"),c("participant-identity").textContent=`${i.participant.displayName} (@${i.participant.githubUsername})`,c("participant-auth-mode").textContent=i.participant.authMode==="github_oauth"?"Conectado con GitHub \u2022 Acceso habilitado a inscripci\xF3n, l\xEDnea de tiempo y clasificaci\xF3n":"Sesi\xF3n verificada \u2022 Acceso habilitado a avances de tu repositorio";let a=c("my-teams-list");if(i.myTeams.length===0){a.innerHTML=`
      <div class="col-12 small text-muted">
        Tu usuario <code>@${r(i.participant.githubUsername)}</code> a\xFAn no pertenece a un equipo inscrito. Completa el formulario de <strong>Registrar Equipo</strong> abajo para crear tu repositorio en <code>UPTPC/</code>.
      </div>`;return}a.innerHTML=i.myTeams.map(s=>{let n=N(s.members,i.participant?.githubUsername||""),o=n?'<span class="badge bg-warning text-dark ms-1"><i class="bi bi-star-fill me-1"></i>Capit\xE1n</span>':"",d=n?`<button type="button" class="btn btn-sm btn-outline-uptpc btn-manage-team-members" data-olympiad-id="${s.olympiadId}" data-team-id="${s.id}">
             <i class="bi bi-people-fill me-1"></i>Gestionar Equipo
           </button>`:"";return`
    <div class="col-md-6">
      <div class="p-2 rounded border d-flex flex-wrap justify-content-between align-items-center gap-2" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
        <div class="small">
          <div class="fw-bold" style="color: var(--uptpc-blue);">${r(s.projectName)} <span class="text-muted fw-normal">(${r(s.teamName)})</span>${o}</div>
          <div class="text-muted">${r(s.olympiadName)} \u2022 ${r(s.olympiadCategory)}</div>
          <div class="mt-1 d-flex flex-wrap align-items-center gap-1">
            <a href="${r(s.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold me-1">
              <i class="bi bi-github me-1"></i>UPTPC/${r(s.githubRepo)}
            </a>
            <span class="badge bg-primary-subtle text-primary">${s.activity.commits} Commits</span>
            <span class="badge bg-info-subtle text-info-emphasis">${s.activity.branches} Ramas</span>
            <span class="badge bg-success-subtle text-success">${s.activity.merges} Merges</span>
          </div>
        </div>
        <div class="d-flex flex-wrap gap-1">
          ${d}
          <button type="button" class="btn btn-sm btn-uptpc btn-view-my-progress" data-olympiad-id="${s.olympiadId}" data-team-id="${s.id}">
            <i class="bi bi-clock-history me-1"></i>L\xEDnea de Tiempo
          </button>
        </div>
      </div>
    </div>`}).join(""),a.querySelectorAll(".btn-view-my-progress").forEach(s=>{s.addEventListener("click",()=>{let n=s,o=Number(n.dataset.olympiadId),d=Number(n.dataset.teamId);o&&d&&he(o,d,!1)})}),a.querySelectorAll(".btn-manage-team-members").forEach(s=>{s.addEventListener("click",()=>{let o=Number(s.dataset.teamId),d=i.myTeams.find(m=>m.id===o);d&&ue({team:d,maxMembers:Qe(d),onSaved:async(m,l)=>{Te(l),await F(),await I()}})})})}async function F(){let e=await M("/my-teams");i.participant=e.participant,i.myTeams=e.teams,Ee()}async function tt(){let e=await M("/auth/github/status");i.oauthEnabled=e.oauthEnabled,i.participant=e.participant,i.participant?await F():Ee()}function Xe(){let e=ze(i.rubrics),t=i.rubrics.length,a=`${t} ${t===1?"criterio":"criterios"} \u2022 Total: ${e} pts`,s=document.getElementById("portal-register-rubrics-badge"),n=document.getElementById("portal-register-rubrics-list");s&&(s.textContent=`Total: ${e} pts`),n&&(n.innerHTML=qe(i.rubrics));let o=document.getElementById("portal-rules-rubrics-badge"),d=document.getElementById("portal-rules-rubrics-container");o&&(o.textContent=a),d&&(d.innerHTML=ce(i.rubrics));let m=document.getElementById("portal-leaderboard-rubrics-badge"),l=document.getElementById("portal-leaderboard-rubrics-container");m&&(m.textContent=a),l&&(l.innerHTML=ce(i.rubrics))}async function X(){if(!i.selectedOlympiadId){i.rubrics=[],i.rubricsOlympiadId=null,Xe();return}let e=i.selectedOlympiadId,t=await M(`/rubrics?olympiadId=${e}`);i.rubrics=t.rubrics,i.rubricsOlympiadId=e,Xe()}async function G(){let e=c("leaderboard-body");if(!i.selectedOlympiadId){i.teams=[],e.innerHTML=le([]);return}let t=await M(`/teams?olympiadId=${i.selectedOlympiadId}`);i.teams=t.teams;let a=new Set(i.myTeams.map(s=>s.id));e.innerHTML=le(i.teams,{inspectableTeamIds:a,highlightTeamIds:a,olympiadStatus:A()?.status}),Ge(e,i.teams,s=>{!i.selectedOlympiadId||!a.has(s.id)||ve({olympiadId:i.selectedOlympiadId,teamId:s.id,projectName:s.projectName,teamName:s.teamName,githubRepo:s.githubRepo,githubUrl:s.githubUrl,canSync:!0,onAfterSync:()=>I()})})}function at(){let e=c("progress-timeline-container"),t=i.lastProgress;if(!t){e.innerHTML="";return}e.innerHTML=fe(t.logs,{typeFilter:i.timelineTypeFilter,userFilter:i.timelineUserFilter,branchFilter:i.timelineBranchFilter})}function Lt(e){let t=c("progress-all-teams-summary-body");if(e.length===0){t.innerHTML=`
      <tr>
        <td colspan="6" class="text-center text-muted py-3 small">
          A\xFAn no hay grupos registrados en esta olimpiada.
        </td>
      </tr>`;return}let a=new Set(i.myTeams.map(s=>s.id));t.innerHTML=e.map(s=>{let n=a.has(s.teamId),o=n?'<span class="badge bg-primary ms-1" style="font-size: 0.68rem;">Tu equipo</span>':"",d=n?` <button type="button" class="btn btn-xs btn-outline-uptpc ms-1 js-summary-open-modal" data-team-id="${s.teamId}">
              <i class="bi bi-diagram-3 me-1"></i>Modal
            </button>`:"";return`
        <tr class="${n?"table-primary uptpc-my-team-row":""}">
          <td>
            <div class="fw-bold text-break" style="font-size: 0.86rem;">${r(s.teamName)}${o}${d}</div>
            <div class="text-muted text-break" style="font-size: 0.76rem;">
              ${r(s.projectName)} \u2022
              <a href="${r(s.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">
                UPTPC/${r(s.githubRepo)}
              </a>
            </div>
          </td>
          <td class="text-center"><span class="badge bg-primary-subtle text-primary" style="font-size: 0.78rem;">${s.totalCommits}</span></td>
          <td class="text-center"><span class="badge bg-success-subtle text-success" style="font-size: 0.78rem;">${s.totalMerges}</span></td>
          <td class="text-center"><span class="badge bg-info-subtle text-info-emphasis" style="font-size: 0.78rem;">${s.activeBranches}</span></td>
          <td class="text-center"><span class="badge bg-danger-subtle text-danger" style="font-size: 0.78rem;">${s.deletedBranches}</span></td>
          <td class="text-break">${s.mostActiveBranch?`<code style="font-size: 0.76rem;">\u2B50 ${r(s.mostActiveBranch)}</code>`:'<span class="text-muted small">\u2014</span>'}</td>
        </tr>`}).join(""),t.querySelectorAll(".js-summary-open-modal").forEach(s=>{s.addEventListener("click",()=>{let n=Number(s.dataset.teamId),o=e.find(d=>d.teamId===n);!o||!i.selectedOlympiadId||!a.has(n)||ve({olympiadId:i.selectedOlympiadId,teamId:o.teamId,projectName:o.projectName,teamName:o.teamName,githubRepo:o.githubRepo,githubUrl:o.githubUrl,canSync:!0,onAfterSync:()=>I()})})})}function J(e,t){if(i.lastProgress=e,Lt(e.teamSummaries),!t)return;c("progress-kpis").innerHTML=pe(e.totals);let a=c("progress-members-cards");c("btn-clear-user-filter").classList.toggle("d-none",!i.timelineUserFilter),a.innerHTML=be(e.userSummaries,i.timelineUserFilter),a.querySelectorAll(".member-contrib-card").forEach(d=>{d.addEventListener("click",()=>{let m=d.dataset.username||"";i.timelineUserFilter=i.timelineUserFilter.toLowerCase()===m.toLowerCase()?"":m,J(e,!0)})});let n=c("progress-branches-cards");c("btn-clear-branch-filter").classList.toggle("d-none",!i.timelineBranchFilter),n.innerHTML=ge(e.branchInsights,i.timelineBranchFilter),n.querySelectorAll(".branch-card-clickable").forEach(d=>{d.addEventListener("click",()=>{let m=d.dataset.branch||"";i.timelineBranchFilter=i.timelineBranchFilter===m?"":m,J(e,!0)})}),at()}async function te(){if(!i.selectedOlympiadId)return;Ze();let e=i.activeMyTeamId,t=new URLSearchParams({olympiadId:String(i.selectedOlympiadId)});e&&t.set("teamId",String(e));let a=await M(`/progress?${t.toString()}`);J(a,!!e)}async function Pt(e){if(e.preventDefault(),!i.selectedOlympiadId){L("portal-alert","Debes seleccionar una olimpiada activa.","warning");return}let t=c("reg-project-name").value.trim(),a=c("reg-team-name").value.trim(),s=c("reg-description").value.trim(),n=[],o=Array.from(document.querySelectorAll(".member-row"));for(let l=0;l<o.length;l++){let p=o[l],u=p.querySelector(".member-name").value.trim(),g=p.querySelector(".member-github").value.trim(),f=V(g),b=p.querySelector(".member-role")?.value.trim()||"";if(!(!u&&!g)){if(!u||!f){L("portal-alert",`Completa tanto el nombre completo como el usuario de GitHub en la fila de integrante #${l+1}.`,"warning");return}n.push({name:u,github:f,...b?{role:b}:{},...l===0?{isCaptain:!0}:{}})}}let d=c("btn-register-submit"),m=c("register-loading");d.disabled=!0,m.classList.remove("d-none");try{let l=await M("/teams/register",{method:"POST",body:{olympiadId:i.selectedOlympiadId,projectName:t,teamName:a,description:s,members:n}}),p=l.collaborators.map(g=>{let f=g.status==="invited"||g.status==="already_collaborator"?"bg-success":"bg-warning text-dark",b=g.status==="invited"?"Invitaci\xF3n enviada":g.status==="already_collaborator"?"Colaborador activo":g.detail||g.status;return`<li><code>@${r(g.username)}</code> \u2014 <span class="badge ${f}">${r(b)}</span></li>`}).join(""),u=c("register-result");u.classList.remove("d-none"),u.innerHTML=`
      <div class="alert alert-success border-success-subtle">
        <h3 class="h6 fw-bold mb-2"><i class="bi bi-check-circle-fill me-1"></i>\xA1Equipo registrado y repositorio creado en UPTPC!</h3>
        <p class="small mb-2">
          Repositorio oficial:
          <a href="${r(l.team.githubUrl)}" target="_blank" rel="noopener" class="fw-bold">${r(l.team.githubUrl)}</a>
        </p>
        <p class="small mb-2">
          <strong>Paso obligatorio para cada integrante:</strong> aceptar la invitaci\xF3n en
          <a href="${r(l.invitationsUrl)}" target="_blank" rel="noopener" class="fw-bold">${r(l.invitationsUrl)}</a>
        </p>
        <ul class="small mb-3">${p}</ul>
        <div class="code-snippet mb-0">git clone ${r(l.team.githubUrl)}.git
cd ${r(l.team.githubRepo)}
git checkout -b avance
git push -u origin avance</div>
      </div>
    `,c("team-register-form").reset(),Ke(),i.activeMyTeamId=l.team.id,i.inlineEditorLastAlertHtml="",await tt(),await I(),re({title:"\xA1Equipo Registrado en UPTPC!",message:`Repositorio creado y vinculado a tu sesi\xF3n de GitHub. Ya puedes ver la l\xEDnea de tiempo y avances de "${l.team.teamName}".`,variant:"success",details:[{label:"Proyecto",value:l.team.projectName},{label:"Equipo",value:l.team.teamName},{label:"Repositorio",value:`UPTPC/${l.team.githubRepo}`}]},"portal-alert")}catch(l){re({title:"No se pudo registrar el equipo",message:l instanceof Error?l.message:"Error registrando equipo.",variant:"danger"},"portal-alert")}finally{d.disabled=A()?.status!=="ACTIVE",m.classList.add("d-none")}}async function I(){await Promise.all([G(),X()]);let e=A();e&&Y(e),C(),await te()}async function Ct(){Fe("portal"),Z(),Z(),c("btn-add-member").addEventListener("click",()=>Z()),c("team-register-form").addEventListener("submit",s=>void Pt(s)),c("olympiad-select").addEventListener("change",s=>{let n=Number(s.target.value);i.selectedOlympiadId=n||null,i.activeMyTeamId=null,i.inlineEditorLastAlertHtml="",i.timelineUserFilter="",i.timelineBranchFilter="",ee(),I()}),c("progress-team-filter").addEventListener("change",s=>{i.activeMyTeamId=Number(s.target.value)||null,i.inlineEditorLastAlertHtml="",i.timelineUserFilter="",i.timelineBranchFilter="";let n=A();n&&Y(n),C(),te()}),c("btn-clear-user-filter").addEventListener("click",()=>{i.timelineUserFilter="",i.lastProgress&&J(i.lastProgress,!!i.activeMyTeamId)}),c("btn-clear-branch-filter").addEventListener("click",()=>{i.timelineBranchFilter="",i.lastProgress&&J(i.lastProgress,!!i.activeMyTeamId)}),document.querySelectorAll(".timeline-type-btn").forEach(s=>{s.addEventListener("click",()=>{document.querySelectorAll(".timeline-type-btn").forEach(n=>n.classList.remove("active")),s.classList.add("active"),i.timelineTypeFilter=s.dataset.type||"ALL",at()})}),c("btn-participant-logout").addEventListener("click",async()=>{await M("/auth/github/logout",{method:"POST"}),i.participant=null,i.myTeams=[],i.activeMyTeamId=null,i.rubrics=[],i.rubricsOlympiadId=null,i.pagesByTeamId={},i.pagesErrorByTeamId={},i.pagesLoadingTeamId=null,i.pagesSavingTeamId=null,i.vercelSavingTeamId=null,i.inlineEditorLastAlertHtml="",Ee()}),c("btn-sync-my-teams").addEventListener("click",async()=>{let n=O()[0]??i.myTeams[0];if(!n)return;let o=c("btn-sync-my-teams");o.disabled=!0;try{await he(n.olympiadId,n.id,!0),L("portal-alert","Commits, merges y ramas sincronizados desde GitHub hacia Turso.","success")}catch(d){L("portal-alert",d instanceof Error?d.message:"Error sincronizando avances.","danger")}finally{o.disabled=!1}}),c("btn-refresh-leaderboard").addEventListener("click",()=>void Promise.all([G(),X()]));let e=s=>{c("tab-btn-rules").click(),window.setTimeout(()=>{document.getElementById(s)?.scrollIntoView({behavior:"smooth",block:"start"})},150)};document.querySelectorAll(".js-goto-rules-rubrics").forEach(s=>{s.addEventListener("click",()=>e("portal-rules-rubrics-card"))}),c("git-mode-https").addEventListener("click",()=>{i.gitProtocolMode="https",C()}),c("git-mode-ssh").addEventListener("click",()=>{i.gitProtocolMode="ssh",C()}),document.addEventListener("click",s=>{let n=s.target;if(!n)return;let o=n.closest(".js-copy-text");if(o){let l=o.dataset.copyText??"";l&&Et(o,l);return}if(n.closest("#btn-activate-pages")){let l=D();l&&Mt(l.id);return}if(n.closest("#btn-refresh-pages")){let l=D();l&&et(l.id,!0);return}if(n.closest("#btn-save-vercel-url")){let l=D(),p=document.getElementById("deploy-vercel-url-input");l&&p&&Ve(l.id,p.value.trim()||null);return}if(n.closest("#btn-clear-vercel-url")){let l=D();l&&Ve(l.id,null);return}if(n.closest(".js-goto-deploy-guide")){e("portal-deploy-card");return}if(n.closest(".js-goto-git-guide")){e("portal-git-guide-card");return}let d=n.closest(".js-edit-active-team");if(d){let l=Number(d.dataset.teamId),p=i.myTeams.find(u=>u.id===l)??O().find(u=>u.id===l)??D();p&&ue({team:p,maxMembers:Qe(p),onSaved:async(u,g)=>{Te(g),await F(),await I()}});return}if(n.closest(".js-goto-register-tab")){c("tab-btn-register").click(),window.setTimeout(()=>{document.getElementById("tab-register")?.scrollIntoView({behavior:"smooth",block:"start"})},150);return}let m=n.closest(".js-switch-olympiad");if(m){let l=Number(m.dataset.switchOlympiad);l&&i.olympiads.some(p=>p.id===l)&&(i.selectedOlympiadId=l,i.activeMyTeamId=null,i.inlineEditorLastAlertHtml="",i.timelineUserFilter="",i.timelineBranchFilter="",ee(),I())}}),document.addEventListener("change",s=>{let n=s.target;if(!n)return;if(n.id==="deploy-pages-mode"){let l=n.value;i.deployBuildType=l==="workflow"||l==="legacy"?l:"auto",C();return}if(n.id==="deploy-pages-branch"){let l=n.value;i.deployBranch=l==="main"?"main":"produccion";return}if(n.id==="deploy-pages-path"){let l=n.value;i.deployPath=l==="/docs"?"/docs":"/";return}let o=n.closest(".js-active-team-select");if(!o)return;let d=Number(o.value);if(!d)return;i.activeMyTeamId=d,i.inlineEditorLastAlertHtml="",i.timelineUserFilter="",i.timelineBranchFilter="";let m=A();m&&Y(m),C(),te()}),document.querySelectorAll(".js-open-git-pdf-modal").forEach(s=>{s.addEventListener("click",()=>{Be({title:"Hoja de Referencia para GitHub Git (v1.1.1)",subtitle:"Gu\xEDa r\xE1pida oficial de comandos Git \u2022 2 p\xE1ginas",viewUrl:"/olimpiadas/api/resources/git-cheatsheet#view=FitH",downloadUrl:"/olimpiadas/api/resources/git-cheatsheet?download=1",downloadFileName:"Hoja-de-Referencia-GitHub-Git.pdf"})})}),c("btn-sync-progress").addEventListener("click",async()=>{if(!i.selectedOlympiadId)return;let s=c("btn-sync-progress");s.disabled=!0;try{let n=await M("/sync",{method:"POST",body:{olympiadId:i.selectedOlympiadId}});await I(),i.participant&&await F(),L("portal-alert",`Sincronizaci\xF3n completada: ${n.syncedTeams} equipo(s), ${n.newLogs} nuevo(s) evento(s) guardados en Turso.`,n.errors.length>0?"warning":"success")}catch(n){L("portal-alert",n instanceof Error?n.message:"Error sincronizando GitHub.","danger")}finally{s.disabled=!1}});let a=new URLSearchParams(window.location.search).get("oauth");a==="unconfigured"?L("portal-alert","Falta configurar GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET en Vercel para el inicio de sesi\xF3n OAuth con GitHub.","warning"):a==="error"&&L("portal-alert","No se pudo completar el inicio de sesi\xF3n con GitHub. Intenta nuevamente.","danger");try{if(await tt(),!i.participant)return;let s=await M("/olympiads");if(i.olympiads=s.olympiads,ee(),a==="ok"&&i.myTeams.length>0){let n=O()[0]??i.myTeams[0];await he(n.olympiadId,n.id,!0),L("portal-alert",`\xA1Bienvenido @${i.participant.githubUsername}! Mostrando la l\xEDnea de tiempo y avances de "${n.teamName}".`,"success")}else await I()}catch(s){L("portal-alert",s instanceof Error?s.message:"No se pudieron cargar las olimpiadas.","danger")}}Ct();
//# sourceMappingURL=portal.js.map
