var ce=Object.defineProperty;var de=(e,t,a)=>t in e?ce(e,t,{enumerable:!0,configurable:!0,writable:!0,value:a}):e[t]=a;var X=(e,t,a)=>de(e,typeof t!="symbol"?t+"":t,a);var H=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],L=H[0];function J(e){let t=o=>{let d=!1;return{next:o.replace(/\b(20\d{2})\b/g,b=>(d=!0,String(Number(b)+1))),bumped:d}},a=t(e.name),i=t(e.slug),s=t(e.githubTopic);return{name:a.bumped?a.next:`${e.name} (Nueva Edici\xF3n)`.slice(0,120),slug:i.bumped?A(i.next,40):A(`${e.slug}-edicion`,40),githubTopic:s.bumped?A(s.next,35):A(`${e.githubTopic}-nueva`,35)}}function A(e,t=48){return e.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").replace(/-{2,}/g,"-").slice(0,t).replace(/-+$/g,"")}function S(e){return e==="SUPER_ADMIN"}function f(e){return e==="SUPER_ADMIN"}function T(e){return e==="SUPER_ADMIN"||e==="ADMIN"}function k(e){return e==="SUPER_ADMIN"||e==="ADMIN"}function C(e){if(!e)return"Sin registro";let t=e.includes("T")?e:`${e.replace(" ","T")}Z`,a=new Date(t);return Number.isNaN(a.getTime())?e:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(a)}function P(e,t){let a=Math.max(1,Math.min(20,Math.trunc(t)||4)),i=e.replace(/\r\n/g,`
`),s=Array.from({length:a},(v,b)=>`- {{INTEGRANTE_${b+1}}}`).join(`
`),o="(?:^[ \\t]*[-*][ \\t]*\\{\\{\\s*INTEGRANTE_\\d+\\s*\\}\\}[ \\t]*(?:\\n|$))+";if(new RegExp(o,"m").test(i))return i.replace(new RegExp(o,"gm"),`${s}
`);let d=/^(#[ \t]*Integrantes[^\n]*\n)/im;return d.test(i)?i.replace(d,`$1${s}
`):i}var me=`# Nombre del Proyecto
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
`;function K(e,t){let i=(e.trim()?e:me).replace(/\r\n/g,`
`),s=4;for(let c of i.matchAll(/\{\{\s*INTEGRANTE_(\d+)\s*\}\}/g)){let p=Number(c[1]);Number.isFinite(p)&&p>s&&(s=p)}let o=Math.max(s,t.members.length),d=[];for(let c=1;c<=o;c++){let p=new RegExp(`\\{\\{\\s*INTEGRANTE_${c}\\s*\\}\\}`,"g"),y=new RegExp(`^[ \\t]*[-*][ \\t]*\\{\\{\\s*INTEGRANTE_${c}\\s*\\}\\}[ \\t]*(?:\\n|$)`,"gm"),x=t.members[c-1];if(x){let h=`${x.name} (@${x.github})`;p.test(i)?i=i.replace(p,h):d.push(`- ${h}`)}else p.test(i)&&(i=i.replace(y,""),i=i.replace(p,""))}if(d.length>0){let c=d.join(`
`);/#[ \t]*Integrantes/i.test(i)?i=i.replace(/^(#[ \t]*Integrantes[^\n]*\n(?:[ \t]*[-*][^\n]*\n)*)/im,`$1${c}
`):i.includes("# Descripci\xF3n del Proyecto")?i=i.replace("# Descripci\xF3n del Proyecto",`${c}

# Descripci\xF3n del Proyecto`):i+=`
${c}`}let v=t.members.map(c=>`- ${c.name} (@${c.github})`).join(`
`);i=i.replace(/\{\{\s*INTEGRANTES\s*\}\}/g,v);let b=[[/\{\{\s*NOMBRE_PROYECTO\s*\}\}/g,t.projectName],[/\{\{\s*NOMBRE_EQUIPO\s*\}\}/g,t.teamName],[/\{\{\s*DESCRIPCION_PROYECTO\s*\}\}/g,t.description||"Proyecto participante en las Olimpiadas de Programaci\xF3n UPTPC."],[/\{\{\s*REPO_URL\s*\}\}/g,t.repoUrl],[/\{\{\s*REPO_SLUG\s*\}\}/g,t.repoSlug],[/\{\{\s*NOMBRE_OLIMPIADA\s*\}\}/g,t.olympiadName]];for(let[c,p]of b)i=i.replace(c,()=>p);return`${i.replace(/\n{3,}/g,`

`).trim()}
`}var ue="/olimpiadas/api",$=class extends Error{constructor(a,i){super(i);X(this,"status");this.status=a}};async function u(e,t={}){let a=await fetch(`${ue}${e}`,{method:t.method??"GET",credentials:"same-origin",headers:t.body!==void 0?{"Content-Type":"application/json"}:void 0,body:t.body!==void 0?JSON.stringify(t.body):void 0}),i;try{i=await a.json()}catch{throw new $(a.status,`Respuesta inv\xE1lida del servidor (HTTP ${a.status}).`)}if(!a.ok||!i.ok){let s=i.ok?`Error HTTP ${a.status}`:i.error;throw new $(a.status,s)}return i.data}function m(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function n(e){let t=document.getElementById(e);if(!t)throw new Error(`Elemento #${e} no encontrado en el DOM.`);return t}function R(e,t,a="info"){let i=document.getElementById(e);i&&(i.innerHTML=`
    <div class="alert alert-${a} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${m(t)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}var pe={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function be(){let e=document.getElementById("uptpc-feedback-modal");return e||(e=document.createElement("div"),e.id="uptpc-feedback-modal",e.className="modal fade",e.tabIndex=-1,e.setAttribute("aria-hidden","true"),e.innerHTML=`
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
  `,document.body.appendChild(e),e)}function Z(e,t){let a=e.variant??"info";t&&R(t,e.message,a);let i=pe[a],s=be(),o=n("uptpc-fb-header"),d=n("uptpc-fb-close-x"),v=n("uptpc-fb-title"),b=n("uptpc-fb-icon"),c=n("uptpc-fb-message"),p=n("uptpc-fb-details"),y=n("uptpc-fb-ok");o.className=`modal-header ${i.headerCls}`,o.style.background=a==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",d.className=a==="warning"?"btn-close":"btn-close btn-close-white",v.textContent=e.title??i.defaultTitle,b.className=`bi ${i.iconCls}`,c.textContent=e.message,y.className=`btn btn-sm px-4 ${i.btnCls}`,e.details&&e.details.length>0?(p.classList.remove("d-none"),p.innerHTML=e.details.map(h=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${m(h.label)}:</span>
             <span class="fw-semibold text-end">${m(h.value)}</span>
           </div>`).join("")):(p.classList.add("d-none"),p.innerHTML=""),window.bootstrap?.Modal?.getOrCreateInstance(s).show()}function Q(e){let a={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[e]??{cls:"text-bg-secondary",label:e};return`<span class="badge ${a.cls}">${m(a.label)}</span>`}function D(e){return`<span class="badge ${{SUPER_ADMIN:"bg-primary",ADMIN:"bg-info text-dark",EVALUADOR:"bg-warning text-dark"}[e]??"bg-secondary"}">${m(e)}</span>`}function N(e){return e?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function W(e=document){e.querySelectorAll("[data-toggle-password]").forEach(t=>{t.dataset.pwBound!=="1"&&(t.dataset.pwBound="1",t.addEventListener("click",()=>{let a=t.dataset.togglePassword;if(!a)return;let i=document.getElementById(a);if(!i)return;let s=i.type==="text";i.type=s?"password":"text";let o=t.querySelector("i");o&&(o.className=s?"bi bi-eye":"bi bi-eye-slash"),t.setAttribute("aria-label",s?"Mostrar contrase\xF1a":"Ocultar contrase\xF1a")}))})}function ee(e,t={}){return e.length===0?`
      <tr>
        <td colspan="${t.showNotes?9:8}" class="text-center text-muted py-4">
          ${m(t.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `:e.map(a=>{let i=a.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>':a.rank===2?'<span class="badge bg-secondary">#2</span>':a.rank===3?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>':`<span class="fw-semibold text-muted">#${a.rank}</span>`,s=a.members.map(d=>`@${d.github}`).join(", "),o=t.showNotes?`<td class="small text-muted">${m(a.evaluatorNotes||"\u2014")}</td>`:"";return`
        <tr>
          <td class="text-center align-middle">${i}</td>
          <td class="align-middle">
            <div class="fw-bold">${m(a.projectName)}</div>
            <div class="small text-muted">Equipo: ${m(a.teamName)}</div>
            <div class="small text-secondary">${m(s)}</div>
          </td>
          <td class="align-middle">
            <a href="${m(a.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold" style="color: var(--uptpc-blue);">
              <i class="bi bi-github me-1"></i>UPTPC/${m(a.githubRepo)}
            </a>
            <div class="small text-muted">Sync: ${m(C(a.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${N(a.mainFrozen)}</td>
          <td class="text-center align-middle small">
            <span class="badge bg-light text-dark border">${a.activity.commits} C</span>
            <span class="badge bg-light text-dark border">${a.activity.branches} R</span>
            <span class="badge bg-light text-dark border">${a.activity.merges} M</span>
          </td>
          <td class="text-end align-middle fw-semibold">${a.rubricScore.toFixed(2)}</td>
          <td class="text-end align-middle fw-semibold text-primary">+${a.manualBonusScore.toFixed(2)}</td>
          <td class="text-end align-middle">
            <span class="fs-6 fw-bold" style="color: var(--uptpc-blue);">${a.totalScore.toFixed(2)}</span>
          </td>
          ${o}
        </tr>
      `}).join("")}function te(e){let t=document.getElementById("uptpc-header");t&&(t.className="uptpc-header",t.innerHTML=`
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
    `);let a=document.getElementById("uptpc-footer");a&&(a.className="uptpc-footer text-center",a.innerHTML=`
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
    `)}var r={user:null,olympiads:[],selectedOlympiadId:null,teams:[],rubrics:[],users:[],pollTimer:null},O="__CUSTOM__",U={selectId:"new-oly-category-select",customInputId:"new-oly-category-custom"},j={selectId:"edit-oly-category-select",customInputId:"edit-oly-category-custom"},_={selectId:"dup-oly-category-select",customInputId:"dup-oly-category-custom"};function l(e,t="info",a,i){Z({title:a,message:e,variant:t,details:i},"admin-alert")}function w(e){let t=n(e);window.bootstrap?.Modal?.getOrCreateInstance(t).hide()}function Y(e){let t=n(e);window.bootstrap?.Modal?.getOrCreateInstance(t).show()}function G(){n("tab-btn-olympiads").click(),window.setTimeout(()=>{let t=document.getElementById("new-oly-name");t?.focus(),t?.scrollIntoView({behavior:"smooth",block:"center"})},150)}function B(e){let t=n(e.selectId),a=n(e.customInputId);t.innerHTML=[...H.map(i=>`<option value="${m(i)}">${m(i)}</option>`),`<option value="${O}">Otra categor\xEDa (personalizada)...</option>`].join(""),t.addEventListener("change",()=>{let i=t.value===O;a.classList.toggle("d-none",!i),a.required=i,i&&a.focus()})}function q(e,t){let a=n(e.selectId),i=n(e.customInputId),s=t.trim()||L;H.includes(s)?(a.value=s,i.value="",i.classList.add("d-none"),i.required=!1):(a.value=O,i.value=s,i.classList.remove("d-none"),i.required=!0)}function z(e){let t=n(e.selectId);return t.value===O?n(e.customInputId).value.trim()||L:t.value||L}function F(e){let t=Math.max(1,Math.min(20,Math.trunc(e)||4)),a=document.getElementById("edit-oly-members-hint");a&&(a.textContent=t===1?"{{INTEGRANTE_1}}":`{{INTEGRANTE_1}}..{{INTEGRANTE_${t}}}`)}function E(){return r.olympiads.find(e=>e.id===r.selectedOlympiadId)}function se(){r.pollTimer!==null&&(window.clearInterval(r.pollTimer),r.pollTimer=null)}function oe(){se(),!(!n("toggle-live-poll").checked||!r.user)&&(r.pollTimer=window.setInterval(()=>{document.visibilityState==="visible"&&r.user&&r.selectedOlympiadId&&g(!1)},1e4))}function ge(e){n("login-view").classList.add("d-none"),n("admin-workspace").classList.remove("d-none");let t=n("session-bar");t.classList.remove("d-none"),t.classList.add("d-flex"),n("session-user-label").textContent=`${e.displayName} (${e.username})`,n("session-role-badge").innerHTML=D(e.role);let a=f(e.role),i=T(e.role);n("nav-item-olympiads").classList.toggle("d-none",!i),n("create-olympiad-col").classList.toggle("d-none",!a),n("edit-olympiad-col").className=a?"col-lg-7":"col-12",n("super-admin-oly-fields").classList.toggle("d-none",!a),n("btn-delete-olympiad").classList.toggle("d-none",!a),n("rubrics-config-col").classList.toggle("d-none",!T(e.role)),n("team-eval-col").className=T(e.role)?"col-lg-7":"col-12",n("rubric-scores-form").classList.toggle("d-none",!T(e.role));let s=n("super-admin-team-crud");s.classList.toggle("d-none",!a),s.classList.toggle("d-flex",a);let o=n("freeze-control-box");o.classList.toggle("d-none",!k(e.role)),o.classList.toggle("d-flex",k(e.role)),n("nav-item-users").classList.toggle("d-none",!S(e.role));let d=n("quick-oly-actions");d.classList.toggle("d-none",!a),d.classList.toggle("d-flex",a)}function le(){let e=n("admin-olympiad-select"),t=n("admin-olympiad-badge"),a=n("admin-olympiad-category"),i=n("btn-quick-toggle-status"),s=n("btn-open-duplicate"),o=n("btn-delete-olympiad"),d=n("empty-olympiads-cta"),b=!!(r.user&&f(r.user.role))&&r.olympiads.length===0;if(d.classList.toggle("d-none",!b),d.classList.toggle("d-flex",b),r.olympiads.length===0){e.innerHTML='<option value="">Sin olimpiadas creadas</option>',t.innerHTML="",a.textContent="",i.disabled=!0,s.disabled=!0,o.disabled=!0,n("edit-oly-template").value="";return}if(e.innerHTML=r.olympiads.map(p=>`<option value="${p.id}">${m(p.name)} \u2022 ${m(p.category)} (${m(p.status)})</option>`).join(""),!r.selectedOlympiadId||!r.olympiads.some(p=>p.id===r.selectedOlympiadId)){let p=r.olympiads.find(y=>y.status==="ACTIVE")??r.olympiads[0];r.selectedOlympiadId=p?.id??null}r.selectedOlympiadId&&(e.value=String(r.selectedOlympiadId));let c=E();i.disabled=!c,s.disabled=!c,o.disabled=!c,c&&(t.innerHTML=Q(c.status),a.innerHTML=`<span class="badge bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-tag-fill me-1"></i>${m(c.category)}</span> <span class="badge bg-light text-dark border ms-1">M\xE1x. ${c.maxMembers} integrantes</span> Topic: <code>${m(c.githubTopic)}</code>`,n("edit-oly-name").value=c.name,n("edit-oly-slug").value=c.slug,n("edit-oly-topic").value=c.githubTopic,n("edit-oly-status").value=c.status,n("edit-oly-max-members").value=String(c.maxMembers),q(j,c.category),n("edit-oly-template").value=c.readmeTemplate,F(c.maxMembers),c.status==="ACTIVE"?(i.className="btn btn-sm btn-outline-danger",i.innerHTML='<i class="bi bi-lock-fill me-1"></i>Cerrar Olimpiada'):(i.className="btn btn-sm btn-outline-success",i.innerHTML='<i class="bi bi-unlock-fill me-1"></i>Abrir Inscripciones'))}function ae(){let e=r.teams.length,t=r.teams.reduce((o,d)=>o+d.activity.commits,0),a=r.teams.reduce((o,d)=>o+d.activity.branches,0),i=r.teams.reduce((o,d)=>o+d.activity.merges,0),s=r.teams.filter(o=>o.mainFrozen).length;n("monitor-kpis").innerHTML=`
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${e}</div>
        <div class="kpi-label">Equipos Participantes</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${t}</div>
        <div class="kpi-label">Commits Totales</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${a}</div>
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
  `,n("monitor-teams-body").innerHTML=ee(r.teams,{showNotes:!0}),n("monitor-last-update").textContent=`\xDAltima lectura en vivo desde Turso: ${C(new Date().toISOString())}`}function ne(){let e=n("rubrics-list");if(r.rubrics.length===0){e.innerHTML='<li class="list-group-item text-muted">No hay criterios definidos a\xFAn para esta olimpiada.</li>';return}e.innerHTML=r.rubrics.map(t=>`
    <li class="list-group-item d-flex justify-content-between align-items-start gap-2 px-0">
      <div>
        <div class="fw-bold">${m(t.title)} <span class="badge bg-primary-subtle text-primary">${t.maxPoints} pts</span></div>
        <div class="text-muted">${m(t.description||"Sin descripci\xF3n")}</div>
      </div>
      <div class="d-flex gap-1">
        <button type="button" class="btn btn-sm btn-outline-primary btn-edit-rubric" data-id="${t.id}" title="Editar criterio">
          <i class="bi bi-pencil"></i>
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger btn-del-rubric" data-id="${t.id}" title="Eliminar criterio">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    </li>`).join(""),e.querySelectorAll(".btn-edit-rubric").forEach(t=>{t.addEventListener("click",()=>{let a=Number(t.dataset.id),i=r.rubrics.find(s=>s.id===a);i&&(n("edit-rubric-id").value=String(i.id),n("edit-rubric-title").value=i.title,n("edit-rubric-max").value=String(i.maxPoints),n("edit-rubric-desc").value=i.description,Y("edit-rubric-modal"))})}),e.querySelectorAll(".btn-del-rubric").forEach(t=>{t.addEventListener("click",async()=>{let a=Number(t.dataset.id);if(a)try{await u(`/rubrics/${a}`,{method:"DELETE"}),await g(!0),l("Criterio eliminado y puntajes recalculados en Turso.","success","R\xFAbrica Actualizada")}catch(i){l(i instanceof Error?i.message:"Error eliminando criterio.","danger")}})})}async function V(){let e=n("eval-team-select"),t=Number(e.value),a=r.teams.find(b=>b.id===t),i=n("eval-team-details"),s=n("btn-open-edit-team"),o=n("btn-delete-team");if(s.disabled=!a,o.disabled=!a,!a){i.textContent="No hay equipos inscritos en esta olimpiada.",n("rubric-score-inputs").innerHTML="",n("eval-bonus-score").value="0",n("eval-notes").value="";return}i.innerHTML=`
    <strong>${m(a.projectName)}</strong> (${m(a.teamName)}) \u2022
    <a href="${m(a.githubUrl)}" target="_blank" rel="noopener">UPTPC/${m(a.githubRepo)}</a> \u2022
    R\xFAbrica: <strong>${a.rubricScore.toFixed(2)}</strong> + Manual: <strong>${a.manualBonusScore.toFixed(2)}</strong> =
    <strong style="color: var(--uptpc-blue);">${a.totalScore.toFixed(2)} pts</strong>
  `,n("eval-bonus-score").value=String(a.manualBonusScore),n("eval-notes").value=a.evaluatorNotes;let d=n("freeze-status-label"),v=n("btn-toggle-freeze");if(d.innerHTML=N(a.mainFrozen),v.textContent=a.mainFrozen?"Descongelar main":"Congelar main",v.className=a.mainFrozen?"btn btn-sm btn-outline-success":"btn btn-sm btn-outline-danger",r.user&&T(r.user.role)){let b=await u(`/teams/${a.id}/scores`),c=new Map(b.scores.map(y=>[y.rubricId,y.score])),p=n("rubric-score-inputs");r.rubrics.length===0?p.innerHTML='<div class="small text-muted">Agrega criterios en la columna de R\xFAbrica para calificar.</div>':p.innerHTML=r.rubrics.map(y=>`
        <div class="d-flex justify-content-between align-items-center gap-2 border rounded p-2">
          <div class="small">
            <div class="fw-semibold">${m(y.title)}</div>
            <div class="text-muted">M\xE1ximo: ${y.maxPoints} pts</div>
          </div>
          <input type="number" class="form-control form-control-sm rubric-score-input" style="width: 110px;"
            data-rubric-id="${y.id}" min="0" max="${y.maxPoints}" step="0.5"
            value="${c.get(y.id)??0}">
        </div>`).join("")}}function ie(){let e=n("eval-team-select"),t=e.value;e.innerHTML="";for(let a of r.teams){let i=document.createElement("option");i.value=String(a.id),i.textContent=`${a.teamName} \u2014 ${a.projectName}`,e.appendChild(i)}t&&r.teams.some(a=>String(a.id)===t)&&(e.value=t)}async function I(){if(!r.user||!S(r.user.role))return;let e=await u("/users");r.users=e.users;let t=n("users-table-body");t.innerHTML=r.users.map(a=>{let s=a.username==="CIENCIA_TECNOLOGIA"||a.role==="SUPER_ADMIN"?`<button type="button" class="btn btn-sm btn-outline-uptpc" data-bs-toggle="modal" data-bs-target="#change-password-modal">
             <i class="bi bi-key me-1"></i>Cambiar mi clave
           </button>`:`<div class="d-inline-flex gap-1">
             <button type="button" class="btn btn-sm btn-outline-primary btn-edit-user" data-id="${a.id}" title="Editar / Cambiar clave">
               <i class="bi bi-pencil"></i>
             </button>
             <button type="button" class="btn btn-sm ${a.isActive?"btn-outline-warning":"btn-outline-success"} btn-toggle-user"
               data-id="${a.id}" data-active="${a.isActive?"1":"0"}" title="${a.isActive?"Desactivar":"Activar"}">
               <i class="bi ${a.isActive?"bi-pause-circle":"bi-play-circle"}"></i>
             </button>
             <button type="button" class="btn btn-sm btn-outline-danger btn-delete-user" data-id="${a.id}" title="Eliminar cuenta">
               <i class="bi bi-trash"></i>
             </button>
           </div>`;return`
        <tr>
          <td class="fw-bold">${m(a.username)}</td>
          <td>${m(a.displayName)}</td>
          <td>${D(a.role)}</td>
          <td>${a.isActive?'<span class="badge bg-success">Activo</span>':'<span class="badge bg-secondary">Inactivo</span>'}</td>
          <td class="text-end">${s}</td>
        </tr>
      `}).join(""),t.querySelectorAll(".btn-edit-user").forEach(a=>{a.addEventListener("click",()=>{let i=Number(a.dataset.id),s=r.users.find(o=>o.id===i);s&&(n("edit-user-id").value=String(s.id),n("edit-user-username").value=s.username,n("edit-user-display").value=s.displayName,n("edit-user-role").value=s.role==="ADMIN"?"ADMIN":"EVALUADOR",n("edit-user-password").value="",n("edit-user-active").checked=s.isActive,Y("edit-user-modal"))})}),t.querySelectorAll(".btn-toggle-user").forEach(a=>{a.addEventListener("click",async()=>{let i=a,s=Number(i.dataset.id),o=i.dataset.active==="1";try{await u(`/users/${s}`,{method:"PATCH",body:{isActive:!o}}),await I(),l(o?"Cuenta desactivada en Turso.":"Cuenta activada en Turso.","success","Estado de Cuenta")}catch(d){l(d instanceof Error?d.message:"Error actualizando usuario.","danger")}})}),t.querySelectorAll(".btn-delete-user").forEach(a=>{a.addEventListener("click",async()=>{let i=Number(a.dataset.id),s=r.users.find(o=>o.id===i);if(!(!s||!window.confirm(`\xBFEliminar definitivamente la cuenta "${s.username}"?`)))try{await u(`/users/${i}`,{method:"DELETE"}),await I(),l(`Cuenta "${s.username}" eliminada de Turso.`,"success","Usuario Eliminado")}catch(o){l(o instanceof Error?o.message:"Error eliminando cuenta.","danger")}})})}async function M(){let e=await u("/olympiads?scope=all");r.olympiads=e.olympiads,le()}async function g(e=!0){if(!r.selectedOlympiadId){r.teams=[],r.rubrics=[],ae(),ne(),ie(),await V();return}let[t,a]=await Promise.all([u(`/teams?olympiadId=${r.selectedOlympiadId}`),u(`/rubrics?olympiadId=${r.selectedOlympiadId}`)]);r.teams=t.teams,r.rubrics=a.rubrics,ae(),ne(),e&&(ie(),await V())}async function re(e){r.user=e,ge(e),await M(),await Promise.all([g(!0),I()]),oe(),f(e.role)&&r.olympiads.length===0&&G()}async function ye(){te("admin"),W(),B(U),B(j),B(_),n("btn-jump-create-olympiad").addEventListener("click",()=>G()),n("btn-empty-create-oly").addEventListener("click",()=>G()),n("login-form").addEventListener("submit",async e=>{e.preventDefault();let t=n("login-username").value.trim(),a=n("login-password").value;try{let i=await u("/auth/login",{method:"POST",body:{username:t,password:a}});await re(i.user),R("admin-alert",`Sesi\xF3n iniciada como ${i.user.displayName} (${i.user.role}).`,"success")}catch(i){l(i instanceof Error?i.message:"Error al iniciar sesi\xF3n.","danger","Error de Autenticaci\xF3n")}}),n("btn-logout").addEventListener("click",async()=>{se(),await u("/auth/logout",{method:"POST"}),r.user=null,n("admin-workspace").classList.add("d-none"),n("session-bar").classList.add("d-none"),n("login-view").classList.remove("d-none")}),n("change-password-form").addEventListener("submit",async e=>{e.preventDefault();let t=n("my-current-password").value,a=n("my-new-password").value,i=n("my-confirm-password").value;if(a!==i){l("La confirmaci\xF3n no coincide con la nueva contrase\xF1a.","warning","Validaci\xF3n");return}try{await u("/auth/password",{method:"PATCH",body:{currentPassword:t,newPassword:a}}),n("change-password-form").reset(),w("change-password-modal"),l("Tu contrase\xF1a ha sido actualizada correctamente en Turso.","success","Contrase\xF1a Actualizada")}catch(s){l(s instanceof Error?s.message:"Error cambiando contrase\xF1a.","danger")}}),n("admin-olympiad-select").addEventListener("change",e=>{r.selectedOlympiadId=Number(e.target.value)||null,le(),g(!0)}),n("toggle-live-poll").addEventListener("change",()=>oe()),n("btn-refresh-now").addEventListener("click",()=>void g(!0)),n("btn-sync-github-now").addEventListener("click",async()=>{if(!r.selectedOlympiadId)return;let e=n("btn-sync-github-now");e.disabled=!0;try{let t=await u("/sync",{method:"POST",body:{olympiadId:r.selectedOlympiadId}});await g(!0),l(`GitHub sincronizado en Turso: ${t.syncedTeams} equipo(s), ${t.newLogs} nuevo(s) evento(s).`,t.errors.length>0?"warning":"success","Sincronizaci\xF3n GitHub \u2192 Turso",[{label:"Equipos sincronizados",value:String(t.syncedTeams)},{label:"Nuevos eventos",value:String(t.newLogs)},{label:"Errores",value:String(t.errors.length)}])}catch(t){l(t instanceof Error?t.message:"Error sincronizando GitHub.","danger")}finally{e.disabled=!1}}),n("create-olympiad-form").addEventListener("submit",async e=>{e.preventDefault();try{let t=await u("/olympiads",{method:"POST",body:{name:n("new-oly-name").value.trim(),slug:n("new-oly-slug").value.trim(),githubTopic:n("new-oly-topic").value.trim(),category:z(U),maxMembers:Number(n("new-oly-max-members").value),status:n("new-oly-status").value}});n("create-olympiad-form").reset(),n("new-oly-max-members").value="4",q(U,L),r.selectedOlympiadId=t.olympiad.id,await M(),await g(!0),l(`Olimpiada "${t.olympiad.name}" creada correctamente en Turso.`,"success","Olimpiada Creada",[{label:"Nombre",value:t.olympiad.name},{label:"Categor\xEDa",value:t.olympiad.category},{label:"M\xE1x. integrantes",value:String(t.olympiad.maxMembers)},{label:"Estado",value:t.olympiad.status}])}catch(t){l(t instanceof Error?t.message:"Error creando olimpiada.","danger")}}),n("btn-quick-toggle-status").addEventListener("click",async()=>{let e=E();if(!e||!r.user||!f(r.user.role))return;let t=e.status==="ACTIVE"?"CLOSED":"ACTIVE";try{await u(`/olympiads/${e.id}`,{method:"PATCH",body:{status:t}}),await M(),l(t==="ACTIVE"?`Olimpiada "${e.name}" ABIERTA para inscripciones.`:`Olimpiada "${e.name}" CERRADA (solo consulta de resultados).`,"success","Estado Actualizado")}catch(a){l(a instanceof Error?a.message:"Error cambiando estado.","danger")}}),n("btn-open-duplicate").addEventListener("click",()=>{let e=E();if(!e)return;let t=J(e);n("dup-oly-name").value=t.name,n("dup-oly-slug").value=t.slug,n("dup-oly-topic").value=t.githubTopic,n("dup-oly-max-members").value=String(e.maxMembers),q(_,e.category),n("dup-oly-status").value="DRAFT",n("dup-copy-rubrics").checked=!0,n("dup-oly-template").value=e.readmeTemplate}),n("duplicate-olympiad-form").addEventListener("submit",async e=>{e.preventDefault();let t=E();if(t)try{let a=await u(`/olympiads/${t.id}/duplicate`,{method:"POST",body:{name:n("dup-oly-name").value.trim(),slug:n("dup-oly-slug").value.trim(),githubTopic:n("dup-oly-topic").value.trim(),category:z(_),maxMembers:Number(n("dup-oly-max-members").value),status:n("dup-oly-status").value,copyRubrics:n("dup-copy-rubrics").checked,readmeTemplate:n("dup-oly-template").value}});w("duplicate-olympiad-modal"),r.selectedOlympiadId=a.olympiad.id,await M(),await g(!0),l(`Edici\xF3n "${a.olympiad.name}" duplicada correctamente en Turso.`,"success","Edici\xF3n Duplicada",[{label:"Nueva edici\xF3n",value:a.olympiad.name},{label:"Categor\xEDa",value:a.olympiad.category},{label:"M\xE1x. integrantes",value:String(a.olympiad.maxMembers)},{label:"R\xFAbricas copiadas",value:String(a.copiedRubricsCount)}])}catch(a){l(a instanceof Error?a.message:"Error duplicando olimpiada.","danger")}}),n("edit-olympiad-form").addEventListener("submit",async e=>{if(e.preventDefault(),!r.selectedOlympiadId||!r.user)return;let t={readmeTemplate:n("edit-oly-template").value};f(r.user.role)&&(t.name=n("edit-oly-name").value.trim(),t.slug=n("edit-oly-slug").value.trim(),t.githubTopic=n("edit-oly-topic").value.trim(),t.category=z(j),t.maxMembers=Number(n("edit-oly-max-members").value),t.status=n("edit-oly-status").value);try{let a=await u(`/olympiads/${r.selectedOlympiadId}`,{method:"PATCH",body:t});await M(),l("Olimpiada y plantilla README.md actualizadas en Turso.","success","Cambios Guardados en Turso",[{label:"Olimpiada",value:a.olympiad.name},{label:"Categor\xEDa",value:a.olympiad.category},{label:"M\xE1x. integrantes",value:String(a.olympiad.maxMembers)},{label:"Estado",value:a.olympiad.status},{label:"Plantilla README.md",value:`${a.olympiad.readmeTemplate.length} caracteres`}])}catch(a){l(a instanceof Error?a.message:"Error guardando olimpiada.","danger","Error al Guardar en Turso")}}),n("btn-delete-olympiad").addEventListener("click",async()=>{let e=E();if(!(!e||!window.confirm(`\xBFEliminar la olimpiada "${e.name}" y todos sus equipos/r\xFAbricas en Turso?`)))try{await u(`/olympiads/${e.id}`,{method:"DELETE"}),r.selectedOlympiadId=null,await M(),await g(!0),l(`Olimpiada "${e.name}" eliminada de Turso.`,"success","Olimpiada Eliminada")}catch(t){l(t instanceof Error?t.message:"Error eliminando olimpiada.","danger")}}),n("edit-oly-max-members").addEventListener("change",()=>{let e=Number(n("edit-oly-max-members").value);if(!Number.isInteger(e)||e<1||e>20)return;let t=n("edit-oly-template");t.value=P(t.value,e),F(e)}),n("dup-oly-max-members").addEventListener("change",()=>{let e=Number(n("dup-oly-max-members").value);if(!Number.isInteger(e)||e<1||e>20)return;let t=n("dup-oly-template");t.value=P(t.value,e)}),n("btn-preview-readme").addEventListener("click",()=>{let e=E(),t=Math.max(1,Math.min(20,Math.trunc(Number(n("edit-oly-max-members").value)||e?.maxMembers||4))),a=n("edit-oly-name").value.trim()||e?.name||"Olimpiada UPTPC",i=n("edit-oly-slug").value.trim()||e?.slug||"olimpiada",s=n("edit-oly-template").value,o=Array.from({length:t},(v,b)=>({name:`Integrante Ejemplo ${b+1}`,github:`usuario${b+1}`})),d=K(s,{projectName:"Sistema Inteligente UPTPC",teamName:"Equipo Innovaci\xF3n",description:"Descripci\xF3n generada autom\xE1ticamente con los datos registrados por el equipo.",members:o,repoUrl:`https://github.com/UPTPC/${i}-equipo-innovacion`,repoSlug:`${i}-equipo-innovacion`,olympiadName:a});n("preview-readme-subtitle").textContent=`Simulaci\xF3n con {{NOMBRE_PROYECTO}}, {{NOMBRE_EQUIPO}} y ${t} integrante(s)`,n("preview-readme-content").textContent=d,Y("preview-readme-modal")}),n("btn-restore-template").addEventListener("click",async()=>{try{let e=E(),t=Number(n("edit-oly-max-members").value)||e?.maxMembers||4,a=await u(`/olympiads/default-template?maxMembers=${t}`);n("edit-oly-template").value=a.template,F(t),R("admin-alert",`Borrador oficial cargado con ${t} espacio(s) de integrantes (recuerda presionar Guardar).`,"info")}catch(e){l(e instanceof Error?e.message:"Error cargando plantilla.","danger")}}),n("add-rubric-form").addEventListener("submit",async e=>{if(e.preventDefault(),!!r.selectedOlympiadId)try{await u("/rubrics",{method:"POST",body:{olympiadId:r.selectedOlympiadId,title:n("rubric-title").value.trim(),maxPoints:Number(n("rubric-max").value),description:n("rubric-desc").value.trim(),sortOrder:r.rubrics.length+1}}),n("add-rubric-form").reset(),await g(!0),l("Criterio de r\xFAbrica agregado correctamente en Turso.","success","R\xFAbrica Actualizada")}catch(t){l(t instanceof Error?t.message:"Error creando criterio.","danger")}}),n("edit-rubric-form").addEventListener("submit",async e=>{e.preventDefault();let t=Number(n("edit-rubric-id").value);if(t)try{await u(`/rubrics/${t}`,{method:"PATCH",body:{title:n("edit-rubric-title").value.trim(),maxPoints:Number(n("edit-rubric-max").value),description:n("edit-rubric-desc").value.trim()}}),w("edit-rubric-modal"),await g(!0),l("Criterio de r\xFAbrica actualizado en Turso.","success","R\xFAbrica Actualizada")}catch(a){l(a instanceof Error?a.message:"Error actualizando criterio.","danger")}}),n("eval-team-select").addEventListener("change",()=>void V()),n("btn-open-edit-team").addEventListener("click",()=>{let e=Number(n("eval-team-select").value),t=r.teams.find(a=>a.id===e);t&&(n("edit-team-project").value=t.projectName,n("edit-team-name").value=t.teamName,n("edit-team-desc").value=t.description,n("edit-team-members").value=t.members.map(a=>`${a.name} | @${a.github}`).join(`
`))}),n("edit-team-form").addEventListener("submit",async e=>{e.preventDefault();let t=Number(n("eval-team-select").value);if(!t)return;let i=n("edit-team-members").value.split(`
`).map(s=>s.trim()).filter(Boolean).map(s=>{let[o,d]=s.split("|");return{name:(o||"").trim(),github:(d||"").trim().replace(/^@+/,"")}});try{await u(`/teams/${t}`,{method:"PATCH",body:{projectName:n("edit-team-project").value.trim(),teamName:n("edit-team-name").value.trim(),description:n("edit-team-desc").value.trim(),...i.length>0?{members:i}:{}}}),w("edit-team-modal"),await g(!0),l("Datos del equipo actualizados en Turso.","success","Equipo Actualizado")}catch(s){l(s instanceof Error?s.message:"Error actualizando equipo.","danger")}}),n("btn-delete-team").addEventListener("click",async()=>{let e=Number(n("eval-team-select").value),t=r.teams.find(a=>a.id===e);if(!(!t||!window.confirm(`\xBFEliminar el equipo "${t.teamName}" de Turso?`)))try{await u(`/teams/${t.id}`,{method:"DELETE"}),await g(!0),l(`Equipo "${t.teamName}" eliminado de Turso.`,"success","Equipo Eliminado")}catch(a){l(a instanceof Error?a.message:"Error eliminando equipo.","danger")}}),n("rubric-scores-form").addEventListener("submit",async e=>{e.preventDefault();let t=Number(n("eval-team-select").value);if(!t)return;let a=[];document.querySelectorAll(".rubric-score-input").forEach(i=>{let s=i;a.push({rubricId:Number(s.dataset.rubricId),score:Number(s.value)})});try{await u(`/teams/${t}/rubric-scores`,{method:"PUT",body:{scores:a}}),await g(!0),l("Puntajes de r\xFAbrica guardados en Turso.","success","Evaluaci\xF3n Guardada")}catch(i){l(i instanceof Error?i.message:"Error guardando r\xFAbrica.","danger")}}),n("bonus-score-form").addEventListener("submit",async e=>{e.preventDefault();let t=Number(n("eval-team-select").value);if(t)try{await u(`/teams/${t}/bonus`,{method:"PATCH",body:{manualBonusScore:Number(n("eval-bonus-score").value),evaluatorNotes:n("eval-notes").value.trim()}}),await g(!0),l("Puntaje manual del evaluador actualizado en Turso.","success","Puntaje Guardado")}catch(a){l(a instanceof Error?a.message:"Error guardando puntaje manual.","danger")}}),n("btn-toggle-freeze").addEventListener("click",async()=>{let e=Number(n("eval-team-select").value),t=r.teams.find(a=>a.id===e);if(t)try{let a=await u(`/teams/${t.id}/freeze`,{method:"PATCH",body:{freeze:!t.mainFrozen}});await g(!0);let i=a.githubBranchProtection.warning?`Estado main actualizado. ${a.githubBranchProtection.warning}`:"Estado de rama main actualizado correctamente.";l(i,a.githubBranchProtection.warning?"warning":"success","Control de Rama main")}catch(a){l(a instanceof Error?a.message:"Error cambiando congelamiento.","danger")}}),n("create-user-form").addEventListener("submit",async e=>{e.preventDefault();try{await u("/users",{method:"POST",body:{username:n("new-user-username").value.trim(),displayName:n("new-user-display").value.trim(),role:n("new-user-role").value,password:n("new-user-password").value}}),n("create-user-form").reset(),await I(),l("Cuenta creada correctamente en Turso.","success","Usuario Creado")}catch(t){l(t instanceof Error?t.message:"Error creando cuenta.","danger")}}),n("edit-user-form").addEventListener("submit",async e=>{e.preventDefault();let t=Number(n("edit-user-id").value);if(!t)return;let a={displayName:n("edit-user-display").value.trim(),role:n("edit-user-role").value,isActive:n("edit-user-active").checked},i=n("edit-user-password").value.trim();i&&(a.password=i);try{await u(`/users/${t}`,{method:"PATCH",body:a}),w("edit-user-modal"),await I(),l("Cuenta actualizada correctamente en Turso.","success","Usuario Actualizado")}catch(s){l(s instanceof Error?s.message:"Error actualizando cuenta.","danger")}});try{let e=await u("/auth/me");e.user&&await re(e.user)}catch{}}ye();
//# sourceMappingURL=admin.js.map
