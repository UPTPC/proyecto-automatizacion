var ie=Object.defineProperty;var re=(e,a,t)=>a in e?ie(e,a,{enumerable:!0,configurable:!0,writable:!0,value:t}):e[a]=t;var F=(e,a,t)=>re(e,typeof a!="symbol"?a+"":a,t);var x=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],L=x[0];function G(e){let a=l=>{let u=!1;return{next:l.replace(/\b(20\d{2})\b/g,y=>(u=!0,String(Number(y)+1))),bumped:u}},t=a(e.name),s=a(e.slug),r=a(e.githubTopic);return{name:t.bumped?t.next:`${e.name} (Nueva Edici\xF3n)`.slice(0,120),slug:s.bumped?I(s.next,40):I(`${e.slug}-edicion`,40),githubTopic:r.bumped?I(r.next,35):I(`${e.githubTopic}-nueva`,35)}}function I(e,a=48){return e.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").replace(/-{2,}/g,"-").slice(0,a).replace(/-+$/g,"")}function S(e){return e==="SUPER_ADMIN"}function f(e){return e==="SUPER_ADMIN"}function E(e){return e==="SUPER_ADMIN"||e==="ADMIN"}function k(e){return e==="SUPER_ADMIN"||e==="ADMIN"}function H(e){if(!e)return"Sin registro";let a=e.includes("T")?e:`${e.replace(" ","T")}Z`,t=new Date(a);return Number.isNaN(t.getTime())?e:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(t)}var oe="/olimpiadas/api",A=class extends Error{constructor(t,s){super(s);F(this,"status");this.status=t}};async function c(e,a={}){let t=await fetch(`${oe}${e}`,{method:a.method??"GET",credentials:"same-origin",headers:a.body!==void 0?{"Content-Type":"application/json"}:void 0,body:a.body!==void 0?JSON.stringify(a.body):void 0}),s;try{s=await t.json()}catch{throw new A(t.status,`Respuesta inv\xE1lida del servidor (HTTP ${t.status}).`)}if(!t.ok||!s.ok){let r=s.ok?`Error HTTP ${t.status}`:s.error;throw new A(t.status,r)}return s.data}function d(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function n(e){let a=document.getElementById(e);if(!a)throw new Error(`Elemento #${e} no encontrado en el DOM.`);return a}function C(e,a,t="info"){let s=document.getElementById(e);s&&(s.innerHTML=`
    <div class="alert alert-${t} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${d(a)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}var le={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function de(){let e=document.getElementById("uptpc-feedback-modal");return e||(e=document.createElement("div"),e.id="uptpc-feedback-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function V(e,a){let t=e.variant??"info";a&&C(a,e.message,t);let s=le[t],r=de(),l=n("uptpc-fb-header"),u=n("uptpc-fb-close-x"),v=n("uptpc-fb-title"),y=n("uptpc-fb-icon"),m=n("uptpc-fb-message"),p=n("uptpc-fb-details"),g=n("uptpc-fb-ok");l.className=`modal-header ${s.headerCls}`,l.style.background=t==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",u.className=t==="warning"?"btn-close":"btn-close btn-close-white",v.textContent=e.title??s.defaultTitle,y.className=`bi ${s.iconCls}`,m.textContent=e.message,g.className=`btn btn-sm px-4 ${s.btnCls}`,e.details&&e.details.length>0?(p.classList.remove("d-none"),p.innerHTML=e.details.map(q=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${d(q.label)}:</span>
             <span class="fw-semibold text-end">${d(q.value)}</span>
           </div>`).join("")):(p.classList.add("d-none"),p.innerHTML=""),window.bootstrap?.Modal?.getOrCreateInstance(r).show()}function Y(e){let t={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[e]??{cls:"text-bg-secondary",label:e};return`<span class="badge ${t.cls}">${d(t.label)}</span>`}function O(e){return`<span class="badge ${{SUPER_ADMIN:"bg-primary",ADMIN:"bg-info text-dark",EVALUADOR:"bg-warning text-dark"}[e]??"bg-secondary"}">${d(e)}</span>`}function $(e){return e?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function J(e=document){e.querySelectorAll("[data-toggle-password]").forEach(a=>{a.dataset.pwBound!=="1"&&(a.dataset.pwBound="1",a.addEventListener("click",()=>{let t=a.dataset.togglePassword;if(!t)return;let s=document.getElementById(t);if(!s)return;let r=s.type==="text";s.type=r?"password":"text";let l=a.querySelector("i");l&&(l.className=r?"bi bi-eye":"bi bi-eye-slash"),a.setAttribute("aria-label",r?"Mostrar contrase\xF1a":"Ocultar contrase\xF1a")}))})}function K(e,a={}){return e.length===0?`
      <tr>
        <td colspan="${a.showNotes?9:8}" class="text-center text-muted py-4">
          ${d(a.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `:e.map(t=>{let s=t.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>':t.rank===2?'<span class="badge bg-secondary">#2</span>':t.rank===3?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>':`<span class="fw-semibold text-muted">#${t.rank}</span>`,r=t.members.map(u=>`@${u.github}`).join(", "),l=a.showNotes?`<td class="small text-muted">${d(t.evaluatorNotes||"\u2014")}</td>`:"";return`
        <tr>
          <td class="text-center align-middle">${s}</td>
          <td class="align-middle">
            <div class="fw-bold">${d(t.projectName)}</div>
            <div class="small text-muted">Equipo: ${d(t.teamName)}</div>
            <div class="small text-secondary">${d(r)}</div>
          </td>
          <td class="align-middle">
            <a href="${d(t.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold" style="color: var(--uptpc-blue);">
              <i class="bi bi-github me-1"></i>UPTPC/${d(t.githubRepo)}
            </a>
            <div class="small text-muted">Sync: ${d(H(t.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${$(t.mainFrozen)}</td>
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
      `}).join("")}function X(e){let a=document.getElementById("uptpc-header");a&&(a.className="uptpc-header",a.innerHTML=`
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
    `)}var i={user:null,olympiads:[],selectedOlympiadId:null,teams:[],rubrics:[],users:[],pollTimer:null},P="__CUSTOM__",N={selectId:"new-oly-category-select",customInputId:"new-oly-category-custom"},B={selectId:"edit-oly-category-select",customInputId:"edit-oly-category-custom"},R={selectId:"dup-oly-category-select",customInputId:"dup-oly-category-custom"};function o(e,a="info",t,s){V({title:t,message:e,variant:a,details:s},"admin-alert")}function M(e){let a=n(e);window.bootstrap?.Modal?.getOrCreateInstance(a).hide()}function te(e){let a=n(e);window.bootstrap?.Modal?.getOrCreateInstance(a).show()}function z(){n("tab-btn-olympiads").click(),window.setTimeout(()=>{let a=document.getElementById("new-oly-name");a?.focus(),a?.scrollIntoView({behavior:"smooth",block:"center"})},150)}function D(e){let a=n(e.selectId),t=n(e.customInputId);a.innerHTML=[...x.map(s=>`<option value="${d(s)}">${d(s)}</option>`),`<option value="${P}">Otra categor\xEDa (personalizada)...</option>`].join(""),a.addEventListener("change",()=>{let s=a.value===P;t.classList.toggle("d-none",!s),t.required=s,s&&t.focus()})}function _(e,a){let t=n(e.selectId),s=n(e.customInputId),r=a.trim()||L;x.includes(r)?(t.value=r,s.value="",s.classList.add("d-none"),s.required=!1):(t.value=P,s.value=r,s.classList.remove("d-none"),s.required=!0)}function U(e){let a=n(e.selectId);return a.value===P?n(e.customInputId).value.trim()||L:a.value||L}function h(){return i.olympiads.find(e=>e.id===i.selectedOlympiadId)}function ae(){i.pollTimer!==null&&(window.clearInterval(i.pollTimer),i.pollTimer=null)}function ne(){ae(),!(!n("toggle-live-poll").checked||!i.user)&&(i.pollTimer=window.setInterval(()=>{document.visibilityState==="visible"&&i.user&&i.selectedOlympiadId&&b(!1)},1e4))}function ce(e){n("login-view").classList.add("d-none"),n("admin-workspace").classList.remove("d-none");let a=n("session-bar");a.classList.remove("d-none"),a.classList.add("d-flex"),n("session-user-label").textContent=`${e.displayName} (${e.username})`,n("session-role-badge").innerHTML=O(e.role);let t=f(e.role),s=E(e.role);n("nav-item-olympiads").classList.toggle("d-none",!s),n("create-olympiad-col").classList.toggle("d-none",!t),n("edit-olympiad-col").className=t?"col-lg-7":"col-12",n("super-admin-oly-fields").classList.toggle("d-none",!t),n("btn-delete-olympiad").classList.toggle("d-none",!t),n("rubrics-config-col").classList.toggle("d-none",!E(e.role)),n("team-eval-col").className=E(e.role)?"col-lg-7":"col-12",n("rubric-scores-form").classList.toggle("d-none",!E(e.role));let r=n("super-admin-team-crud");r.classList.toggle("d-none",!t),r.classList.toggle("d-flex",t);let l=n("freeze-control-box");l.classList.toggle("d-none",!k(e.role)),l.classList.toggle("d-flex",k(e.role)),n("nav-item-users").classList.toggle("d-none",!S(e.role));let u=n("quick-oly-actions");u.classList.toggle("d-none",!t),u.classList.toggle("d-flex",t)}function se(){let e=n("admin-olympiad-select"),a=n("admin-olympiad-badge"),t=n("admin-olympiad-category"),s=n("btn-quick-toggle-status"),r=n("btn-open-duplicate"),l=n("btn-delete-olympiad"),u=n("empty-olympiads-cta"),y=!!(i.user&&f(i.user.role))&&i.olympiads.length===0;if(u.classList.toggle("d-none",!y),u.classList.toggle("d-flex",y),i.olympiads.length===0){e.innerHTML='<option value="">Sin olimpiadas creadas</option>',a.innerHTML="",t.textContent="",s.disabled=!0,r.disabled=!0,l.disabled=!0,n("edit-oly-template").value="";return}if(e.innerHTML=i.olympiads.map(p=>`<option value="${p.id}">${d(p.name)} \u2022 ${d(p.category)} (${d(p.status)})</option>`).join(""),!i.selectedOlympiadId||!i.olympiads.some(p=>p.id===i.selectedOlympiadId)){let p=i.olympiads.find(g=>g.status==="ACTIVE")??i.olympiads[0];i.selectedOlympiadId=p?.id??null}i.selectedOlympiadId&&(e.value=String(i.selectedOlympiadId));let m=h();s.disabled=!m,r.disabled=!m,l.disabled=!m,m&&(a.innerHTML=Y(m.status),t.innerHTML=`<span class="badge bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-tag-fill me-1"></i>${d(m.category)}</span> <span class="badge bg-light text-dark border ms-1">M\xE1x. ${m.maxMembers} integrantes</span> Topic: <code>${d(m.githubTopic)}</code>`,n("edit-oly-name").value=m.name,n("edit-oly-slug").value=m.slug,n("edit-oly-topic").value=m.githubTopic,n("edit-oly-status").value=m.status,n("edit-oly-max-members").value=String(m.maxMembers),_(B,m.category),n("edit-oly-template").value=m.readmeTemplate,m.status==="ACTIVE"?(s.className="btn btn-sm btn-outline-danger",s.innerHTML='<i class="bi bi-lock-fill me-1"></i>Cerrar Olimpiada'):(s.className="btn btn-sm btn-outline-success",s.innerHTML='<i class="bi bi-unlock-fill me-1"></i>Abrir Inscripciones'))}function Z(){let e=i.teams.length,a=i.teams.reduce((l,u)=>l+u.activity.commits,0),t=i.teams.reduce((l,u)=>l+u.activity.branches,0),s=i.teams.reduce((l,u)=>l+u.activity.merges,0),r=i.teams.filter(l=>l.mainFrozen).length;n("monitor-kpis").innerHTML=`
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
        <div class="kpi-value">${r}</div>
        <div class="kpi-label">Ramas main Congeladas</div>
      </div>
    </div>
  `,n("monitor-teams-body").innerHTML=K(i.teams,{showNotes:!0}),n("monitor-last-update").textContent=`\xDAltima lectura en vivo desde Turso: ${H(new Date().toISOString())}`}function W(){let e=n("rubrics-list");if(i.rubrics.length===0){e.innerHTML='<li class="list-group-item text-muted">No hay criterios definidos a\xFAn para esta olimpiada.</li>';return}e.innerHTML=i.rubrics.map(a=>`
    <li class="list-group-item d-flex justify-content-between align-items-start gap-2 px-0">
      <div>
        <div class="fw-bold">${d(a.title)} <span class="badge bg-primary-subtle text-primary">${a.maxPoints} pts</span></div>
        <div class="text-muted">${d(a.description||"Sin descripci\xF3n")}</div>
      </div>
      <div class="d-flex gap-1">
        <button type="button" class="btn btn-sm btn-outline-primary btn-edit-rubric" data-id="${a.id}" title="Editar criterio">
          <i class="bi bi-pencil"></i>
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger btn-del-rubric" data-id="${a.id}" title="Eliminar criterio">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    </li>`).join(""),e.querySelectorAll(".btn-edit-rubric").forEach(a=>{a.addEventListener("click",()=>{let t=Number(a.dataset.id),s=i.rubrics.find(r=>r.id===t);s&&(n("edit-rubric-id").value=String(s.id),n("edit-rubric-title").value=s.title,n("edit-rubric-max").value=String(s.maxPoints),n("edit-rubric-desc").value=s.description,te("edit-rubric-modal"))})}),e.querySelectorAll(".btn-del-rubric").forEach(a=>{a.addEventListener("click",async()=>{let t=Number(a.dataset.id);if(t)try{await c(`/rubrics/${t}`,{method:"DELETE"}),await b(!0),o("Criterio eliminado y puntajes recalculados en Turso.","success","R\xFAbrica Actualizada")}catch(s){o(s instanceof Error?s.message:"Error eliminando criterio.","danger")}})})}async function j(){let e=n("eval-team-select"),a=Number(e.value),t=i.teams.find(y=>y.id===a),s=n("eval-team-details"),r=n("btn-open-edit-team"),l=n("btn-delete-team");if(r.disabled=!t,l.disabled=!t,!t){s.textContent="No hay equipos inscritos en esta olimpiada.",n("rubric-score-inputs").innerHTML="",n("eval-bonus-score").value="0",n("eval-notes").value="";return}s.innerHTML=`
    <strong>${d(t.projectName)}</strong> (${d(t.teamName)}) \u2022
    <a href="${d(t.githubUrl)}" target="_blank" rel="noopener">UPTPC/${d(t.githubRepo)}</a> \u2022
    R\xFAbrica: <strong>${t.rubricScore.toFixed(2)}</strong> + Manual: <strong>${t.manualBonusScore.toFixed(2)}</strong> =
    <strong style="color: var(--uptpc-blue);">${t.totalScore.toFixed(2)} pts</strong>
  `,n("eval-bonus-score").value=String(t.manualBonusScore),n("eval-notes").value=t.evaluatorNotes;let u=n("freeze-status-label"),v=n("btn-toggle-freeze");if(u.innerHTML=$(t.mainFrozen),v.textContent=t.mainFrozen?"Descongelar main":"Congelar main",v.className=t.mainFrozen?"btn btn-sm btn-outline-success":"btn btn-sm btn-outline-danger",i.user&&E(i.user.role)){let y=await c(`/teams/${t.id}/scores`),m=new Map(y.scores.map(g=>[g.rubricId,g.score])),p=n("rubric-score-inputs");i.rubrics.length===0?p.innerHTML='<div class="small text-muted">Agrega criterios en la columna de R\xFAbrica para calificar.</div>':p.innerHTML=i.rubrics.map(g=>`
        <div class="d-flex justify-content-between align-items-center gap-2 border rounded p-2">
          <div class="small">
            <div class="fw-semibold">${d(g.title)}</div>
            <div class="text-muted">M\xE1ximo: ${g.maxPoints} pts</div>
          </div>
          <input type="number" class="form-control form-control-sm rubric-score-input" style="width: 110px;"
            data-rubric-id="${g.id}" min="0" max="${g.maxPoints}" step="0.5"
            value="${m.get(g.id)??0}">
        </div>`).join("")}}function Q(){let e=n("eval-team-select"),a=e.value;e.innerHTML="";for(let t of i.teams){let s=document.createElement("option");s.value=String(t.id),s.textContent=`${t.teamName} \u2014 ${t.projectName}`,e.appendChild(s)}a&&i.teams.some(t=>String(t.id)===a)&&(e.value=a)}async function w(){if(!i.user||!S(i.user.role))return;let e=await c("/users");i.users=e.users;let a=n("users-table-body");a.innerHTML=i.users.map(t=>{let r=t.username==="CIENCIA_TECNOLOGIA"||t.role==="SUPER_ADMIN"?`<button type="button" class="btn btn-sm btn-outline-uptpc" data-bs-toggle="modal" data-bs-target="#change-password-modal">
             <i class="bi bi-key me-1"></i>Cambiar mi clave
           </button>`:`<div class="d-inline-flex gap-1">
             <button type="button" class="btn btn-sm btn-outline-primary btn-edit-user" data-id="${t.id}" title="Editar / Cambiar clave">
               <i class="bi bi-pencil"></i>
             </button>
             <button type="button" class="btn btn-sm ${t.isActive?"btn-outline-warning":"btn-outline-success"} btn-toggle-user"
               data-id="${t.id}" data-active="${t.isActive?"1":"0"}" title="${t.isActive?"Desactivar":"Activar"}">
               <i class="bi ${t.isActive?"bi-pause-circle":"bi-play-circle"}"></i>
             </button>
             <button type="button" class="btn btn-sm btn-outline-danger btn-delete-user" data-id="${t.id}" title="Eliminar cuenta">
               <i class="bi bi-trash"></i>
             </button>
           </div>`;return`
        <tr>
          <td class="fw-bold">${d(t.username)}</td>
          <td>${d(t.displayName)}</td>
          <td>${O(t.role)}</td>
          <td>${t.isActive?'<span class="badge bg-success">Activo</span>':'<span class="badge bg-secondary">Inactivo</span>'}</td>
          <td class="text-end">${r}</td>
        </tr>
      `}).join(""),a.querySelectorAll(".btn-edit-user").forEach(t=>{t.addEventListener("click",()=>{let s=Number(t.dataset.id),r=i.users.find(l=>l.id===s);r&&(n("edit-user-id").value=String(r.id),n("edit-user-username").value=r.username,n("edit-user-display").value=r.displayName,n("edit-user-role").value=r.role==="ADMIN"?"ADMIN":"EVALUADOR",n("edit-user-password").value="",n("edit-user-active").checked=r.isActive,te("edit-user-modal"))})}),a.querySelectorAll(".btn-toggle-user").forEach(t=>{t.addEventListener("click",async()=>{let s=t,r=Number(s.dataset.id),l=s.dataset.active==="1";try{await c(`/users/${r}`,{method:"PATCH",body:{isActive:!l}}),await w(),o(l?"Cuenta desactivada en Turso.":"Cuenta activada en Turso.","success","Estado de Cuenta")}catch(u){o(u instanceof Error?u.message:"Error actualizando usuario.","danger")}})}),a.querySelectorAll(".btn-delete-user").forEach(t=>{t.addEventListener("click",async()=>{let s=Number(t.dataset.id),r=i.users.find(l=>l.id===s);if(!(!r||!window.confirm(`\xBFEliminar definitivamente la cuenta "${r.username}"?`)))try{await c(`/users/${s}`,{method:"DELETE"}),await w(),o(`Cuenta "${r.username}" eliminada de Turso.`,"success","Usuario Eliminado")}catch(l){o(l instanceof Error?l.message:"Error eliminando cuenta.","danger")}})})}async function T(){let e=await c("/olympiads?scope=all");i.olympiads=e.olympiads,se()}async function b(e=!0){if(!i.selectedOlympiadId){i.teams=[],i.rubrics=[],Z(),W(),Q(),await j();return}let[a,t]=await Promise.all([c(`/teams?olympiadId=${i.selectedOlympiadId}`),c(`/rubrics?olympiadId=${i.selectedOlympiadId}`)]);i.teams=a.teams,i.rubrics=t.rubrics,Z(),W(),e&&(Q(),await j())}async function ee(e){i.user=e,ce(e),await T(),await Promise.all([b(!0),w()]),ne(),f(e.role)&&i.olympiads.length===0&&z()}async function ue(){X("admin"),J(),D(N),D(B),D(R),n("btn-jump-create-olympiad").addEventListener("click",()=>z()),n("btn-empty-create-oly").addEventListener("click",()=>z()),n("login-form").addEventListener("submit",async e=>{e.preventDefault();let a=n("login-username").value.trim(),t=n("login-password").value;try{let s=await c("/auth/login",{method:"POST",body:{username:a,password:t}});await ee(s.user),C("admin-alert",`Sesi\xF3n iniciada como ${s.user.displayName} (${s.user.role}).`,"success")}catch(s){o(s instanceof Error?s.message:"Error al iniciar sesi\xF3n.","danger","Error de Autenticaci\xF3n")}}),n("btn-logout").addEventListener("click",async()=>{ae(),await c("/auth/logout",{method:"POST"}),i.user=null,n("admin-workspace").classList.add("d-none"),n("session-bar").classList.add("d-none"),n("login-view").classList.remove("d-none")}),n("change-password-form").addEventListener("submit",async e=>{e.preventDefault();let a=n("my-current-password").value,t=n("my-new-password").value,s=n("my-confirm-password").value;if(t!==s){o("La confirmaci\xF3n no coincide con la nueva contrase\xF1a.","warning","Validaci\xF3n");return}try{await c("/auth/password",{method:"PATCH",body:{currentPassword:a,newPassword:t}}),n("change-password-form").reset(),M("change-password-modal"),o("Tu contrase\xF1a ha sido actualizada correctamente en Turso.","success","Contrase\xF1a Actualizada")}catch(r){o(r instanceof Error?r.message:"Error cambiando contrase\xF1a.","danger")}}),n("admin-olympiad-select").addEventListener("change",e=>{i.selectedOlympiadId=Number(e.target.value)||null,se(),b(!0)}),n("toggle-live-poll").addEventListener("change",()=>ne()),n("btn-refresh-now").addEventListener("click",()=>void b(!0)),n("btn-sync-github-now").addEventListener("click",async()=>{if(!i.selectedOlympiadId)return;let e=n("btn-sync-github-now");e.disabled=!0;try{let a=await c("/sync",{method:"POST",body:{olympiadId:i.selectedOlympiadId}});await b(!0),o(`GitHub sincronizado en Turso: ${a.syncedTeams} equipo(s), ${a.newLogs} nuevo(s) evento(s).`,a.errors.length>0?"warning":"success","Sincronizaci\xF3n GitHub \u2192 Turso",[{label:"Equipos sincronizados",value:String(a.syncedTeams)},{label:"Nuevos eventos",value:String(a.newLogs)},{label:"Errores",value:String(a.errors.length)}])}catch(a){o(a instanceof Error?a.message:"Error sincronizando GitHub.","danger")}finally{e.disabled=!1}}),n("create-olympiad-form").addEventListener("submit",async e=>{e.preventDefault();try{let a=await c("/olympiads",{method:"POST",body:{name:n("new-oly-name").value.trim(),slug:n("new-oly-slug").value.trim(),githubTopic:n("new-oly-topic").value.trim(),category:U(N),maxMembers:Number(n("new-oly-max-members").value),status:n("new-oly-status").value}});n("create-olympiad-form").reset(),n("new-oly-max-members").value="4",_(N,L),i.selectedOlympiadId=a.olympiad.id,await T(),await b(!0),o(`Olimpiada "${a.olympiad.name}" creada correctamente en Turso.`,"success","Olimpiada Creada",[{label:"Nombre",value:a.olympiad.name},{label:"Categor\xEDa",value:a.olympiad.category},{label:"M\xE1x. integrantes",value:String(a.olympiad.maxMembers)},{label:"Estado",value:a.olympiad.status}])}catch(a){o(a instanceof Error?a.message:"Error creando olimpiada.","danger")}}),n("btn-quick-toggle-status").addEventListener("click",async()=>{let e=h();if(!e||!i.user||!f(i.user.role))return;let a=e.status==="ACTIVE"?"CLOSED":"ACTIVE";try{await c(`/olympiads/${e.id}`,{method:"PATCH",body:{status:a}}),await T(),o(a==="ACTIVE"?`Olimpiada "${e.name}" ABIERTA para inscripciones.`:`Olimpiada "${e.name}" CERRADA (solo consulta de resultados).`,"success","Estado Actualizado")}catch(t){o(t instanceof Error?t.message:"Error cambiando estado.","danger")}}),n("btn-open-duplicate").addEventListener("click",()=>{let e=h();if(!e)return;let a=G(e);n("dup-oly-name").value=a.name,n("dup-oly-slug").value=a.slug,n("dup-oly-topic").value=a.githubTopic,n("dup-oly-max-members").value=String(e.maxMembers),_(R,e.category),n("dup-oly-status").value="DRAFT",n("dup-copy-rubrics").checked=!0,n("dup-oly-template").value=e.readmeTemplate}),n("duplicate-olympiad-form").addEventListener("submit",async e=>{e.preventDefault();let a=h();if(a)try{let t=await c(`/olympiads/${a.id}/duplicate`,{method:"POST",body:{name:n("dup-oly-name").value.trim(),slug:n("dup-oly-slug").value.trim(),githubTopic:n("dup-oly-topic").value.trim(),category:U(R),maxMembers:Number(n("dup-oly-max-members").value),status:n("dup-oly-status").value,copyRubrics:n("dup-copy-rubrics").checked,readmeTemplate:n("dup-oly-template").value}});M("duplicate-olympiad-modal"),i.selectedOlympiadId=t.olympiad.id,await T(),await b(!0),o(`Edici\xF3n "${t.olympiad.name}" duplicada correctamente en Turso.`,"success","Edici\xF3n Duplicada",[{label:"Nueva edici\xF3n",value:t.olympiad.name},{label:"Categor\xEDa",value:t.olympiad.category},{label:"M\xE1x. integrantes",value:String(t.olympiad.maxMembers)},{label:"R\xFAbricas copiadas",value:String(t.copiedRubricsCount)}])}catch(t){o(t instanceof Error?t.message:"Error duplicando olimpiada.","danger")}}),n("edit-olympiad-form").addEventListener("submit",async e=>{if(e.preventDefault(),!i.selectedOlympiadId||!i.user)return;let a={readmeTemplate:n("edit-oly-template").value};f(i.user.role)&&(a.name=n("edit-oly-name").value.trim(),a.slug=n("edit-oly-slug").value.trim(),a.githubTopic=n("edit-oly-topic").value.trim(),a.category=U(B),a.maxMembers=Number(n("edit-oly-max-members").value),a.status=n("edit-oly-status").value);try{let t=await c(`/olympiads/${i.selectedOlympiadId}`,{method:"PATCH",body:a});await T(),o("Olimpiada y plantilla README.md actualizadas en Turso.","success","Cambios Guardados en Turso",[{label:"Olimpiada",value:t.olympiad.name},{label:"Categor\xEDa",value:t.olympiad.category},{label:"M\xE1x. integrantes",value:String(t.olympiad.maxMembers)},{label:"Estado",value:t.olympiad.status},{label:"Plantilla README.md",value:`${t.olympiad.readmeTemplate.length} caracteres`}])}catch(t){o(t instanceof Error?t.message:"Error guardando olimpiada.","danger","Error al Guardar en Turso")}}),n("btn-delete-olympiad").addEventListener("click",async()=>{let e=h();if(!(!e||!window.confirm(`\xBFEliminar la olimpiada "${e.name}" y todos sus equipos/r\xFAbricas en Turso?`)))try{await c(`/olympiads/${e.id}`,{method:"DELETE"}),i.selectedOlympiadId=null,await T(),await b(!0),o(`Olimpiada "${e.name}" eliminada de Turso.`,"success","Olimpiada Eliminada")}catch(a){o(a instanceof Error?a.message:"Error eliminando olimpiada.","danger")}}),n("btn-restore-template").addEventListener("click",async()=>{try{let e=await c("/olympiads/default-template");n("edit-oly-template").value=e.template,C("admin-alert","Borrador oficial cargado en el editor (recuerda presionar Guardar).","info")}catch(e){o(e instanceof Error?e.message:"Error cargando plantilla.","danger")}}),n("add-rubric-form").addEventListener("submit",async e=>{if(e.preventDefault(),!!i.selectedOlympiadId)try{await c("/rubrics",{method:"POST",body:{olympiadId:i.selectedOlympiadId,title:n("rubric-title").value.trim(),maxPoints:Number(n("rubric-max").value),description:n("rubric-desc").value.trim(),sortOrder:i.rubrics.length+1}}),n("add-rubric-form").reset(),await b(!0),o("Criterio de r\xFAbrica agregado correctamente en Turso.","success","R\xFAbrica Actualizada")}catch(a){o(a instanceof Error?a.message:"Error creando criterio.","danger")}}),n("edit-rubric-form").addEventListener("submit",async e=>{e.preventDefault();let a=Number(n("edit-rubric-id").value);if(a)try{await c(`/rubrics/${a}`,{method:"PATCH",body:{title:n("edit-rubric-title").value.trim(),maxPoints:Number(n("edit-rubric-max").value),description:n("edit-rubric-desc").value.trim()}}),M("edit-rubric-modal"),await b(!0),o("Criterio de r\xFAbrica actualizado en Turso.","success","R\xFAbrica Actualizada")}catch(t){o(t instanceof Error?t.message:"Error actualizando criterio.","danger")}}),n("eval-team-select").addEventListener("change",()=>void j()),n("btn-open-edit-team").addEventListener("click",()=>{let e=Number(n("eval-team-select").value),a=i.teams.find(t=>t.id===e);a&&(n("edit-team-project").value=a.projectName,n("edit-team-name").value=a.teamName,n("edit-team-desc").value=a.description,n("edit-team-members").value=a.members.map(t=>`${t.name} | @${t.github}`).join(`
`))}),n("edit-team-form").addEventListener("submit",async e=>{e.preventDefault();let a=Number(n("eval-team-select").value);if(!a)return;let s=n("edit-team-members").value.split(`
`).map(r=>r.trim()).filter(Boolean).map(r=>{let[l,u]=r.split("|");return{name:(l||"").trim(),github:(u||"").trim().replace(/^@+/,"")}});try{await c(`/teams/${a}`,{method:"PATCH",body:{projectName:n("edit-team-project").value.trim(),teamName:n("edit-team-name").value.trim(),description:n("edit-team-desc").value.trim(),...s.length>0?{members:s}:{}}}),M("edit-team-modal"),await b(!0),o("Datos del equipo actualizados en Turso.","success","Equipo Actualizado")}catch(r){o(r instanceof Error?r.message:"Error actualizando equipo.","danger")}}),n("btn-delete-team").addEventListener("click",async()=>{let e=Number(n("eval-team-select").value),a=i.teams.find(t=>t.id===e);if(!(!a||!window.confirm(`\xBFEliminar el equipo "${a.teamName}" de Turso?`)))try{await c(`/teams/${a.id}`,{method:"DELETE"}),await b(!0),o(`Equipo "${a.teamName}" eliminado de Turso.`,"success","Equipo Eliminado")}catch(t){o(t instanceof Error?t.message:"Error eliminando equipo.","danger")}}),n("rubric-scores-form").addEventListener("submit",async e=>{e.preventDefault();let a=Number(n("eval-team-select").value);if(!a)return;let t=[];document.querySelectorAll(".rubric-score-input").forEach(s=>{let r=s;t.push({rubricId:Number(r.dataset.rubricId),score:Number(r.value)})});try{await c(`/teams/${a}/rubric-scores`,{method:"PUT",body:{scores:t}}),await b(!0),o("Puntajes de r\xFAbrica guardados en Turso.","success","Evaluaci\xF3n Guardada")}catch(s){o(s instanceof Error?s.message:"Error guardando r\xFAbrica.","danger")}}),n("bonus-score-form").addEventListener("submit",async e=>{e.preventDefault();let a=Number(n("eval-team-select").value);if(a)try{await c(`/teams/${a}/bonus`,{method:"PATCH",body:{manualBonusScore:Number(n("eval-bonus-score").value),evaluatorNotes:n("eval-notes").value.trim()}}),await b(!0),o("Puntaje manual del evaluador actualizado en Turso.","success","Puntaje Guardado")}catch(t){o(t instanceof Error?t.message:"Error guardando puntaje manual.","danger")}}),n("btn-toggle-freeze").addEventListener("click",async()=>{let e=Number(n("eval-team-select").value),a=i.teams.find(t=>t.id===e);if(a)try{let t=await c(`/teams/${a.id}/freeze`,{method:"PATCH",body:{freeze:!a.mainFrozen}});await b(!0);let s=t.githubBranchProtection.warning?`Estado main actualizado. ${t.githubBranchProtection.warning}`:"Estado de rama main actualizado correctamente.";o(s,t.githubBranchProtection.warning?"warning":"success","Control de Rama main")}catch(t){o(t instanceof Error?t.message:"Error cambiando congelamiento.","danger")}}),n("create-user-form").addEventListener("submit",async e=>{e.preventDefault();try{await c("/users",{method:"POST",body:{username:n("new-user-username").value.trim(),displayName:n("new-user-display").value.trim(),role:n("new-user-role").value,password:n("new-user-password").value}}),n("create-user-form").reset(),await w(),o("Cuenta creada correctamente en Turso.","success","Usuario Creado")}catch(a){o(a instanceof Error?a.message:"Error creando cuenta.","danger")}}),n("edit-user-form").addEventListener("submit",async e=>{e.preventDefault();let a=Number(n("edit-user-id").value);if(!a)return;let t={displayName:n("edit-user-display").value.trim(),role:n("edit-user-role").value,isActive:n("edit-user-active").checked},s=n("edit-user-password").value.trim();s&&(t.password=s);try{await c(`/users/${a}`,{method:"PATCH",body:t}),M("edit-user-modal"),await w(),o("Cuenta actualizada correctamente en Turso.","success","Usuario Actualizado")}catch(r){o(r instanceof Error?r.message:"Error actualizando cuenta.","danger")}});try{let e=await c("/auth/me");e.user&&await ee(e.user)}catch{}}ue();
//# sourceMappingURL=admin.js.map
