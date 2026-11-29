var ae=Object.defineProperty;var ne=(t,a,e)=>a in t?ae(t,a,{enumerable:!0,configurable:!0,writable:!0,value:e}):t[a]=e;var j=(t,a,e)=>ne(t,typeof a!="symbol"?a+"":a,e);var H=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],T=H[0];function q(t){let a=l=>{let u=!1;return{next:l.replace(/\b(20\d{2})\b/g,y=>(u=!0,String(Number(y)+1))),bumped:u}},e=a(t.name),i=a(t.slug),s=a(t.githubTopic);return{name:e.bumped?e.next:`${t.name} (Nueva Edici\xF3n)`.slice(0,120),slug:i.bumped?I(i.next,40):I(`${t.slug}-edicion`,40),githubTopic:s.bumped?I(s.next,35):I(`${t.githubTopic}-nueva`,35)}}function I(t,a=48){return t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").replace(/-{2,}/g,"-").slice(0,a).replace(/-+$/g,"")}function C(t){return t==="SUPER_ADMIN"}function v(t){return t==="SUPER_ADMIN"}function f(t){return t==="SUPER_ADMIN"||t==="ADMIN"}function S(t){return t==="SUPER_ADMIN"||t==="ADMIN"}function A(t){if(!t)return"Sin registro";let a=t.includes("T")?t:`${t.replace(" ","T")}Z`,e=new Date(a);return Number.isNaN(e.getTime())?t:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(e)}var ie="/olimpiadas/api",x=class extends Error{constructor(e,i){super(i);j(this,"status");this.status=e}};async function d(t,a={}){let e=await fetch(`${ie}${t}`,{method:a.method??"GET",credentials:"same-origin",headers:a.body!==void 0?{"Content-Type":"application/json"}:void 0,body:a.body!==void 0?JSON.stringify(a.body):void 0}),i;try{i=await e.json()}catch{throw new x(e.status,`Respuesta inv\xE1lida del servidor (HTTP ${e.status}).`)}if(!e.ok||!i.ok){let s=i.ok?`Error HTTP ${e.status}`:i.error;throw new x(e.status,s)}return i.data}function c(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function n(t){let a=document.getElementById(t);if(!a)throw new Error(`Elemento #${t} no encontrado en el DOM.`);return a}function o(t,a,e="info"){let i=document.getElementById(t);i&&(i.innerHTML=`
    <div class="alert alert-${e} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${c(a)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}function F(t){let e={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[t]??{cls:"text-bg-secondary",label:t};return`<span class="badge ${e.cls}">${c(e.label)}</span>`}function k(t){return`<span class="badge ${{SUPER_ADMIN:"bg-primary",ADMIN:"bg-info text-dark",EVALUADOR:"bg-warning text-dark"}[t]??"bg-secondary"}">${c(t)}</span>`}function P(t){return t?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function G(t=document){t.querySelectorAll("[data-toggle-password]").forEach(a=>{a.dataset.pwBound!=="1"&&(a.dataset.pwBound="1",a.addEventListener("click",()=>{let e=a.dataset.togglePassword;if(!e)return;let i=document.getElementById(e);if(!i)return;let s=i.type==="text";i.type=s?"password":"text";let l=a.querySelector("i");l&&(l.className=s?"bi bi-eye":"bi bi-eye-slash"),a.setAttribute("aria-label",s?"Mostrar contrase\xF1a":"Ocultar contrase\xF1a")}))})}function V(t,a={}){return t.length===0?`
      <tr>
        <td colspan="${a.showNotes?9:8}" class="text-center text-muted py-4">
          ${c(a.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `:t.map(e=>{let i=e.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>':e.rank===2?'<span class="badge bg-secondary">#2</span>':e.rank===3?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>':`<span class="fw-semibold text-muted">#${e.rank}</span>`,s=e.members.map(u=>`@${u.github}`).join(", "),l=a.showNotes?`<td class="small text-muted">${c(e.evaluatorNotes||"\u2014")}</td>`:"";return`
        <tr>
          <td class="text-center align-middle">${i}</td>
          <td class="align-middle">
            <div class="fw-bold">${c(e.projectName)}</div>
            <div class="small text-muted">Equipo: ${c(e.teamName)}</div>
            <div class="small text-secondary">${c(s)}</div>
          </td>
          <td class="align-middle">
            <a href="${c(e.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold" style="color: var(--uptpc-blue);">
              <i class="bi bi-github me-1"></i>UPTPC/${c(e.githubRepo)}
            </a>
            <div class="small text-muted">Sync: ${c(A(e.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${P(e.mainFrozen)}</td>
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
      `}).join("")}function Y(t){let a=document.getElementById("uptpc-header");a&&(a.className="uptpc-header",a.innerHTML=`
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
    `)}var r={user:null,olympiads:[],selectedOlympiadId:null,teams:[],rubrics:[],users:[],pollTimer:null},$="__CUSTOM__",O={selectId:"new-oly-category-select",customInputId:"new-oly-category-custom"},U={selectId:"edit-oly-category-select",customInputId:"edit-oly-category-custom"},N={selectId:"dup-oly-category-select",customInputId:"dup-oly-category-custom"};function L(t){let a=n(t);window.bootstrap?.Modal?.getOrCreateInstance(a).hide()}function W(t){let a=n(t);window.bootstrap?.Modal?.getOrCreateInstance(a).show()}function B(){n("tab-btn-olympiads").click(),window.setTimeout(()=>{let a=document.getElementById("new-oly-name");a?.focus(),a?.scrollIntoView({behavior:"smooth",block:"center"})},150)}function R(t){let a=n(t.selectId),e=n(t.customInputId);a.innerHTML=[...H.map(i=>`<option value="${c(i)}">${c(i)}</option>`),`<option value="${$}">Otra categor\xEDa (personalizada)...</option>`].join(""),a.addEventListener("change",()=>{let i=a.value===$;e.classList.toggle("d-none",!i),e.required=i,i&&e.focus()})}function z(t,a){let e=n(t.selectId),i=n(t.customInputId),s=a.trim()||T;H.includes(s)?(e.value=s,i.value="",i.classList.add("d-none"),i.required=!1):(e.value=$,i.value=s,i.classList.remove("d-none"),i.required=!0)}function D(t){let a=n(t.selectId);return a.value===$?n(t.customInputId).value.trim()||T:a.value||T}function M(){return r.olympiads.find(t=>t.id===r.selectedOlympiadId)}function Q(){r.pollTimer!==null&&(window.clearInterval(r.pollTimer),r.pollTimer=null)}function ee(){Q(),!(!n("toggle-live-poll").checked||!r.user)&&(r.pollTimer=window.setInterval(()=>{document.visibilityState==="visible"&&r.user&&r.selectedOlympiadId&&p(!1)},1e4))}function re(t){n("login-view").classList.add("d-none"),n("admin-workspace").classList.remove("d-none");let a=n("session-bar");a.classList.remove("d-none"),a.classList.add("d-flex"),n("session-user-label").textContent=`${t.displayName} (${t.username})`,n("session-role-badge").innerHTML=k(t.role);let e=v(t.role),i=f(t.role);n("nav-item-olympiads").classList.toggle("d-none",!i),n("create-olympiad-col").classList.toggle("d-none",!e),n("edit-olympiad-col").className=e?"col-lg-7":"col-12",n("super-admin-oly-fields").classList.toggle("d-none",!e),n("btn-delete-olympiad").classList.toggle("d-none",!e),n("rubrics-config-col").classList.toggle("d-none",!f(t.role)),n("team-eval-col").className=f(t.role)?"col-lg-7":"col-12",n("rubric-scores-form").classList.toggle("d-none",!f(t.role));let s=n("super-admin-team-crud");s.classList.toggle("d-none",!e),s.classList.toggle("d-flex",e);let l=n("freeze-control-box");l.classList.toggle("d-none",!S(t.role)),l.classList.toggle("d-flex",S(t.role)),n("nav-item-users").classList.toggle("d-none",!C(t.role));let u=n("quick-oly-actions");u.classList.toggle("d-none",!e),u.classList.toggle("d-flex",e)}function te(){let t=n("admin-olympiad-select"),a=n("admin-olympiad-badge"),e=n("admin-olympiad-category"),i=n("btn-quick-toggle-status"),s=n("btn-open-duplicate"),l=n("btn-delete-olympiad"),u=n("empty-olympiads-cta"),y=!!(r.user&&v(r.user.role))&&r.olympiads.length===0;if(u.classList.toggle("d-none",!y),u.classList.toggle("d-flex",y),r.olympiads.length===0){t.innerHTML='<option value="">Sin olimpiadas creadas</option>',a.innerHTML="",e.textContent="",i.disabled=!0,s.disabled=!0,l.disabled=!0,n("edit-oly-template").value="";return}if(t.innerHTML=r.olympiads.map(b=>`<option value="${b.id}">${c(b.name)} \u2022 ${c(b.category)} (${c(b.status)})</option>`).join(""),!r.selectedOlympiadId||!r.olympiads.some(b=>b.id===r.selectedOlympiadId)){let b=r.olympiads.find(g=>g.status==="ACTIVE")??r.olympiads[0];r.selectedOlympiadId=b?.id??null}r.selectedOlympiadId&&(t.value=String(r.selectedOlympiadId));let m=M();i.disabled=!m,s.disabled=!m,l.disabled=!m,m&&(a.innerHTML=F(m.status),e.innerHTML=`<span class="badge bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-tag-fill me-1"></i>${c(m.category)}</span> Topic: <code>${c(m.githubTopic)}</code>`,n("edit-oly-name").value=m.name,n("edit-oly-slug").value=m.slug,n("edit-oly-topic").value=m.githubTopic,n("edit-oly-status").value=m.status,z(U,m.category),n("edit-oly-template").value=m.readmeTemplate,m.status==="ACTIVE"?(i.className="btn btn-sm btn-outline-danger",i.innerHTML='<i class="bi bi-lock-fill me-1"></i>Cerrar Olimpiada'):(i.className="btn btn-sm btn-outline-success",i.innerHTML='<i class="bi bi-unlock-fill me-1"></i>Abrir Inscripciones'))}function J(){let t=r.teams.length,a=r.teams.reduce((l,u)=>l+u.activity.commits,0),e=r.teams.reduce((l,u)=>l+u.activity.branches,0),i=r.teams.reduce((l,u)=>l+u.activity.merges,0),s=r.teams.filter(l=>l.mainFrozen).length;n("monitor-kpis").innerHTML=`
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${t}</div>
        <div class="kpi-label">Equipos Participantes</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${a}</div>
        <div class="kpi-label">Commits Totales</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${e}</div>
        <div class="kpi-label">Ramas Creadas</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${i}</div>
        <div class="kpi-label">Fusiones (Merges)</div>
      </div>
    </div>
    <div class="col-12 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${s}</div>
        <div class="kpi-label">Ramas main Congeladas</div>
      </div>
    </div>
  `,n("monitor-teams-body").innerHTML=V(r.teams,{showNotes:!0}),n("monitor-last-update").textContent=`\xDAltima lectura en vivo desde Turso: ${A(new Date().toISOString())}`}function K(){let t=n("rubrics-list");if(r.rubrics.length===0){t.innerHTML='<li class="list-group-item text-muted">No hay criterios definidos a\xFAn para esta olimpiada.</li>';return}t.innerHTML=r.rubrics.map(a=>`
    <li class="list-group-item d-flex justify-content-between align-items-start gap-2 px-0">
      <div>
        <div class="fw-bold">${c(a.title)} <span class="badge bg-primary-subtle text-primary">${a.maxPoints} pts</span></div>
        <div class="text-muted">${c(a.description||"Sin descripci\xF3n")}</div>
      </div>
      <div class="d-flex gap-1">
        <button type="button" class="btn btn-sm btn-outline-primary btn-edit-rubric" data-id="${a.id}" title="Editar criterio">
          <i class="bi bi-pencil"></i>
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger btn-del-rubric" data-id="${a.id}" title="Eliminar criterio">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    </li>`).join(""),t.querySelectorAll(".btn-edit-rubric").forEach(a=>{a.addEventListener("click",()=>{let e=Number(a.dataset.id),i=r.rubrics.find(s=>s.id===e);i&&(n("edit-rubric-id").value=String(i.id),n("edit-rubric-title").value=i.title,n("edit-rubric-max").value=String(i.maxPoints),n("edit-rubric-desc").value=i.description,W("edit-rubric-modal"))})}),t.querySelectorAll(".btn-del-rubric").forEach(a=>{a.addEventListener("click",async()=>{let e=Number(a.dataset.id);if(e)try{await d(`/rubrics/${e}`,{method:"DELETE"}),await p(!0),o("admin-alert","Criterio eliminado y puntajes recalculados.","success")}catch(i){o("admin-alert",i instanceof Error?i.message:"Error eliminando criterio.","danger")}})})}async function _(){let t=n("eval-team-select"),a=Number(t.value),e=r.teams.find(y=>y.id===a),i=n("eval-team-details"),s=n("btn-open-edit-team"),l=n("btn-delete-team");if(s.disabled=!e,l.disabled=!e,!e){i.textContent="No hay equipos inscritos en esta olimpiada.",n("rubric-score-inputs").innerHTML="",n("eval-bonus-score").value="0",n("eval-notes").value="";return}i.innerHTML=`
    <strong>${c(e.projectName)}</strong> (${c(e.teamName)}) \u2022
    <a href="${c(e.githubUrl)}" target="_blank" rel="noopener">UPTPC/${c(e.githubRepo)}</a> \u2022
    R\xFAbrica: <strong>${e.rubricScore.toFixed(2)}</strong> + Manual: <strong>${e.manualBonusScore.toFixed(2)}</strong> =
    <strong style="color: var(--uptpc-blue);">${e.totalScore.toFixed(2)} pts</strong>
  `,n("eval-bonus-score").value=String(e.manualBonusScore),n("eval-notes").value=e.evaluatorNotes;let u=n("freeze-status-label"),w=n("btn-toggle-freeze");if(u.innerHTML=P(e.mainFrozen),w.textContent=e.mainFrozen?"Descongelar main":"Congelar main",w.className=e.mainFrozen?"btn btn-sm btn-outline-success":"btn btn-sm btn-outline-danger",r.user&&f(r.user.role)){let y=await d(`/teams/${e.id}/scores`),m=new Map(y.scores.map(g=>[g.rubricId,g.score])),b=n("rubric-score-inputs");r.rubrics.length===0?b.innerHTML='<div class="small text-muted">Agrega criterios en la columna de R\xFAbrica para calificar.</div>':b.innerHTML=r.rubrics.map(g=>`
        <div class="d-flex justify-content-between align-items-center gap-2 border rounded p-2">
          <div class="small">
            <div class="fw-semibold">${c(g.title)}</div>
            <div class="text-muted">M\xE1ximo: ${g.maxPoints} pts</div>
          </div>
          <input type="number" class="form-control form-control-sm rubric-score-input" style="width: 110px;"
            data-rubric-id="${g.id}" min="0" max="${g.maxPoints}" step="0.5"
            value="${m.get(g.id)??0}">
        </div>`).join("")}}function Z(){let t=n("eval-team-select"),a=t.value;t.innerHTML="";for(let e of r.teams){let i=document.createElement("option");i.value=String(e.id),i.textContent=`${e.teamName} \u2014 ${e.projectName}`,t.appendChild(i)}a&&r.teams.some(e=>String(e.id)===a)&&(t.value=a)}async function h(){if(!r.user||!C(r.user.role))return;let t=await d("/users");r.users=t.users;let a=n("users-table-body");a.innerHTML=r.users.map(e=>{let s=e.username==="CIENCIA_TECNOLOGIA"||e.role==="SUPER_ADMIN"?`<button type="button" class="btn btn-sm btn-outline-uptpc" data-bs-toggle="modal" data-bs-target="#change-password-modal">
             <i class="bi bi-key me-1"></i>Cambiar mi clave
           </button>`:`<div class="d-inline-flex gap-1">
             <button type="button" class="btn btn-sm btn-outline-primary btn-edit-user" data-id="${e.id}" title="Editar / Cambiar clave">
               <i class="bi bi-pencil"></i>
             </button>
             <button type="button" class="btn btn-sm ${e.isActive?"btn-outline-warning":"btn-outline-success"} btn-toggle-user"
               data-id="${e.id}" data-active="${e.isActive?"1":"0"}" title="${e.isActive?"Desactivar":"Activar"}">
               <i class="bi ${e.isActive?"bi-pause-circle":"bi-play-circle"}"></i>
             </button>
             <button type="button" class="btn btn-sm btn-outline-danger btn-delete-user" data-id="${e.id}" title="Eliminar cuenta">
               <i class="bi bi-trash"></i>
             </button>
           </div>`;return`
        <tr>
          <td class="fw-bold">${c(e.username)}</td>
          <td>${c(e.displayName)}</td>
          <td>${k(e.role)}</td>
          <td>${e.isActive?'<span class="badge bg-success">Activo</span>':'<span class="badge bg-secondary">Inactivo</span>'}</td>
          <td class="text-end">${s}</td>
        </tr>
      `}).join(""),a.querySelectorAll(".btn-edit-user").forEach(e=>{e.addEventListener("click",()=>{let i=Number(e.dataset.id),s=r.users.find(l=>l.id===i);s&&(n("edit-user-id").value=String(s.id),n("edit-user-username").value=s.username,n("edit-user-display").value=s.displayName,n("edit-user-role").value=s.role==="ADMIN"?"ADMIN":"EVALUADOR",n("edit-user-password").value="",n("edit-user-active").checked=s.isActive,W("edit-user-modal"))})}),a.querySelectorAll(".btn-toggle-user").forEach(e=>{e.addEventListener("click",async()=>{let i=e,s=Number(i.dataset.id),l=i.dataset.active==="1";try{await d(`/users/${s}`,{method:"PATCH",body:{isActive:!l}}),await h()}catch(u){o("admin-alert",u instanceof Error?u.message:"Error actualizando usuario.","danger")}})}),a.querySelectorAll(".btn-delete-user").forEach(e=>{e.addEventListener("click",async()=>{let i=Number(e.dataset.id),s=r.users.find(l=>l.id===i);if(!(!s||!window.confirm(`\xBFEliminar definitivamente la cuenta "${s.username}"?`)))try{await d(`/users/${i}`,{method:"DELETE"}),await h(),o("admin-alert",`Cuenta "${s.username}" eliminada.`,"success")}catch(l){o("admin-alert",l instanceof Error?l.message:"Error eliminando cuenta.","danger")}})})}async function E(){let t=await d("/olympiads?scope=all");r.olympiads=t.olympiads,te()}async function p(t=!0){if(!r.selectedOlympiadId){r.teams=[],r.rubrics=[],J(),K(),Z(),await _();return}let[a,e]=await Promise.all([d(`/teams?olympiadId=${r.selectedOlympiadId}`),d(`/rubrics?olympiadId=${r.selectedOlympiadId}`)]);r.teams=a.teams,r.rubrics=e.rubrics,J(),K(),t&&(Z(),await _())}async function X(t){r.user=t,re(t),await E(),await Promise.all([p(!0),h()]),ee(),v(t.role)&&r.olympiads.length===0&&B()}async function se(){Y("admin"),G(),R(O),R(U),R(N),n("btn-jump-create-olympiad").addEventListener("click",()=>B()),n("btn-empty-create-oly").addEventListener("click",()=>B()),n("login-form").addEventListener("submit",async t=>{t.preventDefault();let a=n("login-username").value.trim(),e=n("login-password").value;try{let i=await d("/auth/login",{method:"POST",body:{username:a,password:e}});await X(i.user),o("admin-alert",`Sesi\xF3n iniciada como ${i.user.displayName} (${i.user.role}).`,"success")}catch(i){o("admin-alert",i instanceof Error?i.message:"Error al iniciar sesi\xF3n.","danger")}}),n("btn-logout").addEventListener("click",async()=>{Q(),await d("/auth/logout",{method:"POST"}),r.user=null,n("admin-workspace").classList.add("d-none"),n("session-bar").classList.add("d-none"),n("login-view").classList.remove("d-none")}),n("change-password-form").addEventListener("submit",async t=>{t.preventDefault();let a=n("my-current-password").value,e=n("my-new-password").value,i=n("my-confirm-password").value;if(e!==i){o("admin-alert","La confirmaci\xF3n no coincide con la nueva contrase\xF1a.","warning");return}try{await d("/auth/password",{method:"PATCH",body:{currentPassword:a,newPassword:e}}),n("change-password-form").reset(),L("change-password-modal"),o("admin-alert","Tu contrase\xF1a ha sido actualizada correctamente.","success")}catch(s){o("admin-alert",s instanceof Error?s.message:"Error cambiando contrase\xF1a.","danger")}}),n("admin-olympiad-select").addEventListener("change",t=>{r.selectedOlympiadId=Number(t.target.value)||null,te(),p(!0)}),n("toggle-live-poll").addEventListener("change",()=>ee()),n("btn-refresh-now").addEventListener("click",()=>void p(!0)),n("btn-sync-github-now").addEventListener("click",async()=>{if(!r.selectedOlympiadId)return;let t=n("btn-sync-github-now");t.disabled=!0;try{let a=await d("/sync",{method:"POST",body:{olympiadId:r.selectedOlympiadId}});await p(!0),o("admin-alert",`GitHub sincronizado en Turso: ${a.syncedTeams} equipo(s), ${a.newLogs} nuevo(s) evento(s).`,a.errors.length>0?"warning":"success")}catch(a){o("admin-alert",a instanceof Error?a.message:"Error sincronizando GitHub.","danger")}finally{t.disabled=!1}}),n("create-olympiad-form").addEventListener("submit",async t=>{t.preventDefault();try{let a=await d("/olympiads",{method:"POST",body:{name:n("new-oly-name").value.trim(),slug:n("new-oly-slug").value.trim(),githubTopic:n("new-oly-topic").value.trim(),category:D(O),status:n("new-oly-status").value}});n("create-olympiad-form").reset(),z(O,T),r.selectedOlympiadId=a.olympiad.id,await E(),await p(!0),o("admin-alert",`Olimpiada "${a.olympiad.name}" creada correctamente.`,"success")}catch(a){o("admin-alert",a instanceof Error?a.message:"Error creando olimpiada.","danger")}}),n("btn-quick-toggle-status").addEventListener("click",async()=>{let t=M();if(!t||!r.user||!v(r.user.role))return;let a=t.status==="ACTIVE"?"CLOSED":"ACTIVE";try{await d(`/olympiads/${t.id}`,{method:"PATCH",body:{status:a}}),await E(),o("admin-alert",a==="ACTIVE"?`Olimpiada "${t.name}" ABIERTA para inscripciones.`:`Olimpiada "${t.name}" CERRADA (solo consulta de resultados).`,"success")}catch(e){o("admin-alert",e instanceof Error?e.message:"Error cambiando estado.","danger")}}),n("btn-open-duplicate").addEventListener("click",()=>{let t=M();if(!t)return;let a=q(t);n("dup-oly-name").value=a.name,n("dup-oly-slug").value=a.slug,n("dup-oly-topic").value=a.githubTopic,z(N,t.category),n("dup-oly-status").value="DRAFT",n("dup-copy-rubrics").checked=!0,n("dup-oly-template").value=t.readmeTemplate}),n("duplicate-olympiad-form").addEventListener("submit",async t=>{t.preventDefault();let a=M();if(a)try{let e=await d(`/olympiads/${a.id}/duplicate`,{method:"POST",body:{name:n("dup-oly-name").value.trim(),slug:n("dup-oly-slug").value.trim(),githubTopic:n("dup-oly-topic").value.trim(),category:D(N),status:n("dup-oly-status").value,copyRubrics:n("dup-copy-rubrics").checked,readmeTemplate:n("dup-oly-template").value}});L("duplicate-olympiad-modal"),r.selectedOlympiadId=e.olympiad.id,await E(),await p(!0),o("admin-alert",`Edici\xF3n "${e.olympiad.name}" duplicada correctamente (${e.copiedRubricsCount} criterio(s) copiados).`,"success")}catch(e){o("admin-alert",e instanceof Error?e.message:"Error duplicando olimpiada.","danger")}}),n("edit-olympiad-form").addEventListener("submit",async t=>{if(t.preventDefault(),!r.selectedOlympiadId||!r.user)return;let a={readmeTemplate:n("edit-oly-template").value};v(r.user.role)&&(a.name=n("edit-oly-name").value.trim(),a.slug=n("edit-oly-slug").value.trim(),a.githubTopic=n("edit-oly-topic").value.trim(),a.category=D(U),a.status=n("edit-oly-status").value);try{await d(`/olympiads/${r.selectedOlympiadId}`,{method:"PATCH",body:a}),await E(),o("admin-alert","Olimpiada y plantilla README.md actualizadas en Turso.","success")}catch(e){o("admin-alert",e instanceof Error?e.message:"Error guardando olimpiada.","danger")}}),n("btn-delete-olympiad").addEventListener("click",async()=>{let t=M();if(!(!t||!window.confirm(`\xBFEliminar la olimpiada "${t.name}" y todos sus equipos/r\xFAbricas en Turso?`)))try{await d(`/olympiads/${t.id}`,{method:"DELETE"}),r.selectedOlympiadId=null,await E(),await p(!0),o("admin-alert",`Olimpiada "${t.name}" eliminada.`,"success")}catch(a){o("admin-alert",a instanceof Error?a.message:"Error eliminando olimpiada.","danger")}}),n("btn-restore-template").addEventListener("click",async()=>{try{let t=await d("/olympiads/default-template");n("edit-oly-template").value=t.template,o("admin-alert","Borrador oficial cargado en el editor (recuerda presionar Guardar).","info")}catch(t){o("admin-alert",t instanceof Error?t.message:"Error cargando plantilla.","danger")}}),n("add-rubric-form").addEventListener("submit",async t=>{if(t.preventDefault(),!!r.selectedOlympiadId)try{await d("/rubrics",{method:"POST",body:{olympiadId:r.selectedOlympiadId,title:n("rubric-title").value.trim(),maxPoints:Number(n("rubric-max").value),description:n("rubric-desc").value.trim(),sortOrder:r.rubrics.length+1}}),n("add-rubric-form").reset(),await p(!0),o("admin-alert","Criterio de r\xFAbrica agregado.","success")}catch(a){o("admin-alert",a instanceof Error?a.message:"Error creando criterio.","danger")}}),n("edit-rubric-form").addEventListener("submit",async t=>{t.preventDefault();let a=Number(n("edit-rubric-id").value);if(a)try{await d(`/rubrics/${a}`,{method:"PATCH",body:{title:n("edit-rubric-title").value.trim(),maxPoints:Number(n("edit-rubric-max").value),description:n("edit-rubric-desc").value.trim()}}),L("edit-rubric-modal"),await p(!0),o("admin-alert","Criterio de r\xFAbrica actualizado.","success")}catch(e){o("admin-alert",e instanceof Error?e.message:"Error actualizando criterio.","danger")}}),n("eval-team-select").addEventListener("change",()=>void _()),n("btn-open-edit-team").addEventListener("click",()=>{let t=Number(n("eval-team-select").value),a=r.teams.find(e=>e.id===t);a&&(n("edit-team-project").value=a.projectName,n("edit-team-name").value=a.teamName,n("edit-team-desc").value=a.description)}),n("edit-team-form").addEventListener("submit",async t=>{t.preventDefault();let a=Number(n("eval-team-select").value);if(a)try{await d(`/teams/${a}`,{method:"PATCH",body:{projectName:n("edit-team-project").value.trim(),teamName:n("edit-team-name").value.trim(),description:n("edit-team-desc").value.trim()}}),L("edit-team-modal"),await p(!0),o("admin-alert","Datos del equipo actualizados.","success")}catch(e){o("admin-alert",e instanceof Error?e.message:"Error actualizando equipo.","danger")}}),n("btn-delete-team").addEventListener("click",async()=>{let t=Number(n("eval-team-select").value),a=r.teams.find(e=>e.id===t);if(!(!a||!window.confirm(`\xBFEliminar el equipo "${a.teamName}" de Turso?`)))try{await d(`/teams/${a.id}`,{method:"DELETE"}),await p(!0),o("admin-alert",`Equipo "${a.teamName}" eliminado de Turso.`,"success")}catch(e){o("admin-alert",e instanceof Error?e.message:"Error eliminando equipo.","danger")}}),n("rubric-scores-form").addEventListener("submit",async t=>{t.preventDefault();let a=Number(n("eval-team-select").value);if(!a)return;let e=[];document.querySelectorAll(".rubric-score-input").forEach(i=>{let s=i;e.push({rubricId:Number(s.dataset.rubricId),score:Number(s.value)})});try{await d(`/teams/${a}/rubric-scores`,{method:"PUT",body:{scores:e}}),await p(!0),o("admin-alert","Puntajes de r\xFAbrica guardados.","success")}catch(i){o("admin-alert",i instanceof Error?i.message:"Error guardando r\xFAbrica.","danger")}}),n("bonus-score-form").addEventListener("submit",async t=>{t.preventDefault();let a=Number(n("eval-team-select").value);if(a)try{await d(`/teams/${a}/bonus`,{method:"PATCH",body:{manualBonusScore:Number(n("eval-bonus-score").value),evaluatorNotes:n("eval-notes").value.trim()}}),await p(!0),o("admin-alert","Puntaje manual del evaluador actualizado.","success")}catch(e){o("admin-alert",e instanceof Error?e.message:"Error guardando puntaje manual.","danger")}}),n("btn-toggle-freeze").addEventListener("click",async()=>{let t=Number(n("eval-team-select").value),a=r.teams.find(e=>e.id===t);if(a)try{let e=await d(`/teams/${a.id}/freeze`,{method:"PATCH",body:{freeze:!a.mainFrozen}});await p(!0);let i=e.githubBranchProtection.warning?`Estado main actualizado. ${e.githubBranchProtection.warning}`:"Estado de rama main actualizado correctamente.";o("admin-alert",i,"info")}catch(e){o("admin-alert",e instanceof Error?e.message:"Error cambiando congelamiento.","danger")}}),n("create-user-form").addEventListener("submit",async t=>{t.preventDefault();try{await d("/users",{method:"POST",body:{username:n("new-user-username").value.trim(),displayName:n("new-user-display").value.trim(),role:n("new-user-role").value,password:n("new-user-password").value}}),n("create-user-form").reset(),await h(),o("admin-alert","Cuenta creada correctamente.","success")}catch(a){o("admin-alert",a instanceof Error?a.message:"Error creando cuenta.","danger")}}),n("edit-user-form").addEventListener("submit",async t=>{t.preventDefault();let a=Number(n("edit-user-id").value);if(!a)return;let e={displayName:n("edit-user-display").value.trim(),role:n("edit-user-role").value,isActive:n("edit-user-active").checked},i=n("edit-user-password").value.trim();i&&(e.password=i);try{await d(`/users/${a}`,{method:"PATCH",body:e}),L("edit-user-modal"),await h(),o("admin-alert","Cuenta actualizada correctamente.","success")}catch(s){o("admin-alert",s instanceof Error?s.message:"Error actualizando cuenta.","danger")}});try{let t=await d("/auth/me");t.user&&await X(t.user)}catch{}}se();
//# sourceMappingURL=admin.js.map
