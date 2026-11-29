var Y=Object.defineProperty;var Z=(e,i,t)=>i in e?Y(e,i,{enumerable:!0,configurable:!0,writable:!0,value:t}):e[i]=t;var B=(e,i,t)=>Z(e,typeof i!="symbol"?i+"":i,t);var J=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],le=J[0];function h(e){if(!e)return"Sin registro";let i=e.includes("T")?e:`${e.replace(" ","T")}Z`,t=new Date(i);return Number.isNaN(t.getTime())?e:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(t)}var K="/olimpiadas/api",T=class extends Error{constructor(t,s){super(s);B(this,"status");this.status=t}};async function y(e,i={}){let t=await fetch(`${K}${e}`,{method:i.method??"GET",credentials:"same-origin",headers:i.body!==void 0?{"Content-Type":"application/json"}:void 0,body:i.body!==void 0?JSON.stringify(i.body):void 0}),s;try{s=await t.json()}catch{throw new T(t.status,`Respuesta inv\xE1lida del servidor (HTTP ${t.status}).`)}if(!t.ok||!s.ok){let c=s.ok?`Error HTTP ${t.status}`:s.error;throw new T(t.status,c)}return s.data}function r(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function n(e){let i=document.getElementById(e);if(!i)throw new Error(`Elemento #${e} no encontrado en el DOM.`);return i}function g(e,i,t="info"){let s=document.getElementById(e);s&&(s.innerHTML=`
    <div class="alert alert-${t} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${r(i)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}var Q={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function W(){let e=document.getElementById("uptpc-feedback-modal");return e||(e=document.createElement("div"),e.id="uptpc-feedback-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function L(e,i){let t=e.variant??"info";i&&g(i,e.message,t);let s=Q[t],c=W(),l=n("uptpc-fb-header"),o=n("uptpc-fb-close-x"),d=n("uptpc-fb-title"),m=n("uptpc-fb-icon"),p=n("uptpc-fb-message"),u=n("uptpc-fb-details"),b=n("uptpc-fb-ok");l.className=`modal-header ${s.headerCls}`,l.style.background=t==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",o.className=t==="warning"?"btn-close":"btn-close btn-close-white",d.textContent=e.title??s.defaultTitle,m.className=`bi ${s.iconCls}`,p.textContent=e.message,b.className=`btn btn-sm px-4 ${s.btnCls}`,e.details&&e.details.length>0?(u.classList.remove("d-none"),u.innerHTML=e.details.map(f=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${r(f.label)}:</span>
             <span class="fw-semibold text-end">${r(f.value)}</span>
           </div>`).join("")):(u.classList.add("d-none"),u.innerHTML=""),window.bootstrap?.Modal?.getOrCreateInstance(c).show()}function D(e){let t={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[e]??{cls:"text-bg-secondary",label:e};return`<span class="badge ${t.cls}">${r(t.label)}</span>`}function _(e,i){if(e==="BRANCH")return i==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-trash me-1"></i>RAMA ELIMINADA</span>':i==="UPDATED"?'<span class="badge bg-indigo-subtle text-primary border border-primary-subtle" style="background-color:#EEF2FF;"><i class="bi bi-arrow-up-circle me-1"></i>RAMA ACTUALIZADA</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-diagram-2 me-1"></i>RAMA CREADA</span>';let s={COMMIT:{cls:"bg-primary-subtle text-primary border border-primary-subtle",icon:"bi-git",label:"COMMIT"},MERGE:{cls:"bg-success-subtle text-success border border-success-subtle",icon:"bi-sign-merge-left",label:"MERGE"}}[e]??{cls:"bg-secondary",icon:"bi-circle",label:e};return`<span class="badge ${s.cls}"><i class="bi ${s.icon} me-1"></i>${r(s.label)}</span>`}function F(e){return e?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function w(e,i={}){return e.length===0?`
      <tr>
        <td colspan="${i.showNotes?9:8}" class="text-center text-muted py-4">
          ${r(i.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `:e.map(t=>{let s=t.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>':t.rank===2?'<span class="badge bg-secondary">#2</span>':t.rank===3?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>':`<span class="fw-semibold text-muted">#${t.rank}</span>`,c=t.members.map(o=>`@${o.github}`).join(", "),l=i.showNotes?`<td class="small text-muted">${r(t.evaluatorNotes||"\u2014")}</td>`:"";return`
        <tr>
          <td class="text-center align-middle">${s}</td>
          <td class="align-middle">
            <div class="fw-bold">${r(t.projectName)}</div>
            <div class="small text-muted">Equipo: ${r(t.teamName)}</div>
            <div class="small text-secondary">${r(c)}</div>
          </td>
          <td class="align-middle">
            <a href="${r(t.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold" style="color: var(--uptpc-blue);">
              <i class="bi bi-github me-1"></i>UPTPC/${r(t.githubRepo)}
            </a>
            <div class="small text-muted">Sync: ${r(h(t.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${F(t.mainFrozen)}</td>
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
          ${l}
        </tr>
      `}).join("")}function j(e){let i=document.getElementById("uptpc-header");i&&(i.className="uptpc-header",i.innerHTML=`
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
    `)}var a={olympiads:[],selectedOlympiadId:null,teams:[],oauthEnabled:!1,participant:null,myTeams:[],activeMyTeamId:null,lastProgress:null,timelineTypeFilter:"ALL",timelineUserFilter:""};function C(){return a.olympiads.find(e=>e.id===a.selectedOlympiadId)}function $(){return a.myTeams.filter(e=>e.olympiadId===a.selectedOlympiadId)}function S(){return C()?.maxMembers??4}function te(){let e=a.participant!==null;n("participant-login-gate").classList.toggle("d-none",e),n("portal-workspace").classList.toggle("d-none",!e),n("hero-olympiad-selector").classList.toggle("d-none",!e),n("oauth-unconfigured-hint").classList.toggle("d-none",e||a.oauthEnabled)}function ae(){if(!a.participant)return;let e=document.querySelector(".member-row");if(!e)return;let i=e.querySelector(".member-name"),t=e.querySelector(".member-github");i&&!i.value.trim()&&(i.value=a.participant.displayName||a.participant.githubUsername),t&&!t.value.trim()&&(t.value=a.participant.githubUsername)}function se(){let e=S(),i=n("members-container");n("members-heading").textContent=`Integrantes del Equipo (m\xE1ximo ${e})`;let t=Array.from(i.querySelectorAll(".member-row"));for(;t.length>e;)t.pop()?.remove();t.length===0&&E(),ae(),A()}function E(e="",i=""){let t=S(),s=n("members-container"),c=s.querySelectorAll(".member-row").length;if(c>=t)return;let l=c+1,o=document.createElement("div");o.className="row g-2 align-items-center member-row",o.innerHTML=`
    <div class="col-md-5">
      <input type="text" class="form-control form-control-sm member-name" placeholder="Nombre del integrante ${l}" value="${r(e)}" maxlength="80">
    </div>
    <div class="col-md-5">
      <div class="input-group input-group-sm">
        <span class="input-group-text">@</span>
        <input type="text" class="form-control member-github" placeholder="usuario-github" value="${r(i)}" maxlength="39">
      </div>
    </div>
    <div class="col-md-2 text-end">
      ${l>1?'<button type="button" class="btn btn-sm btn-outline-danger btn-remove-member"><i class="bi bi-trash"></i></button>':'<span class="small text-muted">L\xEDder</span>'}
    </div>
  `,o.querySelector(".btn-remove-member")?.addEventListener("click",()=>{o.remove(),A()}),s.appendChild(o),A()}function A(){let e=S(),t=n("members-container").querySelectorAll(".member-row").length,s=n("btn-add-member");s.disabled=t>=e}function P(){let e=n("olympiad-select"),i=n("olympiad-status-badge"),t=n("olympiad-meta"),s=n("btn-register-submit"),c=n("no-active-banner"),l=n("tab-btn-register-li"),o=n("olympiad-event-showcase"),d=a.olympiads.some(p=>p.status==="ACTIVE");if(c.classList.toggle("d-none",d),c.classList.toggle("d-flex",!d),l.classList.toggle("d-none",!d),a.olympiads.length===0){e.innerHTML='<option value="">No hay olimpiadas registradas a\xFAn</option>',i.innerHTML="",t.textContent="A\xFAn no existen ediciones activas ni resultados de olimpiadas anteriores.",o.classList.add("d-none"),s.disabled=!0,n("tab-btn-leaderboard").click();return}if(e.innerHTML=a.olympiads.map(p=>`<option value="${p.id}">${r(p.name)} \u2022 ${r(p.category)} (${r(p.status)})</option>`).join(""),!a.selectedOlympiadId||!a.olympiads.some(p=>p.id===a.selectedOlympiadId)){let p=a.myTeams.find(b=>a.olympiads.some(v=>v.id===b.olympiadId&&v.status==="ACTIVE")),u=(p?a.olympiads.find(b=>b.id===p.olympiadId):void 0)??a.olympiads.find(b=>b.status==="ACTIVE")??a.olympiads[0];a.selectedOlympiadId=u?.id??null}a.selectedOlympiadId&&(e.value=String(a.selectedOlympiadId));let m=C();if(m){i.innerHTML=D(m.status),t.innerHTML=`
      <span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">
        <i class="bi bi-tag-fill me-1"></i>${r(m.category)}
      </span>
      <span class="badge bg-light text-dark border me-1">M\xE1x. ${m.maxMembers} integrantes</span>
      Topic: <code>${r(m.githubTopic)}</code>
    `;let p=!!(m.description&&m.description.trim()),u=!!(m.imageUrl&&m.imageUrl.trim());if(o.classList.toggle("d-none",!p&&!u),p||u){let b=n("olympiad-event-image-col"),v=n("olympiad-event-info-col"),f=n("olympiad-event-image"),N=n("olympiad-event-image-link"),V=n("olympiad-event-title"),X=n("olympiad-event-category-badge"),O=n("olympiad-event-description");V.textContent=m.name,X.innerHTML=`<i class="bi bi-tag-fill me-1"></i>${r(m.category)}`,O.textContent=p?m.description:"Sin descripci\xF3n adicional registrada para este evento.",O.classList.toggle("fst-italic",!p),u&&m.imageUrl?(f.src=m.imageUrl,f.alt=`Imagen oficial de ${m.name}`,N.href=m.imageUrl,b.classList.remove("d-none"),v.className="col-md-8"):(f.removeAttribute("src"),N.href="#",b.classList.add("d-none"),v.className="col-12")}s.disabled=m.status!=="ACTIVE",se()}d||n("tab-btn-leaderboard").click()}function q(){let e=$(),i=n("progress-team-filter"),t=n("progress-my-team-label"),s=n("progress-no-team-banner"),c=n("progress-my-team-detail");if(e.length===0){a.activeMyTeamId=null,i.innerHTML="",i.classList.add("d-none"),t.textContent="No perteneces a ning\xFAn equipo registrado en esta olimpiada.",s.classList.remove("d-none"),c.classList.add("d-none");return}s.classList.add("d-none"),c.classList.remove("d-none"),(!a.activeMyTeamId||!e.some(o=>o.id===a.activeMyTeamId))&&(a.activeMyTeamId=e[0].id),i.innerHTML=e.map(o=>`<option value="${o.id}">${r(o.teamName)} \u2014 ${r(o.projectName)}</option>`).join(""),i.value=String(a.activeMyTeamId),i.classList.toggle("d-none",e.length<=1);let l=e.find(o=>o.id===a.activeMyTeamId)??e[0];t.innerHTML=`Equipo: <strong>${r(l.teamName)}</strong> (${r(l.projectName)}) \u2022 <a href="${r(l.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">UPTPC/${r(l.githubRepo)}</a>`}async function I(e,i,t=!1){a.selectedOlympiadId!==e&&a.olympiads.some(s=>s.id===e)&&(a.selectedOlympiadId=e,P(),await M()),a.activeMyTeamId=i,a.timelineUserFilter="",t&&(await y("/sync",{method:"POST",body:{olympiadId:e,teamId:i}}),await H(),await M()),q(),n("tab-btn-progress").click(),await R()}function U(){if(te(),!a.participant)return;let e=n("participant-avatar");a.participant.avatarUrl?(e.src=a.participant.avatarUrl,e.classList.remove("d-none")):e.classList.add("d-none"),n("participant-identity").textContent=`${a.participant.displayName} (@${a.participant.githubUsername})`,n("participant-auth-mode").textContent=a.participant.authMode==="github_oauth"?"Conectado con GitHub \u2022 Acceso habilitado a inscripci\xF3n, l\xEDnea de tiempo y clasificaci\xF3n":"Sesi\xF3n verificada \u2022 Acceso habilitado a avances de tu repositorio";let i=n("my-teams-list");if(a.myTeams.length===0){i.innerHTML=`
      <div class="col-12 small text-muted">
        Tu usuario <code>@${r(a.participant.githubUsername)}</code> a\xFAn no pertenece a un equipo inscrito. Completa el formulario de <strong>Registrar Equipo</strong> abajo para crear tu repositorio en <code>UPTPC/</code>.
      </div>`;return}i.innerHTML=a.myTeams.map(t=>`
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
    </div>`).join(""),i.querySelectorAll(".btn-view-my-progress").forEach(t=>{t.addEventListener("click",()=>{let s=t,c=Number(s.dataset.olympiadId),l=Number(s.dataset.teamId);c&&l&&I(c,l,!1)})})}async function H(){let e=await y("/my-teams");a.participant=e.participant,a.myTeams=e.teams,U()}async function z(){let e=await y("/auth/github/status");a.oauthEnabled=e.oauthEnabled,a.participant=e.participant,a.participant?await H():U()}async function M(){if(!a.selectedOlympiadId){a.teams=[],n("leaderboard-body").innerHTML=w([]);return}let e=await y(`/teams?olympiadId=${a.selectedOlympiadId}`);a.teams=e.teams,n("leaderboard-body").innerHTML=w(a.teams)}function G(){let e=n("progress-timeline-container"),i=a.lastProgress;if(!i){e.innerHTML="";return}let t=i.logs.filter(s=>!(a.timelineTypeFilter!=="ALL"&&s.activityType!==a.timelineTypeFilter||a.timelineUserFilter&&s.githubUsername.toLowerCase()!==a.timelineUserFilter.toLowerCase()));if(t.length===0){e.innerHTML=`
      <div class="alert alert-light border small text-muted mb-0">
        No hay eventos registrados para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para actualizar commits, merges y ramas de tu equipo.
      </div>`;return}e.innerHTML=t.map(s=>{let c="timeline-dot--commit",l="bi-git";return s.activityType==="MERGE"?(c="timeline-dot--merge",l="bi-sign-merge-left-fill"):s.activityType==="BRANCH"&&(s.eventSubtype==="DELETED"?(c="timeline-dot--deleted",l="bi-trash-fill"):s.eventSubtype==="UPDATED"?(c="timeline-dot--updated",l="bi-arrow-up-circle-fill"):(c="timeline-dot--created",l="bi-diagram-2-fill")),`
        <div class="timeline-item">
          <div class="timeline-dot ${c}">
            <i class="bi ${l}"></i>
          </div>
          <div class="timeline-card">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
              <div class="d-flex flex-wrap align-items-center gap-2">
                ${_(s.activityType,s.eventSubtype)}
                <span class="fw-bold small" style="color: var(--uptpc-blue);">@${r(s.githubUsername)}</span>
                <code class="small">${r(s.refName)}</code>
              </div>
              <span class="small text-muted">${r(h(s.recordedAt))}</span>
            </div>
            <div class="small text-dark fw-medium">${r(s.summary)}</div>
          </div>
        </div>`}).join("")}function ie(e){let i=n("progress-all-teams-summary-body");if(e.length===0){i.innerHTML=`
      <tr>
        <td colspan="6" class="text-center text-muted py-3">
          A\xFAn no hay grupos registrados en esta olimpiada.
        </td>
      </tr>`;return}let t=new Set(a.myTeams.map(s=>s.id));i.innerHTML=e.map(s=>{let c=t.has(s.teamId),l=c?'<span class="badge bg-primary ms-1">Tu equipo</span>':"";return`
        <tr class="${c?"table-primary bg-opacity-10":""}">
          <td>
            <div class="fw-bold">${r(s.teamName)}${l}</div>
            <div class="small text-muted">
              ${r(s.projectName)} \u2022
              <a href="${r(s.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">
                UPTPC/${r(s.githubRepo)}
              </a>
            </div>
          </td>
          <td class="text-center"><span class="badge bg-primary-subtle text-primary fs-6">${s.totalCommits}</span></td>
          <td class="text-center"><span class="badge bg-success-subtle text-success fs-6">${s.totalMerges}</span></td>
          <td class="text-center"><span class="badge bg-info-subtle text-info-emphasis fs-6">${s.activeBranches}</span></td>
          <td class="text-center"><span class="badge bg-danger-subtle text-danger fs-6">${s.deletedBranches}</span></td>
          <td>${s.mostActiveBranch?`<code>\u2B50 ${r(s.mostActiveBranch)}</code>`:'<span class="text-muted small">\u2014</span>'}</td>
        </tr>`}).join("")}function k(e,i){if(a.lastProgress=e,ie(e.teamSummaries),!i)return;let t=e.totals;n("progress-kpis").innerHTML=`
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
  `;let s=n("progress-members-cards");n("btn-clear-user-filter").classList.toggle("d-none",!a.timelineUserFilter),e.userSummaries.length===0?s.innerHTML=`
      <div class="col-12">
        <div class="alert alert-light border small text-muted mb-0">
          Sin aportes registrados todav\xEDa. Haz clic en <strong>Sincronizar desde GitHub</strong> para traer commits y ramas de tu equipo.
        </div>
      </div>`:(s.innerHTML=e.userSummaries.map(o=>`
          <div class="col-md-6 col-lg-4">
            <div class="member-contrib-card ${a.timelineUserFilter.toLowerCase()===o.githubUsername.toLowerCase()?"active":""}" data-username="${r(o.githubUsername)}" title="Haz clic para ver la l\xEDnea de tiempo individual de @${r(o.githubUsername)}">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div class="fw-bold" style="color: var(--uptpc-blue);">
                  <i class="bi bi-person-circle me-1"></i>@${r(o.githubUsername)}
                </div>
                <span class="badge bg-primary rounded-pill">${o.commits} commits</span>
              </div>
              <div class="progress mb-2" style="height: 7px;">
                <div class="progress-bar" role="progressbar" style="width: ${o.sharePercent}%; background-color: var(--uptpc-blue);" aria-valuenow="${o.sharePercent}" aria-valuemin="0" aria-valuemax="100"></div>
              </div>
              <div class="d-flex justify-content-between small text-muted">
                <span>${o.sharePercent}% aporte \u2022 ${o.merges} merges \u2022 ${o.branches} ramas</span>
              </div>
              <div class="small text-secondary mt-1">\xDAltima: ${r(h(o.lastActivityAt))}</div>
            </div>
          </div>`).join(""),s.querySelectorAll(".member-contrib-card").forEach(o=>{o.addEventListener("click",()=>{let d=o.dataset.username||"";a.timelineUserFilter=a.timelineUserFilter.toLowerCase()===d.toLowerCase()?"":d,k(e,!0)})}));let l=n("progress-branches-cards");e.branchInsights.length===0?l.innerHTML='<div class="col-12 small text-muted">Sin ramas sincronizadas todav\xEDa.</div>':l.innerHTML=e.branchInsights.map(o=>{let d=o.status==="DELETED"?"branch-card branch-deleted":o.isMostActive?"branch-card branch-top":"branch-card",m=o.status==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Eliminada</span>':o.status==="UPDATED"?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">Actualizada</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">Creada / Activa</span>',p=o.isMostActive?'<span class="badge bg-warning text-dark ms-1">\u2B50 M\xE1s activa</span>':"";return`
          <div class="col-md-6 col-lg-4">
            <div class="${d}">
              <div class="d-flex justify-content-between align-items-center gap-1 mb-1">
                <code class="fw-bold text-dark">${r(o.refName)}</code>
                <div>${m}${p}</div>
              </div>
              <div class="small text-muted mb-1">
                <strong>${o.commits}</strong> commits \u2022 <strong>${o.merges}</strong> merges \u2022 <strong>${o.updates}</strong> actualizaciones
              </div>
              <div class="small text-secondary">
                \xDAltimo por <strong>@${r(o.lastAuthor)}</strong> \u2022 ${r(h(o.lastActivityAt))}
              </div>
            </div>
          </div>`}).join(""),G()}async function R(){if(!a.selectedOlympiadId)return;q();let e=a.activeMyTeamId,i=new URLSearchParams({olympiadId:String(a.selectedOlympiadId)});e&&i.set("teamId",String(e));let t=await y(`/progress?${i.toString()}`);k(t,!!e)}async function ne(e){if(e.preventDefault(),!a.selectedOlympiadId){g("portal-alert","Debes seleccionar una olimpiada activa.","warning");return}let i=n("reg-project-name").value.trim(),t=n("reg-team-name").value.trim(),s=n("reg-description").value.trim(),c=[];document.querySelectorAll(".member-row").forEach(d=>{let m=d.querySelector(".member-name").value.trim(),p=d.querySelector(".member-github").value.trim().replace(/^@+/,"");m&&p&&c.push({name:m,github:p})});let l=n("btn-register-submit"),o=n("register-loading");l.disabled=!0,o.classList.remove("d-none");try{let d=await y("/teams/register",{method:"POST",body:{olympiadId:a.selectedOlympiadId,projectName:i,teamName:t,description:s,members:c}}),m=d.collaborators.map(u=>{let b=u.status==="invited"||u.status==="already_collaborator"?"bg-success":"bg-warning text-dark",v=u.status==="invited"?"Invitaci\xF3n enviada":u.status==="already_collaborator"?"Colaborador activo":u.detail||u.status;return`<li><code>@${r(u.username)}</code> \u2014 <span class="badge ${b}">${r(v)}</span></li>`}).join(""),p=n("register-result");p.classList.remove("d-none"),p.innerHTML=`
      <div class="alert alert-success border-success-subtle">
        <h3 class="h6 fw-bold mb-2"><i class="bi bi-check-circle-fill me-1"></i>\xA1Equipo registrado y repositorio creado en UPTPC!</h3>
        <p class="small mb-2">
          Repositorio oficial:
          <a href="${r(d.team.githubUrl)}" target="_blank" rel="noopener" class="fw-bold">${r(d.team.githubUrl)}</a>
        </p>
        <p class="small mb-2">
          <strong>Paso obligatorio para cada integrante:</strong> aceptar la invitaci\xF3n en
          <a href="${r(d.invitationsUrl)}" target="_blank" rel="noopener" class="fw-bold">${r(d.invitationsUrl)}</a>
        </p>
        <ul class="small mb-3">${m}</ul>
        <div class="code-snippet mb-0">git clone ${r(d.team.githubUrl)}.git
cd ${r(d.team.githubRepo)}
git checkout -b avance
git push -u origin avance</div>
      </div>
    `,n("team-register-form").reset(),a.activeMyTeamId=d.team.id,await z(),await x(),L({title:"\xA1Equipo Registrado en UPTPC!",message:`Repositorio creado y vinculado a tu sesi\xF3n de GitHub. Ya puedes ver la l\xEDnea de tiempo y avances de "${d.team.teamName}".`,variant:"success",details:[{label:"Proyecto",value:d.team.projectName},{label:"Equipo",value:d.team.teamName},{label:"Repositorio",value:`UPTPC/${d.team.githubRepo}`}]},"portal-alert")}catch(d){L({title:"No se pudo registrar el equipo",message:d instanceof Error?d.message:"Error registrando equipo.",variant:"danger"},"portal-alert")}finally{l.disabled=C()?.status!=="ACTIVE",o.classList.add("d-none")}}async function x(){await M(),await R()}async function re(){j("portal"),E(),E(),n("btn-add-member").addEventListener("click",()=>E()),n("team-register-form").addEventListener("submit",t=>void ne(t)),n("olympiad-select").addEventListener("change",t=>{let s=Number(t.target.value);a.selectedOlympiadId=s||null,a.activeMyTeamId=null,a.timelineUserFilter="",P(),x()}),n("progress-team-filter").addEventListener("change",t=>{a.activeMyTeamId=Number(t.target.value)||null,a.timelineUserFilter="",R()}),n("btn-clear-user-filter").addEventListener("click",()=>{a.timelineUserFilter="",a.lastProgress&&k(a.lastProgress,!!a.activeMyTeamId)}),document.querySelectorAll(".timeline-type-btn").forEach(t=>{t.addEventListener("click",()=>{document.querySelectorAll(".timeline-type-btn").forEach(s=>s.classList.remove("active")),t.classList.add("active"),a.timelineTypeFilter=t.dataset.type||"ALL",G()})}),n("btn-participant-logout").addEventListener("click",async()=>{await y("/auth/github/logout",{method:"POST"}),a.participant=null,a.myTeams=[],a.activeMyTeamId=null,U()}),n("btn-sync-my-teams").addEventListener("click",async()=>{let s=$()[0]??a.myTeams[0];if(!s)return;let c=n("btn-sync-my-teams");c.disabled=!0;try{await I(s.olympiadId,s.id,!0),g("portal-alert","Commits, merges y ramas sincronizados desde GitHub hacia Turso.","success")}catch(l){g("portal-alert",l instanceof Error?l.message:"Error sincronizando avances.","danger")}finally{c.disabled=!1}}),n("btn-refresh-leaderboard").addEventListener("click",()=>void M()),n("btn-sync-progress").addEventListener("click",async()=>{if(!a.selectedOlympiadId)return;let t=n("btn-sync-progress");t.disabled=!0;try{let s=await y("/sync",{method:"POST",body:{olympiadId:a.selectedOlympiadId}});await x(),a.participant&&await H(),g("portal-alert",`Sincronizaci\xF3n completada: ${s.syncedTeams} equipo(s), ${s.newLogs} nuevo(s) evento(s) guardados en Turso.`,s.errors.length>0?"warning":"success")}catch(s){g("portal-alert",s instanceof Error?s.message:"Error sincronizando GitHub.","danger")}finally{t.disabled=!1}});let i=new URLSearchParams(window.location.search).get("oauth");i==="unconfigured"?g("portal-alert","Falta configurar GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET en Vercel para el inicio de sesi\xF3n OAuth con GitHub.","warning"):i==="error"&&g("portal-alert","No se pudo completar el inicio de sesi\xF3n con GitHub. Intenta nuevamente.","danger");try{if(await z(),!a.participant)return;let t=await y("/olympiads");if(a.olympiads=t.olympiads,P(),i==="ok"&&a.myTeams.length>0){let s=$()[0]??a.myTeams[0];await I(s.olympiadId,s.id,!0),g("portal-alert",`\xA1Bienvenido @${a.participant.githubUsername}! Mostrando la l\xEDnea de tiempo y avances de "${s.teamName}".`,"success")}else await x()}catch(t){g("portal-alert",t instanceof Error?t.message:"No se pudieron cargar las olimpiadas.","danger")}}re();
//# sourceMappingURL=portal.js.map
