var Z=Object.defineProperty;var X=(e,a,t)=>a in e?Z(e,a,{enumerable:!0,configurable:!0,writable:!0,value:t}):e[a]=t;var D=(e,a,t)=>X(e,typeof a!="symbol"?a+"":a,t);var h=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],y=h[0];function _(e){let a=r=>{let d=!1;return{next:r.replace(/\b(20\d{2})\b/g,T=>(d=!0,String(Number(T)+1))),bumped:d}},t=a(e.name),s=a(e.slug),l=a(e.githubTopic);return{name:t.bumped?t.next:`${e.name} (Nueva Edici\xF3n)`.slice(0,120),slug:s.bumped?E(s.next,40):E(`${e.slug}-edicion`,40),githubTopic:l.bumped?E(l.next,35):E(`${e.githubTopic}-nueva`,35)}}function E(e,a=48){return e.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").replace(/-{2,}/g,"-").slice(0,a).replace(/-+$/g,"")}function A(e){return e==="SUPER_ADMIN"}function g(e){return e==="SUPER_ADMIN"}function b(e){return e==="SUPER_ADMIN"||e==="ADMIN"}function P(e){return e==="SUPER_ADMIN"||e==="ADMIN"}function L(e){if(!e)return"Sin registro";let a=e.includes("T")?e:`${e.replace(" ","T")}Z`,t=new Date(a);return Number.isNaN(t.getTime())?e:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(t)}var W="/olimpiadas/api",M=class extends Error{constructor(t,s){super(s);D(this,"status");this.status=t}};async function u(e,a={}){let t=await fetch(`${W}${e}`,{method:a.method??"GET",credentials:"same-origin",headers:a.body!==void 0?{"Content-Type":"application/json"}:void 0,body:a.body!==void 0?JSON.stringify(a.body):void 0}),s;try{s=await t.json()}catch{throw new M(t.status,`Respuesta inv\xE1lida del servidor (HTTP ${t.status}).`)}if(!t.ok||!s.ok){let l=s.ok?`Error HTTP ${t.status}`:s.error;throw new M(t.status,l)}return s.data}function o(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function n(e){let a=document.getElementById(e);if(!a)throw new Error(`Elemento #${e} no encontrado en el DOM.`);return a}function c(e,a,t="info"){let s=document.getElementById(e);s&&(s.innerHTML=`
    <div class="alert alert-${t} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${o(a)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}function B(e){let t={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[e]??{cls:"text-bg-secondary",label:e};return`<span class="badge ${t.cls}">${o(t.label)}</span>`}function H(e){return`<span class="badge ${{SUPER_ADMIN:"bg-primary",ADMIN:"bg-info text-dark",EVALUADOR:"bg-warning text-dark"}[e]??"bg-secondary"}">${o(e)}</span>`}function I(e){return e?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function z(e,a={}){return e.length===0?`
      <tr>
        <td colspan="${a.showNotes?9:8}" class="text-center text-muted py-4">
          ${o(a.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `:e.map(t=>{let s=t.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>':t.rank===2?'<span class="badge bg-secondary">#2</span>':t.rank===3?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>':`<span class="fw-semibold text-muted">#${t.rank}</span>`,l=t.members.map(d=>`@${d.github}`).join(", "),r=a.showNotes?`<td class="small text-muted">${o(t.evaluatorNotes||"\u2014")}</td>`:"";return`
        <tr>
          <td class="text-center align-middle">${s}</td>
          <td class="align-middle">
            <div class="fw-bold">${o(t.projectName)}</div>
            <div class="small text-muted">Equipo: ${o(t.teamName)}</div>
            <div class="small text-secondary">${o(l)}</div>
          </td>
          <td class="align-middle">
            <a href="${o(t.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold" style="color: var(--uptpc-blue);">
              <i class="bi bi-github me-1"></i>UPTPC/${o(t.githubRepo)}
            </a>
            <div class="small text-muted">Sync: ${o(L(t.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${I(t.mainFrozen)}</td>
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
          ${r}
        </tr>
      `}).join("")}function j(e){let a=document.getElementById("uptpc-header");a&&(a.className="uptpc-header",a.innerHTML=`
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
          <a href="/lista.html" class="btn btn-sm btn-outline-secondary btn-shimmer">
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
    `)}var i={user:null,olympiads:[],selectedOlympiadId:null,teams:[],rubrics:[],users:[],pollTimer:null},x="__CUSTOM__",$={selectId:"new-oly-category-select",customInputId:"new-oly-category-custom"},R={selectId:"edit-oly-category-select",customInputId:"edit-oly-category-custom"},C={selectId:"dup-oly-category-select",customInputId:"dup-oly-category-custom"};function S(e){let a=n(e.selectId),t=n(e.customInputId);a.innerHTML=[...h.map(s=>`<option value="${o(s)}">${o(s)}</option>`),`<option value="${x}">Otra categor\xEDa (personalizada)...</option>`].join(""),a.addEventListener("change",()=>{let s=a.value===x;t.classList.toggle("d-none",!s),t.required=s,s&&t.focus()})}function k(e,a){let t=n(e.selectId),s=n(e.customInputId),l=a.trim()||y;h.includes(l)?(t.value=l,s.value="",s.classList.add("d-none"),s.required=!1):(t.value=x,s.value=l,s.classList.remove("d-none"),s.required=!0)}function O(e){let a=n(e.selectId);return a.value===x?n(e.customInputId).value.trim()||y:a.value||y}function w(){return i.olympiads.find(e=>e.id===i.selectedOlympiadId)}function Y(){i.pollTimer!==null&&(window.clearInterval(i.pollTimer),i.pollTimer=null)}function J(){Y(),!(!n("toggle-live-poll").checked||!i.user)&&(i.pollTimer=window.setInterval(()=>{document.visibilityState==="visible"&&i.user&&i.selectedOlympiadId&&m(!1)},1e4))}function Q(e){n("login-view").classList.add("d-none"),n("admin-workspace").classList.remove("d-none");let a=n("session-bar");a.classList.remove("d-none"),a.classList.add("d-flex"),n("session-user-label").textContent=`${e.displayName} (${e.username})`,n("session-role-badge").innerHTML=H(e.role);let t=b(e.role);n("nav-item-olympiads").classList.toggle("d-none",!t),n("create-olympiad-col").classList.toggle("d-none",!g(e.role)),n("edit-olympiad-col").className=g(e.role)?"col-lg-7":"col-12",n("super-admin-oly-fields").classList.toggle("d-none",!g(e.role)),n("rubrics-config-col").classList.toggle("d-none",!b(e.role)),n("team-eval-col").className=b(e.role)?"col-lg-7":"col-12",n("rubric-scores-form").classList.toggle("d-none",!b(e.role));let s=n("freeze-control-box");s.classList.toggle("d-none",!P(e.role)),s.classList.toggle("d-flex",P(e.role)),n("nav-item-users").classList.toggle("d-none",!A(e.role));let l=n("quick-oly-actions");l.classList.toggle("d-none",!g(e.role)),l.classList.toggle("d-flex",g(e.role))}function K(){let e=n("admin-olympiad-select"),a=n("admin-olympiad-badge"),t=n("admin-olympiad-category"),s=n("btn-quick-toggle-status"),l=n("btn-open-duplicate");if(i.olympiads.length===0){e.innerHTML='<option value="">Sin olimpiadas creadas</option>',a.innerHTML="",t.textContent="",s.disabled=!0,l.disabled=!0,n("edit-oly-template").value="";return}if(e.innerHTML=i.olympiads.map(d=>`<option value="${d.id}">${o(d.name)} \u2022 ${o(d.category)} (${o(d.status)})</option>`).join(""),!i.selectedOlympiadId||!i.olympiads.some(d=>d.id===i.selectedOlympiadId)){let d=i.olympiads.find(f=>f.status==="ACTIVE")??i.olympiads[0];i.selectedOlympiadId=d?.id??null}i.selectedOlympiadId&&(e.value=String(i.selectedOlympiadId));let r=w();s.disabled=!r,l.disabled=!r,r&&(a.innerHTML=B(r.status),t.innerHTML=`<span class="badge bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-tag-fill me-1"></i>${o(r.category)}</span> Topic: <code>${o(r.githubTopic)}</code>`,n("edit-oly-name").value=r.name,n("edit-oly-slug").value=r.slug,n("edit-oly-topic").value=r.githubTopic,n("edit-oly-status").value=r.status,k(R,r.category),n("edit-oly-template").value=r.readmeTemplate,r.status==="ACTIVE"?(s.className="btn btn-sm btn-outline-danger",s.innerHTML='<i class="bi bi-lock-fill me-1"></i>Cerrar Olimpiada'):(s.className="btn btn-sm btn-outline-success",s.innerHTML='<i class="bi bi-unlock-fill me-1"></i>Abrir Inscripciones'))}function F(){let e=i.teams.length,a=i.teams.reduce((r,d)=>r+d.activity.commits,0),t=i.teams.reduce((r,d)=>r+d.activity.branches,0),s=i.teams.reduce((r,d)=>r+d.activity.merges,0),l=i.teams.filter(r=>r.mainFrozen).length;n("monitor-kpis").innerHTML=`
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${e}</div>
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
        <div class="kpi-value">${t}</div>
        <div class="kpi-label">Ramas Creadas</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${s}</div>
        <div class="kpi-label">Fusiones (Merges)</div>
      </div>
    </div>
    <div class="col-12 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${l}</div>
        <div class="kpi-label">Ramas main Congeladas</div>
      </div>
    </div>
  `,n("monitor-teams-body").innerHTML=z(i.teams,{showNotes:!0}),n("monitor-last-update").textContent=`\xDAltima lectura en vivo desde Turso: ${L(new Date().toISOString())}`}function q(){let e=n("rubrics-list");if(i.rubrics.length===0){e.innerHTML='<li class="list-group-item text-muted">No hay criterios definidos a\xFAn para esta olimpiada.</li>';return}e.innerHTML=i.rubrics.map(a=>`
    <li class="list-group-item d-flex justify-content-between align-items-start gap-2 px-0">
      <div>
        <div class="fw-bold">${o(a.title)} <span class="badge bg-primary-subtle text-primary">${a.maxPoints} pts</span></div>
        <div class="text-muted">${o(a.description||"Sin descripci\xF3n")}</div>
      </div>
      <button type="button" class="btn btn-sm btn-outline-danger btn-del-rubric" data-id="${a.id}" title="Eliminar criterio">
        <i class="bi bi-trash"></i>
      </button>
    </li>`).join(""),e.querySelectorAll(".btn-del-rubric").forEach(a=>{a.addEventListener("click",async()=>{let t=Number(a.dataset.id);if(t)try{await u(`/rubrics/${t}`,{method:"DELETE"}),await m(!0),c("admin-alert","Criterio eliminado y puntajes recalculados.","success")}catch(s){c("admin-alert",s instanceof Error?s.message:"Error eliminando criterio.","danger")}})})}async function N(){let e=n("eval-team-select"),a=Number(e.value),t=i.teams.find(d=>d.id===a),s=n("eval-team-details");if(!t){s.textContent="No hay equipos inscritos en esta olimpiada.",n("rubric-score-inputs").innerHTML="",n("eval-bonus-score").value="0",n("eval-notes").value="";return}s.innerHTML=`
    <strong>${o(t.projectName)}</strong> (${o(t.teamName)}) \u2022
    <a href="${o(t.githubUrl)}" target="_blank" rel="noopener">UPTPC/${o(t.githubRepo)}</a> \u2022
    R\xFAbrica: <strong>${t.rubricScore.toFixed(2)}</strong> + Manual: <strong>${t.manualBonusScore.toFixed(2)}</strong> =
    <strong style="color: var(--uptpc-blue);">${t.totalScore.toFixed(2)} pts</strong>
  `,n("eval-bonus-score").value=String(t.manualBonusScore),n("eval-notes").value=t.evaluatorNotes;let l=n("freeze-status-label"),r=n("btn-toggle-freeze");if(l.innerHTML=I(t.mainFrozen),r.textContent=t.mainFrozen?"Descongelar main":"Congelar main",r.className=t.mainFrozen?"btn btn-sm btn-outline-success":"btn btn-sm btn-outline-danger",i.user&&b(i.user.role)){let d=await u(`/teams/${t.id}/scores`),f=new Map(d.scores.map(p=>[p.rubricId,p.score])),T=n("rubric-score-inputs");i.rubrics.length===0?T.innerHTML='<div class="small text-muted">Agrega criterios en la columna de R\xFAbrica para calificar.</div>':T.innerHTML=i.rubrics.map(p=>`
        <div class="d-flex justify-content-between align-items-center gap-2 border rounded p-2">
          <div class="small">
            <div class="fw-semibold">${o(p.title)}</div>
            <div class="text-muted">M\xE1ximo: ${p.maxPoints} pts</div>
          </div>
          <input type="number" class="form-control form-control-sm rubric-score-input" style="width: 110px;"
            data-rubric-id="${p.id}" min="0" max="${p.maxPoints}" step="0.5"
            value="${f.get(p.id)??0}">
        </div>`).join("")}}function G(){let e=n("eval-team-select"),a=e.value;e.innerHTML="";for(let t of i.teams){let s=document.createElement("option");s.value=String(t.id),s.textContent=`${t.teamName} \u2014 ${t.projectName}`,e.appendChild(s)}a&&i.teams.some(t=>String(t.id)===a)&&(e.value=a)}async function U(){if(!i.user||!A(i.user.role))return;let e=await u("/users");i.users=e.users;let a=n("users-table-body");a.innerHTML=i.users.map(t=>{let l=t.username==="CIENCIA_TECNOLOGIA"||t.role==="SUPER_ADMIN"?'<span class="small text-muted">Protegido</span>':`<button type="button" class="btn btn-sm ${t.isActive?"btn-outline-danger":"btn-outline-success"} btn-toggle-user"
              data-id="${t.id}" data-active="${t.isActive?"1":"0"}">
              ${t.isActive?"Desactivar":"Activar"}
           </button>`;return`
        <tr>
          <td class="fw-bold">${o(t.username)}</td>
          <td>${o(t.displayName)}</td>
          <td>${H(t.role)}</td>
          <td>${t.isActive?'<span class="badge bg-success">Activo</span>':'<span class="badge bg-secondary">Inactivo</span>'}</td>
          <td class="text-end">${l}</td>
        </tr>
      `}).join(""),a.querySelectorAll(".btn-toggle-user").forEach(t=>{t.addEventListener("click",async()=>{let s=t,l=Number(s.dataset.id),r=s.dataset.active==="1";try{await u(`/users/${l}`,{method:"PATCH",body:{isActive:!r}}),await U()}catch(d){c("admin-alert",d instanceof Error?d.message:"Error actualizando usuario.","danger")}})})}async function v(){let e=await u("/olympiads?scope=all");i.olympiads=e.olympiads,K()}async function m(e=!0){if(!i.selectedOlympiadId){i.teams=[],i.rubrics=[],F(),q(),G(),await N();return}let[a,t]=await Promise.all([u(`/teams?olympiadId=${i.selectedOlympiadId}`),u(`/rubrics?olympiadId=${i.selectedOlympiadId}`)]);i.teams=a.teams,i.rubrics=t.rubrics,F(),q(),e&&(G(),await N())}async function V(e){i.user=e,Q(e),await v(),await Promise.all([m(!0),U()]),J()}async function ee(){j("admin"),S($),S(R),S(C),n("login-form").addEventListener("submit",async e=>{e.preventDefault();let a=n("login-username").value.trim(),t=n("login-password").value;try{let s=await u("/auth/login",{method:"POST",body:{username:a,password:t}});await V(s.user),c("admin-alert",`Sesi\xF3n iniciada como ${s.user.displayName} (${s.user.role}).`,"success")}catch(s){c("admin-alert",s instanceof Error?s.message:"Error al iniciar sesi\xF3n.","danger")}}),n("btn-logout").addEventListener("click",async()=>{Y(),await u("/auth/logout",{method:"POST"}),i.user=null,n("admin-workspace").classList.add("d-none"),n("session-bar").classList.add("d-none"),n("login-view").classList.remove("d-none")}),n("admin-olympiad-select").addEventListener("change",e=>{i.selectedOlympiadId=Number(e.target.value)||null,K(),m(!0)}),n("toggle-live-poll").addEventListener("change",()=>J()),n("btn-refresh-now").addEventListener("click",()=>void m(!0)),n("btn-sync-github-now").addEventListener("click",async()=>{if(!i.selectedOlympiadId)return;let e=n("btn-sync-github-now");e.disabled=!0;try{let a=await u("/sync",{method:"POST",body:{olympiadId:i.selectedOlympiadId}});await m(!0),c("admin-alert",`GitHub sincronizado en Turso: ${a.syncedTeams} equipo(s), ${a.newLogs} nuevo(s) evento(s).`,a.errors.length>0?"warning":"success")}catch(a){c("admin-alert",a instanceof Error?a.message:"Error sincronizando GitHub.","danger")}finally{e.disabled=!1}}),n("create-olympiad-form").addEventListener("submit",async e=>{e.preventDefault();try{let a=await u("/olympiads",{method:"POST",body:{name:n("new-oly-name").value.trim(),slug:n("new-oly-slug").value.trim(),githubTopic:n("new-oly-topic").value.trim(),category:O($),status:n("new-oly-status").value}});n("create-olympiad-form").reset(),k($,y),i.selectedOlympiadId=a.olympiad.id,await v(),await m(!0),c("admin-alert",`Olimpiada "${a.olympiad.name}" creada correctamente.`,"success")}catch(a){c("admin-alert",a instanceof Error?a.message:"Error creando olimpiada.","danger")}}),n("btn-quick-toggle-status").addEventListener("click",async()=>{let e=w();if(!e||!i.user||!g(i.user.role))return;let a=e.status==="ACTIVE"?"CLOSED":"ACTIVE";try{await u(`/olympiads/${e.id}`,{method:"PATCH",body:{status:a}}),await v(),c("admin-alert",a==="ACTIVE"?`Olimpiada "${e.name}" ABIERTA para inscripciones.`:`Olimpiada "${e.name}" CERRADA (solo consulta de resultados).`,"success")}catch(t){c("admin-alert",t instanceof Error?t.message:"Error cambiando estado.","danger")}}),n("btn-open-duplicate").addEventListener("click",()=>{let e=w();if(!e)return;let a=_(e);n("dup-oly-name").value=a.name,n("dup-oly-slug").value=a.slug,n("dup-oly-topic").value=a.githubTopic,k(C,e.category),n("dup-oly-status").value="DRAFT",n("dup-copy-rubrics").checked=!0,n("dup-oly-template").value=e.readmeTemplate}),n("duplicate-olympiad-form").addEventListener("submit",async e=>{e.preventDefault();let a=w();if(a)try{let t=await u(`/olympiads/${a.id}/duplicate`,{method:"POST",body:{name:n("dup-oly-name").value.trim(),slug:n("dup-oly-slug").value.trim(),githubTopic:n("dup-oly-topic").value.trim(),category:O(C),status:n("dup-oly-status").value,copyRubrics:n("dup-copy-rubrics").checked,readmeTemplate:n("dup-oly-template").value}}),s=n("duplicate-olympiad-modal");window.bootstrap?.Modal?.getInstance(s)?.hide(),i.selectedOlympiadId=t.olympiad.id,await v(),await m(!0),c("admin-alert",`Edici\xF3n "${t.olympiad.name}" duplicada correctamente (${t.copiedRubricsCount} criterio(s) de r\xFAbrica copiados).`,"success")}catch(t){c("admin-alert",t instanceof Error?t.message:"Error duplicando olimpiada.","danger")}}),n("edit-olympiad-form").addEventListener("submit",async e=>{if(e.preventDefault(),!i.selectedOlympiadId||!i.user)return;let a={readmeTemplate:n("edit-oly-template").value};g(i.user.role)&&(a.name=n("edit-oly-name").value.trim(),a.slug=n("edit-oly-slug").value.trim(),a.githubTopic=n("edit-oly-topic").value.trim(),a.category=O(R),a.status=n("edit-oly-status").value);try{await u(`/olympiads/${i.selectedOlympiadId}`,{method:"PATCH",body:a}),await v(),c("admin-alert","Olimpiada y plantilla README.md actualizadas en Turso.","success")}catch(t){c("admin-alert",t instanceof Error?t.message:"Error guardando olimpiada.","danger")}}),n("btn-restore-template").addEventListener("click",async()=>{try{let e=await u("/olympiads/default-template");n("edit-oly-template").value=e.template,c("admin-alert","Borrador oficial cargado en el editor (recuerda presionar Guardar).","info")}catch(e){c("admin-alert",e instanceof Error?e.message:"Error cargando plantilla.","danger")}}),n("add-rubric-form").addEventListener("submit",async e=>{if(e.preventDefault(),!!i.selectedOlympiadId)try{await u("/rubrics",{method:"POST",body:{olympiadId:i.selectedOlympiadId,title:n("rubric-title").value.trim(),maxPoints:Number(n("rubric-max").value),description:n("rubric-desc").value.trim(),sortOrder:i.rubrics.length+1}}),n("add-rubric-form").reset(),await m(!0),c("admin-alert","Criterio de r\xFAbrica agregado.","success")}catch(a){c("admin-alert",a instanceof Error?a.message:"Error creando criterio.","danger")}}),n("eval-team-select").addEventListener("change",()=>void N()),n("rubric-scores-form").addEventListener("submit",async e=>{e.preventDefault();let a=Number(n("eval-team-select").value);if(!a)return;let t=[];document.querySelectorAll(".rubric-score-input").forEach(s=>{let l=s;t.push({rubricId:Number(l.dataset.rubricId),score:Number(l.value)})});try{await u(`/teams/${a}/rubric-scores`,{method:"PUT",body:{scores:t}}),await m(!0),c("admin-alert","Puntajes de r\xFAbrica guardados.","success")}catch(s){c("admin-alert",s instanceof Error?s.message:"Error guardando r\xFAbrica.","danger")}}),n("bonus-score-form").addEventListener("submit",async e=>{e.preventDefault();let a=Number(n("eval-team-select").value);if(a)try{await u(`/teams/${a}/bonus`,{method:"PATCH",body:{manualBonusScore:Number(n("eval-bonus-score").value),evaluatorNotes:n("eval-notes").value.trim()}}),await m(!0),c("admin-alert","Puntaje manual del evaluador actualizado.","success")}catch(t){c("admin-alert",t instanceof Error?t.message:"Error guardando puntaje manual.","danger")}}),n("btn-toggle-freeze").addEventListener("click",async()=>{let e=Number(n("eval-team-select").value),a=i.teams.find(t=>t.id===e);if(a)try{let t=await u(`/teams/${a.id}/freeze`,{method:"PATCH",body:{freeze:!a.mainFrozen}});await m(!0);let s=t.githubBranchProtection.warning?`Estado main actualizado. ${t.githubBranchProtection.warning}`:"Estado de rama main actualizado correctamente.";c("admin-alert",s,"info")}catch(t){c("admin-alert",t instanceof Error?t.message:"Error cambiando congelamiento.","danger")}}),n("create-user-form").addEventListener("submit",async e=>{e.preventDefault();try{await u("/users",{method:"POST",body:{username:n("new-user-username").value.trim(),displayName:n("new-user-display").value.trim(),role:n("new-user-role").value,password:n("new-user-password").value}}),n("create-user-form").reset(),await U(),c("admin-alert","Cuenta creada correctamente.","success")}catch(a){c("admin-alert",a instanceof Error?a.message:"Error creando cuenta.","danger")}});try{let e=await u("/auth/me");e.user&&await V(e.user)}catch{}}ee();
//# sourceMappingURL=admin.js.map
