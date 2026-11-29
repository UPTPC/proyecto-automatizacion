var O=Object.defineProperty;var N=(t,a,e)=>a in t?O(t,a,{enumerable:!0,configurable:!0,writable:!0,value:e}):t[a]=e;var E=(t,a,e)=>N(t,typeof a!="symbol"?a+"":a,e);var k=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],z=k[0];function y(t){if(!t)return"Sin registro";let a=t.includes("T")?t:`${t.replace(" ","T")}Z`,e=new Date(a);return Number.isNaN(e.getTime())?t:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(e)}var D="/olimpiadas/api",f=class extends Error{constructor(e,i){super(i);E(this,"status");this.status=e}};async function g(t,a={}){let e=await fetch(`${D}${t}`,{method:a.method??"GET",credentials:"same-origin",headers:a.body!==void 0?{"Content-Type":"application/json"}:void 0,body:a.body!==void 0?JSON.stringify(a.body):void 0}),i;try{i=await e.json()}catch{throw new f(e.status,`Respuesta inv\xE1lida del servidor (HTTP ${e.status}).`)}if(!e.ok||!i.ok){let c=i.ok?`Error HTTP ${e.status}`:i.error;throw new f(e.status,c)}return i.data}function s(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function n(t){let a=document.getElementById(t);if(!a)throw new Error(`Elemento #${t} no encontrado en el DOM.`);return a}function b(t,a,e="info"){let i=document.getElementById(t);i&&(i.innerHTML=`
    <div class="alert alert-${e} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${s(a)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}function M(t){let e={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[t]??{cls:"text-bg-secondary",label:t};return`<span class="badge ${e.cls}">${s(e.label)}</span>`}function L(t){let e={COMMIT:{cls:"bg-primary-subtle text-primary border border-primary-subtle",icon:"bi-git",label:"COMMIT"},BRANCH:{cls:"bg-info-subtle text-info-emphasis border border-info-subtle",icon:"bi-diagram-2",label:"RAMA"},MERGE:{cls:"bg-success-subtle text-success border border-success-subtle",icon:"bi-sign-merge-left",label:"MERGE"}}[t]??{cls:"bg-secondary",icon:"bi-circle",label:t};return`<span class="badge ${e.cls}"><i class="bi ${e.icon} me-1"></i>${s(e.label)}</span>`}function w(t){return t?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function T(t,a={}){return t.length===0?`
      <tr>
        <td colspan="${a.showNotes?9:8}" class="text-center text-muted py-4">
          ${s(a.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `:t.map(e=>{let i=e.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>':e.rank===2?'<span class="badge bg-secondary">#2</span>':e.rank===3?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>':`<span class="fw-semibold text-muted">#${e.rank}</span>`,c=e.members.map(o=>`@${o.github}`).join(", "),d=a.showNotes?`<td class="small text-muted">${s(e.evaluatorNotes||"\u2014")}</td>`:"";return`
        <tr>
          <td class="text-center align-middle">${i}</td>
          <td class="align-middle">
            <div class="fw-bold">${s(e.projectName)}</div>
            <div class="small text-muted">Equipo: ${s(e.teamName)}</div>
            <div class="small text-secondary">${s(c)}</div>
          </td>
          <td class="align-middle">
            <a href="${s(e.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold" style="color: var(--uptpc-blue);">
              <i class="bi bi-github me-1"></i>UPTPC/${s(e.githubRepo)}
            </a>
            <div class="small text-muted">Sync: ${s(y(e.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${w(e.mainFrozen)}</td>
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
          ${d}
        </tr>
      `}).join("")}function $(t){let a=document.getElementById("uptpc-header");a&&(a.className="uptpc-header",a.innerHTML=`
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
          <a href="/lista.html" class="btn btn-sm btn-outline-secondary btn-shimmer">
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
    `)}var r={olympiads:[],selectedOlympiadId:null,teams:[],memberCount:0};function C(){return r.olympiads.find(t=>t.id===r.selectedOlympiadId)}function h(t="",a=""){let e=n("members-container"),i=e.querySelectorAll(".member-row").length;if(i>=4)return;let c=i+1,d=document.createElement("div");d.className="row g-2 align-items-center member-row",d.innerHTML=`
    <div class="col-md-5">
      <input type="text" class="form-control form-control-sm member-name" placeholder="Nombre del integrante ${c}" value="${s(t)}" maxlength="80">
    </div>
    <div class="col-md-5">
      <div class="input-group input-group-sm">
        <span class="input-group-text">@</span>
        <input type="text" class="form-control member-github" placeholder="usuario-github" value="${s(a)}" maxlength="39">
      </div>
    </div>
    <div class="col-md-2 text-end">
      ${c>1?'<button type="button" class="btn btn-sm btn-outline-danger btn-remove-member"><i class="bi bi-trash"></i></button>':'<span class="small text-muted">L\xEDder</span>'}
    </div>
  `,d.querySelector(".btn-remove-member")?.addEventListener("click",()=>{d.remove(),A()}),e.appendChild(d),A()}function A(){let a=n("members-container").querySelectorAll(".member-row").length,e=n("btn-add-member");e.disabled=a>=4}function S(){let t=n("olympiad-select"),a=n("olympiad-status-badge"),e=n("olympiad-meta"),i=n("btn-register-submit"),c=n("no-active-banner"),d=n("tab-btn-register-li"),o=r.olympiads.some(m=>m.status==="ACTIVE");if(c.classList.toggle("d-none",o),c.classList.toggle("d-flex",!o),d.classList.toggle("d-none",!o),r.olympiads.length===0){t.innerHTML='<option value="">No hay olimpiadas registradas a\xFAn</option>',a.innerHTML="",e.textContent="A\xFAn no existen ediciones activas ni resultados de olimpiadas anteriores.",i.disabled=!0,n("tab-btn-leaderboard").click();return}if(t.innerHTML=r.olympiads.map(m=>`<option value="${m.id}">${s(m.name)} \u2022 ${s(m.category)} (${s(m.status)})</option>`).join(""),!r.selectedOlympiadId||!r.olympiads.some(m=>m.id===r.selectedOlympiadId)){let m=r.olympiads.find(p=>p.status==="ACTIVE")??r.olympiads[0];r.selectedOlympiadId=m?.id??null}r.selectedOlympiadId&&(t.value=String(r.selectedOlympiadId));let l=C();l&&(a.innerHTML=M(l.status),e.innerHTML=`
      <span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">
        <i class="bi bi-tag-fill me-1"></i>${s(l.category)}
      </span>
      Topic: <code>${s(l.githubTopic)}</code> \u2022 Slug: <code>${s(l.slug)}</code>
    `,i.disabled=l.status!=="ACTIVE"),o||n("tab-btn-leaderboard").click()}function P(){let t=n("progress-team-filter"),a=t.value;t.innerHTML='<option value="">Todos los equipos participantes</option>';for(let e of r.teams){let i=document.createElement("option");i.value=String(e.id),i.textContent=`${e.teamName} \u2014 ${e.projectName}`,t.appendChild(i)}a&&r.teams.some(e=>String(e.id)===a)&&(t.value=a)}async function H(){if(!r.selectedOlympiadId){r.teams=[],n("leaderboard-body").innerHTML=T([]),P();return}let t=await g(`/teams?olympiadId=${r.selectedOlympiadId}`);r.teams=t.teams,n("leaderboard-body").innerHTML=T(r.teams),P()}async function x(){let t=n("progress-summary-body"),a=n("progress-logs-body");if(!r.selectedOlympiadId){t.innerHTML='<tr><td colspan="6" class="text-center text-muted py-3">Selecciona una olimpiada.</td></tr>',a.innerHTML="";return}let e=n("progress-team-filter").value,i=n("progress-user-filter").value.trim(),c=new URLSearchParams({olympiadId:String(r.selectedOlympiadId)});e&&c.set("teamId",e),i&&c.set("githubUsername",i);let d=await g(`/progress?${c.toString()}`);d.userSummaries.length===0?t.innerHTML=`
      <tr>
        <td colspan="6" class="text-center text-muted py-4">
          A\xFAn no hay actividad registrada para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para actualizar desde los repositorios.
        </td>
      </tr>`:t.innerHTML=d.userSummaries.map(o=>`
      <tr>
        <td class="fw-bold"><i class="bi bi-person-badge me-1 text-primary"></i>@${s(o.githubUsername)}</td>
        <td>
          <div class="fw-semibold">${s(o.teamName)}</div>
          <div class="small text-muted">${s(o.projectName)}</div>
        </td>
        <td class="text-center"><span class="badge bg-primary-subtle text-primary fs-6">${o.commits}</span></td>
        <td class="text-center"><span class="badge bg-info-subtle text-info-emphasis fs-6">${o.branches}</span></td>
        <td class="text-center"><span class="badge bg-success-subtle text-success fs-6">${o.merges}</span></td>
        <td class="small text-muted">${s(y(o.lastActivityAt))}</td>
      </tr>`).join(""),d.logs.length===0?a.innerHTML='<tr><td colspan="6" class="text-center text-muted py-3">Sin eventos registrados.</td></tr>':a.innerHTML=d.logs.map(o=>`
      <tr>
        <td>${L(o.activityType)}</td>
        <td class="fw-semibold">@${s(o.githubUsername)}</td>
        <td class="small">${s(o.teamName||"")} <span class="text-muted">(${s(o.githubRepo||"")})</span></td>
        <td><code>${s(o.refName)}</code></td>
        <td class="small">${s(o.summary)}</td>
        <td class="small text-muted">${s(y(o.recordedAt))}</td>
      </tr>`).join("")}async function B(t){if(t.preventDefault(),!r.selectedOlympiadId){b("portal-alert","Debes seleccionar una olimpiada activa.","warning");return}let a=n("reg-project-name").value.trim(),e=n("reg-team-name").value.trim(),i=n("reg-description").value.trim(),c=[];document.querySelectorAll(".member-row").forEach(l=>{let m=l.querySelector(".member-name").value.trim(),p=l.querySelector(".member-github").value.trim().replace(/^@+/,"");m&&p&&c.push({name:m,github:p})});let d=n("btn-register-submit"),o=n("register-loading");d.disabled=!0,o.classList.remove("d-none");try{let l=await g("/teams/register",{method:"POST",body:{olympiadId:r.selectedOlympiadId,projectName:a,teamName:e,description:i,members:c}}),m=l.collaborators.map(u=>{let R=u.status==="invited"||u.status==="already_collaborator"?"bg-success":"bg-warning text-dark",U=u.status==="invited"?"Invitaci\xF3n enviada":u.status==="already_collaborator"?"Colaborador activo":u.detail||u.status;return`<li><code>@${s(u.username)}</code> \u2014 <span class="badge ${R}">${s(U)}</span></li>`}).join(""),p=n("register-result");p.classList.remove("d-none"),p.innerHTML=`
      <div class="alert alert-success border-success-subtle">
        <h3 class="h6 fw-bold mb-2"><i class="bi bi-check-circle-fill me-1"></i>\xA1Equipo registrado y repositorio creado en UPTPC!</h3>
        <p class="small mb-2">
          Repositorio oficial:
          <a href="${s(l.team.githubUrl)}" target="_blank" rel="noopener" class="fw-bold">${s(l.team.githubUrl)}</a>
        </p>
        <p class="small mb-2">
          <strong>Paso obligatorio para cada integrante:</strong> aceptar la invitaci\xF3n en
          <a href="${s(l.invitationsUrl)}" target="_blank" rel="noopener" class="fw-bold">${s(l.invitationsUrl)}</a>
        </p>
        <ul class="small mb-3">${m}</ul>
        <div class="code-snippet mb-0">git clone ${s(l.team.githubUrl)}.git
cd ${s(l.team.githubRepo)}
git checkout -b avance
git push -u origin avance</div>
      </div>
    `,n("team-register-form").reset(),await v(),b("portal-alert",`Equipo "${l.team.teamName}" inscrito correctamente.`,"success")}catch(l){b("portal-alert",l instanceof Error?l.message:"Error registrando equipo.","danger")}finally{d.disabled=C()?.status!=="ACTIVE",o.classList.add("d-none")}}async function v(){await H(),await x()}async function _(){$("portal"),h(),h(),n("btn-add-member").addEventListener("click",()=>h()),n("team-register-form").addEventListener("submit",t=>void B(t)),n("olympiad-select").addEventListener("change",t=>{let a=Number(t.target.value);r.selectedOlympiadId=a||null,S(),v()}),n("progress-team-filter").addEventListener("change",()=>void x()),n("progress-user-filter").addEventListener("input",()=>void x()),n("btn-refresh-leaderboard").addEventListener("click",()=>void H()),n("btn-sync-progress").addEventListener("click",async()=>{if(!r.selectedOlympiadId)return;let t=n("btn-sync-progress");t.disabled=!0;try{let a=n("progress-team-filter").value,e=await g("/sync",{method:"POST",body:{olympiadId:r.selectedOlympiadId,...a?{teamId:Number(a)}:{}}});await v(),b("portal-alert",`Sincronizaci\xF3n completada: ${e.syncedTeams} equipo(s), ${e.newLogs} nuevo(s) evento(s) guardados en Turso.`,e.errors.length>0?"warning":"success")}catch(a){b("portal-alert",a instanceof Error?a.message:"Error sincronizando GitHub.","danger")}finally{t.disabled=!1}});try{let t=await g("/olympiads");r.olympiads=t.olympiads,S(),await v()}catch(t){b("portal-alert",t instanceof Error?t.message:"No se pudieron cargar las olimpiadas.","danger")}}_();
//# sourceMappingURL=portal.js.map
