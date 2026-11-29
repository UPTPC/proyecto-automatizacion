var ue=Object.defineProperty;var pe=(n,a,e)=>a in n?ue(n,a,{enumerable:!0,configurable:!0,writable:!0,value:e}):n[a]=e;var J=(n,a,e)=>pe(n,typeof a!="symbol"?a+"":a,e);var C=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],I=C[0];function K(n){let a=r=>{let d=!1;return{next:r.replace(/\b(20\d{2})\b/g,b=>(d=!0,String(Number(b)+1))),bumped:d}},e=a(n.name),i=a(n.slug),s=a(n.githubTopic);return{name:e.bumped?e.next:`${n.name} (Nueva Edici\xF3n)`.slice(0,120),slug:i.bumped?A(i.next,40):A(`${n.slug}-edicion`,40),githubTopic:s.bumped?A(s.next,35):A(`${n.githubTopic}-nueva`,35)}}function A(n,a=48){return n.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").replace(/-{2,}/g,"-").slice(0,a).replace(/-+$/g,"")}function S(n){return n==="SUPER_ADMIN"}function f(n){return n==="SUPER_ADMIN"}function M(n){return n==="SUPER_ADMIN"||n==="ADMIN"}function k(n){return n==="SUPER_ADMIN"||n==="ADMIN"}function P(n){if(!n)return"Sin registro";let a=n.includes("T")?n:`${n.replace(" ","T")}Z`,e=new Date(a);return Number.isNaN(e.getTime())?n:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(e)}function D(n,a){let e=Math.max(1,Math.min(20,Math.trunc(a)||4)),i=n.replace(/\r\n/g,`
`),s=Array.from({length:e},(g,b)=>`- {{INTEGRANTE_${b+1}}}`).join(`
`),r="(?:^[ \\t]*[-*][ \\t]*\\{\\{\\s*INTEGRANTE_\\d+\\s*\\}\\}[ \\t]*(?:\\n|$))+";if(new RegExp(r,"m").test(i))return i.replace(new RegExp(r,"gm"),`${s}
`);let d=/^(#[ \t]*Integrantes[^\n]*\n)/im;return d.test(i)?i.replace(d,`$1${s}
`):i}var be=`# Nombre del Proyecto
{{NOMBRE_PROYECTO}}

# Nombre del Equipo
{{NOMBRE_EQUIPO}}

# Integrantes
- {{INTEGRANTE_1}}
- {{INTEGRANTE_2}}
- {{INTEGRANTE_3}}
- {{INTEGRANTE_4}}

# Descripci\xF3n del Proyecto
{{DESCRIPCION_PROYECTO}}

# Despliegue
- **Repositorio oficial:** {{REPO_URL}}
- **Olimpiada:** {{NOMBRE_OLIMPIADA}}
- **Rama de despliegue en tiempo real:** \`produccion\`
- **URL de despliegue en vivo:** *(Colocar aqu\xED el enlace del despliegue cuando est\xE9 disponible)*

# Tecnologia Utilizada
- *(Indicar lenguajes, frameworks, bases de datos y herramientas utilizadas por el equipo)*

---

## Reglas Oficiales de Participaci\xF3n y Evaluaci\xF3n

### 1. Licencia de Software Libre
Todo el c\xF3digo fuente, documentaci\xF3n y entregables de este repositorio deben publicarse y mantenerse bajo la **Licencia P\xFAblica General de GNU v3.0 (GNU GPL v3.0)**.

### 2. Propiedad Intelectual de Terceros
Se sugiere y advierte estrictamente **no utilizar audios, m\xFAsicas, im\xE1genes, tipograf\xEDas ni videos que violen derechos de propiedad intelectual de terceros**. El uso de recursos sin licencia o con derechos de autor restringidos puede ser **causal directa de descalificaci\xF3n** de la competencia. Utiliza \xFAnicamente recursos propios, libres de regal\xEDas o con licencias compatibles verificables.

### 3. Criterios de Evaluaci\xF3n del Desarrollo
Durante la competencia se evaluar\xE1 de forma continua:
- **Historial y calidad de los commits** (mensajes claros, progresi\xF3n real del trabajo y participaci\xF3n de los integrantes).
- **Organizaci\xF3n de las ramas** y flujo de integraci\xF3n.
- **Limpieza, orden y documentaci\xF3n** del c\xF3digo en producci\xF3n.

### 4. Estructura y Uso Obligatorio de Ramas
- **\`main\` (Rama de Evaluaci\xF3n):** **Siempre se eval\xFAa \xFAnicamente lo entregado en la rama \`main\`.** Aseg\xFArate de fusionar (\`merge\`) aqu\xED la versi\xF3n estable y funcional antes del cierre de la competencia.
- **\`avance\` (Opcional):** Pueden utilizar de forma opcional una rama llamada \`avance\` para integrar y probar adelantos del equipo antes de pasarlos a \`main\`.
- **\`produccion\` (Despliegues en tiempo real):** Para realizar despliegues en tiempo real (Vercel, GitHub Pages u otro entorno), deben utilizar una rama llamada \`produccion\`.

---

## Gu\xEDa R\xE1pida de Trabajo con Git (HTTPS)

1. **Aceptar la invitaci\xF3n:** Antes de hacer \`push\`, acepta la invitaci\xF3n al repositorio en {{REPO_URL}}/invitations.
2. **Clonar el repositorio:**
   \`\`\`bash
   git clone {{REPO_URL}}.git
   cd {{REPO_SLUG}}
   \`\`\`
   *(Al hacer \`push\` por HTTPS, utiliza tu usuario de GitHub y tu Personal Access Token o el gestor de credenciales de tu editor).*
3. **Crear ramas de trabajo / \`avance\` / \`produccion\`:**
   \`\`\`bash
   git checkout -b avance
   git push -u origin avance
   \`\`\`
4. **Guardar avances y actualizar cambios del equipo:**
   \`\`\`bash
   git pull origin main
   git add .
   git commit -m "Descripci\xF3n clara del avance"
   git push
   \`\`\`
5. **Entregar en \`main\`:**
   \`\`\`bash
   git checkout main
   git pull origin main
   git merge avance
   git push origin main
   \`\`\`
`;function Z(n,a){let i=(n.trim()?n:be).replace(/\r\n/g,`
`),s=4;for(let l of i.matchAll(/\{\{\s*INTEGRANTE_(\d+)\s*\}\}/g)){let m=Number(l[1]);Number.isFinite(m)&&m>s&&(s=m)}let r=Math.max(s,a.members.length),d=[];for(let l=1;l<=r;l++){let m=new RegExp(`\\{\\{\\s*INTEGRANTE_${l}\\s*\\}\\}`,"g"),y=new RegExp(`^[ \\t]*[-*][ \\t]*\\{\\{\\s*INTEGRANTE_${l}\\s*\\}\\}[ \\t]*(?:\\n|$)`,"gm"),T=a.members[l-1];if(T){let w=`${T.name} (@${T.github})`;m.test(i)?i=i.replace(m,w):d.push(`- ${w}`)}else m.test(i)&&(i=i.replace(y,""),i=i.replace(m,""))}if(d.length>0){let l=d.join(`
`);/#[ \t]*Integrantes/i.test(i)?i=i.replace(/^(#[ \t]*Integrantes[^\n]*\n(?:[ \t]*[-*][^\n]*\n)*)/im,`$1${l}
`):i.includes("# Descripci\xF3n del Proyecto")?i=i.replace("# Descripci\xF3n del Proyecto",`${l}

# Descripci\xF3n del Proyecto`):i+=`
${l}`}let g=a.members.map(l=>`- ${l.name} (@${l.github})`).join(`
`);i=i.replace(/\{\{\s*INTEGRANTES\s*\}\}/g,g);let b=[[/\{\{\s*NOMBRE_PROYECTO\s*\}\}/g,a.projectName],[/\{\{\s*NOMBRE_EQUIPO\s*\}\}/g,a.teamName],[/\{\{\s*DESCRIPCION_PROYECTO\s*\}\}/g,a.description||"Proyecto participante en las Olimpiadas de Programaci\xF3n UPTPC."],[/\{\{\s*REPO_URL\s*\}\}/g,a.repoUrl],[/\{\{\s*REPO_SLUG\s*\}\}/g,a.repoSlug],[/\{\{\s*NOMBRE_OLIMPIADA\s*\}\}/g,a.olympiadName]];for(let[l,m]of b)i=i.replace(l,()=>m);return`${i.replace(/\n{3,}/g,`

`).trim()}
`}var ge="/olimpiadas/api",$=class extends Error{constructor(e,i){super(i);J(this,"status");this.status=e}};async function p(n,a={}){let e=await fetch(`${ge}${n}`,{method:a.method??"GET",credentials:"same-origin",headers:a.body!==void 0?{"Content-Type":"application/json"}:void 0,body:a.body!==void 0?JSON.stringify(a.body):void 0}),i;try{i=await e.json()}catch{throw new $(e.status,`Respuesta inv\xE1lida del servidor (HTTP ${e.status}).`)}if(!e.ok||!i.ok){let s=i.ok?`Error HTTP ${e.status}`:i.error;throw new $(e.status,s)}return i.data}function u(n){return String(n??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function t(n){let a=document.getElementById(n);if(!a)throw new Error(`Elemento #${n} no encontrado en el DOM.`);return a}function R(n,a,e="info"){let i=document.getElementById(n);i&&(i.innerHTML=`
    <div class="alert alert-${e} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${u(a)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}var ye={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function ve(){let n=document.getElementById("uptpc-feedback-modal");return n||(n=document.createElement("div"),n.id="uptpc-feedback-modal",n.className="modal fade",n.tabIndex=-1,n.setAttribute("aria-hidden","true"),n.innerHTML=`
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
  `,document.body.appendChild(n),n)}function Q(n,a){let e=n.variant??"info";a&&R(a,n.message,e);let i=ye[e],s=ve(),r=t("uptpc-fb-header"),d=t("uptpc-fb-close-x"),g=t("uptpc-fb-title"),b=t("uptpc-fb-icon"),l=t("uptpc-fb-message"),m=t("uptpc-fb-details"),y=t("uptpc-fb-ok");r.className=`modal-header ${i.headerCls}`,r.style.background=e==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",d.className=e==="warning"?"btn-close":"btn-close btn-close-white",g.textContent=n.title??i.defaultTitle,b.className=`bi ${i.iconCls}`,l.textContent=n.message,y.className=`btn btn-sm px-4 ${i.btnCls}`,n.details&&n.details.length>0?(m.classList.remove("d-none"),m.innerHTML=n.details.map(w=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${u(w.label)}:</span>
             <span class="fw-semibold text-end">${u(w.value)}</span>
           </div>`).join("")):(m.classList.add("d-none"),m.innerHTML=""),window.bootstrap?.Modal?.getOrCreateInstance(s).show()}function Ee(){let n=document.getElementById("uptpc-image-modal");if(n)return n;n=document.createElement("div"),n.id="uptpc-image-modal",n.className="modal fade",n.tabIndex=-1,n.setAttribute("aria-hidden","true"),n.innerHTML=`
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
  `,document.body.appendChild(n);let a=t("uptpc-img-modal-zoom-btn"),e=t("uptpc-img-modal-img");return a.addEventListener("click",()=>{e.dataset.zoomMode==="full"?(e.dataset.zoomMode="fit",e.style.maxWidth="100%",e.style.maxHeight="76vh",a.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)'):(e.dataset.zoomMode="full",e.style.maxWidth="none",e.style.maxHeight="none",a.innerHTML='<i class="bi bi-fullscreen-exit me-1"></i>Ajustar a pantalla')}),n}function ee(n){let a=Ee(),e=t("uptpc-img-modal-title"),i=t("uptpc-img-modal-meta"),s=t("uptpc-img-modal-body"),r=t("uptpc-img-modal-img"),d=t("uptpc-img-modal-zoom-btn");e.textContent=n.title||"Imagen del Evento",i.textContent=n.subtitle||"",r.dataset.zoomMode="fit",r.style.width="auto",r.style.height="auto",r.style.maxWidth="100%",r.style.maxHeight="76vh",d.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)',s.scrollTop=0,s.scrollLeft=0;let g=()=>{if(r.naturalWidth>0&&r.naturalHeight>0){let l=`${r.naturalWidth} \xD7 ${r.naturalHeight} px`;i.textContent=n.subtitle?`${n.subtitle} \u2022 ${l}`:l}};r.onload=g,r.alt=n.title||"Imagen del evento",r.src=n.imageUrl,g(),window.bootstrap?.Modal?.getOrCreateInstance(a).show()}function te(n){let e={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[n]??{cls:"text-bg-secondary",label:n};return`<span class="badge ${e.cls}">${u(e.label)}</span>`}function U(n){return`<span class="badge ${{SUPER_ADMIN:"bg-primary",ADMIN:"bg-info text-dark",EVALUADOR:"bg-warning text-dark"}[n]??"bg-secondary"}">${u(n)}</span>`}function N(n){return n?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function ae(n=document){n.querySelectorAll("[data-toggle-password]").forEach(a=>{a.dataset.pwBound!=="1"&&(a.dataset.pwBound="1",a.addEventListener("click",()=>{let e=a.dataset.togglePassword;if(!e)return;let i=document.getElementById(e);if(!i)return;let s=i.type==="text";i.type=s?"password":"text";let r=a.querySelector("i");r&&(r.className=s?"bi bi-eye":"bi bi-eye-slash"),a.setAttribute("aria-label",s?"Mostrar contrase\xF1a":"Ocultar contrase\xF1a")}))})}function ne(n,a={}){return n.length===0?`
      <tr>
        <td colspan="${a.showNotes?9:8}" class="text-center text-muted py-4">
          ${u(a.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `:n.map(e=>{let i=e.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>':e.rank===2?'<span class="badge bg-secondary">#2</span>':e.rank===3?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>':`<span class="fw-semibold text-muted">#${e.rank}</span>`,s=e.members.map(d=>`@${d.github}`).join(", "),r=a.showNotes?`<td class="small text-muted">${u(e.evaluatorNotes||"\u2014")}</td>`:"";return`
        <tr>
          <td class="text-center align-middle">${i}</td>
          <td class="align-middle">
            <div class="fw-bold">${u(e.projectName)}</div>
            <div class="small text-muted">Equipo: ${u(e.teamName)}</div>
            <div class="small text-secondary">${u(s)}</div>
          </td>
          <td class="align-middle">
            <a href="${u(e.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold" style="color: var(--uptpc-blue);">
              <i class="bi bi-github me-1"></i>UPTPC/${u(e.githubRepo)}
            </a>
            <div class="small text-muted">Sync: ${u(P(e.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${N(e.mainFrozen)}</td>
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
          ${r}
        </tr>
      `}).join("")}function ie(n){let a=document.getElementById("uptpc-header");a&&(a.className="uptpc-header",a.innerHTML=`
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
          <a href="/olimpiadas/" class="btn btn-sm btn-shimmer ${n==="portal"?"btn-uptpc":"btn-outline-uptpc"}">
            <i class="bi bi-trophy me-1"></i>Portal Olimpiadas
          </a>
          <a href="/olimpiadas/admin/" class="btn btn-sm btn-shimmer ${n==="admin"?"btn-uptpc":"btn-outline-uptpc"}">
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
    `)}var o={user:null,olympiads:[],selectedOlympiadId:null,teams:[],rubrics:[],users:[],pollTimer:null},O="__CUSTOM__",B={selectId:"new-oly-category-select",customInputId:"new-oly-category-custom"},F={selectId:"edit-oly-category-select",customInputId:"edit-oly-category-custom"},_={selectId:"dup-oly-category-select",customInputId:"dup-oly-category-custom"};function c(n,a="info",e,i){Q({title:e,message:n,variant:a,details:i},"admin-alert")}function x(n){let a=t(n);window.bootstrap?.Modal?.getOrCreateInstance(a).hide()}function X(n){let a=t(n);window.bootstrap?.Modal?.getOrCreateInstance(a).show()}function q(){t("tab-btn-olympiads").click(),window.setTimeout(()=>{let a=document.getElementById("new-oly-name");a?.focus(),a?.scrollIntoView({behavior:"smooth",block:"center"})},150)}function z(n){let a=t(n.selectId),e=t(n.customInputId);a.innerHTML=[...C.map(i=>`<option value="${u(i)}">${u(i)}</option>`),`<option value="${O}">Otra categor\xEDa (personalizada)...</option>`].join(""),a.addEventListener("change",()=>{let i=a.value===O;e.classList.toggle("d-none",!i),e.required=i,i&&e.focus()})}function V(n,a){let e=t(n.selectId),i=t(n.customInputId),s=a.trim()||I;C.includes(s)?(e.value=s,i.value="",i.classList.add("d-none"),i.required=!1):(e.value=O,i.value=s,i.classList.remove("d-none"),i.required=!0)}function j(n){let a=t(n.selectId);return a.value===O?t(n.customInputId).value.trim()||I:a.value||I}function Y(n){let a=Math.max(1,Math.min(20,Math.trunc(n)||4)),e=document.getElementById("edit-oly-members-hint");e&&(e.textContent=a===1?"{{INTEGRANTE_1}}":`{{INTEGRANTE_1}}..{{INTEGRANTE_${a}}}`)}function E(){return o.olympiads.find(n=>n.id===o.selectedOlympiadId)}function de(){o.pollTimer!==null&&(window.clearInterval(o.pollTimer),o.pollTimer=null)}var Te=3*1024*1024,fe=new Set(["image/png","image/jpeg","image/webp","image/gif"]);function L(n,a,e=""){let i=t(`${n}-image-url`),s=t(`${n}-image-file`),r=t(`${n}-image-clear`),d=t(`${n}-image-status`),g=t(`${n}-image-preview-wrap`),b=t(`${n}-image-preview`),l=(a||"").trim();if(i.value=l,l){b.src=l,g.classList.remove("d-none"),r.classList.remove("d-none"),d.innerHTML=e||'<i class="bi bi-cloud-check-fill text-success me-1"></i>Imagen en Cloudflare R2 (<button type="button" class="btn btn-link btn-sm p-0 align-baseline text-decoration-underline js-open-img-modal">ver en grande</button>)';let m=d.querySelector(".js-open-img-modal"),y=()=>{let T=document.getElementById(`${n}-name`)?.value.trim()||E()?.name||"Imagen del Evento";ee({title:T,imageUrl:l})};b.onclick=y,m&&(m.onclick=y)}else b.removeAttribute("src"),b.onclick=null,g.classList.add("d-none"),r.classList.add("d-none"),s.value="",d.textContent=e}function Me(n){return fe.has(n.type)?n.size>Te?Promise.reject(new Error("La imagen supera el l\xEDmite m\xE1ximo permitido de 3 MB.")):new Promise((a,e)=>{let i=new FileReader;i.onload=()=>{if(typeof i.result!="string"){e(new Error("No se pudo leer la imagen seleccionada."));return}a({base64Data:i.result,contentType:n.type})},i.onerror=()=>e(new Error("Error leyendo el archivo de imagen.")),i.readAsDataURL(n)}):Promise.reject(new Error("Formato no soportado. Usa PNG, JPG, WEBP o GIF."))}function G(n,a,e){let i=t(`${n}-image-file`),s=t(`${n}-image-clear`),r=t(`${n}-image-status`),d=t(`${n}-image-url`);i.addEventListener("change",async()=>{let g=i.files?.[0];if(!g)return;let b=e?document.getElementById(e):null;b&&(b.disabled=!0),s.disabled=!0,r.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Subiendo imagen a Cloudflare R2...';try{let l=await Me(g),m=document.getElementById(a)?.value.trim()||n,y=await p("/uploads/olympiad-image",{method:"POST",body:{base64Data:l.base64Data,contentType:l.contentType,slugHint:m}});L(n,y.imageUrl,`<i class="bi bi-cloud-check-fill text-success me-1"></i>Subida a R2 (${Math.round(y.sizeBytes/1024)} KB). <button type="button" class="btn btn-link btn-sm p-0 align-baseline text-decoration-underline js-open-img-modal">Ver en grande</button>`)}catch(l){i.value="",L(n,d.value||null),c(l instanceof Error?l.message:"No se pudo subir la imagen a Cloudflare R2.","danger","Error al Subir Imagen (R2)")}finally{s.disabled=!1,b&&(b.disabled=!1)}}),s.addEventListener("click",()=>{L(n,null,n==="edit-oly"?"Imagen quitada (haz clic en Guardar para aplicar).":"")})}function ce(){de(),!(!t("toggle-live-poll").checked||!o.user)&&(o.pollTimer=window.setInterval(()=>{document.visibilityState==="visible"&&o.user&&o.selectedOlympiadId&&v(!1)},1e4))}function he(n){t("login-view").classList.add("d-none"),t("admin-workspace").classList.remove("d-none");let a=t("session-bar");a.classList.remove("d-none"),a.classList.add("d-flex"),t("session-user-label").textContent=`${n.displayName} (${n.username})`,t("session-role-badge").innerHTML=U(n.role);let e=f(n.role),i=M(n.role);t("nav-item-olympiads").classList.toggle("d-none",!i),t("create-olympiad-col").classList.toggle("d-none",!e),t("edit-olympiad-col").className=e?"col-lg-7":"col-12",t("super-admin-oly-fields").classList.toggle("d-none",!e),t("btn-delete-olympiad").classList.toggle("d-none",!e),t("rubrics-config-col").classList.toggle("d-none",!M(n.role)),t("team-eval-col").className=M(n.role)?"col-lg-7":"col-12",t("rubric-scores-form").classList.toggle("d-none",!M(n.role));let s=t("super-admin-team-crud");s.classList.toggle("d-none",!e),s.classList.toggle("d-flex",e);let r=t("freeze-control-box");r.classList.toggle("d-none",!k(n.role)),r.classList.toggle("d-flex",k(n.role)),t("nav-item-users").classList.toggle("d-none",!S(n.role));let d=t("quick-oly-actions");d.classList.toggle("d-none",!e),d.classList.toggle("d-flex",e)}function me(){let n=t("admin-olympiad-select"),a=t("admin-olympiad-badge"),e=t("admin-olympiad-category"),i=t("btn-quick-toggle-status"),s=t("btn-open-duplicate"),r=t("btn-delete-olympiad"),d=t("empty-olympiads-cta"),b=!!(o.user&&f(o.user.role))&&o.olympiads.length===0;if(d.classList.toggle("d-none",!b),d.classList.toggle("d-flex",b),o.olympiads.length===0){n.innerHTML='<option value="">Sin olimpiadas creadas</option>',a.innerHTML="",e.textContent="",i.disabled=!0,s.disabled=!0,r.disabled=!0,t("edit-oly-template").value="";return}if(n.innerHTML=o.olympiads.map(m=>`<option value="${m.id}">${u(m.name)} \u2022 ${u(m.category)} (${u(m.status)})</option>`).join(""),!o.selectedOlympiadId||!o.olympiads.some(m=>m.id===o.selectedOlympiadId)){let m=o.olympiads.find(y=>y.status==="ACTIVE")??o.olympiads[0];o.selectedOlympiadId=m?.id??null}o.selectedOlympiadId&&(n.value=String(o.selectedOlympiadId));let l=E();i.disabled=!l,s.disabled=!l,r.disabled=!l,l&&(a.innerHTML=te(l.status),e.innerHTML=`<span class="badge bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-tag-fill me-1"></i>${u(l.category)}</span> <span class="badge bg-light text-dark border ms-1">M\xE1x. ${l.maxMembers} integrantes</span> Topic: <code>${u(l.githubTopic)}</code>`,t("edit-oly-name").value=l.name,t("edit-oly-slug").value=l.slug,t("edit-oly-topic").value=l.githubTopic,t("edit-oly-status").value=l.status,t("edit-oly-max-members").value=String(l.maxMembers),t("edit-oly-description").value=l.description||"",L("edit-oly",l.imageUrl),V(F,l.category),t("edit-oly-template").value=l.readmeTemplate,Y(l.maxMembers),l.status==="ACTIVE"?(i.className="btn btn-sm btn-outline-danger",i.innerHTML='<i class="bi bi-lock-fill me-1"></i>Cerrar Olimpiada'):(i.className="btn btn-sm btn-outline-success",i.innerHTML='<i class="bi bi-unlock-fill me-1"></i>Abrir Inscripciones'))}function se(){let n=o.teams.length,a=o.teams.reduce((r,d)=>r+d.activity.commits,0),e=o.teams.reduce((r,d)=>r+d.activity.branches,0),i=o.teams.reduce((r,d)=>r+d.activity.merges,0),s=o.teams.filter(r=>r.mainFrozen).length;t("monitor-kpis").innerHTML=`
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${n}</div>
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
  `,t("monitor-teams-body").innerHTML=ne(o.teams,{showNotes:!0}),t("monitor-last-update").textContent=`\xDAltima lectura en vivo desde Turso: ${P(new Date().toISOString())}`}function re(){let n=t("rubrics-list");if(o.rubrics.length===0){n.innerHTML='<li class="list-group-item text-muted">No hay criterios definidos a\xFAn para esta olimpiada.</li>';return}n.innerHTML=o.rubrics.map(a=>`
    <li class="list-group-item d-flex justify-content-between align-items-start gap-2 px-0">
      <div>
        <div class="fw-bold">${u(a.title)} <span class="badge bg-primary-subtle text-primary">${a.maxPoints} pts</span></div>
        <div class="text-muted">${u(a.description||"Sin descripci\xF3n")}</div>
      </div>
      <div class="d-flex gap-1">
        <button type="button" class="btn btn-sm btn-outline-primary btn-edit-rubric" data-id="${a.id}" title="Editar criterio">
          <i class="bi bi-pencil"></i>
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger btn-del-rubric" data-id="${a.id}" title="Eliminar criterio">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    </li>`).join(""),n.querySelectorAll(".btn-edit-rubric").forEach(a=>{a.addEventListener("click",()=>{let e=Number(a.dataset.id),i=o.rubrics.find(s=>s.id===e);i&&(t("edit-rubric-id").value=String(i.id),t("edit-rubric-title").value=i.title,t("edit-rubric-max").value=String(i.maxPoints),t("edit-rubric-desc").value=i.description,X("edit-rubric-modal"))})}),n.querySelectorAll(".btn-del-rubric").forEach(a=>{a.addEventListener("click",async()=>{let e=Number(a.dataset.id);if(e)try{await p(`/rubrics/${e}`,{method:"DELETE"}),await v(!0),c("Criterio eliminado y puntajes recalculados en Turso.","success","R\xFAbrica Actualizada")}catch(i){c(i instanceof Error?i.message:"Error eliminando criterio.","danger")}})})}async function W(){let n=t("eval-team-select"),a=Number(n.value),e=o.teams.find(b=>b.id===a),i=t("eval-team-details"),s=t("btn-open-edit-team"),r=t("btn-delete-team");if(s.disabled=!e,r.disabled=!e,!e){i.textContent="No hay equipos inscritos en esta olimpiada.",t("rubric-score-inputs").innerHTML="",t("eval-bonus-score").value="0",t("eval-notes").value="";return}i.innerHTML=`
    <strong>${u(e.projectName)}</strong> (${u(e.teamName)}) \u2022
    <a href="${u(e.githubUrl)}" target="_blank" rel="noopener">UPTPC/${u(e.githubRepo)}</a> \u2022
    R\xFAbrica: <strong>${e.rubricScore.toFixed(2)}</strong> + Manual: <strong>${e.manualBonusScore.toFixed(2)}</strong> =
    <strong style="color: var(--uptpc-blue);">${e.totalScore.toFixed(2)} pts</strong>
  `,t("eval-bonus-score").value=String(e.manualBonusScore),t("eval-notes").value=e.evaluatorNotes;let d=t("freeze-status-label"),g=t("btn-toggle-freeze");if(d.innerHTML=N(e.mainFrozen),g.textContent=e.mainFrozen?"Descongelar main":"Congelar main",g.className=e.mainFrozen?"btn btn-sm btn-outline-success":"btn btn-sm btn-outline-danger",o.user&&M(o.user.role)){let b=await p(`/teams/${e.id}/scores`),l=new Map(b.scores.map(y=>[y.rubricId,y.score])),m=t("rubric-score-inputs");o.rubrics.length===0?m.innerHTML='<div class="small text-muted">Agrega criterios en la columna de R\xFAbrica para calificar.</div>':m.innerHTML=o.rubrics.map(y=>`
        <div class="d-flex justify-content-between align-items-center gap-2 border rounded p-2">
          <div class="small">
            <div class="fw-semibold">${u(y.title)}</div>
            <div class="text-muted">M\xE1ximo: ${y.maxPoints} pts</div>
          </div>
          <input type="number" class="form-control form-control-sm rubric-score-input" style="width: 110px;"
            data-rubric-id="${y.id}" min="0" max="${y.maxPoints}" step="0.5"
            value="${l.get(y.id)??0}">
        </div>`).join("")}}function oe(){let n=t("eval-team-select"),a=n.value;n.innerHTML="";for(let e of o.teams){let i=document.createElement("option");i.value=String(e.id),i.textContent=`${e.teamName} \u2014 ${e.projectName}`,n.appendChild(i)}a&&o.teams.some(e=>String(e.id)===a)&&(n.value=a)}async function H(){if(!o.user||!S(o.user.role))return;let n=await p("/users");o.users=n.users;let a=t("users-table-body");a.innerHTML=o.users.map(e=>{let s=e.username==="CIENCIA_TECNOLOGIA"||e.role==="SUPER_ADMIN"?`<button type="button" class="btn btn-sm btn-outline-uptpc" data-bs-toggle="modal" data-bs-target="#change-password-modal">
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
          <td class="fw-bold">${u(e.username)}</td>
          <td>${u(e.displayName)}</td>
          <td>${U(e.role)}</td>
          <td>${e.isActive?'<span class="badge bg-success">Activo</span>':'<span class="badge bg-secondary">Inactivo</span>'}</td>
          <td class="text-end">${s}</td>
        </tr>
      `}).join(""),a.querySelectorAll(".btn-edit-user").forEach(e=>{e.addEventListener("click",()=>{let i=Number(e.dataset.id),s=o.users.find(r=>r.id===i);s&&(t("edit-user-id").value=String(s.id),t("edit-user-username").value=s.username,t("edit-user-display").value=s.displayName,t("edit-user-role").value=s.role==="ADMIN"?"ADMIN":"EVALUADOR",t("edit-user-password").value="",t("edit-user-active").checked=s.isActive,X("edit-user-modal"))})}),a.querySelectorAll(".btn-toggle-user").forEach(e=>{e.addEventListener("click",async()=>{let i=e,s=Number(i.dataset.id),r=i.dataset.active==="1";try{await p(`/users/${s}`,{method:"PATCH",body:{isActive:!r}}),await H(),c(r?"Cuenta desactivada en Turso.":"Cuenta activada en Turso.","success","Estado de Cuenta")}catch(d){c(d instanceof Error?d.message:"Error actualizando usuario.","danger")}})}),a.querySelectorAll(".btn-delete-user").forEach(e=>{e.addEventListener("click",async()=>{let i=Number(e.dataset.id),s=o.users.find(r=>r.id===i);if(!(!s||!window.confirm(`\xBFEliminar definitivamente la cuenta "${s.username}"?`)))try{await p(`/users/${i}`,{method:"DELETE"}),await H(),c(`Cuenta "${s.username}" eliminada de Turso.`,"success","Usuario Eliminado")}catch(r){c(r instanceof Error?r.message:"Error eliminando cuenta.","danger")}})})}async function h(){let n=await p("/olympiads?scope=all");o.olympiads=n.olympiads,me()}async function v(n=!0){if(!o.selectedOlympiadId){o.teams=[],o.rubrics=[],se(),re(),oe(),await W();return}let[a,e]=await Promise.all([p(`/teams?olympiadId=${o.selectedOlympiadId}`),p(`/rubrics?olympiadId=${o.selectedOlympiadId}`)]);o.teams=a.teams,o.rubrics=e.rubrics,se(),re(),n&&(oe(),await W())}async function le(n){o.user=n,he(n),await h(),await Promise.all([v(!0),H()]),ce(),f(n.role)&&o.olympiads.length===0&&q()}async function Le(){ie("admin"),ae(),z(B),z(F),z(_),G("new-oly","new-oly-slug","btn-create-olympiad-submit"),G("edit-oly","edit-oly-slug"),G("dup-oly","dup-oly-slug"),t("btn-jump-create-olympiad").addEventListener("click",()=>q()),t("btn-empty-create-oly").addEventListener("click",()=>q()),t("login-form").addEventListener("submit",async a=>{a.preventDefault();let e=t("login-username").value.trim(),i=t("login-password").value;try{let s=await p("/auth/login",{method:"POST",body:{username:e,password:i}});await le(s.user),R("admin-alert",`Sesi\xF3n iniciada como ${s.user.displayName} (${s.user.role}).`,"success")}catch(s){c(s instanceof Error?s.message:"Error al iniciar sesi\xF3n.","danger","Error de Autenticaci\xF3n")}}),t("btn-logout").addEventListener("click",async()=>{de(),await p("/auth/logout",{method:"POST"}),o.user=null,t("admin-workspace").classList.add("d-none"),t("session-bar").classList.add("d-none"),t("login-view").classList.remove("d-none")}),t("change-password-form").addEventListener("submit",async a=>{a.preventDefault();let e=t("my-current-password").value,i=t("my-new-password").value,s=t("my-confirm-password").value;if(i!==s){c("La confirmaci\xF3n no coincide con la nueva contrase\xF1a.","warning","Validaci\xF3n");return}try{await p("/auth/password",{method:"PATCH",body:{currentPassword:e,newPassword:i}}),t("change-password-form").reset(),x("change-password-modal"),c("Tu contrase\xF1a ha sido actualizada correctamente en Turso.","success","Contrase\xF1a Actualizada")}catch(r){c(r instanceof Error?r.message:"Error cambiando contrase\xF1a.","danger")}}),t("admin-olympiad-select").addEventListener("change",a=>{o.selectedOlympiadId=Number(a.target.value)||null,me(),v(!0)}),t("toggle-live-poll").addEventListener("change",()=>ce()),t("btn-refresh-now").addEventListener("click",()=>void v(!0)),t("btn-sync-github-now").addEventListener("click",async()=>{if(!o.selectedOlympiadId)return;let a=t("btn-sync-github-now");a.disabled=!0;try{let e=await p("/sync",{method:"POST",body:{olympiadId:o.selectedOlympiadId}});await v(!0),c(`GitHub sincronizado en Turso: ${e.syncedTeams} equipo(s), ${e.newLogs} nuevo(s) evento(s).`,e.errors.length>0?"warning":"success","Sincronizaci\xF3n GitHub \u2192 Turso",[{label:"Equipos sincronizados",value:String(e.syncedTeams)},{label:"Nuevos eventos",value:String(e.newLogs)},{label:"Errores",value:String(e.errors.length)}])}catch(e){c(e instanceof Error?e.message:"Error sincronizando GitHub.","danger")}finally{a.disabled=!1}}),t("create-olympiad-form").addEventListener("submit",async a=>{a.preventDefault();try{let e=await p("/olympiads",{method:"POST",body:{name:t("new-oly-name").value.trim(),slug:t("new-oly-slug").value.trim(),githubTopic:t("new-oly-topic").value.trim(),category:j(B),maxMembers:Number(t("new-oly-max-members").value),description:t("new-oly-description").value.trim(),imageUrl:t("new-oly-image-url").value.trim()||null,status:t("new-oly-status").value}});t("create-olympiad-form").reset(),t("new-oly-max-members").value="4",L("new-oly",null),V(B,I),o.selectedOlympiadId=e.olympiad.id,await h(),await v(!0),c(`Olimpiada "${e.olympiad.name}" creada correctamente en Turso.`,"success","Olimpiada Creada",[{label:"Nombre",value:e.olympiad.name},{label:"Categor\xEDa",value:e.olympiad.category},{label:"M\xE1x. integrantes",value:String(e.olympiad.maxMembers)},{label:"Estado",value:e.olympiad.status}])}catch(e){c(e instanceof Error?e.message:"Error creando olimpiada.","danger")}}),t("btn-quick-toggle-status").addEventListener("click",async()=>{let a=E();if(!a||!o.user||!f(o.user.role))return;let e=a.status==="ACTIVE"?"CLOSED":"ACTIVE";try{await p(`/olympiads/${a.id}`,{method:"PATCH",body:{status:e}}),await h(),c(e==="ACTIVE"?`Olimpiada "${a.name}" ABIERTA para inscripciones.`:`Olimpiada "${a.name}" CERRADA (solo consulta de resultados).`,"success","Estado Actualizado")}catch(i){c(i instanceof Error?i.message:"Error cambiando estado.","danger")}}),t("btn-open-duplicate").addEventListener("click",()=>{let a=E();if(!a)return;let e=K(a);t("dup-oly-name").value=e.name,t("dup-oly-slug").value=e.slug,t("dup-oly-topic").value=e.githubTopic,t("dup-oly-max-members").value=String(a.maxMembers),t("dup-oly-description").value=a.description||"",L("dup-oly",a.imageUrl),V(_,a.category),t("dup-oly-status").value="DRAFT",t("dup-copy-rubrics").checked=!0,t("dup-oly-template").value=a.readmeTemplate}),t("duplicate-olympiad-form").addEventListener("submit",async a=>{a.preventDefault();let e=E();if(e)try{let i=await p(`/olympiads/${e.id}/duplicate`,{method:"POST",body:{name:t("dup-oly-name").value.trim(),slug:t("dup-oly-slug").value.trim(),githubTopic:t("dup-oly-topic").value.trim(),category:j(_),maxMembers:Number(t("dup-oly-max-members").value),description:t("dup-oly-description").value.trim(),imageUrl:t("dup-oly-image-url").value.trim()||null,status:t("dup-oly-status").value,copyRubrics:t("dup-copy-rubrics").checked,readmeTemplate:t("dup-oly-template").value}});x("duplicate-olympiad-modal"),o.selectedOlympiadId=i.olympiad.id,await h(),await v(!0),c(`Edici\xF3n "${i.olympiad.name}" duplicada correctamente en Turso.`,"success","Edici\xF3n Duplicada",[{label:"Nueva edici\xF3n",value:i.olympiad.name},{label:"Categor\xEDa",value:i.olympiad.category},{label:"M\xE1x. integrantes",value:String(i.olympiad.maxMembers)},{label:"R\xFAbricas copiadas",value:String(i.copiedRubricsCount)}])}catch(i){c(i instanceof Error?i.message:"Error duplicando olimpiada.","danger")}}),t("edit-olympiad-form").addEventListener("submit",async a=>{if(a.preventDefault(),!o.selectedOlympiadId||!o.user)return;let e={readmeTemplate:t("edit-oly-template").value};f(o.user.role)&&(e.name=t("edit-oly-name").value.trim(),e.slug=t("edit-oly-slug").value.trim(),e.githubTopic=t("edit-oly-topic").value.trim(),e.category=j(F),e.maxMembers=Number(t("edit-oly-max-members").value),e.description=t("edit-oly-description").value.trim(),e.imageUrl=t("edit-oly-image-url").value.trim()||null,e.status=t("edit-oly-status").value);try{let i=await p(`/olympiads/${o.selectedOlympiadId}`,{method:"PATCH",body:e});await h(),c("Olimpiada y plantilla README.md actualizadas en Turso.","success","Cambios Guardados en Turso",[{label:"Olimpiada",value:i.olympiad.name},{label:"Categor\xEDa",value:i.olympiad.category},{label:"M\xE1x. integrantes",value:String(i.olympiad.maxMembers)},{label:"Estado",value:i.olympiad.status},{label:"Plantilla README.md",value:`${i.olympiad.readmeTemplate.length} caracteres`}])}catch(i){c(i instanceof Error?i.message:"Error guardando olimpiada.","danger","Error al Guardar en Turso")}}),t("btn-delete-olympiad").addEventListener("click",async()=>{let a=E();if(!(!a||!window.confirm(`\xBFEliminar la olimpiada "${a.name}" y todos sus equipos/r\xFAbricas en Turso?`)))try{await p(`/olympiads/${a.id}`,{method:"DELETE"}),o.selectedOlympiadId=null,await h(),await v(!0),c(`Olimpiada "${a.name}" eliminada de Turso.`,"success","Olimpiada Eliminada")}catch(e){c(e instanceof Error?e.message:"Error eliminando olimpiada.","danger")}});let n=(a,e,i=!1)=>{t(a).addEventListener("input",()=>{let s=Number(t(a).value);if(!Number.isInteger(s)||s<1||s>20)return;let r=t(e);r.value=D(r.value,s),i&&Y(s)})};n("edit-oly-max-members","edit-oly-template",!0),n("dup-oly-max-members","dup-oly-template",!1),t("btn-preview-readme").addEventListener("click",()=>{let a=E(),e=Math.max(1,Math.min(20,Math.trunc(Number(t("edit-oly-max-members").value)||a?.maxMembers||4))),i=t("edit-oly-name").value.trim()||a?.name||"Olimpiada UPTPC",s=t("edit-oly-slug").value.trim()||a?.slug||"olimpiada",r=t("edit-oly-template").value,d=Array.from({length:e},(b,l)=>({name:`Integrante Ejemplo ${l+1}`,github:`usuario${l+1}`})),g=Z(r,{projectName:"Sistema Inteligente UPTPC",teamName:"Equipo Innovaci\xF3n",description:"Descripci\xF3n generada autom\xE1ticamente con los datos registrados por el equipo.",members:d,repoUrl:`https://github.com/UPTPC/${s}-equipo-innovacion`,repoSlug:`${s}-equipo-innovacion`,olympiadName:i});t("preview-readme-subtitle").textContent=`Simulaci\xF3n con {{NOMBRE_PROYECTO}}, {{NOMBRE_EQUIPO}} y ${e} integrante(s)`,t("preview-readme-content").textContent=g,X("preview-readme-modal")}),t("btn-restore-template").addEventListener("click",async()=>{try{let a=E(),e=Number(t("edit-oly-max-members").value)||a?.maxMembers||4,i=await p(`/olympiads/default-template?maxMembers=${e}`);t("edit-oly-template").value=i.template,Y(e),R("admin-alert",`Borrador oficial cargado con ${e} espacio(s) de integrantes (recuerda presionar Guardar).`,"info")}catch(a){c(a instanceof Error?a.message:"Error cargando plantilla.","danger")}}),t("add-rubric-form").addEventListener("submit",async a=>{if(a.preventDefault(),!!o.selectedOlympiadId)try{await p("/rubrics",{method:"POST",body:{olympiadId:o.selectedOlympiadId,title:t("rubric-title").value.trim(),maxPoints:Number(t("rubric-max").value),description:t("rubric-desc").value.trim(),sortOrder:o.rubrics.length+1}}),t("add-rubric-form").reset(),await v(!0),c("Criterio de r\xFAbrica agregado correctamente en Turso.","success","R\xFAbrica Actualizada")}catch(e){c(e instanceof Error?e.message:"Error creando criterio.","danger")}}),t("edit-rubric-form").addEventListener("submit",async a=>{a.preventDefault();let e=Number(t("edit-rubric-id").value);if(e)try{await p(`/rubrics/${e}`,{method:"PATCH",body:{title:t("edit-rubric-title").value.trim(),maxPoints:Number(t("edit-rubric-max").value),description:t("edit-rubric-desc").value.trim()}}),x("edit-rubric-modal"),await v(!0),c("Criterio de r\xFAbrica actualizado en Turso.","success","R\xFAbrica Actualizada")}catch(i){c(i instanceof Error?i.message:"Error actualizando criterio.","danger")}}),t("eval-team-select").addEventListener("change",()=>void W()),t("btn-open-edit-team").addEventListener("click",()=>{let a=Number(t("eval-team-select").value),e=o.teams.find(i=>i.id===a);e&&(t("edit-team-project").value=e.projectName,t("edit-team-name").value=e.teamName,t("edit-team-desc").value=e.description,t("edit-team-members").value=e.members.map(i=>`${i.name} | @${i.github}`).join(`
`))}),t("edit-team-form").addEventListener("submit",async a=>{a.preventDefault();let e=Number(t("eval-team-select").value);if(!e)return;let s=t("edit-team-members").value.split(`
`).map(r=>r.trim()).filter(Boolean).map(r=>{let[d,g]=r.split("|");return{name:(d||"").trim(),github:(g||"").trim().replace(/^@+/,"")}});try{await p(`/teams/${e}`,{method:"PATCH",body:{projectName:t("edit-team-project").value.trim(),teamName:t("edit-team-name").value.trim(),description:t("edit-team-desc").value.trim(),...s.length>0?{members:s}:{}}}),x("edit-team-modal"),await v(!0),c("Datos del equipo actualizados en Turso.","success","Equipo Actualizado")}catch(r){c(r instanceof Error?r.message:"Error actualizando equipo.","danger")}}),t("btn-delete-team").addEventListener("click",async()=>{let a=Number(t("eval-team-select").value),e=o.teams.find(i=>i.id===a);if(!(!e||!window.confirm(`\xBFEliminar el equipo "${e.teamName}" de Turso?`)))try{await p(`/teams/${e.id}`,{method:"DELETE"}),await v(!0),c(`Equipo "${e.teamName}" eliminado de Turso.`,"success","Equipo Eliminado")}catch(i){c(i instanceof Error?i.message:"Error eliminando equipo.","danger")}}),t("rubric-scores-form").addEventListener("submit",async a=>{a.preventDefault();let e=Number(t("eval-team-select").value);if(!e)return;let i=[];document.querySelectorAll(".rubric-score-input").forEach(s=>{let r=s;i.push({rubricId:Number(r.dataset.rubricId),score:Number(r.value)})});try{await p(`/teams/${e}/rubric-scores`,{method:"PUT",body:{scores:i}}),await v(!0),c("Puntajes de r\xFAbrica guardados en Turso.","success","Evaluaci\xF3n Guardada")}catch(s){c(s instanceof Error?s.message:"Error guardando r\xFAbrica.","danger")}}),t("bonus-score-form").addEventListener("submit",async a=>{a.preventDefault();let e=Number(t("eval-team-select").value);if(e)try{await p(`/teams/${e}/bonus`,{method:"PATCH",body:{manualBonusScore:Number(t("eval-bonus-score").value),evaluatorNotes:t("eval-notes").value.trim()}}),await v(!0),c("Puntaje manual del evaluador actualizado en Turso.","success","Puntaje Guardado")}catch(i){c(i instanceof Error?i.message:"Error guardando puntaje manual.","danger")}}),t("btn-toggle-freeze").addEventListener("click",async()=>{let a=Number(t("eval-team-select").value),e=o.teams.find(i=>i.id===a);if(e)try{let i=await p(`/teams/${e.id}/freeze`,{method:"PATCH",body:{freeze:!e.mainFrozen}});await v(!0);let s=i.githubBranchProtection.warning?`Estado main actualizado. ${i.githubBranchProtection.warning}`:"Estado de rama main actualizado correctamente.";c(s,i.githubBranchProtection.warning?"warning":"success","Control de Rama main")}catch(i){c(i instanceof Error?i.message:"Error cambiando congelamiento.","danger")}}),t("create-user-form").addEventListener("submit",async a=>{a.preventDefault();try{await p("/users",{method:"POST",body:{username:t("new-user-username").value.trim(),displayName:t("new-user-display").value.trim(),role:t("new-user-role").value,password:t("new-user-password").value}}),t("create-user-form").reset(),await H(),c("Cuenta creada correctamente en Turso.","success","Usuario Creado")}catch(e){c(e instanceof Error?e.message:"Error creando cuenta.","danger")}}),t("edit-user-form").addEventListener("submit",async a=>{a.preventDefault();let e=Number(t("edit-user-id").value);if(!e)return;let i={displayName:t("edit-user-display").value.trim(),role:t("edit-user-role").value,isActive:t("edit-user-active").checked},s=t("edit-user-password").value.trim();s&&(i.password=s);try{await p(`/users/${e}`,{method:"PATCH",body:i}),x("edit-user-modal"),await H(),c("Cuenta actualizada correctamente en Turso.","success","Usuario Actualizado")}catch(r){c(r instanceof Error?r.message:"Error actualizando cuenta.","danger")}});try{let a=await p("/auth/me");a.user&&await le(a.user)}catch{}}Le();
//# sourceMappingURL=admin.js.map
