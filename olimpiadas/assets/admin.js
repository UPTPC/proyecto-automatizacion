var ae=Object.defineProperty;var ne=(t,n,e)=>n in t?ae(t,n,{enumerable:!0,configurable:!0,writable:!0,value:e}):t[n]=e;var j=(t,n,e)=>ne(t,typeof n!="symbol"?n+"":n,e);var H=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],T=H[0];function q(t){let n=l=>{let m=!1;return{next:l.replace(/\b(20\d{2})\b/g,y=>(m=!0,String(Number(y)+1))),bumped:m}},e=n(t.name),i=n(t.slug),s=n(t.githubTopic);return{name:e.bumped?e.next:`${t.name} (Nueva Edici\xF3n)`.slice(0,120),slug:i.bumped?I(i.next,40):I(`${t.slug}-edicion`,40),githubTopic:s.bumped?I(s.next,35):I(`${t.githubTopic}-nueva`,35)}}function I(t,n=48){return t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").replace(/-{2,}/g,"-").slice(0,n).replace(/-+$/g,"")}function C(t){return t==="SUPER_ADMIN"}function v(t){return t==="SUPER_ADMIN"}function f(t){return t==="SUPER_ADMIN"||t==="ADMIN"}function S(t){return t==="SUPER_ADMIN"||t==="ADMIN"}function x(t){if(!t)return"Sin registro";let n=t.includes("T")?t:`${t.replace(" ","T")}Z`,e=new Date(n);return Number.isNaN(e.getTime())?t:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(e)}var ie="/olimpiadas/api",A=class extends Error{constructor(e,i){super(i);j(this,"status");this.status=e}};async function d(t,n={}){let e=await fetch(`${ie}${t}`,{method:n.method??"GET",credentials:"same-origin",headers:n.body!==void 0?{"Content-Type":"application/json"}:void 0,body:n.body!==void 0?JSON.stringify(n.body):void 0}),i;try{i=await e.json()}catch{throw new A(e.status,`Respuesta inv\xE1lida del servidor (HTTP ${e.status}).`)}if(!e.ok||!i.ok){let s=i.ok?`Error HTTP ${e.status}`:i.error;throw new A(e.status,s)}return i.data}function c(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function a(t){let n=document.getElementById(t);if(!n)throw new Error(`Elemento #${t} no encontrado en el DOM.`);return n}function o(t,n,e="info"){let i=document.getElementById(t);i&&(i.innerHTML=`
    <div class="alert alert-${e} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${c(n)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}function F(t){let e={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[t]??{cls:"text-bg-secondary",label:t};return`<span class="badge ${e.cls}">${c(e.label)}</span>`}function k(t){return`<span class="badge ${{SUPER_ADMIN:"bg-primary",ADMIN:"bg-info text-dark",EVALUADOR:"bg-warning text-dark"}[t]??"bg-secondary"}">${c(t)}</span>`}function $(t){return t?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function G(t=document){t.querySelectorAll("[data-toggle-password]").forEach(n=>{n.dataset.pwBound!=="1"&&(n.dataset.pwBound="1",n.addEventListener("click",()=>{let e=n.dataset.togglePassword;if(!e)return;let i=document.getElementById(e);if(!i)return;let s=i.type==="text";i.type=s?"password":"text";let l=n.querySelector("i");l&&(l.className=s?"bi bi-eye":"bi bi-eye-slash"),n.setAttribute("aria-label",s?"Mostrar contrase\xF1a":"Ocultar contrase\xF1a")}))})}function V(t,n={}){return t.length===0?`
      <tr>
        <td colspan="${n.showNotes?9:8}" class="text-center text-muted py-4">
          ${c(n.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `:t.map(e=>{let i=e.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>':e.rank===2?'<span class="badge bg-secondary">#2</span>':e.rank===3?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>':`<span class="fw-semibold text-muted">#${e.rank}</span>`,s=e.members.map(m=>`@${m.github}`).join(", "),l=n.showNotes?`<td class="small text-muted">${c(e.evaluatorNotes||"\u2014")}</td>`:"";return`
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
            <div class="small text-muted">Sync: ${c(x(e.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${$(e.mainFrozen)}</td>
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
      `}).join("")}function Y(t){let n=document.getElementById("uptpc-header");n&&(n.className="uptpc-header",n.innerHTML=`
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
    `)}var r={user:null,olympiads:[],selectedOlympiadId:null,teams:[],rubrics:[],users:[],pollTimer:null},P="__CUSTOM__",O={selectId:"new-oly-category-select",customInputId:"new-oly-category-custom"},U={selectId:"edit-oly-category-select",customInputId:"edit-oly-category-custom"},N={selectId:"dup-oly-category-select",customInputId:"dup-oly-category-custom"};function L(t){let n=a(t);window.bootstrap?.Modal?.getOrCreateInstance(n).hide()}function W(t){let n=a(t);window.bootstrap?.Modal?.getOrCreateInstance(n).show()}function B(){a("tab-btn-olympiads").click(),window.setTimeout(()=>{let n=document.getElementById("new-oly-name");n?.focus(),n?.scrollIntoView({behavior:"smooth",block:"center"})},150)}function R(t){let n=a(t.selectId),e=a(t.customInputId);n.innerHTML=[...H.map(i=>`<option value="${c(i)}">${c(i)}</option>`),`<option value="${P}">Otra categor\xEDa (personalizada)...</option>`].join(""),n.addEventListener("change",()=>{let i=n.value===P;e.classList.toggle("d-none",!i),e.required=i,i&&e.focus()})}function z(t,n){let e=a(t.selectId),i=a(t.customInputId),s=n.trim()||T;H.includes(s)?(e.value=s,i.value="",i.classList.add("d-none"),i.required=!1):(e.value=P,i.value=s,i.classList.remove("d-none"),i.required=!0)}function D(t){let n=a(t.selectId);return n.value===P?a(t.customInputId).value.trim()||T:n.value||T}function M(){return r.olympiads.find(t=>t.id===r.selectedOlympiadId)}function Q(){r.pollTimer!==null&&(window.clearInterval(r.pollTimer),r.pollTimer=null)}function ee(){Q(),!(!a("toggle-live-poll").checked||!r.user)&&(r.pollTimer=window.setInterval(()=>{document.visibilityState==="visible"&&r.user&&r.selectedOlympiadId&&p(!1)},1e4))}function re(t){a("login-view").classList.add("d-none"),a("admin-workspace").classList.remove("d-none");let n=a("session-bar");n.classList.remove("d-none"),n.classList.add("d-flex"),a("session-user-label").textContent=`${t.displayName} (${t.username})`,a("session-role-badge").innerHTML=k(t.role);let e=v(t.role),i=f(t.role);a("nav-item-olympiads").classList.toggle("d-none",!i),a("create-olympiad-col").classList.toggle("d-none",!e),a("edit-olympiad-col").className=e?"col-lg-7":"col-12",a("super-admin-oly-fields").classList.toggle("d-none",!e),a("btn-delete-olympiad").classList.toggle("d-none",!e),a("rubrics-config-col").classList.toggle("d-none",!f(t.role)),a("team-eval-col").className=f(t.role)?"col-lg-7":"col-12",a("rubric-scores-form").classList.toggle("d-none",!f(t.role));let s=a("super-admin-team-crud");s.classList.toggle("d-none",!e),s.classList.toggle("d-flex",e);let l=a("freeze-control-box");l.classList.toggle("d-none",!S(t.role)),l.classList.toggle("d-flex",S(t.role)),a("nav-item-users").classList.toggle("d-none",!C(t.role));let m=a("quick-oly-actions");m.classList.toggle("d-none",!e),m.classList.toggle("d-flex",e)}function te(){let t=a("admin-olympiad-select"),n=a("admin-olympiad-badge"),e=a("admin-olympiad-category"),i=a("btn-quick-toggle-status"),s=a("btn-open-duplicate"),l=a("btn-delete-olympiad"),m=a("empty-olympiads-cta"),y=!!(r.user&&v(r.user.role))&&r.olympiads.length===0;if(m.classList.toggle("d-none",!y),m.classList.toggle("d-flex",y),r.olympiads.length===0){t.innerHTML='<option value="">Sin olimpiadas creadas</option>',n.innerHTML="",e.textContent="",i.disabled=!0,s.disabled=!0,l.disabled=!0,a("edit-oly-template").value="";return}if(t.innerHTML=r.olympiads.map(b=>`<option value="${b.id}">${c(b.name)} \u2022 ${c(b.category)} (${c(b.status)})</option>`).join(""),!r.selectedOlympiadId||!r.olympiads.some(b=>b.id===r.selectedOlympiadId)){let b=r.olympiads.find(g=>g.status==="ACTIVE")??r.olympiads[0];r.selectedOlympiadId=b?.id??null}r.selectedOlympiadId&&(t.value=String(r.selectedOlympiadId));let u=M();i.disabled=!u,s.disabled=!u,l.disabled=!u,u&&(n.innerHTML=F(u.status),e.innerHTML=`<span class="badge bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-tag-fill me-1"></i>${c(u.category)}</span> <span class="badge bg-light text-dark border ms-1">M\xE1x. ${u.maxMembers} integrantes</span> Topic: <code>${c(u.githubTopic)}</code>`,a("edit-oly-name").value=u.name,a("edit-oly-slug").value=u.slug,a("edit-oly-topic").value=u.githubTopic,a("edit-oly-status").value=u.status,a("edit-oly-max-members").value=String(u.maxMembers),z(U,u.category),a("edit-oly-template").value=u.readmeTemplate,u.status==="ACTIVE"?(i.className="btn btn-sm btn-outline-danger",i.innerHTML='<i class="bi bi-lock-fill me-1"></i>Cerrar Olimpiada'):(i.className="btn btn-sm btn-outline-success",i.innerHTML='<i class="bi bi-unlock-fill me-1"></i>Abrir Inscripciones'))}function J(){let t=r.teams.length,n=r.teams.reduce((l,m)=>l+m.activity.commits,0),e=r.teams.reduce((l,m)=>l+m.activity.branches,0),i=r.teams.reduce((l,m)=>l+m.activity.merges,0),s=r.teams.filter(l=>l.mainFrozen).length;a("monitor-kpis").innerHTML=`
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${t}</div>
        <div class="kpi-label">Equipos Participantes</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${n}</div>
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
  `,a("monitor-teams-body").innerHTML=V(r.teams,{showNotes:!0}),a("monitor-last-update").textContent=`\xDAltima lectura en vivo desde Turso: ${x(new Date().toISOString())}`}function K(){let t=a("rubrics-list");if(r.rubrics.length===0){t.innerHTML='<li class="list-group-item text-muted">No hay criterios definidos a\xFAn para esta olimpiada.</li>';return}t.innerHTML=r.rubrics.map(n=>`
    <li class="list-group-item d-flex justify-content-between align-items-start gap-2 px-0">
      <div>
        <div class="fw-bold">${c(n.title)} <span class="badge bg-primary-subtle text-primary">${n.maxPoints} pts</span></div>
        <div class="text-muted">${c(n.description||"Sin descripci\xF3n")}</div>
      </div>
      <div class="d-flex gap-1">
        <button type="button" class="btn btn-sm btn-outline-primary btn-edit-rubric" data-id="${n.id}" title="Editar criterio">
          <i class="bi bi-pencil"></i>
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger btn-del-rubric" data-id="${n.id}" title="Eliminar criterio">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    </li>`).join(""),t.querySelectorAll(".btn-edit-rubric").forEach(n=>{n.addEventListener("click",()=>{let e=Number(n.dataset.id),i=r.rubrics.find(s=>s.id===e);i&&(a("edit-rubric-id").value=String(i.id),a("edit-rubric-title").value=i.title,a("edit-rubric-max").value=String(i.maxPoints),a("edit-rubric-desc").value=i.description,W("edit-rubric-modal"))})}),t.querySelectorAll(".btn-del-rubric").forEach(n=>{n.addEventListener("click",async()=>{let e=Number(n.dataset.id);if(e)try{await d(`/rubrics/${e}`,{method:"DELETE"}),await p(!0),o("admin-alert","Criterio eliminado y puntajes recalculados.","success")}catch(i){o("admin-alert",i instanceof Error?i.message:"Error eliminando criterio.","danger")}})})}async function _(){let t=a("eval-team-select"),n=Number(t.value),e=r.teams.find(y=>y.id===n),i=a("eval-team-details"),s=a("btn-open-edit-team"),l=a("btn-delete-team");if(s.disabled=!e,l.disabled=!e,!e){i.textContent="No hay equipos inscritos en esta olimpiada.",a("rubric-score-inputs").innerHTML="",a("eval-bonus-score").value="0",a("eval-notes").value="";return}i.innerHTML=`
    <strong>${c(e.projectName)}</strong> (${c(e.teamName)}) \u2022
    <a href="${c(e.githubUrl)}" target="_blank" rel="noopener">UPTPC/${c(e.githubRepo)}</a> \u2022
    R\xFAbrica: <strong>${e.rubricScore.toFixed(2)}</strong> + Manual: <strong>${e.manualBonusScore.toFixed(2)}</strong> =
    <strong style="color: var(--uptpc-blue);">${e.totalScore.toFixed(2)} pts</strong>
  `,a("eval-bonus-score").value=String(e.manualBonusScore),a("eval-notes").value=e.evaluatorNotes;let m=a("freeze-status-label"),w=a("btn-toggle-freeze");if(m.innerHTML=$(e.mainFrozen),w.textContent=e.mainFrozen?"Descongelar main":"Congelar main",w.className=e.mainFrozen?"btn btn-sm btn-outline-success":"btn btn-sm btn-outline-danger",r.user&&f(r.user.role)){let y=await d(`/teams/${e.id}/scores`),u=new Map(y.scores.map(g=>[g.rubricId,g.score])),b=a("rubric-score-inputs");r.rubrics.length===0?b.innerHTML='<div class="small text-muted">Agrega criterios en la columna de R\xFAbrica para calificar.</div>':b.innerHTML=r.rubrics.map(g=>`
        <div class="d-flex justify-content-between align-items-center gap-2 border rounded p-2">
          <div class="small">
            <div class="fw-semibold">${c(g.title)}</div>
            <div class="text-muted">M\xE1ximo: ${g.maxPoints} pts</div>
          </div>
          <input type="number" class="form-control form-control-sm rubric-score-input" style="width: 110px;"
            data-rubric-id="${g.id}" min="0" max="${g.maxPoints}" step="0.5"
            value="${u.get(g.id)??0}">
        </div>`).join("")}}function Z(){let t=a("eval-team-select"),n=t.value;t.innerHTML="";for(let e of r.teams){let i=document.createElement("option");i.value=String(e.id),i.textContent=`${e.teamName} \u2014 ${e.projectName}`,t.appendChild(i)}n&&r.teams.some(e=>String(e.id)===n)&&(t.value=n)}async function h(){if(!r.user||!C(r.user.role))return;let t=await d("/users");r.users=t.users;let n=a("users-table-body");n.innerHTML=r.users.map(e=>{let s=e.username==="CIENCIA_TECNOLOGIA"||e.role==="SUPER_ADMIN"?`<button type="button" class="btn btn-sm btn-outline-uptpc" data-bs-toggle="modal" data-bs-target="#change-password-modal">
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
      `}).join(""),n.querySelectorAll(".btn-edit-user").forEach(e=>{e.addEventListener("click",()=>{let i=Number(e.dataset.id),s=r.users.find(l=>l.id===i);s&&(a("edit-user-id").value=String(s.id),a("edit-user-username").value=s.username,a("edit-user-display").value=s.displayName,a("edit-user-role").value=s.role==="ADMIN"?"ADMIN":"EVALUADOR",a("edit-user-password").value="",a("edit-user-active").checked=s.isActive,W("edit-user-modal"))})}),n.querySelectorAll(".btn-toggle-user").forEach(e=>{e.addEventListener("click",async()=>{let i=e,s=Number(i.dataset.id),l=i.dataset.active==="1";try{await d(`/users/${s}`,{method:"PATCH",body:{isActive:!l}}),await h()}catch(m){o("admin-alert",m instanceof Error?m.message:"Error actualizando usuario.","danger")}})}),n.querySelectorAll(".btn-delete-user").forEach(e=>{e.addEventListener("click",async()=>{let i=Number(e.dataset.id),s=r.users.find(l=>l.id===i);if(!(!s||!window.confirm(`\xBFEliminar definitivamente la cuenta "${s.username}"?`)))try{await d(`/users/${i}`,{method:"DELETE"}),await h(),o("admin-alert",`Cuenta "${s.username}" eliminada.`,"success")}catch(l){o("admin-alert",l instanceof Error?l.message:"Error eliminando cuenta.","danger")}})})}async function E(){let t=await d("/olympiads?scope=all");r.olympiads=t.olympiads,te()}async function p(t=!0){if(!r.selectedOlympiadId){r.teams=[],r.rubrics=[],J(),K(),Z(),await _();return}let[n,e]=await Promise.all([d(`/teams?olympiadId=${r.selectedOlympiadId}`),d(`/rubrics?olympiadId=${r.selectedOlympiadId}`)]);r.teams=n.teams,r.rubrics=e.rubrics,J(),K(),t&&(Z(),await _())}async function X(t){r.user=t,re(t),await E(),await Promise.all([p(!0),h()]),ee(),v(t.role)&&r.olympiads.length===0&&B()}async function se(){Y("admin"),G(),R(O),R(U),R(N),a("btn-jump-create-olympiad").addEventListener("click",()=>B()),a("btn-empty-create-oly").addEventListener("click",()=>B()),a("login-form").addEventListener("submit",async t=>{t.preventDefault();let n=a("login-username").value.trim(),e=a("login-password").value;try{let i=await d("/auth/login",{method:"POST",body:{username:n,password:e}});await X(i.user),o("admin-alert",`Sesi\xF3n iniciada como ${i.user.displayName} (${i.user.role}).`,"success")}catch(i){o("admin-alert",i instanceof Error?i.message:"Error al iniciar sesi\xF3n.","danger")}}),a("btn-logout").addEventListener("click",async()=>{Q(),await d("/auth/logout",{method:"POST"}),r.user=null,a("admin-workspace").classList.add("d-none"),a("session-bar").classList.add("d-none"),a("login-view").classList.remove("d-none")}),a("change-password-form").addEventListener("submit",async t=>{t.preventDefault();let n=a("my-current-password").value,e=a("my-new-password").value,i=a("my-confirm-password").value;if(e!==i){o("admin-alert","La confirmaci\xF3n no coincide con la nueva contrase\xF1a.","warning");return}try{await d("/auth/password",{method:"PATCH",body:{currentPassword:n,newPassword:e}}),a("change-password-form").reset(),L("change-password-modal"),o("admin-alert","Tu contrase\xF1a ha sido actualizada correctamente.","success")}catch(s){o("admin-alert",s instanceof Error?s.message:"Error cambiando contrase\xF1a.","danger")}}),a("admin-olympiad-select").addEventListener("change",t=>{r.selectedOlympiadId=Number(t.target.value)||null,te(),p(!0)}),a("toggle-live-poll").addEventListener("change",()=>ee()),a("btn-refresh-now").addEventListener("click",()=>void p(!0)),a("btn-sync-github-now").addEventListener("click",async()=>{if(!r.selectedOlympiadId)return;let t=a("btn-sync-github-now");t.disabled=!0;try{let n=await d("/sync",{method:"POST",body:{olympiadId:r.selectedOlympiadId}});await p(!0),o("admin-alert",`GitHub sincronizado en Turso: ${n.syncedTeams} equipo(s), ${n.newLogs} nuevo(s) evento(s).`,n.errors.length>0?"warning":"success")}catch(n){o("admin-alert",n instanceof Error?n.message:"Error sincronizando GitHub.","danger")}finally{t.disabled=!1}}),a("create-olympiad-form").addEventListener("submit",async t=>{t.preventDefault();try{let n=await d("/olympiads",{method:"POST",body:{name:a("new-oly-name").value.trim(),slug:a("new-oly-slug").value.trim(),githubTopic:a("new-oly-topic").value.trim(),category:D(O),maxMembers:Number(a("new-oly-max-members").value),status:a("new-oly-status").value}});a("create-olympiad-form").reset(),a("new-oly-max-members").value="4",z(O,T),r.selectedOlympiadId=n.olympiad.id,await E(),await p(!0),o("admin-alert",`Olimpiada "${n.olympiad.name}" creada correctamente.`,"success")}catch(n){o("admin-alert",n instanceof Error?n.message:"Error creando olimpiada.","danger")}}),a("btn-quick-toggle-status").addEventListener("click",async()=>{let t=M();if(!t||!r.user||!v(r.user.role))return;let n=t.status==="ACTIVE"?"CLOSED":"ACTIVE";try{await d(`/olympiads/${t.id}`,{method:"PATCH",body:{status:n}}),await E(),o("admin-alert",n==="ACTIVE"?`Olimpiada "${t.name}" ABIERTA para inscripciones.`:`Olimpiada "${t.name}" CERRADA (solo consulta de resultados).`,"success")}catch(e){o("admin-alert",e instanceof Error?e.message:"Error cambiando estado.","danger")}}),a("btn-open-duplicate").addEventListener("click",()=>{let t=M();if(!t)return;let n=q(t);a("dup-oly-name").value=n.name,a("dup-oly-slug").value=n.slug,a("dup-oly-topic").value=n.githubTopic,a("dup-oly-max-members").value=String(t.maxMembers),z(N,t.category),a("dup-oly-status").value="DRAFT",a("dup-copy-rubrics").checked=!0,a("dup-oly-template").value=t.readmeTemplate}),a("duplicate-olympiad-form").addEventListener("submit",async t=>{t.preventDefault();let n=M();if(n)try{let e=await d(`/olympiads/${n.id}/duplicate`,{method:"POST",body:{name:a("dup-oly-name").value.trim(),slug:a("dup-oly-slug").value.trim(),githubTopic:a("dup-oly-topic").value.trim(),category:D(N),maxMembers:Number(a("dup-oly-max-members").value),status:a("dup-oly-status").value,copyRubrics:a("dup-copy-rubrics").checked,readmeTemplate:a("dup-oly-template").value}});L("duplicate-olympiad-modal"),r.selectedOlympiadId=e.olympiad.id,await E(),await p(!0),o("admin-alert",`Edici\xF3n "${e.olympiad.name}" duplicada correctamente (${e.copiedRubricsCount} criterio(s) copiados).`,"success")}catch(e){o("admin-alert",e instanceof Error?e.message:"Error duplicando olimpiada.","danger")}}),a("edit-olympiad-form").addEventListener("submit",async t=>{if(t.preventDefault(),!r.selectedOlympiadId||!r.user)return;let n={readmeTemplate:a("edit-oly-template").value};v(r.user.role)&&(n.name=a("edit-oly-name").value.trim(),n.slug=a("edit-oly-slug").value.trim(),n.githubTopic=a("edit-oly-topic").value.trim(),n.category=D(U),n.maxMembers=Number(a("edit-oly-max-members").value),n.status=a("edit-oly-status").value);try{await d(`/olympiads/${r.selectedOlympiadId}`,{method:"PATCH",body:n}),await E(),o("admin-alert","Olimpiada y plantilla README.md actualizadas en Turso.","success")}catch(e){o("admin-alert",e instanceof Error?e.message:"Error guardando olimpiada.","danger")}}),a("btn-delete-olympiad").addEventListener("click",async()=>{let t=M();if(!(!t||!window.confirm(`\xBFEliminar la olimpiada "${t.name}" y todos sus equipos/r\xFAbricas en Turso?`)))try{await d(`/olympiads/${t.id}`,{method:"DELETE"}),r.selectedOlympiadId=null,await E(),await p(!0),o("admin-alert",`Olimpiada "${t.name}" eliminada.`,"success")}catch(n){o("admin-alert",n instanceof Error?n.message:"Error eliminando olimpiada.","danger")}}),a("btn-restore-template").addEventListener("click",async()=>{try{let t=await d("/olympiads/default-template");a("edit-oly-template").value=t.template,o("admin-alert","Borrador oficial cargado en el editor (recuerda presionar Guardar).","info")}catch(t){o("admin-alert",t instanceof Error?t.message:"Error cargando plantilla.","danger")}}),a("add-rubric-form").addEventListener("submit",async t=>{if(t.preventDefault(),!!r.selectedOlympiadId)try{await d("/rubrics",{method:"POST",body:{olympiadId:r.selectedOlympiadId,title:a("rubric-title").value.trim(),maxPoints:Number(a("rubric-max").value),description:a("rubric-desc").value.trim(),sortOrder:r.rubrics.length+1}}),a("add-rubric-form").reset(),await p(!0),o("admin-alert","Criterio de r\xFAbrica agregado.","success")}catch(n){o("admin-alert",n instanceof Error?n.message:"Error creando criterio.","danger")}}),a("edit-rubric-form").addEventListener("submit",async t=>{t.preventDefault();let n=Number(a("edit-rubric-id").value);if(n)try{await d(`/rubrics/${n}`,{method:"PATCH",body:{title:a("edit-rubric-title").value.trim(),maxPoints:Number(a("edit-rubric-max").value),description:a("edit-rubric-desc").value.trim()}}),L("edit-rubric-modal"),await p(!0),o("admin-alert","Criterio de r\xFAbrica actualizado.","success")}catch(e){o("admin-alert",e instanceof Error?e.message:"Error actualizando criterio.","danger")}}),a("eval-team-select").addEventListener("change",()=>void _()),a("btn-open-edit-team").addEventListener("click",()=>{let t=Number(a("eval-team-select").value),n=r.teams.find(e=>e.id===t);n&&(a("edit-team-project").value=n.projectName,a("edit-team-name").value=n.teamName,a("edit-team-desc").value=n.description,a("edit-team-members").value=n.members.map(e=>`${e.name} | @${e.github}`).join(`
`))}),a("edit-team-form").addEventListener("submit",async t=>{t.preventDefault();let n=Number(a("eval-team-select").value);if(!n)return;let i=a("edit-team-members").value.split(`
`).map(s=>s.trim()).filter(Boolean).map(s=>{let[l,m]=s.split("|");return{name:(l||"").trim(),github:(m||"").trim().replace(/^@+/,"")}});try{await d(`/teams/${n}`,{method:"PATCH",body:{projectName:a("edit-team-project").value.trim(),teamName:a("edit-team-name").value.trim(),description:a("edit-team-desc").value.trim(),...i.length>0?{members:i}:{}}}),L("edit-team-modal"),await p(!0),o("admin-alert","Datos del equipo actualizados.","success")}catch(s){o("admin-alert",s instanceof Error?s.message:"Error actualizando equipo.","danger")}}),a("btn-delete-team").addEventListener("click",async()=>{let t=Number(a("eval-team-select").value),n=r.teams.find(e=>e.id===t);if(!(!n||!window.confirm(`\xBFEliminar el equipo "${n.teamName}" de Turso?`)))try{await d(`/teams/${n.id}`,{method:"DELETE"}),await p(!0),o("admin-alert",`Equipo "${n.teamName}" eliminado de Turso.`,"success")}catch(e){o("admin-alert",e instanceof Error?e.message:"Error eliminando equipo.","danger")}}),a("rubric-scores-form").addEventListener("submit",async t=>{t.preventDefault();let n=Number(a("eval-team-select").value);if(!n)return;let e=[];document.querySelectorAll(".rubric-score-input").forEach(i=>{let s=i;e.push({rubricId:Number(s.dataset.rubricId),score:Number(s.value)})});try{await d(`/teams/${n}/rubric-scores`,{method:"PUT",body:{scores:e}}),await p(!0),o("admin-alert","Puntajes de r\xFAbrica guardados.","success")}catch(i){o("admin-alert",i instanceof Error?i.message:"Error guardando r\xFAbrica.","danger")}}),a("bonus-score-form").addEventListener("submit",async t=>{t.preventDefault();let n=Number(a("eval-team-select").value);if(n)try{await d(`/teams/${n}/bonus`,{method:"PATCH",body:{manualBonusScore:Number(a("eval-bonus-score").value),evaluatorNotes:a("eval-notes").value.trim()}}),await p(!0),o("admin-alert","Puntaje manual del evaluador actualizado.","success")}catch(e){o("admin-alert",e instanceof Error?e.message:"Error guardando puntaje manual.","danger")}}),a("btn-toggle-freeze").addEventListener("click",async()=>{let t=Number(a("eval-team-select").value),n=r.teams.find(e=>e.id===t);if(n)try{let e=await d(`/teams/${n.id}/freeze`,{method:"PATCH",body:{freeze:!n.mainFrozen}});await p(!0);let i=e.githubBranchProtection.warning?`Estado main actualizado. ${e.githubBranchProtection.warning}`:"Estado de rama main actualizado correctamente.";o("admin-alert",i,"info")}catch(e){o("admin-alert",e instanceof Error?e.message:"Error cambiando congelamiento.","danger")}}),a("create-user-form").addEventListener("submit",async t=>{t.preventDefault();try{await d("/users",{method:"POST",body:{username:a("new-user-username").value.trim(),displayName:a("new-user-display").value.trim(),role:a("new-user-role").value,password:a("new-user-password").value}}),a("create-user-form").reset(),await h(),o("admin-alert","Cuenta creada correctamente.","success")}catch(n){o("admin-alert",n instanceof Error?n.message:"Error creando cuenta.","danger")}}),a("edit-user-form").addEventListener("submit",async t=>{t.preventDefault();let n=Number(a("edit-user-id").value);if(!n)return;let e={displayName:a("edit-user-display").value.trim(),role:a("edit-user-role").value,isActive:a("edit-user-active").checked},i=a("edit-user-password").value.trim();i&&(e.password=i);try{await d(`/users/${n}`,{method:"PATCH",body:e}),L("edit-user-modal"),await h(),o("admin-alert","Cuenta actualizada correctamente.","success")}catch(s){o("admin-alert",s instanceof Error?s.message:"Error actualizando cuenta.","danger")}});try{let t=await d("/auth/me");t.user&&await X(t.user)}catch{}}se();
//# sourceMappingURL=admin.js.map
