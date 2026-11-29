var ee=Object.defineProperty;var te=(e,s,t)=>s in e?ee(e,s,{enumerable:!0,configurable:!0,writable:!0,value:t}):e[s]=t;var j=(e,s,t)=>te(e,typeof s!="symbol"?s+"":s,t);var ae=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],ve=ae[0];function f(e){if(!e)return"Sin registro";let s=e.includes("T")?e:`${e.replace(" ","T")}Z`,t=new Date(s);return Number.isNaN(t.getTime())?e:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(t)}var ie="/olimpiadas/api",h=class extends Error{constructor(t,a){super(a);j(this,"status");this.status=t}};async function y(e,s={}){let t=await fetch(`${ie}${e}`,{method:s.method??"GET",credentials:"same-origin",headers:s.body!==void 0?{"Content-Type":"application/json"}:void 0,body:s.body!==void 0?JSON.stringify(s.body):void 0}),a;try{a=await t.json()}catch{throw new h(t.status,`Respuesta inv\xE1lida del servidor (HTTP ${t.status}).`)}if(!t.ok||!a.ok){let d=a.ok?`Error HTTP ${t.status}`:a.error;throw new h(t.status,d)}return a.data}function r(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function n(e){let s=document.getElementById(e);if(!s)throw new Error(`Elemento #${e} no encontrado en el DOM.`);return s}function g(e,s,t="info"){let a=document.getElementById(e);a&&(a.innerHTML=`
    <div class="alert alert-${t} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${r(s)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}var se={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function ne(){let e=document.getElementById("uptpc-feedback-modal");return e||(e=document.createElement("div"),e.id="uptpc-feedback-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function w(e,s){let t=e.variant??"info";s&&g(s,e.message,t);let a=se[t],d=ne(),o=n("uptpc-fb-header"),l=n("uptpc-fb-close-x"),c=n("uptpc-fb-title"),m=n("uptpc-fb-icon"),p=n("uptpc-fb-message"),u=n("uptpc-fb-details"),b=n("uptpc-fb-ok");o.className=`modal-header ${a.headerCls}`,o.style.background=t==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",l.className=t==="warning"?"btn-close":"btn-close btn-close-white",c.textContent=e.title??a.defaultTitle,m.className=`bi ${a.iconCls}`,p.textContent=e.message,b.className=`btn btn-sm px-4 ${a.btnCls}`,e.details&&e.details.length>0?(u.classList.remove("d-none"),u.innerHTML=e.details.map(v=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${r(v.label)}:</span>
             <span class="fw-semibold text-end">${r(v.value)}</span>
           </div>`).join("")):(u.classList.add("d-none"),u.innerHTML=""),L(d)}function L(e){window.bootstrap?.Modal?.getOrCreateInstance(e).show()}function re(){let e=document.getElementById("uptpc-image-modal");if(e)return e;e=document.createElement("div"),e.id="uptpc-image-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e);let s=n("uptpc-img-modal-zoom-btn"),t=n("uptpc-img-modal-img");return s.addEventListener("click",()=>{t.dataset.zoomMode==="full"?(t.dataset.zoomMode="fit",t.style.maxWidth="100%",t.style.maxHeight="76vh",s.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)'):(t.dataset.zoomMode="full",t.style.maxWidth="none",t.style.maxHeight="none",s.innerHTML='<i class="bi bi-fullscreen-exit me-1"></i>Ajustar a pantalla')}),e}function z(e){let s=re(),t=n("uptpc-img-modal-title"),a=n("uptpc-img-modal-meta"),d=n("uptpc-img-modal-body"),o=n("uptpc-img-modal-img"),l=n("uptpc-img-modal-zoom-btn");t.textContent=e.title||"Imagen del Evento",a.textContent=e.subtitle||"",o.dataset.zoomMode="fit",o.style.width="auto",o.style.height="auto",o.style.maxWidth="100%",o.style.maxHeight="76vh",l.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)',d.scrollTop=0,d.scrollLeft=0;let c=()=>{if(o.naturalWidth>0&&o.naturalHeight>0){let m=`${o.naturalWidth} \xD7 ${o.naturalHeight} px`;a.textContent=e.subtitle?`${e.subtitle} \u2022 ${m}`:m}};o.onload=c,o.alt=e.title||"Imagen del evento",o.src=e.imageUrl,c(),L(s)}function le(){let e=document.getElementById("uptpc-pdf-modal");return e||(e=document.createElement("div"),e.id="uptpc-pdf-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function q(e){let s=le(),t=n("uptpc-pdf-modal-title"),a=n("uptpc-pdf-modal-subtitle"),d=n("uptpc-pdf-modal-frame"),o=n("uptpc-pdf-modal-download");t.textContent=e.title,a.textContent=e.subtitle||"",d.getAttribute("src")!==e.viewUrl&&d.setAttribute("src",e.viewUrl),o.href=e.downloadUrl,o.download=e.downloadFileName||"documento.pdf",L(s)}function G(e){let t={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[e]??{cls:"text-bg-secondary",label:e};return`<span class="badge ${t.cls}">${r(t.label)}</span>`}function V(e,s){if(e==="BRANCH")return s==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-trash me-1"></i>RAMA ELIMINADA</span>':s==="UPDATED"?'<span class="badge bg-indigo-subtle text-primary border border-primary-subtle" style="background-color:#EEF2FF;"><i class="bi bi-arrow-up-circle me-1"></i>RAMA ACTUALIZADA</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-diagram-2 me-1"></i>RAMA CREADA</span>';let a={COMMIT:{cls:"bg-primary-subtle text-primary border border-primary-subtle",icon:"bi-git",label:"COMMIT"},MERGE:{cls:"bg-success-subtle text-success border border-success-subtle",icon:"bi-sign-merge-left",label:"MERGE"}}[e]??{cls:"bg-secondary",icon:"bi-circle",label:e};return`<span class="badge ${a.cls}"><i class="bi ${a.icon} me-1"></i>${r(a.label)}</span>`}function X(e){return e?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function A(e,s={}){return e.length===0?`
      <tr>
        <td colspan="${s.showNotes?9:8}" class="text-center text-muted py-4">
          ${r(s.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `:e.map(t=>{let a=t.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>':t.rank===2?'<span class="badge bg-secondary">#2</span>':t.rank===3?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>':`<span class="fw-semibold text-muted">#${t.rank}</span>`,d=t.members.map(l=>`@${l.github}`).join(", "),o=s.showNotes?`<td class="small text-muted">${r(t.evaluatorNotes||"\u2014")}</td>`:"";return`
        <tr>
          <td class="text-center align-middle">${a}</td>
          <td class="align-middle">
            <div class="fw-bold">${r(t.projectName)}</div>
            <div class="small text-muted">Equipo: ${r(t.teamName)}</div>
            <div class="small text-secondary">${r(d)}</div>
          </td>
          <td class="align-middle">
            <a href="${r(t.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold" style="color: var(--uptpc-blue);">
              <i class="bi bi-github me-1"></i>UPTPC/${r(t.githubRepo)}
            </a>
            <div class="small text-muted">Sync: ${r(f(t.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${X(t.mainFrozen)}</td>
          <td class="text-center align-middle small">
            <span class="badge bg-light text-dark border">${t.activity.commits} C</span>
            <span class="badge bg-light text-dark border">${t.activity.branches} R</span>
            <span class="badge bg-light text-dark border">${t.activity.merges} M</span>
          </td>
          <td class="text-end align-middle fw-semibold">${t.rubricScore.toFixed(2)}</td>
          <td class="text-end align-middle fw-semibold text-primary">+${t.manualBonusScore.toFixed(2)}</td>
          <td class="text-end align-middle">
            <span class="fs-6 fw-bold" style="color: var(--uptpc-blue);">${t.totalScore.toFixed(2)}</span>
          </td>
          ${o}
        </tr>
      `}).join("")}function W(e){let s=document.getElementById("uptpc-header");s&&(s.className="uptpc-header",s.innerHTML=`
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
    `)}var i={olympiads:[],selectedOlympiadId:null,teams:[],oauthEnabled:!1,participant:null,myTeams:[],activeMyTeamId:null,lastProgress:null,timelineTypeFilter:"ALL",timelineUserFilter:""};function H(){return i.olympiads.find(e=>e.id===i.selectedOlympiadId)}function $(){return i.myTeams.filter(e=>e.olympiadId===i.selectedOlympiadId)}function S(){return H()?.maxMembers??4}function de(){let e=i.participant!==null;n("participant-login-gate").classList.toggle("d-none",e),n("portal-workspace").classList.toggle("d-none",!e),n("hero-olympiad-selector").classList.toggle("d-none",!e),n("oauth-unconfigured-hint").classList.toggle("d-none",e||i.oauthEnabled)}function ce(){if(!i.participant)return;let e=document.querySelector(".member-row");if(!e)return;let s=e.querySelector(".member-name"),t=e.querySelector(".member-github");s&&!s.value.trim()&&(s.value=i.participant.displayName||i.participant.githubUsername),t&&!t.value.trim()&&(t.value=i.participant.githubUsername)}function me(){let e=S(),s=n("members-container");n("members-heading").textContent=`Integrantes del Equipo (m\xE1ximo ${e})`;let t=Array.from(s.querySelectorAll(".member-row"));for(;t.length>e;)t.pop()?.remove();t.length===0&&T(),ce(),I()}function T(e="",s=""){let t=S(),a=n("members-container"),d=a.querySelectorAll(".member-row").length;if(d>=t)return;let o=d+1,l=document.createElement("div");l.className="row g-2 align-items-center member-row",l.innerHTML=`
    <div class="col-md-5">
      <input type="text" class="form-control form-control-sm member-name" placeholder="Nombre del integrante ${o}" value="${r(e)}" maxlength="80">
    </div>
    <div class="col-md-5">
      <div class="input-group input-group-sm">
        <span class="input-group-text">@</span>
        <input type="text" class="form-control member-github" placeholder="usuario-github" value="${r(s)}" maxlength="39">
      </div>
    </div>
    <div class="col-md-2 text-end">
      ${o>1?'<button type="button" class="btn btn-sm btn-outline-danger btn-remove-member"><i class="bi bi-trash"></i></button>':'<span class="small text-muted">L\xEDder</span>'}
    </div>
  `,l.querySelector(".btn-remove-member")?.addEventListener("click",()=>{l.remove(),I()}),a.appendChild(l),I()}function I(){let e=S(),t=n("members-container").querySelectorAll(".member-row").length,a=n("btn-add-member");a.disabled=t>=e}function P(){let e=n("olympiad-select"),s=n("olympiad-status-badge"),t=n("olympiad-meta"),a=n("btn-register-submit"),d=n("no-active-banner"),o=n("tab-btn-register-li"),l=n("olympiad-event-showcase"),c=i.olympiads.some(p=>p.status==="ACTIVE");if(d.classList.toggle("d-none",c),d.classList.toggle("d-flex",!c),o.classList.toggle("d-none",!c),i.olympiads.length===0){e.innerHTML='<option value="">No hay olimpiadas registradas a\xFAn</option>',s.innerHTML="",t.textContent="A\xFAn no existen ediciones activas ni resultados de olimpiadas anteriores.",l.classList.add("d-none"),a.disabled=!0,n("tab-btn-leaderboard").click();return}if(e.innerHTML=i.olympiads.map(p=>`<option value="${p.id}">${r(p.name)} \u2022 ${r(p.category)} (${r(p.status)})</option>`).join(""),!i.selectedOlympiadId||!i.olympiads.some(p=>p.id===i.selectedOlympiadId)){let p=i.myTeams.find(b=>i.olympiads.some(v=>v.id===b.olympiadId&&v.status==="ACTIVE")),u=(p?i.olympiads.find(b=>b.id===p.olympiadId):void 0)??i.olympiads.find(b=>b.status==="ACTIVE")??i.olympiads[0];i.selectedOlympiadId=u?.id??null}i.selectedOlympiadId&&(e.value=String(i.selectedOlympiadId));let m=H();if(m){s.innerHTML=G(m.status),t.innerHTML=`
      <span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">
        <i class="bi bi-tag-fill me-1"></i>${r(m.category)}
      </span>
      <span class="badge bg-light text-dark border me-1">M\xE1x. ${m.maxMembers} integrantes</span>
      Topic: <code>${r(m.githubTopic)}</code>
    `;let p=!!(m.description&&m.description.trim()),u=!!(m.imageUrl&&m.imageUrl.trim());if(l.classList.toggle("d-none",!p&&!u),p||u){let b=n("olympiad-event-image-col"),v=n("olympiad-event-info-col"),M=n("olympiad-event-image"),B=n("olympiad-event-image-trigger"),O=n("olympiad-event-image-zoom-btn"),K=n("olympiad-event-title"),Q=n("olympiad-event-category-badge"),D=n("olympiad-event-description");if(K.textContent=m.name,Q.innerHTML=`<i class="bi bi-tag-fill me-1"></i>${r(m.category)}`,D.textContent=p?m.description:"Sin descripci\xF3n adicional registrada para este evento.",D.classList.toggle("fst-italic",!p),u&&m.imageUrl){let F=m.imageUrl;M.src=F,M.alt=`Imagen oficial de ${m.name}`,b.classList.remove("d-none"),v.className="col-md-8 col-lg-9";let _=()=>{z({title:m.name,imageUrl:F,subtitle:m.category})};B.onclick=_,O.onclick=_}else M.removeAttribute("src"),B.onclick=null,O.onclick=null,b.classList.add("d-none"),v.className="col-12"}a.disabled=m.status!=="ACTIVE",me()}c||n("tab-btn-leaderboard").click()}function Y(){let e=$(),s=n("progress-team-filter"),t=n("progress-my-team-label"),a=n("progress-no-team-banner"),d=n("progress-my-team-detail");if(e.length===0){i.activeMyTeamId=null,s.innerHTML="",s.classList.add("d-none"),t.textContent="No perteneces a ning\xFAn equipo registrado en esta olimpiada.",a.classList.remove("d-none"),d.classList.add("d-none");return}a.classList.add("d-none"),d.classList.remove("d-none"),(!i.activeMyTeamId||!e.some(l=>l.id===i.activeMyTeamId))&&(i.activeMyTeamId=e[0].id),s.innerHTML=e.map(l=>`<option value="${l.id}">${r(l.teamName)} \u2014 ${r(l.projectName)}</option>`).join(""),s.value=String(i.activeMyTeamId),s.classList.toggle("d-none",e.length<=1);let o=e.find(l=>l.id===i.activeMyTeamId)??e[0];t.innerHTML=`Equipo: <strong>${r(o.teamName)}</strong> (${r(o.projectName)}) \u2022 <a href="${r(o.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">UPTPC/${r(o.githubRepo)}</a>`}async function C(e,s,t=!1){i.selectedOlympiadId!==e&&i.olympiads.some(a=>a.id===e)&&(i.selectedOlympiadId=e,P(),await E()),i.activeMyTeamId=s,i.timelineUserFilter="",t&&(await y("/sync",{method:"POST",body:{olympiadId:e,teamId:s}}),await k(),await E()),Y(),n("tab-btn-progress").click(),await N()}function U(){if(de(),!i.participant)return;let e=n("participant-avatar");i.participant.avatarUrl?(e.src=i.participant.avatarUrl,e.classList.remove("d-none")):e.classList.add("d-none"),n("participant-identity").textContent=`${i.participant.displayName} (@${i.participant.githubUsername})`,n("participant-auth-mode").textContent=i.participant.authMode==="github_oauth"?"Conectado con GitHub \u2022 Acceso habilitado a inscripci\xF3n, l\xEDnea de tiempo y clasificaci\xF3n":"Sesi\xF3n verificada \u2022 Acceso habilitado a avances de tu repositorio";let s=n("my-teams-list");if(i.myTeams.length===0){s.innerHTML=`
      <div class="col-12 small text-muted">
        Tu usuario <code>@${r(i.participant.githubUsername)}</code> a\xFAn no pertenece a un equipo inscrito. Completa el formulario de <strong>Registrar Equipo</strong> abajo para crear tu repositorio en <code>UPTPC/</code>.
      </div>`;return}s.innerHTML=i.myTeams.map(t=>`
    <div class="col-md-6">
      <div class="p-2 rounded border d-flex flex-wrap justify-content-between align-items-center gap-2" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
        <div class="small">
          <div class="fw-bold" style="color: var(--uptpc-blue);">${r(t.projectName)} <span class="text-muted fw-normal">(${r(t.teamName)})</span></div>
          <div class="text-muted">${r(t.olympiadName)} \u2022 ${r(t.olympiadCategory)}</div>
          <div class="mt-1 d-flex flex-wrap align-items-center gap-1">
            <a href="${r(t.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold me-1">
              <i class="bi bi-github me-1"></i>UPTPC/${r(t.githubRepo)}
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
    </div>`).join(""),s.querySelectorAll(".btn-view-my-progress").forEach(t=>{t.addEventListener("click",()=>{let a=t,d=Number(a.dataset.olympiadId),o=Number(a.dataset.teamId);d&&o&&C(d,o,!1)})})}async function k(){let e=await y("/my-teams");i.participant=e.participant,i.myTeams=e.teams,U()}async function Z(){let e=await y("/auth/github/status");i.oauthEnabled=e.oauthEnabled,i.participant=e.participant,i.participant?await k():U()}async function E(){if(!i.selectedOlympiadId){i.teams=[],n("leaderboard-body").innerHTML=A([]);return}let e=await y(`/teams?olympiadId=${i.selectedOlympiadId}`);i.teams=e.teams,n("leaderboard-body").innerHTML=A(i.teams)}function J(){let e=n("progress-timeline-container"),s=i.lastProgress;if(!s){e.innerHTML="";return}let t=s.logs.filter(a=>!(i.timelineTypeFilter!=="ALL"&&a.activityType!==i.timelineTypeFilter||i.timelineUserFilter&&a.githubUsername.toLowerCase()!==i.timelineUserFilter.toLowerCase()));if(t.length===0){e.innerHTML=`
      <div class="alert alert-light border small text-muted mb-0">
        No hay eventos registrados para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para actualizar commits, merges y ramas de tu equipo.
      </div>`;return}e.innerHTML=t.map(a=>{let d="timeline-dot--commit",o="bi-git";return a.activityType==="MERGE"?(d="timeline-dot--merge",o="bi-sign-merge-left-fill"):a.activityType==="BRANCH"&&(a.eventSubtype==="DELETED"?(d="timeline-dot--deleted",o="bi-trash-fill"):a.eventSubtype==="UPDATED"?(d="timeline-dot--updated",o="bi-arrow-up-circle-fill"):(d="timeline-dot--created",o="bi-diagram-2-fill")),`
        <div class="timeline-item">
          <div class="timeline-dot ${d}">
            <i class="bi ${o}"></i>
          </div>
          <div class="timeline-card">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
              <div class="d-flex flex-wrap align-items-center gap-2">
                ${V(a.activityType,a.eventSubtype)}
                <span class="fw-bold small" style="color: var(--uptpc-blue);">@${r(a.githubUsername)}</span>
                <code class="small">${r(a.refName)}</code>
              </div>
              <span class="small text-muted">${r(f(a.recordedAt))}</span>
            </div>
            <div class="small text-dark fw-medium">${r(a.summary)}</div>
          </div>
        </div>`}).join("")}function pe(e){let s=n("progress-all-teams-summary-body");if(e.length===0){s.innerHTML=`
      <tr>
        <td colspan="6" class="text-center text-muted py-3">
          A\xFAn no hay grupos registrados en esta olimpiada.
        </td>
      </tr>`;return}let t=new Set(i.myTeams.map(a=>a.id));s.innerHTML=e.map(a=>{let d=t.has(a.teamId),o=d?'<span class="badge bg-primary ms-1">Tu equipo</span>':"";return`
        <tr class="${d?"table-primary bg-opacity-10":""}">
          <td>
            <div class="fw-bold">${r(a.teamName)}${o}</div>
            <div class="small text-muted">
              ${r(a.projectName)} \u2022
              <a href="${r(a.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">
                UPTPC/${r(a.githubRepo)}
              </a>
            </div>
          </td>
          <td class="text-center"><span class="badge bg-primary-subtle text-primary fs-6">${a.totalCommits}</span></td>
          <td class="text-center"><span class="badge bg-success-subtle text-success fs-6">${a.totalMerges}</span></td>
          <td class="text-center"><span class="badge bg-info-subtle text-info-emphasis fs-6">${a.activeBranches}</span></td>
          <td class="text-center"><span class="badge bg-danger-subtle text-danger fs-6">${a.deletedBranches}</span></td>
          <td>${a.mostActiveBranch?`<code>\u2B50 ${r(a.mostActiveBranch)}</code>`:'<span class="text-muted small">\u2014</span>'}</td>
        </tr>`}).join("")}function R(e,s){if(i.lastProgress=e,pe(e.teamSummaries),!s)return;let t=e.totals;n("progress-kpis").innerHTML=`
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${t.totalCommits}</div>
        <div class="kpi-label">Total Commits</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value text-success">${t.totalMerges}</div>
        <div class="kpi-label">Fusiones (Merges)</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value text-info">${t.activeBranches}</div>
        <div class="kpi-label">Ramas Activas</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value text-danger">${t.deletedBranches}</div>
        <div class="kpi-label">Ramas Eliminadas</div>
      </div>
    </div>
    <div class="col-12 col-md">
      <div class="kpi-card">
        <div class="kpi-value fs-5 text-truncate" title="${r(t.mostActiveBranch||"\u2014")}">
          ${t.mostActiveBranch?`\u2B50 ${r(t.mostActiveBranch)}`:"\u2014"}
        </div>
        <div class="kpi-label">Rama M\xE1s Activa</div>
      </div>
    </div>
  `;let a=n("progress-members-cards");n("btn-clear-user-filter").classList.toggle("d-none",!i.timelineUserFilter),e.userSummaries.length===0?a.innerHTML=`
      <div class="col-12">
        <div class="alert alert-light border small text-muted mb-0">
          Sin aportes registrados todav\xEDa. Haz clic en <strong>Sincronizar desde GitHub</strong> para traer commits y ramas de tu equipo.
        </div>
      </div>`:(a.innerHTML=e.userSummaries.map(l=>`
          <div class="col-md-6 col-lg-4">
            <div class="member-contrib-card ${i.timelineUserFilter.toLowerCase()===l.githubUsername.toLowerCase()?"active":""}" data-username="${r(l.githubUsername)}" title="Haz clic para ver la l\xEDnea de tiempo individual de @${r(l.githubUsername)}">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div class="fw-bold" style="color: var(--uptpc-blue);">
                  <i class="bi bi-person-circle me-1"></i>@${r(l.githubUsername)}
                </div>
                <span class="badge bg-primary rounded-pill">${l.commits} commits</span>
              </div>
              <div class="progress mb-2" style="height: 7px;">
                <div class="progress-bar" role="progressbar" style="width: ${l.sharePercent}%; background-color: var(--uptpc-blue);" aria-valuenow="${l.sharePercent}" aria-valuemin="0" aria-valuemax="100"></div>
              </div>
              <div class="d-flex justify-content-between small text-muted">
                <span>${l.sharePercent}% aporte \u2022 ${l.merges} merges \u2022 ${l.branches} ramas</span>
              </div>
              <div class="small text-secondary mt-1">\xDAltima: ${r(f(l.lastActivityAt))}</div>
            </div>
          </div>`).join(""),a.querySelectorAll(".member-contrib-card").forEach(l=>{l.addEventListener("click",()=>{let c=l.dataset.username||"";i.timelineUserFilter=i.timelineUserFilter.toLowerCase()===c.toLowerCase()?"":c,R(e,!0)})}));let o=n("progress-branches-cards");e.branchInsights.length===0?o.innerHTML='<div class="col-12 small text-muted">Sin ramas sincronizadas todav\xEDa.</div>':o.innerHTML=e.branchInsights.map(l=>{let c=l.status==="DELETED"?"branch-card branch-deleted":l.isMostActive?"branch-card branch-top":"branch-card",m=l.status==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Eliminada</span>':l.status==="UPDATED"?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">Actualizada</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">Creada / Activa</span>',p=l.isMostActive?'<span class="badge bg-warning text-dark ms-1">\u2B50 M\xE1s activa</span>':"";return`
          <div class="col-md-6 col-lg-4">
            <div class="${c}">
              <div class="d-flex justify-content-between align-items-center gap-1 mb-1">
                <code class="fw-bold text-dark">${r(l.refName)}</code>
                <div>${m}${p}</div>
              </div>
              <div class="small text-muted mb-1">
                <strong>${l.commits}</strong> commits \u2022 <strong>${l.merges}</strong> merges \u2022 <strong>${l.updates}</strong> actualizaciones
              </div>
              <div class="small text-secondary">
                \xDAltimo por <strong>@${r(l.lastAuthor)}</strong> \u2022 ${r(f(l.lastActivityAt))}
              </div>
            </div>
          </div>`}).join(""),J()}async function N(){if(!i.selectedOlympiadId)return;Y();let e=i.activeMyTeamId,s=new URLSearchParams({olympiadId:String(i.selectedOlympiadId)});e&&s.set("teamId",String(e));let t=await y(`/progress?${s.toString()}`);R(t,!!e)}async function ue(e){if(e.preventDefault(),!i.selectedOlympiadId){g("portal-alert","Debes seleccionar una olimpiada activa.","warning");return}let s=n("reg-project-name").value.trim(),t=n("reg-team-name").value.trim(),a=n("reg-description").value.trim(),d=[];document.querySelectorAll(".member-row").forEach(c=>{let m=c.querySelector(".member-name").value.trim(),p=c.querySelector(".member-github").value.trim().replace(/^@+/,"");m&&p&&d.push({name:m,github:p})});let o=n("btn-register-submit"),l=n("register-loading");o.disabled=!0,l.classList.remove("d-none");try{let c=await y("/teams/register",{method:"POST",body:{olympiadId:i.selectedOlympiadId,projectName:s,teamName:t,description:a,members:d}}),m=c.collaborators.map(u=>{let b=u.status==="invited"||u.status==="already_collaborator"?"bg-success":"bg-warning text-dark",v=u.status==="invited"?"Invitaci\xF3n enviada":u.status==="already_collaborator"?"Colaborador activo":u.detail||u.status;return`<li><code>@${r(u.username)}</code> \u2014 <span class="badge ${b}">${r(v)}</span></li>`}).join(""),p=n("register-result");p.classList.remove("d-none"),p.innerHTML=`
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
    `,n("team-register-form").reset(),i.activeMyTeamId=c.team.id,await Z(),await x(),w({title:"\xA1Equipo Registrado en UPTPC!",message:`Repositorio creado y vinculado a tu sesi\xF3n de GitHub. Ya puedes ver la l\xEDnea de tiempo y avances de "${c.team.teamName}".`,variant:"success",details:[{label:"Proyecto",value:c.team.projectName},{label:"Equipo",value:c.team.teamName},{label:"Repositorio",value:`UPTPC/${c.team.githubRepo}`}]},"portal-alert")}catch(c){w({title:"No se pudo registrar el equipo",message:c instanceof Error?c.message:"Error registrando equipo.",variant:"danger"},"portal-alert")}finally{o.disabled=H()?.status!=="ACTIVE",l.classList.add("d-none")}}async function x(){await E(),await N()}async function be(){W("portal"),T(),T(),n("btn-add-member").addEventListener("click",()=>T()),n("team-register-form").addEventListener("submit",t=>void ue(t)),n("olympiad-select").addEventListener("change",t=>{let a=Number(t.target.value);i.selectedOlympiadId=a||null,i.activeMyTeamId=null,i.timelineUserFilter="",P(),x()}),n("progress-team-filter").addEventListener("change",t=>{i.activeMyTeamId=Number(t.target.value)||null,i.timelineUserFilter="",N()}),n("btn-clear-user-filter").addEventListener("click",()=>{i.timelineUserFilter="",i.lastProgress&&R(i.lastProgress,!!i.activeMyTeamId)}),document.querySelectorAll(".timeline-type-btn").forEach(t=>{t.addEventListener("click",()=>{document.querySelectorAll(".timeline-type-btn").forEach(a=>a.classList.remove("active")),t.classList.add("active"),i.timelineTypeFilter=t.dataset.type||"ALL",J()})}),n("btn-participant-logout").addEventListener("click",async()=>{await y("/auth/github/logout",{method:"POST"}),i.participant=null,i.myTeams=[],i.activeMyTeamId=null,U()}),n("btn-sync-my-teams").addEventListener("click",async()=>{let a=$()[0]??i.myTeams[0];if(!a)return;let d=n("btn-sync-my-teams");d.disabled=!0;try{await C(a.olympiadId,a.id,!0),g("portal-alert","Commits, merges y ramas sincronizados desde GitHub hacia Turso.","success")}catch(o){g("portal-alert",o instanceof Error?o.message:"Error sincronizando avances.","danger")}finally{d.disabled=!1}}),n("btn-refresh-leaderboard").addEventListener("click",()=>void E()),document.querySelectorAll(".js-open-git-pdf-modal").forEach(t=>{t.addEventListener("click",()=>{q({title:"Hoja de Referencia para GitHub Git (v1.1.1)",subtitle:"Gu\xEDa r\xE1pida oficial de comandos Git \u2022 2 p\xE1ginas",viewUrl:"/olimpiadas/api/resources/git-cheatsheet#view=FitH",downloadUrl:"/olimpiadas/api/resources/git-cheatsheet?download=1",downloadFileName:"Hoja-de-Referencia-GitHub-Git.pdf"})})}),n("btn-sync-progress").addEventListener("click",async()=>{if(!i.selectedOlympiadId)return;let t=n("btn-sync-progress");t.disabled=!0;try{let a=await y("/sync",{method:"POST",body:{olympiadId:i.selectedOlympiadId}});await x(),i.participant&&await k(),g("portal-alert",`Sincronizaci\xF3n completada: ${a.syncedTeams} equipo(s), ${a.newLogs} nuevo(s) evento(s) guardados en Turso.`,a.errors.length>0?"warning":"success")}catch(a){g("portal-alert",a instanceof Error?a.message:"Error sincronizando GitHub.","danger")}finally{t.disabled=!1}});let s=new URLSearchParams(window.location.search).get("oauth");s==="unconfigured"?g("portal-alert","Falta configurar GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET en Vercel para el inicio de sesi\xF3n OAuth con GitHub.","warning"):s==="error"&&g("portal-alert","No se pudo completar el inicio de sesi\xF3n con GitHub. Intenta nuevamente.","danger");try{if(await Z(),!i.participant)return;let t=await y("/olympiads");if(i.olympiads=t.olympiads,P(),s==="ok"&&i.myTeams.length>0){let a=$()[0]??i.myTeams[0];await C(a.olympiadId,a.id,!0),g("portal-alert",`\xA1Bienvenido @${i.participant.githubUsername}! Mostrando la l\xEDnea de tiempo y avances de "${a.teamName}".`,"success")}else await x()}catch(t){g("portal-alert",t instanceof Error?t.message:"No se pudieron cargar las olimpiadas.","danger")}}be();
//# sourceMappingURL=portal.js.map
