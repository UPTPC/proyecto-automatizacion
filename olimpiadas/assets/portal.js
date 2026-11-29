var K=Object.defineProperty;var Q=(e,i,t)=>i in e?K(e,i,{enumerable:!0,configurable:!0,writable:!0,value:t}):e[i]=t;var F=(e,i,t)=>Q(e,typeof i!="symbol"?i+"":i,t);var ee=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],ue=ee[0];function h(e){if(!e)return"Sin registro";let i=e.includes("T")?e:`${e.replace(" ","T")}Z`,t=new Date(i);return Number.isNaN(t.getTime())?e:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(t)}var te="/olimpiadas/api",T=class extends Error{constructor(t,a){super(a);F(this,"status");this.status=t}};async function v(e,i={}){let t=await fetch(`${te}${e}`,{method:i.method??"GET",credentials:"same-origin",headers:i.body!==void 0?{"Content-Type":"application/json"}:void 0,body:i.body!==void 0?JSON.stringify(i.body):void 0}),a;try{a=await t.json()}catch{throw new T(t.status,`Respuesta inv\xE1lida del servidor (HTTP ${t.status}).`)}if(!t.ok||!a.ok){let c=a.ok?`Error HTTP ${t.status}`:a.error;throw new T(t.status,c)}return a.data}function r(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function n(e){let i=document.getElementById(e);if(!i)throw new Error(`Elemento #${e} no encontrado en el DOM.`);return i}function g(e,i,t="info"){let a=document.getElementById(e);a&&(a.innerHTML=`
    <div class="alert alert-${t} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${r(i)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}var ae={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function se(){let e=document.getElementById("uptpc-feedback-modal");return e||(e=document.createElement("div"),e.id="uptpc-feedback-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function w(e,i){let t=e.variant??"info";i&&g(i,e.message,t);let a=ae[t],c=se(),o=n("uptpc-fb-header"),l=n("uptpc-fb-close-x"),d=n("uptpc-fb-title"),p=n("uptpc-fb-icon"),m=n("uptpc-fb-message"),u=n("uptpc-fb-details"),b=n("uptpc-fb-ok");o.className=`modal-header ${a.headerCls}`,o.style.background=t==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",l.className=t==="warning"?"btn-close":"btn-close btn-close-white",d.textContent=e.title??a.defaultTitle,p.className=`bi ${a.iconCls}`,m.textContent=e.message,b.className=`btn btn-sm px-4 ${a.btnCls}`,e.details&&e.details.length>0?(u.classList.remove("d-none"),u.innerHTML=e.details.map(f=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${r(f.label)}:</span>
             <span class="fw-semibold text-end">${r(f.value)}</span>
           </div>`).join("")):(u.classList.add("d-none"),u.innerHTML=""),window.bootstrap?.Modal?.getOrCreateInstance(c).show()}function ie(){let e=document.getElementById("uptpc-image-modal");if(e)return e;e=document.createElement("div"),e.id="uptpc-image-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e);let i=n("uptpc-img-modal-zoom-btn"),t=n("uptpc-img-modal-img");return i.addEventListener("click",()=>{t.dataset.zoomMode==="full"?(t.dataset.zoomMode="fit",t.style.maxWidth="100%",t.style.maxHeight="76vh",i.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)'):(t.dataset.zoomMode="full",t.style.maxWidth="none",t.style.maxHeight="none",i.innerHTML='<i class="bi bi-fullscreen-exit me-1"></i>Ajustar a pantalla')}),e}function j(e){let i=ie(),t=n("uptpc-img-modal-title"),a=n("uptpc-img-modal-meta"),c=n("uptpc-img-modal-body"),o=n("uptpc-img-modal-img"),l=n("uptpc-img-modal-zoom-btn");t.textContent=e.title||"Imagen del Evento",a.textContent=e.subtitle||"",o.dataset.zoomMode="fit",o.style.width="auto",o.style.height="auto",o.style.maxWidth="100%",o.style.maxHeight="76vh",l.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)',c.scrollTop=0,c.scrollLeft=0;let d=()=>{if(o.naturalWidth>0&&o.naturalHeight>0){let m=`${o.naturalWidth} \xD7 ${o.naturalHeight} px`;a.textContent=e.subtitle?`${e.subtitle} \u2022 ${m}`:m}};o.onload=d,o.alt=e.title||"Imagen del evento",o.src=e.imageUrl,d(),window.bootstrap?.Modal?.getOrCreateInstance(i).show()}function z(e){let t={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[e]??{cls:"text-bg-secondary",label:e};return`<span class="badge ${t.cls}">${r(t.label)}</span>`}function q(e,i){if(e==="BRANCH")return i==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-trash me-1"></i>RAMA ELIMINADA</span>':i==="UPDATED"?'<span class="badge bg-indigo-subtle text-primary border border-primary-subtle" style="background-color:#EEF2FF;"><i class="bi bi-arrow-up-circle me-1"></i>RAMA ACTUALIZADA</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-diagram-2 me-1"></i>RAMA CREADA</span>';let a={COMMIT:{cls:"bg-primary-subtle text-primary border border-primary-subtle",icon:"bi-git",label:"COMMIT"},MERGE:{cls:"bg-success-subtle text-success border border-success-subtle",icon:"bi-sign-merge-left",label:"MERGE"}}[e]??{cls:"bg-secondary",icon:"bi-circle",label:e};return`<span class="badge ${a.cls}"><i class="bi ${a.icon} me-1"></i>${r(a.label)}</span>`}function G(e){return e?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function L(e,i={}){return e.length===0?`
      <tr>
        <td colspan="${i.showNotes?9:8}" class="text-center text-muted py-4">
          ${r(i.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `:e.map(t=>{let a=t.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>':t.rank===2?'<span class="badge bg-secondary">#2</span>':t.rank===3?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>':`<span class="fw-semibold text-muted">#${t.rank}</span>`,c=t.members.map(l=>`@${l.github}`).join(", "),o=i.showNotes?`<td class="small text-muted">${r(t.evaluatorNotes||"\u2014")}</td>`:"";return`
        <tr>
          <td class="text-center align-middle">${a}</td>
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
          <td class="align-middle">${G(t.mainFrozen)}</td>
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
      `}).join("")}function V(e){let i=document.getElementById("uptpc-header");i&&(i.className="uptpc-header",i.innerHTML=`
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
    `)}var s={olympiads:[],selectedOlympiadId:null,teams:[],oauthEnabled:!1,participant:null,myTeams:[],activeMyTeamId:null,lastProgress:null,timelineTypeFilter:"ALL",timelineUserFilter:""};function C(){return s.olympiads.find(e=>e.id===s.selectedOlympiadId)}function $(){return s.myTeams.filter(e=>e.olympiadId===s.selectedOlympiadId)}function S(){return C()?.maxMembers??4}function re(){let e=s.participant!==null;n("participant-login-gate").classList.toggle("d-none",e),n("portal-workspace").classList.toggle("d-none",!e),n("hero-olympiad-selector").classList.toggle("d-none",!e),n("oauth-unconfigured-hint").classList.toggle("d-none",e||s.oauthEnabled)}function le(){if(!s.participant)return;let e=document.querySelector(".member-row");if(!e)return;let i=e.querySelector(".member-name"),t=e.querySelector(".member-github");i&&!i.value.trim()&&(i.value=s.participant.displayName||s.participant.githubUsername),t&&!t.value.trim()&&(t.value=s.participant.githubUsername)}function oe(){let e=S(),i=n("members-container");n("members-heading").textContent=`Integrantes del Equipo (m\xE1ximo ${e})`;let t=Array.from(i.querySelectorAll(".member-row"));for(;t.length>e;)t.pop()?.remove();t.length===0&&x(),le(),A()}function x(e="",i=""){let t=S(),a=n("members-container"),c=a.querySelectorAll(".member-row").length;if(c>=t)return;let o=c+1,l=document.createElement("div");l.className="row g-2 align-items-center member-row",l.innerHTML=`
    <div class="col-md-5">
      <input type="text" class="form-control form-control-sm member-name" placeholder="Nombre del integrante ${o}" value="${r(e)}" maxlength="80">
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
  `,l.querySelector(".btn-remove-member")?.addEventListener("click",()=>{l.remove(),A()}),a.appendChild(l),A()}function A(){let e=S(),t=n("members-container").querySelectorAll(".member-row").length,a=n("btn-add-member");a.disabled=t>=e}function I(){let e=n("olympiad-select"),i=n("olympiad-status-badge"),t=n("olympiad-meta"),a=n("btn-register-submit"),c=n("no-active-banner"),o=n("tab-btn-register-li"),l=n("olympiad-event-showcase"),d=s.olympiads.some(m=>m.status==="ACTIVE");if(c.classList.toggle("d-none",d),c.classList.toggle("d-flex",!d),o.classList.toggle("d-none",!d),s.olympiads.length===0){e.innerHTML='<option value="">No hay olimpiadas registradas a\xFAn</option>',i.innerHTML="",t.textContent="A\xFAn no existen ediciones activas ni resultados de olimpiadas anteriores.",l.classList.add("d-none"),a.disabled=!0,n("tab-btn-leaderboard").click();return}if(e.innerHTML=s.olympiads.map(m=>`<option value="${m.id}">${r(m.name)} \u2022 ${r(m.category)} (${r(m.status)})</option>`).join(""),!s.selectedOlympiadId||!s.olympiads.some(m=>m.id===s.selectedOlympiadId)){let m=s.myTeams.find(b=>s.olympiads.some(y=>y.id===b.olympiadId&&y.status==="ACTIVE")),u=(m?s.olympiads.find(b=>b.id===m.olympiadId):void 0)??s.olympiads.find(b=>b.status==="ACTIVE")??s.olympiads[0];s.selectedOlympiadId=u?.id??null}s.selectedOlympiadId&&(e.value=String(s.selectedOlympiadId));let p=C();if(p){i.innerHTML=z(p.status),t.innerHTML=`
      <span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">
        <i class="bi bi-tag-fill me-1"></i>${r(p.category)}
      </span>
      <span class="badge bg-light text-dark border me-1">M\xE1x. ${p.maxMembers} integrantes</span>
      Topic: <code>${r(p.githubTopic)}</code>
    `;let m=!!(p.description&&p.description.trim()),u=!!(p.imageUrl&&p.imageUrl.trim());if(l.classList.toggle("d-none",!m&&!u),m||u){let b=n("olympiad-event-image-col"),y=n("olympiad-event-info-col"),f=n("olympiad-event-image"),N=n("olympiad-event-image-trigger"),B=n("olympiad-event-image-zoom-btn"),Z=n("olympiad-event-title"),J=n("olympiad-event-category-badge"),O=n("olympiad-event-description");if(Z.textContent=p.name,J.innerHTML=`<i class="bi bi-tag-fill me-1"></i>${r(p.category)}`,O.textContent=m?p.description:"Sin descripci\xF3n adicional registrada para este evento.",O.classList.toggle("fst-italic",!m),u&&p.imageUrl){let D=p.imageUrl;f.src=D,f.alt=`Imagen oficial de ${p.name}`,b.classList.remove("d-none"),y.className="col-md-8 col-lg-9";let _=()=>{j({title:p.name,imageUrl:D,subtitle:p.category})};N.onclick=_,B.onclick=_}else f.removeAttribute("src"),N.onclick=null,B.onclick=null,b.classList.add("d-none"),y.className="col-12"}a.disabled=p.status!=="ACTIVE",oe()}d||n("tab-btn-leaderboard").click()}function X(){let e=$(),i=n("progress-team-filter"),t=n("progress-my-team-label"),a=n("progress-no-team-banner"),c=n("progress-my-team-detail");if(e.length===0){s.activeMyTeamId=null,i.innerHTML="",i.classList.add("d-none"),t.textContent="No perteneces a ning\xFAn equipo registrado en esta olimpiada.",a.classList.remove("d-none"),c.classList.add("d-none");return}a.classList.add("d-none"),c.classList.remove("d-none"),(!s.activeMyTeamId||!e.some(l=>l.id===s.activeMyTeamId))&&(s.activeMyTeamId=e[0].id),i.innerHTML=e.map(l=>`<option value="${l.id}">${r(l.teamName)} \u2014 ${r(l.projectName)}</option>`).join(""),i.value=String(s.activeMyTeamId),i.classList.toggle("d-none",e.length<=1);let o=e.find(l=>l.id===s.activeMyTeamId)??e[0];t.innerHTML=`Equipo: <strong>${r(o.teamName)}</strong> (${r(o.projectName)}) \u2022 <a href="${r(o.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">UPTPC/${r(o.githubRepo)}</a>`}async function P(e,i,t=!1){s.selectedOlympiadId!==e&&s.olympiads.some(a=>a.id===e)&&(s.selectedOlympiadId=e,I(),await M()),s.activeMyTeamId=i,s.timelineUserFilter="",t&&(await v("/sync",{method:"POST",body:{olympiadId:e,teamId:i}}),await U(),await M()),X(),n("tab-btn-progress").click(),await R()}function H(){if(re(),!s.participant)return;let e=n("participant-avatar");s.participant.avatarUrl?(e.src=s.participant.avatarUrl,e.classList.remove("d-none")):e.classList.add("d-none"),n("participant-identity").textContent=`${s.participant.displayName} (@${s.participant.githubUsername})`,n("participant-auth-mode").textContent=s.participant.authMode==="github_oauth"?"Conectado con GitHub \u2022 Acceso habilitado a inscripci\xF3n, l\xEDnea de tiempo y clasificaci\xF3n":"Sesi\xF3n verificada \u2022 Acceso habilitado a avances de tu repositorio";let i=n("my-teams-list");if(s.myTeams.length===0){i.innerHTML=`
      <div class="col-12 small text-muted">
        Tu usuario <code>@${r(s.participant.githubUsername)}</code> a\xFAn no pertenece a un equipo inscrito. Completa el formulario de <strong>Registrar Equipo</strong> abajo para crear tu repositorio en <code>UPTPC/</code>.
      </div>`;return}i.innerHTML=s.myTeams.map(t=>`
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
    </div>`).join(""),i.querySelectorAll(".btn-view-my-progress").forEach(t=>{t.addEventListener("click",()=>{let a=t,c=Number(a.dataset.olympiadId),o=Number(a.dataset.teamId);c&&o&&P(c,o,!1)})})}async function U(){let e=await v("/my-teams");s.participant=e.participant,s.myTeams=e.teams,H()}async function W(){let e=await v("/auth/github/status");s.oauthEnabled=e.oauthEnabled,s.participant=e.participant,s.participant?await U():H()}async function M(){if(!s.selectedOlympiadId){s.teams=[],n("leaderboard-body").innerHTML=L([]);return}let e=await v(`/teams?olympiadId=${s.selectedOlympiadId}`);s.teams=e.teams,n("leaderboard-body").innerHTML=L(s.teams)}function Y(){let e=n("progress-timeline-container"),i=s.lastProgress;if(!i){e.innerHTML="";return}let t=i.logs.filter(a=>!(s.timelineTypeFilter!=="ALL"&&a.activityType!==s.timelineTypeFilter||s.timelineUserFilter&&a.githubUsername.toLowerCase()!==s.timelineUserFilter.toLowerCase()));if(t.length===0){e.innerHTML=`
      <div class="alert alert-light border small text-muted mb-0">
        No hay eventos registrados para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para actualizar commits, merges y ramas de tu equipo.
      </div>`;return}e.innerHTML=t.map(a=>{let c="timeline-dot--commit",o="bi-git";return a.activityType==="MERGE"?(c="timeline-dot--merge",o="bi-sign-merge-left-fill"):a.activityType==="BRANCH"&&(a.eventSubtype==="DELETED"?(c="timeline-dot--deleted",o="bi-trash-fill"):a.eventSubtype==="UPDATED"?(c="timeline-dot--updated",o="bi-arrow-up-circle-fill"):(c="timeline-dot--created",o="bi-diagram-2-fill")),`
        <div class="timeline-item">
          <div class="timeline-dot ${c}">
            <i class="bi ${o}"></i>
          </div>
          <div class="timeline-card">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
              <div class="d-flex flex-wrap align-items-center gap-2">
                ${q(a.activityType,a.eventSubtype)}
                <span class="fw-bold small" style="color: var(--uptpc-blue);">@${r(a.githubUsername)}</span>
                <code class="small">${r(a.refName)}</code>
              </div>
              <span class="small text-muted">${r(h(a.recordedAt))}</span>
            </div>
            <div class="small text-dark fw-medium">${r(a.summary)}</div>
          </div>
        </div>`}).join("")}function ce(e){let i=n("progress-all-teams-summary-body");if(e.length===0){i.innerHTML=`
      <tr>
        <td colspan="6" class="text-center text-muted py-3">
          A\xFAn no hay grupos registrados en esta olimpiada.
        </td>
      </tr>`;return}let t=new Set(s.myTeams.map(a=>a.id));i.innerHTML=e.map(a=>{let c=t.has(a.teamId),o=c?'<span class="badge bg-primary ms-1">Tu equipo</span>':"";return`
        <tr class="${c?"table-primary bg-opacity-10":""}">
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
        </tr>`}).join("")}function k(e,i){if(s.lastProgress=e,ce(e.teamSummaries),!i)return;let t=e.totals;n("progress-kpis").innerHTML=`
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
  `;let a=n("progress-members-cards");n("btn-clear-user-filter").classList.toggle("d-none",!s.timelineUserFilter),e.userSummaries.length===0?a.innerHTML=`
      <div class="col-12">
        <div class="alert alert-light border small text-muted mb-0">
          Sin aportes registrados todav\xEDa. Haz clic en <strong>Sincronizar desde GitHub</strong> para traer commits y ramas de tu equipo.
        </div>
      </div>`:(a.innerHTML=e.userSummaries.map(l=>`
          <div class="col-md-6 col-lg-4">
            <div class="member-contrib-card ${s.timelineUserFilter.toLowerCase()===l.githubUsername.toLowerCase()?"active":""}" data-username="${r(l.githubUsername)}" title="Haz clic para ver la l\xEDnea de tiempo individual de @${r(l.githubUsername)}">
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
              <div class="small text-secondary mt-1">\xDAltima: ${r(h(l.lastActivityAt))}</div>
            </div>
          </div>`).join(""),a.querySelectorAll(".member-contrib-card").forEach(l=>{l.addEventListener("click",()=>{let d=l.dataset.username||"";s.timelineUserFilter=s.timelineUserFilter.toLowerCase()===d.toLowerCase()?"":d,k(e,!0)})}));let o=n("progress-branches-cards");e.branchInsights.length===0?o.innerHTML='<div class="col-12 small text-muted">Sin ramas sincronizadas todav\xEDa.</div>':o.innerHTML=e.branchInsights.map(l=>{let d=l.status==="DELETED"?"branch-card branch-deleted":l.isMostActive?"branch-card branch-top":"branch-card",p=l.status==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Eliminada</span>':l.status==="UPDATED"?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">Actualizada</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">Creada / Activa</span>',m=l.isMostActive?'<span class="badge bg-warning text-dark ms-1">\u2B50 M\xE1s activa</span>':"";return`
          <div class="col-md-6 col-lg-4">
            <div class="${d}">
              <div class="d-flex justify-content-between align-items-center gap-1 mb-1">
                <code class="fw-bold text-dark">${r(l.refName)}</code>
                <div>${p}${m}</div>
              </div>
              <div class="small text-muted mb-1">
                <strong>${l.commits}</strong> commits \u2022 <strong>${l.merges}</strong> merges \u2022 <strong>${l.updates}</strong> actualizaciones
              </div>
              <div class="small text-secondary">
                \xDAltimo por <strong>@${r(l.lastAuthor)}</strong> \u2022 ${r(h(l.lastActivityAt))}
              </div>
            </div>
          </div>`}).join(""),Y()}async function R(){if(!s.selectedOlympiadId)return;X();let e=s.activeMyTeamId,i=new URLSearchParams({olympiadId:String(s.selectedOlympiadId)});e&&i.set("teamId",String(e));let t=await v(`/progress?${i.toString()}`);k(t,!!e)}async function de(e){if(e.preventDefault(),!s.selectedOlympiadId){g("portal-alert","Debes seleccionar una olimpiada activa.","warning");return}let i=n("reg-project-name").value.trim(),t=n("reg-team-name").value.trim(),a=n("reg-description").value.trim(),c=[];document.querySelectorAll(".member-row").forEach(d=>{let p=d.querySelector(".member-name").value.trim(),m=d.querySelector(".member-github").value.trim().replace(/^@+/,"");p&&m&&c.push({name:p,github:m})});let o=n("btn-register-submit"),l=n("register-loading");o.disabled=!0,l.classList.remove("d-none");try{let d=await v("/teams/register",{method:"POST",body:{olympiadId:s.selectedOlympiadId,projectName:i,teamName:t,description:a,members:c}}),p=d.collaborators.map(u=>{let b=u.status==="invited"||u.status==="already_collaborator"?"bg-success":"bg-warning text-dark",y=u.status==="invited"?"Invitaci\xF3n enviada":u.status==="already_collaborator"?"Colaborador activo":u.detail||u.status;return`<li><code>@${r(u.username)}</code> \u2014 <span class="badge ${b}">${r(y)}</span></li>`}).join(""),m=n("register-result");m.classList.remove("d-none"),m.innerHTML=`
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
        <ul class="small mb-3">${p}</ul>
        <div class="code-snippet mb-0">git clone ${r(d.team.githubUrl)}.git
cd ${r(d.team.githubRepo)}
git checkout -b avance
git push -u origin avance</div>
      </div>
    `,n("team-register-form").reset(),s.activeMyTeamId=d.team.id,await W(),await E(),w({title:"\xA1Equipo Registrado en UPTPC!",message:`Repositorio creado y vinculado a tu sesi\xF3n de GitHub. Ya puedes ver la l\xEDnea de tiempo y avances de "${d.team.teamName}".`,variant:"success",details:[{label:"Proyecto",value:d.team.projectName},{label:"Equipo",value:d.team.teamName},{label:"Repositorio",value:`UPTPC/${d.team.githubRepo}`}]},"portal-alert")}catch(d){w({title:"No se pudo registrar el equipo",message:d instanceof Error?d.message:"Error registrando equipo.",variant:"danger"},"portal-alert")}finally{o.disabled=C()?.status!=="ACTIVE",l.classList.add("d-none")}}async function E(){await M(),await R()}async function me(){V("portal"),x(),x(),n("btn-add-member").addEventListener("click",()=>x()),n("team-register-form").addEventListener("submit",t=>void de(t)),n("olympiad-select").addEventListener("change",t=>{let a=Number(t.target.value);s.selectedOlympiadId=a||null,s.activeMyTeamId=null,s.timelineUserFilter="",I(),E()}),n("progress-team-filter").addEventListener("change",t=>{s.activeMyTeamId=Number(t.target.value)||null,s.timelineUserFilter="",R()}),n("btn-clear-user-filter").addEventListener("click",()=>{s.timelineUserFilter="",s.lastProgress&&k(s.lastProgress,!!s.activeMyTeamId)}),document.querySelectorAll(".timeline-type-btn").forEach(t=>{t.addEventListener("click",()=>{document.querySelectorAll(".timeline-type-btn").forEach(a=>a.classList.remove("active")),t.classList.add("active"),s.timelineTypeFilter=t.dataset.type||"ALL",Y()})}),n("btn-participant-logout").addEventListener("click",async()=>{await v("/auth/github/logout",{method:"POST"}),s.participant=null,s.myTeams=[],s.activeMyTeamId=null,H()}),n("btn-sync-my-teams").addEventListener("click",async()=>{let a=$()[0]??s.myTeams[0];if(!a)return;let c=n("btn-sync-my-teams");c.disabled=!0;try{await P(a.olympiadId,a.id,!0),g("portal-alert","Commits, merges y ramas sincronizados desde GitHub hacia Turso.","success")}catch(o){g("portal-alert",o instanceof Error?o.message:"Error sincronizando avances.","danger")}finally{c.disabled=!1}}),n("btn-refresh-leaderboard").addEventListener("click",()=>void M()),n("btn-sync-progress").addEventListener("click",async()=>{if(!s.selectedOlympiadId)return;let t=n("btn-sync-progress");t.disabled=!0;try{let a=await v("/sync",{method:"POST",body:{olympiadId:s.selectedOlympiadId}});await E(),s.participant&&await U(),g("portal-alert",`Sincronizaci\xF3n completada: ${a.syncedTeams} equipo(s), ${a.newLogs} nuevo(s) evento(s) guardados en Turso.`,a.errors.length>0?"warning":"success")}catch(a){g("portal-alert",a instanceof Error?a.message:"Error sincronizando GitHub.","danger")}finally{t.disabled=!1}});let i=new URLSearchParams(window.location.search).get("oauth");i==="unconfigured"?g("portal-alert","Falta configurar GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET en Vercel para el inicio de sesi\xF3n OAuth con GitHub.","warning"):i==="error"&&g("portal-alert","No se pudo completar el inicio de sesi\xF3n con GitHub. Intenta nuevamente.","danger");try{if(await W(),!s.participant)return;let t=await v("/olympiads");if(s.olympiads=t.olympiads,I(),i==="ok"&&s.myTeams.length>0){let a=$()[0]??s.myTeams[0];await P(a.olympiadId,a.id,!0),g("portal-alert",`\xA1Bienvenido @${s.participant.githubUsername}! Mostrando la l\xEDnea de tiempo y avances de "${a.teamName}".`,"success")}else await E()}catch(t){g("portal-alert",t instanceof Error?t.message:"No se pudieron cargar las olimpiadas.","danger")}}me();
//# sourceMappingURL=portal.js.map
