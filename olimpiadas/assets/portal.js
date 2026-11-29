var q=Object.defineProperty;var z=(t,i,e)=>i in t?q(t,i,{enumerable:!0,configurable:!0,writable:!0,value:e}):t[i]=e;var R=(t,i,e)=>z(t,typeof i!="symbol"?i+"":i,e);var G=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],ae=G[0];function y(t){if(!t)return"Sin registro";let i=t.includes("T")?t:`${t.replace(" ","T")}Z`,e=new Date(i);return Number.isNaN(e.getTime())?t:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(e)}var V="/olimpiadas/api",f=class extends Error{constructor(e,a){super(a);R(this,"status");this.status=e}};async function b(t,i={}){let e=await fetch(`${V}${t}`,{method:i.method??"GET",credentials:"same-origin",headers:i.body!==void 0?{"Content-Type":"application/json"}:void 0,body:i.body!==void 0?JSON.stringify(i.body):void 0}),a;try{a=await e.json()}catch{throw new f(e.status,`Respuesta inv\xE1lida del servidor (HTTP ${e.status}).`)}if(!e.ok||!a.ok){let l=a.ok?`Error HTTP ${e.status}`:a.error;throw new f(e.status,l)}return a.data}function r(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function n(t){let i=document.getElementById(t);if(!i)throw new Error(`Elemento #${t} no encontrado en el DOM.`);return i}function u(t,i,e="info"){let a=document.getElementById(t);a&&(a.innerHTML=`
    <div class="alert alert-${e} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${r(i)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}var X={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function Y(){let t=document.getElementById("uptpc-feedback-modal");return t||(t=document.createElement("div"),t.id="uptpc-feedback-modal",t.className="modal fade",t.tabIndex=-1,t.setAttribute("aria-hidden","true"),t.innerHTML=`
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
  `,document.body.appendChild(t),t)}function w(t,i){let e=t.variant??"info";i&&u(i,t.message,e);let a=X[e],l=Y(),o=n("uptpc-fb-header"),d=n("uptpc-fb-close-x"),c=n("uptpc-fb-title"),m=n("uptpc-fb-icon"),g=n("uptpc-fb-message"),p=n("uptpc-fb-details"),v=n("uptpc-fb-ok");o.className=`modal-header ${a.headerCls}`,o.style.background=e==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",d.className=e==="warning"?"btn-close":"btn-close btn-close-white",c.textContent=t.title??a.defaultTitle,m.className=`bi ${a.iconCls}`,g.textContent=t.message,v.className=`btn btn-sm px-4 ${a.btnCls}`,t.details&&t.details.length>0?(p.classList.remove("d-none"),p.innerHTML=t.details.map(H=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${r(H.label)}:</span>
             <span class="fw-semibold text-end">${r(H.value)}</span>
           </div>`).join("")):(p.classList.add("d-none"),p.innerHTML=""),window.bootstrap?.Modal?.getOrCreateInstance(l).show()}function N(t){let e={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[t]??{cls:"text-bg-secondary",label:t};return`<span class="badge ${e.cls}">${r(e.label)}</span>`}function O(t,i){if(t==="BRANCH")return i==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-trash me-1"></i>RAMA ELIMINADA</span>':i==="UPDATED"?'<span class="badge bg-indigo-subtle text-primary border border-primary-subtle" style="background-color:#EEF2FF;"><i class="bi bi-arrow-up-circle me-1"></i>RAMA ACTUALIZADA</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-diagram-2 me-1"></i>RAMA CREADA</span>';let a={COMMIT:{cls:"bg-primary-subtle text-primary border border-primary-subtle",icon:"bi-git",label:"COMMIT"},MERGE:{cls:"bg-success-subtle text-success border border-success-subtle",icon:"bi-sign-merge-left",label:"MERGE"}}[t]??{cls:"bg-secondary",icon:"bi-circle",label:t};return`<span class="badge ${a.cls}"><i class="bi ${a.icon} me-1"></i>${r(a.label)}</span>`}function D(t){return t?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function M(t,i={}){return t.length===0?`
      <tr>
        <td colspan="${i.showNotes?9:8}" class="text-center text-muted py-4">
          ${r(i.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `:t.map(e=>{let a=e.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>':e.rank===2?'<span class="badge bg-secondary">#2</span>':e.rank===3?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>':`<span class="fw-semibold text-muted">#${e.rank}</span>`,l=e.members.map(d=>`@${d.github}`).join(", "),o=i.showNotes?`<td class="small text-muted">${r(e.evaluatorNotes||"\u2014")}</td>`:"";return`
        <tr>
          <td class="text-center align-middle">${a}</td>
          <td class="align-middle">
            <div class="fw-bold">${r(e.projectName)}</div>
            <div class="small text-muted">Equipo: ${r(e.teamName)}</div>
            <div class="small text-secondary">${r(l)}</div>
          </td>
          <td class="align-middle">
            <a href="${r(e.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold" style="color: var(--uptpc-blue);">
              <i class="bi bi-github me-1"></i>UPTPC/${r(e.githubRepo)}
            </a>
            <div class="small text-muted">Sync: ${r(y(e.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${D(e.mainFrozen)}</td>
          <td class="text-center align-middle small">
            <span class="badge bg-light text-dark border">${e.activity.commits} C</span>
            <span class="badge bg-light text-dark border">${e.activity.branches} R</span>
            <span class="badge bg-light text-dark border">${e.activity.merges} M</span>
          </td>
          <td class="text-end align-middle fw-semibold">${e.rubricScore.toFixed(2)}</td>
          <td class="text-end align-middle fw-semibold text-primary">+${e.manualBonusScore.toFixed(2)}</td>
          <td class="text-end align-middle">
            <span class="fs-6 fw-bold" style="color: var(--uptpc-blue);">${e.totalScore.toFixed(2)}</span>
          </td>
          ${o}
        </tr>
      `}).join("")}function B(t){let i=document.getElementById("uptpc-header");i&&(i.className="uptpc-header",i.innerHTML=`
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
          <a href="/olimpiadas/admin/" class="btn btn-sm btn-shimmer ${t==="admin"?"btn-uptpc":"btn-outline-uptpc"}">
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
    `);let e=document.getElementById("uptpc-footer");e&&(e.className="uptpc-footer text-center",e.innerHTML=`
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
    `)}var s={olympiads:[],selectedOlympiadId:null,teams:[],oauthEnabled:!1,participant:null,myTeams:[],lastProgress:null,timelineTypeFilter:"ALL",timelineUserFilter:""};function P(){return s.olympiads.find(t=>t.id===s.selectedOlympiadId)}function C(){return P()?.maxMembers??4}function J(){let t=s.participant!==null;n("participant-login-gate").classList.toggle("d-none",t),n("portal-workspace").classList.toggle("d-none",!t),n("hero-olympiad-selector").classList.toggle("d-none",!t),n("oauth-unconfigured-hint").classList.toggle("d-none",t||s.oauthEnabled)}function K(){if(!s.participant)return;let t=document.querySelector(".member-row");if(!t)return;let i=t.querySelector(".member-name"),e=t.querySelector(".member-github");i&&!i.value.trim()&&(i.value=s.participant.displayName||s.participant.githubUsername),e&&!e.value.trim()&&(e.value=s.participant.githubUsername)}function Q(){let t=C(),i=n("members-container");n("members-heading").textContent=`Integrantes del Equipo (m\xE1ximo ${t})`;let e=Array.from(i.querySelectorAll(".member-row"));for(;e.length>t;)e.pop()?.remove();e.length===0&&h(),K(),L()}function h(t="",i=""){let e=C(),a=n("members-container"),l=a.querySelectorAll(".member-row").length;if(l>=e)return;let o=l+1,d=document.createElement("div");d.className="row g-2 align-items-center member-row",d.innerHTML=`
    <div class="col-md-5">
      <input type="text" class="form-control form-control-sm member-name" placeholder="Nombre del integrante ${o}" value="${r(t)}" maxlength="80">
    </div>
    <div class="col-md-5">
      <div class="input-group input-group-sm">
        <span class="input-group-text">@</span>
        <input type="text" class="form-control member-github" placeholder="usuario-github" value="${r(i)}" maxlength="39">
      </div>
    </div>
    <div class="col-md-2 text-end">
      ${o>1?'<button type="button" class="btn btn-sm btn-outline-danger btn-remove-member"><i class="bi bi-trash"></i></button>':'<span class="small text-muted">L\xEDder</span>'}
    </div>
  `,d.querySelector(".btn-remove-member")?.addEventListener("click",()=>{d.remove(),L()}),a.appendChild(d),L()}function L(){let t=C(),e=n("members-container").querySelectorAll(".member-row").length,a=n("btn-add-member");a.disabled=e>=t}function A(){let t=n("olympiad-select"),i=n("olympiad-status-badge"),e=n("olympiad-meta"),a=n("btn-register-submit"),l=n("no-active-banner"),o=n("tab-btn-register-li"),d=s.olympiads.some(m=>m.status==="ACTIVE");if(l.classList.toggle("d-none",d),l.classList.toggle("d-flex",!d),o.classList.toggle("d-none",!d),s.olympiads.length===0){t.innerHTML='<option value="">No hay olimpiadas registradas a\xFAn</option>',i.innerHTML="",e.textContent="A\xFAn no existen ediciones activas ni resultados de olimpiadas anteriores.",a.disabled=!0,n("tab-btn-leaderboard").click();return}if(t.innerHTML=s.olympiads.map(m=>`<option value="${m.id}">${r(m.name)} \u2022 ${r(m.category)} (${r(m.status)})</option>`).join(""),!s.selectedOlympiadId||!s.olympiads.some(m=>m.id===s.selectedOlympiadId)){let m=s.myTeams.find(p=>s.olympiads.some(v=>v.id===p.olympiadId&&v.status==="ACTIVE")),g=(m?s.olympiads.find(p=>p.id===m.olympiadId):void 0)??s.olympiads.find(p=>p.status==="ACTIVE")??s.olympiads[0];s.selectedOlympiadId=g?.id??null}s.selectedOlympiadId&&(t.value=String(s.selectedOlympiadId));let c=P();c&&(i.innerHTML=N(c.status),e.innerHTML=`
      <span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">
        <i class="bi bi-tag-fill me-1"></i>${r(c.category)}
      </span>
      <span class="badge bg-light text-dark border me-1">M\xE1x. ${c.maxMembers} integrantes</span>
      Topic: <code>${r(c.githubTopic)}</code>
    `,a.disabled=c.status!=="ACTIVE",Q()),d||n("tab-btn-leaderboard").click()}function _(){let t=n("progress-team-filter"),i=t.value;t.innerHTML='<option value="">Todos los equipos participantes</option>';for(let e of s.teams){let a=document.createElement("option");a.value=String(e.id),a.textContent=`${e.teamName} \u2014 ${e.projectName}`,t.appendChild(a)}if(i&&s.teams.some(e=>String(e.id)===i))t.value=i;else{let e=s.myTeams.find(a=>a.olympiadId===s.selectedOlympiadId);e&&(t.value=String(e.id))}}async function $(t,i,e=!1){s.selectedOlympiadId!==t&&s.olympiads.some(l=>l.id===t)&&(s.selectedOlympiadId=t,A(),await E()),e&&(await b("/sync",{method:"POST",body:{olympiadId:t,teamId:i}}),await S(),await E());let a=n("progress-team-filter");a.value=String(i),s.timelineUserFilter="",n("progress-user-filter").value="",n("tab-btn-progress").click(),await x()}function I(){if(J(),!s.participant)return;let t=n("participant-avatar");s.participant.avatarUrl?(t.src=s.participant.avatarUrl,t.classList.remove("d-none")):t.classList.add("d-none"),n("participant-identity").textContent=`${s.participant.displayName} (@${s.participant.githubUsername})`,n("participant-auth-mode").textContent=s.participant.authMode==="github_oauth"?"Conectado con GitHub \u2022 Acceso habilitado a inscripci\xF3n, l\xEDnea de tiempo y clasificaci\xF3n":"Sesi\xF3n verificada \u2022 Acceso habilitado a avances de tu repositorio";let i=n("my-teams-list");if(s.myTeams.length===0){i.innerHTML=`
      <div class="col-12 small text-muted">
        Tu usuario <code>@${r(s.participant.githubUsername)}</code> a\xFAn no pertenece a un equipo inscrito. Completa el formulario de <strong>Registrar Equipo</strong> abajo para crear tu repositorio en <code>UPTPC/</code>.
      </div>`;return}i.innerHTML=s.myTeams.map(e=>`
    <div class="col-md-6">
      <div class="p-2 rounded border d-flex flex-wrap justify-content-between align-items-center gap-2" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
        <div class="small">
          <div class="fw-bold" style="color: var(--uptpc-blue);">${r(e.projectName)} <span class="text-muted fw-normal">(${r(e.teamName)})</span></div>
          <div class="text-muted">${r(e.olympiadName)} \u2022 ${r(e.olympiadCategory)}</div>
          <div class="mt-1 d-flex flex-wrap align-items-center gap-1">
            <a href="${r(e.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold me-1">
              <i class="bi bi-github me-1"></i>UPTPC/${r(e.githubRepo)}
            </a>
            <span class="badge bg-primary-subtle text-primary">${e.activity.commits} Commits</span>
            <span class="badge bg-info-subtle text-info-emphasis">${e.activity.branches} Ramas</span>
            <span class="badge bg-success-subtle text-success">${e.activity.merges} Merges</span>
          </div>
        </div>
        <button type="button" class="btn btn-sm btn-uptpc btn-view-my-progress" data-olympiad-id="${e.olympiadId}" data-team-id="${e.id}">
          <i class="bi bi-clock-history me-1"></i>L\xEDnea de Tiempo
        </button>
      </div>
    </div>`).join(""),i.querySelectorAll(".btn-view-my-progress").forEach(e=>{e.addEventListener("click",()=>{let a=e,l=Number(a.dataset.olympiadId),o=Number(a.dataset.teamId);l&&o&&$(l,o,!1)})})}async function S(){let t=await b("/my-teams");s.participant=t.participant,s.myTeams=t.teams,I()}async function F(){let t=await b("/auth/github/status");s.oauthEnabled=t.oauthEnabled,s.participant=t.participant,s.participant?await S():I()}async function E(){if(!s.selectedOlympiadId){s.teams=[],n("leaderboard-body").innerHTML=M([]),_();return}let t=await b(`/teams?olympiadId=${s.selectedOlympiadId}`);s.teams=t.teams,n("leaderboard-body").innerHTML=M(s.teams),_()}function j(){let t=n("progress-timeline-container"),i=s.lastProgress;if(!i){t.innerHTML="";return}let e=i.logs.filter(a=>!(s.timelineTypeFilter!=="ALL"&&a.activityType!==s.timelineTypeFilter||s.timelineUserFilter&&a.githubUsername.toLowerCase()!==s.timelineUserFilter.toLowerCase()));if(e.length===0){t.innerHTML=`
      <div class="alert alert-light border small text-muted mb-0">
        No hay eventos registrados para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para actualizar commits, merges y ramas.
      </div>`;return}t.innerHTML=e.map(a=>{let l="timeline-dot--commit",o="bi-git";return a.activityType==="MERGE"?(l="timeline-dot--merge",o="bi-sign-merge-left-fill"):a.activityType==="BRANCH"&&(a.eventSubtype==="DELETED"?(l="timeline-dot--deleted",o="bi-trash-fill"):a.eventSubtype==="UPDATED"?(l="timeline-dot--updated",o="bi-arrow-up-circle-fill"):(l="timeline-dot--created",o="bi-diagram-2-fill")),`
        <div class="timeline-item">
          <div class="timeline-dot ${l}">
            <i class="bi ${o}"></i>
          </div>
          <div class="timeline-card">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
              <div class="d-flex flex-wrap align-items-center gap-2">
                ${O(a.activityType,a.eventSubtype)}
                <span class="fw-bold small" style="color: var(--uptpc-blue);">@${r(a.githubUsername)}</span>
                <code class="small">${r(a.refName)}</code>
              </div>
              <span class="small text-muted">${r(y(a.recordedAt))}</span>
            </div>
            <div class="small text-dark fw-medium">${r(a.summary)}</div>
            <div class="small text-muted mt-1">
              ${r(a.teamName||"")} ${a.githubRepo?`\u2022 UPTPC/${r(a.githubRepo)}`:""}
            </div>
          </div>
        </div>`}).join("")}function k(t){s.lastProgress=t;let i=t.totals;n("progress-kpis").innerHTML=`
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${i.totalCommits}</div>
        <div class="kpi-label">Total Commits</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value text-success">${i.totalMerges}</div>
        <div class="kpi-label">Fusiones (Merges)</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value text-info">${i.activeBranches}</div>
        <div class="kpi-label">Ramas Activas</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value text-danger">${i.deletedBranches}</div>
        <div class="kpi-label">Ramas Eliminadas</div>
      </div>
    </div>
    <div class="col-12 col-md">
      <div class="kpi-card">
        <div class="kpi-value fs-5 text-truncate" title="${r(i.mostActiveBranch||"\u2014")}">
          ${i.mostActiveBranch?`\u2B50 ${r(i.mostActiveBranch)}`:"\u2014"}
        </div>
        <div class="kpi-label">Rama M\xE1s Activa</div>
      </div>
    </div>
  `;let e=n("progress-members-cards");n("btn-clear-user-filter").classList.toggle("d-none",!s.timelineUserFilter),t.userSummaries.length===0?e.innerHTML=`
      <div class="col-12">
        <div class="alert alert-light border small text-muted mb-0">
          Sin aportes registrados todav\xEDa. Haz clic en <strong>Sincronizar desde GitHub</strong> para traer commits y ramas.
        </div>
      </div>`:(e.innerHTML=t.userSummaries.map(o=>`
          <div class="col-md-6 col-lg-4">
            <div class="member-contrib-card ${s.timelineUserFilter.toLowerCase()===o.githubUsername.toLowerCase()?"active":""}" data-username="${r(o.githubUsername)}" title="Haz clic para ver la l\xEDnea de tiempo individual de @${r(o.githubUsername)}">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div>
                  <div class="fw-bold" style="color: var(--uptpc-blue);">
                    <i class="bi bi-person-circle me-1"></i>@${r(o.githubUsername)}
                  </div>
                  <div class="small text-muted">${r(o.teamName)}</div>
                </div>
                <span class="badge bg-primary rounded-pill">${o.commits} commits</span>
              </div>
              <div class="progress mb-2" style="height: 7px;">
                <div class="progress-bar" role="progressbar" style="width: ${o.sharePercent}%; background-color: var(--uptpc-blue);" aria-valuenow="${o.sharePercent}" aria-valuemin="0" aria-valuemax="100"></div>
              </div>
              <div class="d-flex justify-content-between small text-muted">
                <span>${o.sharePercent}% aporte \u2022 ${o.merges} merges \u2022 ${o.branches} ramas</span>
              </div>
              <div class="small text-secondary mt-1">\xDAltima: ${r(y(o.lastActivityAt))}</div>
            </div>
          </div>`).join(""),e.querySelectorAll(".member-contrib-card").forEach(o=>{o.addEventListener("click",()=>{let d=o.dataset.username||"";s.timelineUserFilter=s.timelineUserFilter.toLowerCase()===d.toLowerCase()?"":d,k(t)})}));let l=n("progress-branches-cards");t.branchInsights.length===0?l.innerHTML='<div class="col-12 small text-muted">Sin ramas sincronizadas todav\xEDa.</div>':l.innerHTML=t.branchInsights.map(o=>{let d=o.status==="DELETED"?"branch-card branch-deleted":o.isMostActive?"branch-card branch-top":"branch-card",c=o.status==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Eliminada</span>':o.status==="UPDATED"?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">Actualizada</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">Creada / Activa</span>',m=o.isMostActive?'<span class="badge bg-warning text-dark ms-1">\u2B50 M\xE1s activa</span>':"";return`
          <div class="col-md-6 col-lg-4">
            <div class="${d}">
              <div class="d-flex justify-content-between align-items-center gap-1 mb-1">
                <code class="fw-bold text-dark">${r(o.refName)}</code>
                <div>${c}${m}</div>
              </div>
              <div class="small text-muted mb-1">
                <strong>${o.commits}</strong> commits \u2022 <strong>${o.merges}</strong> merges \u2022 <strong>${o.updates}</strong> actualizaciones
              </div>
              <div class="small text-secondary">
                \xDAltimo por <strong>@${r(o.lastAuthor)}</strong> \u2022 ${r(y(o.lastActivityAt))}
              </div>
            </div>
          </div>`}).join(""),j()}async function x(){if(!s.selectedOlympiadId)return;let t=n("progress-team-filter").value,i=n("progress-user-filter").value.trim(),e=new URLSearchParams({olympiadId:String(s.selectedOlympiadId)});t&&e.set("teamId",t),i&&e.set("githubUsername",i);let a=await b(`/progress?${e.toString()}`);k(a)}async function W(t){if(t.preventDefault(),!s.selectedOlympiadId){u("portal-alert","Debes seleccionar una olimpiada activa.","warning");return}let i=n("reg-project-name").value.trim(),e=n("reg-team-name").value.trim(),a=n("reg-description").value.trim(),l=[];document.querySelectorAll(".member-row").forEach(c=>{let m=c.querySelector(".member-name").value.trim(),g=c.querySelector(".member-github").value.trim().replace(/^@+/,"");m&&g&&l.push({name:m,github:g})});let o=n("btn-register-submit"),d=n("register-loading");o.disabled=!0,d.classList.remove("d-none");try{let c=await b("/teams/register",{method:"POST",body:{olympiadId:s.selectedOlympiadId,projectName:i,teamName:e,description:a,members:l}}),m=c.collaborators.map(p=>{let v=p.status==="invited"||p.status==="already_collaborator"?"bg-success":"bg-warning text-dark",U=p.status==="invited"?"Invitaci\xF3n enviada":p.status==="already_collaborator"?"Colaborador activo":p.detail||p.status;return`<li><code>@${r(p.username)}</code> \u2014 <span class="badge ${v}">${r(U)}</span></li>`}).join(""),g=n("register-result");g.classList.remove("d-none"),g.innerHTML=`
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
    `,n("team-register-form").reset(),await F(),await T(),w({title:"\xA1Equipo Registrado en UPTPC!",message:`Repositorio creado y vinculado a tu sesi\xF3n de GitHub. Ya puedes ver la l\xEDnea de tiempo y avances de "${c.team.teamName}".`,variant:"success",details:[{label:"Proyecto",value:c.team.projectName},{label:"Equipo",value:c.team.teamName},{label:"Repositorio",value:`UPTPC/${c.team.githubRepo}`}]},"portal-alert")}catch(c){w({title:"No se pudo registrar el equipo",message:c instanceof Error?c.message:"Error registrando equipo.",variant:"danger"},"portal-alert")}finally{o.disabled=P()?.status!=="ACTIVE",d.classList.add("d-none")}}async function T(){await E(),await x()}async function ee(){B("portal"),h(),h(),n("btn-add-member").addEventListener("click",()=>h()),n("team-register-form").addEventListener("submit",e=>void W(e)),n("olympiad-select").addEventListener("change",e=>{let a=Number(e.target.value);s.selectedOlympiadId=a||null,A(),T()}),n("progress-team-filter").addEventListener("change",()=>void x()),n("progress-user-filter").addEventListener("input",()=>void x()),n("btn-clear-user-filter").addEventListener("click",()=>{s.timelineUserFilter="",s.lastProgress&&k(s.lastProgress)}),document.querySelectorAll(".timeline-type-btn").forEach(e=>{e.addEventListener("click",()=>{document.querySelectorAll(".timeline-type-btn").forEach(a=>a.classList.remove("active")),e.classList.add("active"),s.timelineTypeFilter=e.dataset.type||"ALL",j()})}),n("btn-participant-logout").addEventListener("click",async()=>{await b("/auth/github/logout",{method:"POST"}),s.participant=null,s.myTeams=[],I()}),n("btn-sync-my-teams").addEventListener("click",async()=>{if(s.myTeams.length===0)return;let e=n("btn-sync-my-teams");e.disabled=!0;try{let a=s.myTeams[0];await $(a.olympiadId,a.id,!0),u("portal-alert","Commits, merges y ramas sincronizados desde GitHub hacia Turso.","success")}catch(a){u("portal-alert",a instanceof Error?a.message:"Error sincronizando avances.","danger")}finally{e.disabled=!1}}),n("btn-refresh-leaderboard").addEventListener("click",()=>void E()),n("btn-sync-progress").addEventListener("click",async()=>{if(!s.selectedOlympiadId)return;let e=n("btn-sync-progress");e.disabled=!0;try{let a=n("progress-team-filter").value,l=await b("/sync",{method:"POST",body:{olympiadId:s.selectedOlympiadId,...a?{teamId:Number(a)}:{}}});await T(),s.participant&&await S(),u("portal-alert",`Sincronizaci\xF3n completada: ${l.syncedTeams} equipo(s), ${l.newLogs} nuevo(s) evento(s) guardados en Turso.`,l.errors.length>0?"warning":"success")}catch(a){u("portal-alert",a instanceof Error?a.message:"Error sincronizando GitHub.","danger")}finally{e.disabled=!1}});let i=new URLSearchParams(window.location.search).get("oauth");i==="unconfigured"?u("portal-alert","Falta configurar GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET en Vercel para el inicio de sesi\xF3n OAuth con GitHub.","warning"):i==="error"&&u("portal-alert","No se pudo completar el inicio de sesi\xF3n con GitHub. Intenta nuevamente.","danger");try{if(await F(),!s.participant)return;let e=await b("/olympiads");if(s.olympiads=e.olympiads,A(),i==="ok"&&s.myTeams.length>0){let a=s.myTeams[0];await $(a.olympiadId,a.id,!0),u("portal-alert",`\xA1Bienvenido @${s.participant.githubUsername}! Mostrando la l\xEDnea de tiempo y avances de "${a.teamName}".`,"success")}else await T()}catch(e){u("portal-alert",e instanceof Error?e.message:"No se pudieron cargar las olimpiadas.","danger")}}ee();
//# sourceMappingURL=portal.js.map
