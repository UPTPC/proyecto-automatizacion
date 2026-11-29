var _=Object.defineProperty;var D=(t,a,e)=>a in t?_(t,a,{enumerable:!0,configurable:!0,writable:!0,value:e}):t[a]=e;var S=(t,a,e)=>D(t,typeof a!="symbol"?a+"":a,e);var j=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],J=j[0];function y(t){if(!t)return"Sin registro";let a=t.includes("T")?t:`${t.replace(" ","T")}Z`,e=new Date(a);return Number.isNaN(e.getTime())?t:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(e)}var q="/olimpiadas/api",f=class extends Error{constructor(e,s){super(s);S(this,"status");this.status=e}};async function u(t,a={}){let e=await fetch(`${q}${t}`,{method:a.method??"GET",credentials:"same-origin",headers:a.body!==void 0?{"Content-Type":"application/json"}:void 0,body:a.body!==void 0?JSON.stringify(a.body):void 0}),s;try{s=await e.json()}catch{throw new f(e.status,`Respuesta inv\xE1lida del servidor (HTTP ${e.status}).`)}if(!e.ok||!s.ok){let c=s.ok?`Error HTTP ${e.status}`:s.error;throw new f(e.status,c)}return s.data}function r(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function i(t){let a=document.getElementById(t);if(!a)throw new Error(`Elemento #${t} no encontrado en el DOM.`);return a}function p(t,a,e="info"){let s=document.getElementById(t);s&&(s.innerHTML=`
    <div class="alert alert-${e} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${r(a)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}function P(t){let e={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[t]??{cls:"text-bg-secondary",label:t};return`<span class="badge ${e.cls}">${r(e.label)}</span>`}function H(t){let e={COMMIT:{cls:"bg-primary-subtle text-primary border border-primary-subtle",icon:"bi-git",label:"COMMIT"},BRANCH:{cls:"bg-info-subtle text-info-emphasis border border-info-subtle",icon:"bi-diagram-2",label:"RAMA"},MERGE:{cls:"bg-success-subtle text-success border border-success-subtle",icon:"bi-sign-merge-left",label:"MERGE"}}[t]??{cls:"bg-secondary",icon:"bi-circle",label:t};return`<span class="badge ${e.cls}"><i class="bi ${e.icon} me-1"></i>${r(e.label)}</span>`}function R(t){return t?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function E(t,a={}){return t.length===0?`
      <tr>
        <td colspan="${a.showNotes?9:8}" class="text-center text-muted py-4">
          ${r(a.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `:t.map(e=>{let s=e.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>':e.rank===2?'<span class="badge bg-secondary">#2</span>':e.rank===3?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>':`<span class="fw-semibold text-muted">#${e.rank}</span>`,c=e.members.map(o=>`@${o.github}`).join(", "),l=a.showNotes?`<td class="small text-muted">${r(e.evaluatorNotes||"\u2014")}</td>`:"";return`
        <tr>
          <td class="text-center align-middle">${s}</td>
          <td class="align-middle">
            <div class="fw-bold">${r(e.projectName)}</div>
            <div class="small text-muted">Equipo: ${r(e.teamName)}</div>
            <div class="small text-secondary">${r(c)}</div>
          </td>
          <td class="align-middle">
            <a href="${r(e.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold" style="color: var(--uptpc-blue);">
              <i class="bi bi-github me-1"></i>UPTPC/${r(e.githubRepo)}
            </a>
            <div class="small text-muted">Sync: ${r(y(e.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${R(e.mainFrozen)}</td>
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
          ${l}
        </tr>
      `}).join("")}function N(t){let a=document.getElementById("uptpc-header");a&&(a.className="uptpc-header",a.innerHTML=`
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
    `)}var n={olympiads:[],selectedOlympiadId:null,teams:[],oauthEnabled:!1,participant:null,myTeams:[]};function $(){return n.olympiads.find(t=>t.id===n.selectedOlympiadId)}function A(){return $()?.maxMembers??4}function z(){let t=A(),a=i("members-container");i("members-heading").textContent=`Integrantes del Equipo (m\xE1ximo ${t})`;let e=Array.from(a.querySelectorAll(".member-row"));for(;e.length>t;)e.pop()?.remove();e.length===0&&v(),M()}function v(t="",a=""){let e=A(),s=i("members-container"),c=s.querySelectorAll(".member-row").length;if(c>=e)return;let l=c+1,o=document.createElement("div");o.className="row g-2 align-items-center member-row",o.innerHTML=`
    <div class="col-md-5">
      <input type="text" class="form-control form-control-sm member-name" placeholder="Nombre del integrante ${l}" value="${r(t)}" maxlength="80">
    </div>
    <div class="col-md-5">
      <div class="input-group input-group-sm">
        <span class="input-group-text">@</span>
        <input type="text" class="form-control member-github" placeholder="usuario-github" value="${r(a)}" maxlength="39">
      </div>
    </div>
    <div class="col-md-2 text-end">
      ${l>1?'<button type="button" class="btn btn-sm btn-outline-danger btn-remove-member"><i class="bi bi-trash"></i></button>':'<span class="small text-muted">L\xEDder</span>'}
    </div>
  `,o.querySelector(".btn-remove-member")?.addEventListener("click",()=>{o.remove(),M()}),s.appendChild(o),M()}function M(){let t=A(),e=i("members-container").querySelectorAll(".member-row").length,s=i("btn-add-member");s.disabled=e>=t}function w(){let t=i("olympiad-select"),a=i("olympiad-status-badge"),e=i("olympiad-meta"),s=i("btn-register-submit"),c=i("no-active-banner"),l=i("tab-btn-register-li"),o=n.olympiads.some(m=>m.status==="ACTIVE");if(c.classList.toggle("d-none",o),c.classList.toggle("d-flex",!o),l.classList.toggle("d-none",!o),n.olympiads.length===0){t.innerHTML='<option value="">No hay olimpiadas registradas a\xFAn</option>',a.innerHTML="",e.textContent="A\xFAn no existen ediciones activas ni resultados de olimpiadas anteriores.",s.disabled=!0,i("tab-btn-leaderboard").click();return}if(t.innerHTML=n.olympiads.map(m=>`<option value="${m.id}">${r(m.name)} \u2022 ${r(m.category)} (${r(m.status)})</option>`).join(""),!n.selectedOlympiadId||!n.olympiads.some(m=>m.id===n.selectedOlympiadId)){let m=n.olympiads.find(b=>b.status==="ACTIVE")??n.olympiads[0];n.selectedOlympiadId=m?.id??null}n.selectedOlympiadId&&(t.value=String(n.selectedOlympiadId));let d=$();d&&(a.innerHTML=P(d.status),e.innerHTML=`
      <span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">
        <i class="bi bi-tag-fill me-1"></i>${r(d.category)}
      </span>
      <span class="badge bg-light text-dark border me-1">M\xE1x. ${d.maxMembers} integrantes</span>
      Topic: <code>${r(d.githubTopic)}</code>
    `,s.disabled=d.status!=="ACTIVE",z()),o||i("tab-btn-leaderboard").click()}function O(){let t=i("progress-team-filter"),a=t.value;t.innerHTML='<option value="">Todos los equipos participantes</option>';for(let e of n.teams){let s=document.createElement("option");s.value=String(e.id),s.textContent=`${e.teamName} \u2014 ${e.projectName}`,t.appendChild(s)}a&&n.teams.some(e=>String(e.id)===a)&&(t.value=a)}async function L(t,a,e=!1){n.selectedOlympiadId!==t&&n.olympiads.some(c=>c.id===t)&&(n.selectedOlympiadId=t,w(),await T()),e&&(await u("/sync",{method:"POST",body:{olympiadId:t,teamId:a}}),await I(),await T());let s=i("progress-team-filter");s.value=String(a),i("progress-user-filter").value="",i("tab-btn-progress").click(),await x()}function C(){let t=i("participant-logged-out"),a=i("participant-logged-in"),e=i("btn-github-oauth-login");if(n.oauthEnabled||(e.title="Configura GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET para habilitar OAuth"),!n.participant){t.classList.remove("d-none"),t.classList.add("d-flex"),a.classList.add("d-none");return}t.classList.add("d-none"),t.classList.remove("d-flex"),a.classList.remove("d-none");let s=i("participant-avatar");n.participant.avatarUrl?(s.src=n.participant.avatarUrl,s.classList.remove("d-none")):s.classList.add("d-none"),i("participant-identity").textContent=`${n.participant.displayName} (@${n.participant.githubUsername})`,i("participant-auth-mode").textContent=n.participant.authMode==="github_oauth"?"Conectado con GitHub OAuth \u2022 Mostrando tus retos y repositorios inscritos":"Sesi\xF3n autom\xE1tica de inscripci\xF3n \u2022 Conecta GitHub OAuth cuando quieras desde otro equipo";let c=i("my-teams-list");if(n.myTeams.length===0){c.innerHTML=`
      <div class="col-12 small text-muted">
        Tu usuario <code>@${r(n.participant.githubUsername)}</code> a\xFAn no aparece en ning\xFAn equipo registrado en estas olimpiadas. Registra tu equipo abajo para iniciar tu repositorio.
      </div>`;return}c.innerHTML=n.myTeams.map(l=>`
    <div class="col-md-6">
      <div class="p-2 rounded border d-flex flex-wrap justify-content-between align-items-center gap-2" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
        <div class="small">
          <div class="fw-bold" style="color: var(--uptpc-blue);">${r(l.projectName)} <span class="text-muted fw-normal">(${r(l.teamName)})</span></div>
          <div class="text-muted">${r(l.olympiadName)} \u2022 ${r(l.olympiadCategory)}</div>
          <div class="mt-1">
            <a href="${r(l.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold me-2">
              <i class="bi bi-github me-1"></i>UPTPC/${r(l.githubRepo)}
            </a>
            <span class="badge bg-primary-subtle text-primary">${l.activity.commits} Commits</span>
            <span class="badge bg-info-subtle text-info-emphasis">${l.activity.branches} Ramas</span>
            <span class="badge bg-success-subtle text-success">${l.activity.merges} Merges</span>
          </div>
        </div>
        <button type="button" class="btn btn-sm btn-uptpc btn-view-my-progress" data-olympiad-id="${l.olympiadId}" data-team-id="${l.id}">
          <i class="bi bi-activity me-1"></i>Ver Avances
        </button>
      </div>
    </div>`).join(""),c.querySelectorAll(".btn-view-my-progress").forEach(l=>{l.addEventListener("click",()=>{let o=l,d=Number(o.dataset.olympiadId),m=Number(o.dataset.teamId);d&&m&&L(d,m,!1)})})}async function I(){let t=await u("/my-teams");n.participant=t.participant,n.myTeams=t.teams,C()}async function U(){let t=await u("/auth/github/status");n.oauthEnabled=t.oauthEnabled,n.participant=t.participant,n.participant?await I():C()}async function T(){if(!n.selectedOlympiadId){n.teams=[],i("leaderboard-body").innerHTML=E([]),O();return}let t=await u(`/teams?olympiadId=${n.selectedOlympiadId}`);n.teams=t.teams,i("leaderboard-body").innerHTML=E(n.teams),O()}async function x(){let t=i("progress-summary-body"),a=i("progress-logs-body");if(!n.selectedOlympiadId){t.innerHTML='<tr><td colspan="6" class="text-center text-muted py-3">Selecciona una olimpiada.</td></tr>',a.innerHTML="";return}let e=i("progress-team-filter").value,s=i("progress-user-filter").value.trim(),c=new URLSearchParams({olympiadId:String(n.selectedOlympiadId)});e&&c.set("teamId",e),s&&c.set("githubUsername",s);let l=await u(`/progress?${c.toString()}`);l.userSummaries.length===0?t.innerHTML=`
      <tr>
        <td colspan="6" class="text-center text-muted py-4">
          A\xFAn no hay actividad registrada para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para actualizar desde los repositorios.
        </td>
      </tr>`:t.innerHTML=l.userSummaries.map(o=>`
      <tr>
        <td class="fw-bold"><i class="bi bi-person-badge me-1 text-primary"></i>@${r(o.githubUsername)}</td>
        <td>
          <div class="fw-semibold">${r(o.teamName)}</div>
          <div class="small text-muted">${r(o.projectName)}</div>
        </td>
        <td class="text-center"><span class="badge bg-primary-subtle text-primary fs-6">${o.commits}</span></td>
        <td class="text-center"><span class="badge bg-info-subtle text-info-emphasis fs-6">${o.branches}</span></td>
        <td class="text-center"><span class="badge bg-success-subtle text-success fs-6">${o.merges}</span></td>
        <td class="small text-muted">${r(y(o.lastActivityAt))}</td>
      </tr>`).join(""),l.logs.length===0?a.innerHTML='<tr><td colspan="6" class="text-center text-muted py-3">Sin eventos registrados.</td></tr>':a.innerHTML=l.logs.map(o=>`
      <tr>
        <td>${H(o.activityType)}</td>
        <td class="fw-semibold">@${r(o.githubUsername)}</td>
        <td class="small">${r(o.teamName||"")} <span class="text-muted">(${r(o.githubRepo||"")})</span></td>
        <td><code>${r(o.refName)}</code></td>
        <td class="small">${r(o.summary)}</td>
        <td class="small text-muted">${r(y(o.recordedAt))}</td>
      </tr>`).join("")}async function F(t){if(t.preventDefault(),!n.selectedOlympiadId){p("portal-alert","Debes seleccionar una olimpiada activa.","warning");return}let a=i("reg-project-name").value.trim(),e=i("reg-team-name").value.trim(),s=i("reg-description").value.trim(),c=[];document.querySelectorAll(".member-row").forEach(d=>{let m=d.querySelector(".member-name").value.trim(),b=d.querySelector(".member-github").value.trim().replace(/^@+/,"");m&&b&&c.push({name:m,github:b})});let l=i("btn-register-submit"),o=i("register-loading");l.disabled=!0,o.classList.remove("d-none");try{let d=await u("/teams/register",{method:"POST",body:{olympiadId:n.selectedOlympiadId,projectName:a,teamName:e,description:s,members:c}}),m=d.collaborators.map(g=>{let k=g.status==="invited"||g.status==="already_collaborator"?"bg-success":"bg-warning text-dark",B=g.status==="invited"?"Invitaci\xF3n enviada":g.status==="already_collaborator"?"Colaborador activo":g.detail||g.status;return`<li><code>@${r(g.username)}</code> \u2014 <span class="badge ${k}">${r(B)}</span></li>`}).join(""),b=i("register-result");b.classList.remove("d-none"),b.innerHTML=`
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
    `,i("team-register-form").reset(),await U(),await h(),p("portal-alert",`Equipo "${d.team.teamName}" inscrito correctamente y sesi\xF3n autom\xE1tica activada para ver tus avances.`,"success")}catch(d){p("portal-alert",d instanceof Error?d.message:"Error registrando equipo.","danger")}finally{l.disabled=$()?.status!=="ACTIVE",o.classList.add("d-none")}}async function h(){await T(),await x()}async function V(){N("portal"),v(),v(),i("btn-add-member").addEventListener("click",()=>v()),i("team-register-form").addEventListener("submit",e=>void F(e)),i("olympiad-select").addEventListener("change",e=>{let s=Number(e.target.value);n.selectedOlympiadId=s||null,w(),h()}),i("progress-team-filter").addEventListener("change",()=>void x()),i("progress-user-filter").addEventListener("input",()=>void x()),i("btn-participant-logout").addEventListener("click",async()=>{await u("/auth/github/logout",{method:"POST"}),n.participant=null,n.myTeams=[],C()}),i("btn-sync-my-teams").addEventListener("click",async()=>{if(n.myTeams.length===0)return;let e=i("btn-sync-my-teams");e.disabled=!0;try{let s=n.myTeams[0];await L(s.olympiadId,s.id,!0),p("portal-alert","Commits y ramas sincronizados desde GitHub hacia Turso.","success")}catch(s){p("portal-alert",s instanceof Error?s.message:"Error sincronizando avances.","danger")}finally{e.disabled=!1}}),i("btn-refresh-leaderboard").addEventListener("click",()=>void T()),i("btn-sync-progress").addEventListener("click",async()=>{if(!n.selectedOlympiadId)return;let e=i("btn-sync-progress");e.disabled=!0;try{let s=i("progress-team-filter").value,c=await u("/sync",{method:"POST",body:{olympiadId:n.selectedOlympiadId,...s?{teamId:Number(s)}:{}}});await h(),n.participant&&await I(),p("portal-alert",`Sincronizaci\xF3n completada: ${c.syncedTeams} equipo(s), ${c.newLogs} nuevo(s) evento(s) guardados en Turso.`,c.errors.length>0?"warning":"success")}catch(s){p("portal-alert",s instanceof Error?s.message:"Error sincronizando GitHub.","danger")}finally{e.disabled=!1}});let a=new URLSearchParams(window.location.search).get("oauth");a==="unconfigured"?p("portal-alert","Falta configurar GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET en Vercel para el inicio de sesi\xF3n OAuth con GitHub. Si acabas de registrar tu equipo, tu sesi\xF3n autom\xE1tica sigue activa.","warning"):a==="error"&&p("portal-alert","No se pudo completar el inicio de sesi\xF3n con GitHub. Intenta nuevamente.","danger");try{let[e]=await Promise.all([u("/olympiads"),U()]);if(n.olympiads=e.olympiads,w(),a==="ok"&&n.myTeams.length>0){let s=n.myTeams[0];await L(s.olympiadId,s.id,!0),p("portal-alert",`\xA1Bienvenido @${n.participant?.githubUsername}! Mostrando los avances de tu equipo "${s.teamName}".`,"success")}else await h()}catch(e){p("portal-alert",e instanceof Error?e.message:"No se pudieron cargar las olimpiadas.","danger")}}V();
//# sourceMappingURL=portal.js.map
