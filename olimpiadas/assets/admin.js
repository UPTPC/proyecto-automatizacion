var me=Object.defineProperty;var ue=(i,a,e)=>a in i?me(i,a,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[a]=e;var K=(i,a,e)=>ue(i,typeof a!="symbol"?a+"":a,e);var P=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],w=P[0];function Z(i){let a=o=>{let d=!1;return{next:o.replace(/\b(20\d{2})\b/g,b=>(d=!0,String(Number(b)+1))),bumped:d}},e=a(i.name),n=a(i.slug),r=a(i.githubTopic);return{name:e.bumped?e.next:`${i.name} (Nueva Edici\xF3n)`.slice(0,120),slug:n.bumped?H(n.next,40):H(`${i.slug}-edicion`,40),githubTopic:r.bumped?H(r.next,35):H(`${i.githubTopic}-nueva`,35)}}function H(i,a=48){return i.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").replace(/-{2,}/g,"-").slice(0,a).replace(/-+$/g,"")}function O(i){return i==="SUPER_ADMIN"}function T(i){return i==="SUPER_ADMIN"}function f(i){return i==="SUPER_ADMIN"||i==="ADMIN"}function k(i){return i==="SUPER_ADMIN"||i==="ADMIN"}function C(i){if(!i)return"Sin registro";let a=i.includes("T")?i:`${i.replace(" ","T")}Z`,e=new Date(a);return Number.isNaN(e.getTime())?i:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(e)}function D(i,a){let e=Math.max(1,Math.min(20,Math.trunc(a)||4)),n=i.replace(/\r\n/g,`
`),r=Array.from({length:e},(g,b)=>`- {{INTEGRANTE_${b+1}}}`).join(`
`),o="(?:^[ \\t]*[-*][ \\t]*\\{\\{\\s*INTEGRANTE_\\d+\\s*\\}\\}[ \\t]*(?:\\n|$))+";if(new RegExp(o,"m").test(n))return n.replace(new RegExp(o,"gm"),`${r}
`);let d=/^(#[ \t]*Integrantes[^\n]*\n)/im;return d.test(n)?n.replace(d,`$1${r}
`):n}var pe=`# Nombre del Proyecto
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
`;function W(i,a){let n=(i.trim()?i:pe).replace(/\r\n/g,`
`),r=4;for(let l of n.matchAll(/\{\{\s*INTEGRANTE_(\d+)\s*\}\}/g)){let p=Number(l[1]);Number.isFinite(p)&&p>r&&(r=p)}let o=Math.max(r,a.members.length),d=[];for(let l=1;l<=o;l++){let p=new RegExp(`\\{\\{\\s*INTEGRANTE_${l}\\s*\\}\\}`,"g"),y=new RegExp(`^[ \\t]*[-*][ \\t]*\\{\\{\\s*INTEGRANTE_${l}\\s*\\}\\}[ \\t]*(?:\\n|$)`,"gm"),A=a.members[l-1];if(A){let h=`${A.name} (@${A.github})`;p.test(n)?n=n.replace(p,h):d.push(`- ${h}`)}else p.test(n)&&(n=n.replace(y,""),n=n.replace(p,""))}if(d.length>0){let l=d.join(`
`);/#[ \t]*Integrantes/i.test(n)?n=n.replace(/^(#[ \t]*Integrantes[^\n]*\n(?:[ \t]*[-*][^\n]*\n)*)/im,`$1${l}
`):n.includes("# Descripci\xF3n del Proyecto")?n=n.replace("# Descripci\xF3n del Proyecto",`${l}

# Descripci\xF3n del Proyecto`):n+=`
${l}`}let g=a.members.map(l=>`- ${l.name} (@${l.github})`).join(`
`);n=n.replace(/\{\{\s*INTEGRANTES\s*\}\}/g,g);let b=[[/\{\{\s*NOMBRE_PROYECTO\s*\}\}/g,a.projectName],[/\{\{\s*NOMBRE_EQUIPO\s*\}\}/g,a.teamName],[/\{\{\s*DESCRIPCION_PROYECTO\s*\}\}/g,a.description||"Proyecto participante en las Olimpiadas de Programaci\xF3n UPTPC."],[/\{\{\s*REPO_URL\s*\}\}/g,a.repoUrl],[/\{\{\s*REPO_SLUG\s*\}\}/g,a.repoSlug],[/\{\{\s*NOMBRE_OLIMPIADA\s*\}\}/g,a.olympiadName]];for(let[l,p]of b)n=n.replace(l,()=>p);return`${n.replace(/\n{3,}/g,`

`).trim()}
`}var be="/olimpiadas/api",$=class extends Error{constructor(e,n){super(n);K(this,"status");this.status=e}};async function u(i,a={}){let e=await fetch(`${be}${i}`,{method:a.method??"GET",credentials:"same-origin",headers:a.body!==void 0?{"Content-Type":"application/json"}:void 0,body:a.body!==void 0?JSON.stringify(a.body):void 0}),n;try{n=await e.json()}catch{throw new $(e.status,`Respuesta inv\xE1lida del servidor (HTTP ${e.status}).`)}if(!e.ok||!n.ok){let r=n.ok?`Error HTTP ${e.status}`:n.error;throw new $(e.status,r)}return n.data}function m(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function t(i){let a=document.getElementById(i);if(!a)throw new Error(`Elemento #${i} no encontrado en el DOM.`);return a}function R(i,a,e="info"){let n=document.getElementById(i);n&&(n.innerHTML=`
    <div class="alert alert-${e} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${m(a)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}var ge={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function ye(){let i=document.getElementById("uptpc-feedback-modal");return i||(i=document.createElement("div"),i.id="uptpc-feedback-modal",i.className="modal fade",i.tabIndex=-1,i.setAttribute("aria-hidden","true"),i.innerHTML=`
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
  `,document.body.appendChild(i),i)}function Q(i,a){let e=i.variant??"info";a&&R(a,i.message,e);let n=ge[e],r=ye(),o=t("uptpc-fb-header"),d=t("uptpc-fb-close-x"),g=t("uptpc-fb-title"),b=t("uptpc-fb-icon"),l=t("uptpc-fb-message"),p=t("uptpc-fb-details"),y=t("uptpc-fb-ok");o.className=`modal-header ${n.headerCls}`,o.style.background=e==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",d.className=e==="warning"?"btn-close":"btn-close btn-close-white",g.textContent=i.title??n.defaultTitle,b.className=`bi ${n.iconCls}`,l.textContent=i.message,y.className=`btn btn-sm px-4 ${n.btnCls}`,i.details&&i.details.length>0?(p.classList.remove("d-none"),p.innerHTML=i.details.map(h=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${m(h.label)}:</span>
             <span class="fw-semibold text-end">${m(h.value)}</span>
           </div>`).join("")):(p.classList.add("d-none"),p.innerHTML=""),window.bootstrap?.Modal?.getOrCreateInstance(r).show()}function ee(i){let e={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[i]??{cls:"text-bg-secondary",label:i};return`<span class="badge ${e.cls}">${m(e.label)}</span>`}function U(i){return`<span class="badge ${{SUPER_ADMIN:"bg-primary",ADMIN:"bg-info text-dark",EVALUADOR:"bg-warning text-dark"}[i]??"bg-secondary"}">${m(i)}</span>`}function N(i){return i?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function te(i=document){i.querySelectorAll("[data-toggle-password]").forEach(a=>{a.dataset.pwBound!=="1"&&(a.dataset.pwBound="1",a.addEventListener("click",()=>{let e=a.dataset.togglePassword;if(!e)return;let n=document.getElementById(e);if(!n)return;let r=n.type==="text";n.type=r?"password":"text";let o=a.querySelector("i");o&&(o.className=r?"bi bi-eye":"bi bi-eye-slash"),a.setAttribute("aria-label",r?"Mostrar contrase\xF1a":"Ocultar contrase\xF1a")}))})}function ae(i,a={}){return i.length===0?`
      <tr>
        <td colspan="${a.showNotes?9:8}" class="text-center text-muted py-4">
          ${m(a.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `:i.map(e=>{let n=e.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>':e.rank===2?'<span class="badge bg-secondary">#2</span>':e.rank===3?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>':`<span class="fw-semibold text-muted">#${e.rank}</span>`,r=e.members.map(d=>`@${d.github}`).join(", "),o=a.showNotes?`<td class="small text-muted">${m(e.evaluatorNotes||"\u2014")}</td>`:"";return`
        <tr>
          <td class="text-center align-middle">${n}</td>
          <td class="align-middle">
            <div class="fw-bold">${m(e.projectName)}</div>
            <div class="small text-muted">Equipo: ${m(e.teamName)}</div>
            <div class="small text-secondary">${m(r)}</div>
          </td>
          <td class="align-middle">
            <a href="${m(e.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold" style="color: var(--uptpc-blue);">
              <i class="bi bi-github me-1"></i>UPTPC/${m(e.githubRepo)}
            </a>
            <div class="small text-muted">Sync: ${m(C(e.lastSyncedAt))}</div>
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
          ${o}
        </tr>
      `}).join("")}function ne(i){let a=document.getElementById("uptpc-header");a&&(a.className="uptpc-header",a.innerHTML=`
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
          <a href="/olimpiadas/" class="btn btn-sm btn-shimmer ${i==="portal"?"btn-uptpc":"btn-outline-uptpc"}">
            <i class="bi bi-trophy me-1"></i>Portal Olimpiadas
          </a>
          <a href="/olimpiadas/admin/" class="btn btn-sm btn-shimmer ${i==="admin"?"btn-uptpc":"btn-outline-uptpc"}">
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
    `)}var s={user:null,olympiads:[],selectedOlympiadId:null,teams:[],rubrics:[],users:[],pollTimer:null},S="__CUSTOM__",_={selectId:"new-oly-category-select",customInputId:"new-oly-category-custom"},q={selectId:"edit-oly-category-select",customInputId:"edit-oly-category-custom"},B={selectId:"dup-oly-category-select",customInputId:"dup-oly-category-custom"};function c(i,a="info",e,n){Q({title:e,message:i,variant:a,details:n},"admin-alert")}function I(i){let a=t(i);window.bootstrap?.Modal?.getOrCreateInstance(a).hide()}function J(i){let a=t(i);window.bootstrap?.Modal?.getOrCreateInstance(a).show()}function F(){t("tab-btn-olympiads").click(),window.setTimeout(()=>{let a=document.getElementById("new-oly-name");a?.focus(),a?.scrollIntoView({behavior:"smooth",block:"center"})},150)}function z(i){let a=t(i.selectId),e=t(i.customInputId);a.innerHTML=[...P.map(n=>`<option value="${m(n)}">${m(n)}</option>`),`<option value="${S}">Otra categor\xEDa (personalizada)...</option>`].join(""),a.addEventListener("change",()=>{let n=a.value===S;e.classList.toggle("d-none",!n),e.required=n,n&&e.focus()})}function V(i,a){let e=t(i.selectId),n=t(i.customInputId),r=a.trim()||w;P.includes(r)?(e.value=r,n.value="",n.classList.add("d-none"),n.required=!1):(e.value=S,n.value=r,n.classList.remove("d-none"),n.required=!0)}function G(i){let a=t(i.selectId);return a.value===S?t(i.customInputId).value.trim()||w:a.value||w}function Y(i){let a=Math.max(1,Math.min(20,Math.trunc(i)||4)),e=document.getElementById("edit-oly-members-hint");e&&(e.textContent=a===1?"{{INTEGRANTE_1}}":`{{INTEGRANTE_1}}..{{INTEGRANTE_${a}}}`)}function E(){return s.olympiads.find(i=>i.id===s.selectedOlympiadId)}function le(){s.pollTimer!==null&&(window.clearInterval(s.pollTimer),s.pollTimer=null)}var ve=3*1024*1024,Ee=new Set(["image/png","image/jpeg","image/webp","image/gif"]);function L(i,a,e=""){let n=t(`${i}-image-url`),r=t(`${i}-image-file`),o=t(`${i}-image-clear`),d=t(`${i}-image-status`),g=t(`${i}-image-preview-wrap`),b=t(`${i}-image-preview`),l=(a||"").trim();n.value=l,l?(b.src=l,g.classList.remove("d-none"),o.classList.remove("d-none"),d.innerHTML=e||`<i class="bi bi-cloud-check-fill text-success me-1"></i>Imagen en Cloudflare R2 (<a href="${m(l)}" target="_blank" rel="noopener">ver archivo</a>)`):(b.removeAttribute("src"),g.classList.add("d-none"),o.classList.add("d-none"),r.value="",d.textContent=e)}function Te(i){return Ee.has(i.type)?i.size>ve?Promise.reject(new Error("La imagen supera el l\xEDmite m\xE1ximo permitido de 3 MB.")):new Promise((a,e)=>{let n=new FileReader;n.onload=()=>{if(typeof n.result!="string"){e(new Error("No se pudo leer la imagen seleccionada."));return}a({base64Data:n.result,contentType:i.type})},n.onerror=()=>e(new Error("Error leyendo el archivo de imagen.")),n.readAsDataURL(i)}):Promise.reject(new Error("Formato no soportado. Usa PNG, JPG, WEBP o GIF."))}function j(i,a,e){let n=t(`${i}-image-file`),r=t(`${i}-image-clear`),o=t(`${i}-image-status`),d=t(`${i}-image-url`);n.addEventListener("change",async()=>{let g=n.files?.[0];if(!g)return;let b=e?document.getElementById(e):null;b&&(b.disabled=!0),r.disabled=!0,o.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Subiendo imagen a Cloudflare R2...';try{let l=await Te(g),p=document.getElementById(a)?.value.trim()||i,y=await u("/uploads/olympiad-image",{method:"POST",body:{base64Data:l.base64Data,contentType:l.contentType,slugHint:p}});L(i,y.imageUrl,`<i class="bi bi-cloud-check-fill text-success me-1"></i>Subida a R2 (${Math.round(y.sizeBytes/1024)} KB). <a href="${m(y.imageUrl)}" target="_blank" rel="noopener">Ver imagen</a>`)}catch(l){n.value="",L(i,d.value||null),c(l instanceof Error?l.message:"No se pudo subir la imagen a Cloudflare R2.","danger","Error al Subir Imagen (R2)")}finally{r.disabled=!1,b&&(b.disabled=!1)}}),r.addEventListener("click",()=>{L(i,null,i==="edit-oly"?"Imagen quitada (haz clic en Guardar para aplicar).":"")})}function ce(){le(),!(!t("toggle-live-poll").checked||!s.user)&&(s.pollTimer=window.setInterval(()=>{document.visibilityState==="visible"&&s.user&&s.selectedOlympiadId&&v(!1)},1e4))}function fe(i){t("login-view").classList.add("d-none"),t("admin-workspace").classList.remove("d-none");let a=t("session-bar");a.classList.remove("d-none"),a.classList.add("d-flex"),t("session-user-label").textContent=`${i.displayName} (${i.username})`,t("session-role-badge").innerHTML=U(i.role);let e=T(i.role),n=f(i.role);t("nav-item-olympiads").classList.toggle("d-none",!n),t("create-olympiad-col").classList.toggle("d-none",!e),t("edit-olympiad-col").className=e?"col-lg-7":"col-12",t("super-admin-oly-fields").classList.toggle("d-none",!e),t("btn-delete-olympiad").classList.toggle("d-none",!e),t("rubrics-config-col").classList.toggle("d-none",!f(i.role)),t("team-eval-col").className=f(i.role)?"col-lg-7":"col-12",t("rubric-scores-form").classList.toggle("d-none",!f(i.role));let r=t("super-admin-team-crud");r.classList.toggle("d-none",!e),r.classList.toggle("d-flex",e);let o=t("freeze-control-box");o.classList.toggle("d-none",!k(i.role)),o.classList.toggle("d-flex",k(i.role)),t("nav-item-users").classList.toggle("d-none",!O(i.role));let d=t("quick-oly-actions");d.classList.toggle("d-none",!e),d.classList.toggle("d-flex",e)}function de(){let i=t("admin-olympiad-select"),a=t("admin-olympiad-badge"),e=t("admin-olympiad-category"),n=t("btn-quick-toggle-status"),r=t("btn-open-duplicate"),o=t("btn-delete-olympiad"),d=t("empty-olympiads-cta"),b=!!(s.user&&T(s.user.role))&&s.olympiads.length===0;if(d.classList.toggle("d-none",!b),d.classList.toggle("d-flex",b),s.olympiads.length===0){i.innerHTML='<option value="">Sin olimpiadas creadas</option>',a.innerHTML="",e.textContent="",n.disabled=!0,r.disabled=!0,o.disabled=!0,t("edit-oly-template").value="";return}if(i.innerHTML=s.olympiads.map(p=>`<option value="${p.id}">${m(p.name)} \u2022 ${m(p.category)} (${m(p.status)})</option>`).join(""),!s.selectedOlympiadId||!s.olympiads.some(p=>p.id===s.selectedOlympiadId)){let p=s.olympiads.find(y=>y.status==="ACTIVE")??s.olympiads[0];s.selectedOlympiadId=p?.id??null}s.selectedOlympiadId&&(i.value=String(s.selectedOlympiadId));let l=E();n.disabled=!l,r.disabled=!l,o.disabled=!l,l&&(a.innerHTML=ee(l.status),e.innerHTML=`<span class="badge bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-tag-fill me-1"></i>${m(l.category)}</span> <span class="badge bg-light text-dark border ms-1">M\xE1x. ${l.maxMembers} integrantes</span> Topic: <code>${m(l.githubTopic)}</code>`,t("edit-oly-name").value=l.name,t("edit-oly-slug").value=l.slug,t("edit-oly-topic").value=l.githubTopic,t("edit-oly-status").value=l.status,t("edit-oly-max-members").value=String(l.maxMembers),t("edit-oly-description").value=l.description||"",L("edit-oly",l.imageUrl),V(q,l.category),t("edit-oly-template").value=l.readmeTemplate,Y(l.maxMembers),l.status==="ACTIVE"?(n.className="btn btn-sm btn-outline-danger",n.innerHTML='<i class="bi bi-lock-fill me-1"></i>Cerrar Olimpiada'):(n.className="btn btn-sm btn-outline-success",n.innerHTML='<i class="bi bi-unlock-fill me-1"></i>Abrir Inscripciones'))}function ie(){let i=s.teams.length,a=s.teams.reduce((o,d)=>o+d.activity.commits,0),e=s.teams.reduce((o,d)=>o+d.activity.branches,0),n=s.teams.reduce((o,d)=>o+d.activity.merges,0),r=s.teams.filter(o=>o.mainFrozen).length;t("monitor-kpis").innerHTML=`
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${i}</div>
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
        <div class="kpi-value">${n}</div>
        <div class="kpi-label">Fusiones (Merges)</div>
      </div>
    </div>
    <div class="col-12 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${r}</div>
        <div class="kpi-label">Ramas main Congeladas</div>
      </div>
    </div>
  `,t("monitor-teams-body").innerHTML=ae(s.teams,{showNotes:!0}),t("monitor-last-update").textContent=`\xDAltima lectura en vivo desde Turso: ${C(new Date().toISOString())}`}function re(){let i=t("rubrics-list");if(s.rubrics.length===0){i.innerHTML='<li class="list-group-item text-muted">No hay criterios definidos a\xFAn para esta olimpiada.</li>';return}i.innerHTML=s.rubrics.map(a=>`
    <li class="list-group-item d-flex justify-content-between align-items-start gap-2 px-0">
      <div>
        <div class="fw-bold">${m(a.title)} <span class="badge bg-primary-subtle text-primary">${a.maxPoints} pts</span></div>
        <div class="text-muted">${m(a.description||"Sin descripci\xF3n")}</div>
      </div>
      <div class="d-flex gap-1">
        <button type="button" class="btn btn-sm btn-outline-primary btn-edit-rubric" data-id="${a.id}" title="Editar criterio">
          <i class="bi bi-pencil"></i>
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger btn-del-rubric" data-id="${a.id}" title="Eliminar criterio">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    </li>`).join(""),i.querySelectorAll(".btn-edit-rubric").forEach(a=>{a.addEventListener("click",()=>{let e=Number(a.dataset.id),n=s.rubrics.find(r=>r.id===e);n&&(t("edit-rubric-id").value=String(n.id),t("edit-rubric-title").value=n.title,t("edit-rubric-max").value=String(n.maxPoints),t("edit-rubric-desc").value=n.description,J("edit-rubric-modal"))})}),i.querySelectorAll(".btn-del-rubric").forEach(a=>{a.addEventListener("click",async()=>{let e=Number(a.dataset.id);if(e)try{await u(`/rubrics/${e}`,{method:"DELETE"}),await v(!0),c("Criterio eliminado y puntajes recalculados en Turso.","success","R\xFAbrica Actualizada")}catch(n){c(n instanceof Error?n.message:"Error eliminando criterio.","danger")}})})}async function X(){let i=t("eval-team-select"),a=Number(i.value),e=s.teams.find(b=>b.id===a),n=t("eval-team-details"),r=t("btn-open-edit-team"),o=t("btn-delete-team");if(r.disabled=!e,o.disabled=!e,!e){n.textContent="No hay equipos inscritos en esta olimpiada.",t("rubric-score-inputs").innerHTML="",t("eval-bonus-score").value="0",t("eval-notes").value="";return}n.innerHTML=`
    <strong>${m(e.projectName)}</strong> (${m(e.teamName)}) \u2022
    <a href="${m(e.githubUrl)}" target="_blank" rel="noopener">UPTPC/${m(e.githubRepo)}</a> \u2022
    R\xFAbrica: <strong>${e.rubricScore.toFixed(2)}</strong> + Manual: <strong>${e.manualBonusScore.toFixed(2)}</strong> =
    <strong style="color: var(--uptpc-blue);">${e.totalScore.toFixed(2)} pts</strong>
  `,t("eval-bonus-score").value=String(e.manualBonusScore),t("eval-notes").value=e.evaluatorNotes;let d=t("freeze-status-label"),g=t("btn-toggle-freeze");if(d.innerHTML=N(e.mainFrozen),g.textContent=e.mainFrozen?"Descongelar main":"Congelar main",g.className=e.mainFrozen?"btn btn-sm btn-outline-success":"btn btn-sm btn-outline-danger",s.user&&f(s.user.role)){let b=await u(`/teams/${e.id}/scores`),l=new Map(b.scores.map(y=>[y.rubricId,y.score])),p=t("rubric-score-inputs");s.rubrics.length===0?p.innerHTML='<div class="small text-muted">Agrega criterios en la columna de R\xFAbrica para calificar.</div>':p.innerHTML=s.rubrics.map(y=>`
        <div class="d-flex justify-content-between align-items-center gap-2 border rounded p-2">
          <div class="small">
            <div class="fw-semibold">${m(y.title)}</div>
            <div class="text-muted">M\xE1ximo: ${y.maxPoints} pts</div>
          </div>
          <input type="number" class="form-control form-control-sm rubric-score-input" style="width: 110px;"
            data-rubric-id="${y.id}" min="0" max="${y.maxPoints}" step="0.5"
            value="${l.get(y.id)??0}">
        </div>`).join("")}}function se(){let i=t("eval-team-select"),a=i.value;i.innerHTML="";for(let e of s.teams){let n=document.createElement("option");n.value=String(e.id),n.textContent=`${e.teamName} \u2014 ${e.projectName}`,i.appendChild(n)}a&&s.teams.some(e=>String(e.id)===a)&&(i.value=a)}async function x(){if(!s.user||!O(s.user.role))return;let i=await u("/users");s.users=i.users;let a=t("users-table-body");a.innerHTML=s.users.map(e=>{let r=e.username==="CIENCIA_TECNOLOGIA"||e.role==="SUPER_ADMIN"?`<button type="button" class="btn btn-sm btn-outline-uptpc" data-bs-toggle="modal" data-bs-target="#change-password-modal">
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
          <td class="fw-bold">${m(e.username)}</td>
          <td>${m(e.displayName)}</td>
          <td>${U(e.role)}</td>
          <td>${e.isActive?'<span class="badge bg-success">Activo</span>':'<span class="badge bg-secondary">Inactivo</span>'}</td>
          <td class="text-end">${r}</td>
        </tr>
      `}).join(""),a.querySelectorAll(".btn-edit-user").forEach(e=>{e.addEventListener("click",()=>{let n=Number(e.dataset.id),r=s.users.find(o=>o.id===n);r&&(t("edit-user-id").value=String(r.id),t("edit-user-username").value=r.username,t("edit-user-display").value=r.displayName,t("edit-user-role").value=r.role==="ADMIN"?"ADMIN":"EVALUADOR",t("edit-user-password").value="",t("edit-user-active").checked=r.isActive,J("edit-user-modal"))})}),a.querySelectorAll(".btn-toggle-user").forEach(e=>{e.addEventListener("click",async()=>{let n=e,r=Number(n.dataset.id),o=n.dataset.active==="1";try{await u(`/users/${r}`,{method:"PATCH",body:{isActive:!o}}),await x(),c(o?"Cuenta desactivada en Turso.":"Cuenta activada en Turso.","success","Estado de Cuenta")}catch(d){c(d instanceof Error?d.message:"Error actualizando usuario.","danger")}})}),a.querySelectorAll(".btn-delete-user").forEach(e=>{e.addEventListener("click",async()=>{let n=Number(e.dataset.id),r=s.users.find(o=>o.id===n);if(!(!r||!window.confirm(`\xBFEliminar definitivamente la cuenta "${r.username}"?`)))try{await u(`/users/${n}`,{method:"DELETE"}),await x(),c(`Cuenta "${r.username}" eliminada de Turso.`,"success","Usuario Eliminado")}catch(o){c(o instanceof Error?o.message:"Error eliminando cuenta.","danger")}})})}async function M(){let i=await u("/olympiads?scope=all");s.olympiads=i.olympiads,de()}async function v(i=!0){if(!s.selectedOlympiadId){s.teams=[],s.rubrics=[],ie(),re(),se(),await X();return}let[a,e]=await Promise.all([u(`/teams?olympiadId=${s.selectedOlympiadId}`),u(`/rubrics?olympiadId=${s.selectedOlympiadId}`)]);s.teams=a.teams,s.rubrics=e.rubrics,ie(),re(),i&&(se(),await X())}async function oe(i){s.user=i,fe(i),await M(),await Promise.all([v(!0),x()]),ce(),T(i.role)&&s.olympiads.length===0&&F()}async function Me(){ne("admin"),te(),z(_),z(q),z(B),j("new-oly","new-oly-slug","btn-create-olympiad-submit"),j("edit-oly","edit-oly-slug"),j("dup-oly","dup-oly-slug"),t("btn-jump-create-olympiad").addEventListener("click",()=>F()),t("btn-empty-create-oly").addEventListener("click",()=>F()),t("login-form").addEventListener("submit",async a=>{a.preventDefault();let e=t("login-username").value.trim(),n=t("login-password").value;try{let r=await u("/auth/login",{method:"POST",body:{username:e,password:n}});await oe(r.user),R("admin-alert",`Sesi\xF3n iniciada como ${r.user.displayName} (${r.user.role}).`,"success")}catch(r){c(r instanceof Error?r.message:"Error al iniciar sesi\xF3n.","danger","Error de Autenticaci\xF3n")}}),t("btn-logout").addEventListener("click",async()=>{le(),await u("/auth/logout",{method:"POST"}),s.user=null,t("admin-workspace").classList.add("d-none"),t("session-bar").classList.add("d-none"),t("login-view").classList.remove("d-none")}),t("change-password-form").addEventListener("submit",async a=>{a.preventDefault();let e=t("my-current-password").value,n=t("my-new-password").value,r=t("my-confirm-password").value;if(n!==r){c("La confirmaci\xF3n no coincide con la nueva contrase\xF1a.","warning","Validaci\xF3n");return}try{await u("/auth/password",{method:"PATCH",body:{currentPassword:e,newPassword:n}}),t("change-password-form").reset(),I("change-password-modal"),c("Tu contrase\xF1a ha sido actualizada correctamente en Turso.","success","Contrase\xF1a Actualizada")}catch(o){c(o instanceof Error?o.message:"Error cambiando contrase\xF1a.","danger")}}),t("admin-olympiad-select").addEventListener("change",a=>{s.selectedOlympiadId=Number(a.target.value)||null,de(),v(!0)}),t("toggle-live-poll").addEventListener("change",()=>ce()),t("btn-refresh-now").addEventListener("click",()=>void v(!0)),t("btn-sync-github-now").addEventListener("click",async()=>{if(!s.selectedOlympiadId)return;let a=t("btn-sync-github-now");a.disabled=!0;try{let e=await u("/sync",{method:"POST",body:{olympiadId:s.selectedOlympiadId}});await v(!0),c(`GitHub sincronizado en Turso: ${e.syncedTeams} equipo(s), ${e.newLogs} nuevo(s) evento(s).`,e.errors.length>0?"warning":"success","Sincronizaci\xF3n GitHub \u2192 Turso",[{label:"Equipos sincronizados",value:String(e.syncedTeams)},{label:"Nuevos eventos",value:String(e.newLogs)},{label:"Errores",value:String(e.errors.length)}])}catch(e){c(e instanceof Error?e.message:"Error sincronizando GitHub.","danger")}finally{a.disabled=!1}}),t("create-olympiad-form").addEventListener("submit",async a=>{a.preventDefault();try{let e=await u("/olympiads",{method:"POST",body:{name:t("new-oly-name").value.trim(),slug:t("new-oly-slug").value.trim(),githubTopic:t("new-oly-topic").value.trim(),category:G(_),maxMembers:Number(t("new-oly-max-members").value),description:t("new-oly-description").value.trim(),imageUrl:t("new-oly-image-url").value.trim()||null,status:t("new-oly-status").value}});t("create-olympiad-form").reset(),t("new-oly-max-members").value="4",L("new-oly",null),V(_,w),s.selectedOlympiadId=e.olympiad.id,await M(),await v(!0),c(`Olimpiada "${e.olympiad.name}" creada correctamente en Turso.`,"success","Olimpiada Creada",[{label:"Nombre",value:e.olympiad.name},{label:"Categor\xEDa",value:e.olympiad.category},{label:"M\xE1x. integrantes",value:String(e.olympiad.maxMembers)},{label:"Estado",value:e.olympiad.status}])}catch(e){c(e instanceof Error?e.message:"Error creando olimpiada.","danger")}}),t("btn-quick-toggle-status").addEventListener("click",async()=>{let a=E();if(!a||!s.user||!T(s.user.role))return;let e=a.status==="ACTIVE"?"CLOSED":"ACTIVE";try{await u(`/olympiads/${a.id}`,{method:"PATCH",body:{status:e}}),await M(),c(e==="ACTIVE"?`Olimpiada "${a.name}" ABIERTA para inscripciones.`:`Olimpiada "${a.name}" CERRADA (solo consulta de resultados).`,"success","Estado Actualizado")}catch(n){c(n instanceof Error?n.message:"Error cambiando estado.","danger")}}),t("btn-open-duplicate").addEventListener("click",()=>{let a=E();if(!a)return;let e=Z(a);t("dup-oly-name").value=e.name,t("dup-oly-slug").value=e.slug,t("dup-oly-topic").value=e.githubTopic,t("dup-oly-max-members").value=String(a.maxMembers),t("dup-oly-description").value=a.description||"",L("dup-oly",a.imageUrl),V(B,a.category),t("dup-oly-status").value="DRAFT",t("dup-copy-rubrics").checked=!0,t("dup-oly-template").value=a.readmeTemplate}),t("duplicate-olympiad-form").addEventListener("submit",async a=>{a.preventDefault();let e=E();if(e)try{let n=await u(`/olympiads/${e.id}/duplicate`,{method:"POST",body:{name:t("dup-oly-name").value.trim(),slug:t("dup-oly-slug").value.trim(),githubTopic:t("dup-oly-topic").value.trim(),category:G(B),maxMembers:Number(t("dup-oly-max-members").value),description:t("dup-oly-description").value.trim(),imageUrl:t("dup-oly-image-url").value.trim()||null,status:t("dup-oly-status").value,copyRubrics:t("dup-copy-rubrics").checked,readmeTemplate:t("dup-oly-template").value}});I("duplicate-olympiad-modal"),s.selectedOlympiadId=n.olympiad.id,await M(),await v(!0),c(`Edici\xF3n "${n.olympiad.name}" duplicada correctamente en Turso.`,"success","Edici\xF3n Duplicada",[{label:"Nueva edici\xF3n",value:n.olympiad.name},{label:"Categor\xEDa",value:n.olympiad.category},{label:"M\xE1x. integrantes",value:String(n.olympiad.maxMembers)},{label:"R\xFAbricas copiadas",value:String(n.copiedRubricsCount)}])}catch(n){c(n instanceof Error?n.message:"Error duplicando olimpiada.","danger")}}),t("edit-olympiad-form").addEventListener("submit",async a=>{if(a.preventDefault(),!s.selectedOlympiadId||!s.user)return;let e={readmeTemplate:t("edit-oly-template").value};T(s.user.role)&&(e.name=t("edit-oly-name").value.trim(),e.slug=t("edit-oly-slug").value.trim(),e.githubTopic=t("edit-oly-topic").value.trim(),e.category=G(q),e.maxMembers=Number(t("edit-oly-max-members").value),e.description=t("edit-oly-description").value.trim(),e.imageUrl=t("edit-oly-image-url").value.trim()||null,e.status=t("edit-oly-status").value);try{let n=await u(`/olympiads/${s.selectedOlympiadId}`,{method:"PATCH",body:e});await M(),c("Olimpiada y plantilla README.md actualizadas en Turso.","success","Cambios Guardados en Turso",[{label:"Olimpiada",value:n.olympiad.name},{label:"Categor\xEDa",value:n.olympiad.category},{label:"M\xE1x. integrantes",value:String(n.olympiad.maxMembers)},{label:"Estado",value:n.olympiad.status},{label:"Plantilla README.md",value:`${n.olympiad.readmeTemplate.length} caracteres`}])}catch(n){c(n instanceof Error?n.message:"Error guardando olimpiada.","danger","Error al Guardar en Turso")}}),t("btn-delete-olympiad").addEventListener("click",async()=>{let a=E();if(!(!a||!window.confirm(`\xBFEliminar la olimpiada "${a.name}" y todos sus equipos/r\xFAbricas en Turso?`)))try{await u(`/olympiads/${a.id}`,{method:"DELETE"}),s.selectedOlympiadId=null,await M(),await v(!0),c(`Olimpiada "${a.name}" eliminada de Turso.`,"success","Olimpiada Eliminada")}catch(e){c(e instanceof Error?e.message:"Error eliminando olimpiada.","danger")}});let i=(a,e,n=!1)=>{t(a).addEventListener("input",()=>{let r=Number(t(a).value);if(!Number.isInteger(r)||r<1||r>20)return;let o=t(e);o.value=D(o.value,r),n&&Y(r)})};i("edit-oly-max-members","edit-oly-template",!0),i("dup-oly-max-members","dup-oly-template",!1),t("btn-preview-readme").addEventListener("click",()=>{let a=E(),e=Math.max(1,Math.min(20,Math.trunc(Number(t("edit-oly-max-members").value)||a?.maxMembers||4))),n=t("edit-oly-name").value.trim()||a?.name||"Olimpiada UPTPC",r=t("edit-oly-slug").value.trim()||a?.slug||"olimpiada",o=t("edit-oly-template").value,d=Array.from({length:e},(b,l)=>({name:`Integrante Ejemplo ${l+1}`,github:`usuario${l+1}`})),g=W(o,{projectName:"Sistema Inteligente UPTPC",teamName:"Equipo Innovaci\xF3n",description:"Descripci\xF3n generada autom\xE1ticamente con los datos registrados por el equipo.",members:d,repoUrl:`https://github.com/UPTPC/${r}-equipo-innovacion`,repoSlug:`${r}-equipo-innovacion`,olympiadName:n});t("preview-readme-subtitle").textContent=`Simulaci\xF3n con {{NOMBRE_PROYECTO}}, {{NOMBRE_EQUIPO}} y ${e} integrante(s)`,t("preview-readme-content").textContent=g,J("preview-readme-modal")}),t("btn-restore-template").addEventListener("click",async()=>{try{let a=E(),e=Number(t("edit-oly-max-members").value)||a?.maxMembers||4,n=await u(`/olympiads/default-template?maxMembers=${e}`);t("edit-oly-template").value=n.template,Y(e),R("admin-alert",`Borrador oficial cargado con ${e} espacio(s) de integrantes (recuerda presionar Guardar).`,"info")}catch(a){c(a instanceof Error?a.message:"Error cargando plantilla.","danger")}}),t("add-rubric-form").addEventListener("submit",async a=>{if(a.preventDefault(),!!s.selectedOlympiadId)try{await u("/rubrics",{method:"POST",body:{olympiadId:s.selectedOlympiadId,title:t("rubric-title").value.trim(),maxPoints:Number(t("rubric-max").value),description:t("rubric-desc").value.trim(),sortOrder:s.rubrics.length+1}}),t("add-rubric-form").reset(),await v(!0),c("Criterio de r\xFAbrica agregado correctamente en Turso.","success","R\xFAbrica Actualizada")}catch(e){c(e instanceof Error?e.message:"Error creando criterio.","danger")}}),t("edit-rubric-form").addEventListener("submit",async a=>{a.preventDefault();let e=Number(t("edit-rubric-id").value);if(e)try{await u(`/rubrics/${e}`,{method:"PATCH",body:{title:t("edit-rubric-title").value.trim(),maxPoints:Number(t("edit-rubric-max").value),description:t("edit-rubric-desc").value.trim()}}),I("edit-rubric-modal"),await v(!0),c("Criterio de r\xFAbrica actualizado en Turso.","success","R\xFAbrica Actualizada")}catch(n){c(n instanceof Error?n.message:"Error actualizando criterio.","danger")}}),t("eval-team-select").addEventListener("change",()=>void X()),t("btn-open-edit-team").addEventListener("click",()=>{let a=Number(t("eval-team-select").value),e=s.teams.find(n=>n.id===a);e&&(t("edit-team-project").value=e.projectName,t("edit-team-name").value=e.teamName,t("edit-team-desc").value=e.description,t("edit-team-members").value=e.members.map(n=>`${n.name} | @${n.github}`).join(`
`))}),t("edit-team-form").addEventListener("submit",async a=>{a.preventDefault();let e=Number(t("eval-team-select").value);if(!e)return;let r=t("edit-team-members").value.split(`
`).map(o=>o.trim()).filter(Boolean).map(o=>{let[d,g]=o.split("|");return{name:(d||"").trim(),github:(g||"").trim().replace(/^@+/,"")}});try{await u(`/teams/${e}`,{method:"PATCH",body:{projectName:t("edit-team-project").value.trim(),teamName:t("edit-team-name").value.trim(),description:t("edit-team-desc").value.trim(),...r.length>0?{members:r}:{}}}),I("edit-team-modal"),await v(!0),c("Datos del equipo actualizados en Turso.","success","Equipo Actualizado")}catch(o){c(o instanceof Error?o.message:"Error actualizando equipo.","danger")}}),t("btn-delete-team").addEventListener("click",async()=>{let a=Number(t("eval-team-select").value),e=s.teams.find(n=>n.id===a);if(!(!e||!window.confirm(`\xBFEliminar el equipo "${e.teamName}" de Turso?`)))try{await u(`/teams/${e.id}`,{method:"DELETE"}),await v(!0),c(`Equipo "${e.teamName}" eliminado de Turso.`,"success","Equipo Eliminado")}catch(n){c(n instanceof Error?n.message:"Error eliminando equipo.","danger")}}),t("rubric-scores-form").addEventListener("submit",async a=>{a.preventDefault();let e=Number(t("eval-team-select").value);if(!e)return;let n=[];document.querySelectorAll(".rubric-score-input").forEach(r=>{let o=r;n.push({rubricId:Number(o.dataset.rubricId),score:Number(o.value)})});try{await u(`/teams/${e}/rubric-scores`,{method:"PUT",body:{scores:n}}),await v(!0),c("Puntajes de r\xFAbrica guardados en Turso.","success","Evaluaci\xF3n Guardada")}catch(r){c(r instanceof Error?r.message:"Error guardando r\xFAbrica.","danger")}}),t("bonus-score-form").addEventListener("submit",async a=>{a.preventDefault();let e=Number(t("eval-team-select").value);if(e)try{await u(`/teams/${e}/bonus`,{method:"PATCH",body:{manualBonusScore:Number(t("eval-bonus-score").value),evaluatorNotes:t("eval-notes").value.trim()}}),await v(!0),c("Puntaje manual del evaluador actualizado en Turso.","success","Puntaje Guardado")}catch(n){c(n instanceof Error?n.message:"Error guardando puntaje manual.","danger")}}),t("btn-toggle-freeze").addEventListener("click",async()=>{let a=Number(t("eval-team-select").value),e=s.teams.find(n=>n.id===a);if(e)try{let n=await u(`/teams/${e.id}/freeze`,{method:"PATCH",body:{freeze:!e.mainFrozen}});await v(!0);let r=n.githubBranchProtection.warning?`Estado main actualizado. ${n.githubBranchProtection.warning}`:"Estado de rama main actualizado correctamente.";c(r,n.githubBranchProtection.warning?"warning":"success","Control de Rama main")}catch(n){c(n instanceof Error?n.message:"Error cambiando congelamiento.","danger")}}),t("create-user-form").addEventListener("submit",async a=>{a.preventDefault();try{await u("/users",{method:"POST",body:{username:t("new-user-username").value.trim(),displayName:t("new-user-display").value.trim(),role:t("new-user-role").value,password:t("new-user-password").value}}),t("create-user-form").reset(),await x(),c("Cuenta creada correctamente en Turso.","success","Usuario Creado")}catch(e){c(e instanceof Error?e.message:"Error creando cuenta.","danger")}}),t("edit-user-form").addEventListener("submit",async a=>{a.preventDefault();let e=Number(t("edit-user-id").value);if(!e)return;let n={displayName:t("edit-user-display").value.trim(),role:t("edit-user-role").value,isActive:t("edit-user-active").checked},r=t("edit-user-password").value.trim();r&&(n.password=r);try{await u(`/users/${e}`,{method:"PATCH",body:n}),I("edit-user-modal"),await x(),c("Cuenta actualizada correctamente en Turso.","success","Usuario Actualizado")}catch(o){c(o instanceof Error?o.message:"Error actualizando cuenta.","danger")}});try{let a=await u("/auth/me");a.user&&await oe(a.user)}catch{}}Me();
//# sourceMappingURL=admin.js.map
