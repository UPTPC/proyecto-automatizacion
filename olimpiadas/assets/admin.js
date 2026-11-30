var Me=Object.defineProperty;var Ie=(t,i,e)=>i in t?Me(t,i,{enumerable:!0,configurable:!0,writable:!0,value:e}):t[i]=e;var te=(t,i,e)=>Ie(t,typeof i!="symbol"?i+"":i,e);var S=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],H=S[0],L=[{group:"Uso de IA para Desarrollo de Software",title:"Uso estrat\xE9gico de IA en el desarrollo",description:"Integra asistentes y herramientas de IA de manera efectiva para acelerar dise\xF1o, codificaci\xF3n, depuraci\xF3n y refactorizaci\xF3n manteniendo criterio t\xE9cnico humano."},{group:"Uso de IA para Desarrollo de Software",title:"Ingenier\xEDa de Prompts y especificaci\xF3n",description:"Formula instrucciones y contexto claros, con restricciones verificables, logrando resultados coherentes con la arquitectura del proyecto."},{group:"Uso de IA para Desarrollo de Software",title:"Auditor\xEDa y validaci\xF3n del c\xF3digo asistido por IA",description:"Revisa cr\xEDticamente, prueba y adapta el c\xF3digo generado por IA para corregir alucinaciones, errores l\xF3gicos o patrones incompatibles."},{group:"Uso de IA para Desarrollo de Software",title:"Integraci\xF3n funcional de modelos o APIs de IA",description:"Incorpora capacidades de IA (LLM, NLP, visi\xF3n o automatizaci\xF3n inteligente) dentro del sistema de forma estable y con valor real para el usuario."},{group:"Uso de IA para Desarrollo de Software",title:"Uso \xE9tico de IA y protecci\xF3n de datos",description:"Evita exponer credenciales o datos sensibles en prompts/modelos y asegura respeto a licencias y propiedad intelectual en activos generados."},{group:"Estructuras, Algoritmos y Arquitectura",title:"Aplicaci\xF3n de estructuras de datos",description:"Selecciona e implementa adecuadamente listas, mapas/diccionarios, conjuntos, pilas, colas, \xE1rboles o grafos seg\xFAn las necesidades del problema."},{group:"Estructuras, Algoritmos y Arquitectura",title:"Eficiencia algor\xEDtmica y l\xF3gica",description:"Dise\xF1a algoritmos claros y eficientes en tiempo y memoria, evitando ciclos redundantes, bloqueos o complejidad innecesaria."},{group:"Estructuras, Algoritmos y Arquitectura",title:"Arquitectura modular y separaci\xF3n de capas",description:"Organiza el proyecto separando claramente interfaz, l\xF3gica de negocio, acceso a datos y utilidades compartidas con bajo acoplamiento."},{group:"Estructuras, Algoritmos y Arquitectura",title:"Modelado de base de datos y persistencia",description:"Define esquemas normalizados o consistentes, relaciones, \xEDndices y consultas seguras garantizando integridad de la informaci\xF3n."},{group:"Estructuras, Algoritmos y Arquitectura",title:"Manejo de errores y casos borde",description:"Valida entradas, contempla valores l\xEDmite o fallos de red/servicios y ofrece respuestas controladas sin ca\xEDdas inesperadas."},{group:"Buenas Pr\xE1cticas, Seguridad y Pruebas",title:"Buenas pr\xE1cticas y Clean Code",description:"Aplica nomenclatura clara, funciones cohesivas, tipado estricto, estilo uniforme y evita duplicaci\xF3n de l\xF3gica (principio DRY)."},{group:"Buenas Pr\xE1cticas, Seguridad y Pruebas",title:"Seguridad y manejo seguro de credenciales",description:"Protege rutas y roles, sanea entradas para evitar inyecciones/XSS y resguarda tokens o contrase\xF1as fuera del repositorio p\xFAblico."},{group:"Buenas Pr\xE1cticas, Seguridad y Pruebas",title:"Pruebas automatizadas (unitarias e integraci\xF3n)",description:"Incluye pruebas reproducibles que verifican funciones clave, reglas de negocio, permisos y casos de error cr\xEDticos."},{group:"Buenas Pr\xE1cticas, Seguridad y Pruebas",title:"Mantenibilidad y gesti\xF3n de dependencias",description:"Mantiene dependencias limpias, scripts de compilaci\xF3n/ejecuci\xF3n claros y configuraci\xF3n ordenada mediante variables de entorno."},{group:"Buenas Pr\xE1cticas, Seguridad y Pruebas",title:"Rendimiento y optimizaci\xF3n de recursos",description:"Optimiza consultas, cargas de archivos y renderizado en cliente para ofrecer tiempos de respuesta \xE1giles y estables."},{group:"Documentaci\xF3n y Control de Versiones (Git)",title:"Documentaci\xF3n t\xE9cnica y README.md completo",description:"Presenta un README.md claro con problema sociotecnol\xF3gico, integrantes, arquitectura, tecnolog\xEDas, instalaci\xF3n y gu\xEDa de uso."},{group:"Documentaci\xF3n y Control de Versiones (Git)",title:"Comentarios y documentaci\xF3n del c\xF3digo/API",description:"Documenta contratos de API, m\xF3dulos principales y decisiones t\xE9cnicas no evidentes de forma concisa y actualizada."},{group:"Documentaci\xF3n y Control de Versiones (Git)",title:"Calidad y frecuencia del historial de commits",description:"Registra commits incrementales, comprensibles y descriptivos que reflejan la evoluci\xF3n real del proyecto durante la competencia."},{group:"Documentaci\xF3n y Control de Versiones (Git)",title:"Organizaci\xF3n de ramas e integraci\xF3n (Git Flow)",description:"Utiliza correctamente las ramas de trabajo (avance, produccion) y mantiene la rama oficial main estable, limpia y evaluable."},{group:"Documentaci\xF3n y Control de Versiones (Git)",title:"Colaboraci\xF3n y participaci\xF3n equilibrada",description:"Evidencia aportes verificables y trabajo colaborativo entre todos los integrantes registrados del equipo en GitHub."},{group:"Funcionalidad, UX/UI e Impacto",title:"Cumplimiento funcional y soluci\xF3n del reto",description:"La aplicaci\xF3n resuelve de forma completa, funcional y verificable los requerimientos y problem\xE1tica planteados en la olimpiada."},{group:"Funcionalidad, UX/UI e Impacto",title:"Dise\xF1o de interfaz y experiencia de usuario (UI/UX)",description:"Interfaz intuitiva, visualmente coherente y adaptable a escritorio y m\xF3viles, con retroalimentaci\xF3n clara ante cada acci\xF3n."},{group:"Funcionalidad, UX/UI e Impacto",title:"Accesibilidad, validaci\xF3n y usabilidad",description:"Formularios comprensibles, etiquetas claras, contraste legible y mensajes de error orientados al usuario final."},{group:"Funcionalidad, UX/UI e Impacto",title:"Despliegue en vivo e impacto sociotecnol\xF3gico",description:"Producto desplegado y operativo en producci\xF3n (rama produccion) con utilidad pr\xE1ctica, viabilidad e impacto en la comunidad o instituci\xF3n."}];function ae(t){let i=s=>{let l=!1;return{next:s.replace(/\b(20\d{2})\b/g,u=>(l=!0,String(Number(u)+1))),bumped:l}},e=i(t.name),n=i(t.slug),r=i(t.githubTopic);return{name:e.bumped?e.next:`${t.name} (Nueva Edici\xF3n)`.slice(0,120),slug:n.bumped?$(n.next,40):$(`${t.slug}-edicion`,40),githubTopic:r.bumped?$(r.next,35):$(`${t.githubTopic}-nueva`,35)}}function $(t,i=48){return t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").replace(/-{2,}/g,"-").slice(0,i).replace(/-+$/g,"")}function D(t){return t==="SUPER_ADMIN"}function M(t){return t==="SUPER_ADMIN"}function I(t){return t==="SUPER_ADMIN"||t==="ADMIN"}function z(t){return t==="SUPER_ADMIN"||t==="ADMIN"}function T(t){if(!t)return"Sin registro";let i=t.includes("T")?t:`${t.replace(" ","T")}Z`,e=new Date(i);return Number.isNaN(e.getTime())?t:new Intl.DateTimeFormat("es-VE",{dateStyle:"short",timeStyle:"short"}).format(e)}function B(t,i){let e=Math.max(1,Math.min(20,Math.trunc(i)||4)),n=t.replace(/\r\n/g,`
`),r=Array.from({length:e},(m,u)=>`- {{INTEGRANTE_${u+1}}}`).join(`
`),s="(?:^[ \\t]*[-*][ \\t]*\\{\\{\\s*INTEGRANTE_\\d+\\s*\\}\\}[ \\t]*(?:\\n|$))+";if(new RegExp(s,"m").test(n))return n.replace(new RegExp(s,"gm"),`${r}
`);let l=/^(#[ \t]*Integrantes[^\n]*\n)/im;return l.test(n)?n.replace(l,`$1${r}
`):n}var we=`# Nombre del Proyecto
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
`;function ie(t,i){let n=(t.trim()?t:we).replace(/\r\n/g,`
`),r=4;for(let c of n.matchAll(/\{\{\s*INTEGRANTE_(\d+)\s*\}\}/g)){let b=Number(c[1]);Number.isFinite(b)&&b>r&&(r=b)}let s=Math.max(r,i.members.length),l=[];for(let c=1;c<=s;c++){let b=new RegExp(`\\{\\{\\s*INTEGRANTE_${c}\\s*\\}\\}`,"g"),v=new RegExp(`^[ \\t]*[-*][ \\t]*\\{\\{\\s*INTEGRANTE_${c}\\s*\\}\\}[ \\t]*(?:\\n|$)`,"gm"),E=i.members[c-1];if(E){let ee=`${E.name} (@${E.github})`;b.test(n)?n=n.replace(b,ee):l.push(`- ${ee}`)}else b.test(n)&&(n=n.replace(v,""),n=n.replace(b,""))}if(l.length>0){let c=l.join(`
`);/#[ \t]*Integrantes/i.test(n)?n=n.replace(/^(#[ \t]*Integrantes[^\n]*\n(?:[ \t]*[-*][^\n]*\n)*)/im,`$1${c}
`):n.includes("# Descripci\xF3n del Proyecto")?n=n.replace("# Descripci\xF3n del Proyecto",`${c}

# Descripci\xF3n del Proyecto`):n+=`
${c}`}let m=i.members.map(c=>`- ${c.name} (@${c.github})`).join(`
`);n=n.replace(/\{\{\s*INTEGRANTES\s*\}\}/g,m);let u=[[/\{\{\s*NOMBRE_PROYECTO\s*\}\}/g,i.projectName],[/\{\{\s*NOMBRE_EQUIPO\s*\}\}/g,i.teamName],[/\{\{\s*DESCRIPCION_PROYECTO\s*\}\}/g,i.description||"Proyecto participante en las Olimpiadas de Programaci\xF3n UPTPC."],[/\{\{\s*REPO_URL\s*\}\}/g,i.repoUrl],[/\{\{\s*REPO_SLUG\s*\}\}/g,i.repoSlug],[/\{\{\s*NOMBRE_OLIMPIADA\s*\}\}/g,i.olympiadName]];for(let[c,b]of u)n=n.replace(c,()=>b);return`${n.replace(/\n{3,}/g,`

`).trim()}
`}var xe="/olimpiadas/api",R=class extends Error{constructor(e,n){super(n);te(this,"status");this.status=e}};async function g(t,i={}){let e=await fetch(`${xe}${t}`,{method:i.method??"GET",credentials:"same-origin",headers:i.body!==void 0?{"Content-Type":"application/json"}:void 0,body:i.body!==void 0?JSON.stringify(i.body):void 0}),n;try{n=await e.json()}catch{throw new R(e.status,`Respuesta inv\xE1lida del servidor (HTTP ${e.status}).`)}if(!e.ok||!n.ok){let r=n.ok?`Error HTTP ${e.status}`:n.error;throw new R(e.status,r)}return n.data}function d(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function a(t){let i=document.getElementById(t);if(!i)throw new Error(`Elemento #${t} no encontrado en el DOM.`);return i}function N(t,i,e="info"){let n=document.getElementById(t);n&&(n.innerHTML=`
    <div class="alert alert-${e} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${d(i)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}var Ae={success:{headerCls:"bg-success text-white",iconCls:"bi-check-circle-fill text-success",defaultTitle:"Actualizaci\xF3n Aplicada",btnCls:"btn-success"},danger:{headerCls:"bg-danger text-white",iconCls:"bi-x-octagon-fill text-danger",defaultTitle:"Error en la Operaci\xF3n",btnCls:"btn-danger"},warning:{headerCls:"bg-warning text-dark",iconCls:"bi-exclamation-triangle-fill text-warning",defaultTitle:"Completado con Advertencias",btnCls:"btn-warning"},info:{headerCls:"text-white",iconCls:"bi-info-circle-fill text-primary",defaultTitle:"Informaci\xF3n del Sistema",btnCls:"btn-uptpc"}};function He(){let t=document.getElementById("uptpc-feedback-modal");return t||(t=document.createElement("div"),t.id="uptpc-feedback-modal",t.className="modal fade",t.tabIndex=-1,t.setAttribute("aria-hidden","true"),t.innerHTML=`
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
  `,document.body.appendChild(t),t)}function ne(t,i){let e=t.variant??"info";i&&N(i,t.message,e);let n=Ae[e],r=He(),s=a("uptpc-fb-header"),l=a("uptpc-fb-close-x"),m=a("uptpc-fb-title"),u=a("uptpc-fb-icon"),c=a("uptpc-fb-message"),b=a("uptpc-fb-details"),v=a("uptpc-fb-ok");s.className=`modal-header ${n.headerCls}`,s.style.background=e==="info"?"linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)":"",l.className=e==="warning"?"btn-close":"btn-close btn-close-white",m.textContent=t.title??n.defaultTitle,u.className=`bi ${n.iconCls}`,c.textContent=t.message,v.className=`btn btn-sm px-4 ${n.btnCls}`,t.details&&t.details.length>0?(b.classList.remove("d-none"),b.innerHTML=t.details.map(E=>`<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${d(E.label)}:</span>
             <span class="fw-semibold text-end">${d(E.value)}</span>
           </div>`).join("")):(b.classList.add("d-none"),b.innerHTML=""),k(r)}function k(t){window.bootstrap?.Modal?.getOrCreateInstance(t).show()}function Pe(){let t=document.getElementById("uptpc-image-modal");if(t)return t;t=document.createElement("div"),t.id="uptpc-image-modal",t.className="modal fade",t.tabIndex=-1,t.setAttribute("aria-hidden","true"),t.innerHTML=`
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
  `,document.body.appendChild(t);let i=a("uptpc-img-modal-zoom-btn"),e=a("uptpc-img-modal-img");return i.addEventListener("click",()=>{e.dataset.zoomMode==="full"?(e.dataset.zoomMode="fit",e.style.maxWidth="100%",e.style.maxHeight="76vh",i.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)'):(e.dataset.zoomMode="full",e.style.maxWidth="none",e.style.maxHeight="none",i.innerHTML='<i class="bi bi-fullscreen-exit me-1"></i>Ajustar a pantalla')}),t}function re(t){let i=Pe(),e=a("uptpc-img-modal-title"),n=a("uptpc-img-modal-meta"),r=a("uptpc-img-modal-body"),s=a("uptpc-img-modal-img"),l=a("uptpc-img-modal-zoom-btn");e.textContent=t.title||"Imagen del Evento",n.textContent=t.subtitle||"",s.dataset.zoomMode="fit",s.style.width="auto",s.style.height="auto",s.style.maxWidth="100%",s.style.maxHeight="76vh",l.innerHTML='<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tama\xF1o original (1:1)',r.scrollTop=0,r.scrollLeft=0;let m=()=>{if(s.naturalWidth>0&&s.naturalHeight>0){let u=`${s.naturalWidth} \xD7 ${s.naturalHeight} px`;n.textContent=t.subtitle?`${t.subtitle} \u2022 ${u}`:u}};s.onload=m,s.alt=t.title||"Imagen del evento",s.src=t.imageUrl,m(),k(i)}function se(t){let e={ACTIVE:{cls:"text-bg-success",label:"Activa"},DRAFT:{cls:"text-bg-secondary",label:"Borrador"},CLOSED:{cls:"text-bg-dark",label:"Cerrada"}}[t]??{cls:"text-bg-secondary",label:t};return`<span class="badge ${e.cls}">${d(e.label)}</span>`}function j(t){return`<span class="badge ${{SUPER_ADMIN:"bg-primary",ADMIN:"bg-info text-dark",EVALUADOR:"bg-warning text-dark"}[t]??"bg-secondary"}">${d(t)}</span>`}function oe(t,i){if(t==="BRANCH")return i==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-trash me-1"></i>RAMA ELIMINADA</span>':i==="UPDATED"?'<span class="badge bg-indigo-subtle text-primary border border-primary-subtle" style="background-color:#EEF2FF;"><i class="bi bi-arrow-up-circle me-1"></i>RAMA ACTUALIZADA</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-diagram-2 me-1"></i>RAMA CREADA</span>';let n={COMMIT:{cls:"bg-primary-subtle text-primary border border-primary-subtle",icon:"bi-git",label:"COMMIT"},MERGE:{cls:"bg-success-subtle text-success border border-success-subtle",icon:"bi-sign-merge-left",label:"MERGE"}}[t]??{cls:"bg-secondary",icon:"bi-circle",label:t};return`<span class="badge ${n.cls}"><i class="bi ${n.icon} me-1"></i>${d(n.label)}</span>`}function O(t){return t?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>':'<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>'}function le(t=document){t.querySelectorAll("[data-toggle-password]").forEach(i=>{i.dataset.pwBound!=="1"&&(i.dataset.pwBound="1",i.addEventListener("click",()=>{let e=i.dataset.togglePassword;if(!e)return;let n=document.getElementById(e);if(!n)return;let r=n.type==="text";n.type=r?"password":"text";let s=i.querySelector("i");s&&(s.className=r?"bi bi-eye":"bi bi-eye-slash"),i.setAttribute("aria-label",r?"Mostrar contrase\xF1a":"Ocultar contrase\xF1a")}))})}function ce(t,i={}){return t.length===0?`
      <tr>
        <td colspan="${i.showNotes?9:8}" class="text-center text-muted py-4 small">
          ${d(i.emptyMessage||"A\xFAn no hay equipos participantes registrados en esta olimpiada.")}
        </td>
      </tr>
    `:t.map(e=>{let n=i.inspectableTeamIds==="ALL"||i.inspectableTeamIds instanceof Set&&i.inspectableTeamIds.has(e.id),r=i.highlightTeamIds?.has(e.id)??!1,s=e.rank===1?'<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>':e.rank===2?'<span class="badge bg-secondary">#2</span>':e.rank===3?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>':`<span class="fw-semibold text-muted small">#${e.rank}</span>`,l=e.members.map(v=>`@${v.github}`).join(", "),m=i.showNotes?`<td class="small text-muted text-break">${d(e.evaluatorNotes||"\u2014")}</td>`:"",u=r?'<span class="badge bg-primary ms-1" style="font-size: 0.68rem;">Tu equipo</span>':"",c=n?`<div class="mt-1">
             <button type="button" class="btn btn-xs btn-outline-uptpc js-inspect-team" data-inspect-team-id="${e.id}">
               <i class="bi bi-diagram-3 me-1"></i>Ver ramas y l\xEDnea
             </button>
           </div>`:"";return`
        <tr ${n?`class="team-row-clickable ${r?"table-primary bg-opacity-10":""}" data-inspect-team-id="${e.id}" title="Haz clic para ver ramas, aportes y l\xEDnea de tiempo"`:r?'class="table-primary bg-opacity-10"':""}>
          <td class="text-center align-middle">${s}</td>
          <td class="align-middle">
            <div class="fw-bold text-break" style="font-size: 0.88rem;">${d(e.projectName)}${u}</div>
            <div class="text-muted text-break" style="font-size: 0.77rem;">Equipo: ${d(e.teamName)}</div>
            <div class="text-secondary text-break" style="font-size: 0.74rem;">${d(l)}</div>
          </td>
          <td class="align-middle">
            <a href="${d(e.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold text-break" style="color: var(--uptpc-blue); font-size: 0.82rem;">
              <i class="bi bi-github me-1"></i>UPTPC/${d(e.githubRepo)}
            </a>
            <div class="text-muted" style="font-size: 0.73rem;">Sync: ${d(T(e.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${O(e.mainFrozen)}</td>
          <td class="text-center align-middle">
            <div class="d-inline-flex flex-wrap justify-content-center gap-1">
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${e.activity.commits} C</span>
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${e.activity.branches} R</span>
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${e.activity.merges} M</span>
            </div>
            ${c}
          </td>
          <td class="text-end align-middle fw-semibold" style="font-size: 0.84rem;">${e.rubricScore.toFixed(2)}</td>
          <td class="text-end align-middle fw-semibold text-primary" style="font-size: 0.84rem;">+${e.manualBonusScore.toFixed(2)}</td>
          <td class="text-end align-middle">
            <span class="fw-bold" style="color: var(--uptpc-blue); font-size: 0.92rem;">${e.totalScore.toFixed(2)}</span>
          </td>
          ${m}
        </tr>
      `}).join("")}var F=new WeakMap;function de(t,i,e){let n=F.has(t);F.set(t,{teams:i,onInspect:e}),!n&&t.addEventListener("click",r=>{let s=r.target;if(!s||s.closest("a"))return;let l=s.closest("[data-inspect-team-id]");if(!l)return;let m=Number(l.dataset.inspectTeamId),u=F.get(t),c=u?.teams.find(b=>b.id===m);c&&u&&u.onInspect(c)})}function Ce(t){let i=t.mostActiveBranch?`<span class="badge bg-warning-subtle text-dark border border-warning text-break" style="font-size: 0.78rem; line-height: 1.25;">\u2B50 ${d(t.mostActiveBranch)}</span>`:'<span class="text-muted" style="font-size: 0.9rem;">\u2014</span>';return`
    <div class="col-6 col-sm-4 col-md">
      <div class="kpi-card h-100">
        <div class="kpi-value">${t.totalCommits}</div>
        <div class="kpi-label">Total Commits</div>
      </div>
    </div>
    <div class="col-6 col-sm-4 col-md">
      <div class="kpi-card h-100">
        <div class="kpi-value text-success">${t.totalMerges}</div>
        <div class="kpi-label">Fusiones (Merges)</div>
      </div>
    </div>
    <div class="col-6 col-sm-4 col-md">
      <div class="kpi-card h-100">
        <div class="kpi-value text-info">${t.activeBranches}</div>
        <div class="kpi-label">Ramas Activas</div>
      </div>
    </div>
    <div class="col-6 col-sm-6 col-md">
      <div class="kpi-card h-100">
        <div class="kpi-value text-danger">${t.deletedBranches}</div>
        <div class="kpi-label">Ramas Eliminadas</div>
      </div>
    </div>
    <div class="col-12 col-sm-6 col-md">
      <div class="kpi-card h-100">
        <div class="kpi-value mb-1">${i}</div>
        <div class="kpi-label">Rama M\xE1s Activa</div>
      </div>
    </div>
  `}function $e(t,i){return t.length===0?`
      <div class="col-12">
        <div class="alert alert-light border small text-muted mb-0">
          Sin aportes registrados todav\xEDa. Haz clic en <strong>Sincronizar desde GitHub</strong> para actualizar commits y ramas.
        </div>
      </div>`:t.map(e=>`
        <div class="col-md-6 col-lg-4">
          <div class="member-contrib-card h-100 ${!!i&&i.toLowerCase()===e.githubUsername.toLowerCase()?"active":""}" data-username="${d(e.githubUsername)}" title="Haz clic para filtrar l\xEDnea de tiempo por @${d(e.githubUsername)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <div class="fw-bold text-break" style="color: var(--uptpc-blue); font-size: 0.86rem;">
                <i class="bi bi-person-circle me-1"></i>@${d(e.githubUsername)}
              </div>
              <span class="badge bg-primary rounded-pill flex-shrink-0" style="font-size: 0.72rem;">${e.commits} commits</span>
            </div>
            <div class="progress mb-2" style="height: 6px;">
              <div class="progress-bar" role="progressbar" style="width: ${e.sharePercent}%; background-color: var(--uptpc-blue);" aria-valuenow="${e.sharePercent}" aria-valuemin="0" aria-valuemax="100"></div>
            </div>
            <div class="text-muted" style="font-size: 0.76rem;">
              ${e.sharePercent}% aporte \u2022 ${e.merges} merges \u2022 ${e.branches} ramas
            </div>
            <div class="text-secondary mt-1" style="font-size: 0.72rem;">\xDAltima: ${d(T(e.lastActivityAt))}</div>
          </div>
        </div>`).join("")}function Se(t,i=""){return t.length===0?'<div class="col-12 small text-muted">Sin ramas sincronizadas todav\xEDa.</div>':t.map(e=>{let n=!!i&&i===e.refName,r=["branch-card","branch-card-clickable","h-100",e.status==="DELETED"?"branch-deleted":e.isMostActive?"branch-top":"",n?"branch-selected":""].filter(Boolean).join(" "),s=e.status==="DELETED"?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle" style="font-size: 0.68rem;">Eliminada</span>':e.status==="UPDATED"?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 0.68rem;">Actualizada</span>':'<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle" style="font-size: 0.68rem;">Creada / Activa</span>',l=e.isMostActive?'<span class="badge bg-warning text-dark ms-1" style="font-size: 0.68rem;">\u2B50 M\xE1s activa</span>':"";return`
        <div class="col-md-6 col-lg-4">
          <div class="${r}" data-branch="${d(e.refName)}" title="Clic para filtrar eventos de la rama ${d(e.refName)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <code class="fw-bold text-dark text-break" style="font-size: 0.8rem;">${d(e.refName)}</code>
              <div class="flex-shrink-0 text-end">${s}${l}</div>
            </div>
            <div class="text-muted mb-1" style="font-size: 0.76rem;">
              <strong>${e.commits}</strong> commits \u2022 <strong>${e.merges}</strong> merges \u2022 <strong>${e.updates}</strong> act.
            </div>
            <div class="text-secondary text-break" style="font-size: 0.72rem;">
              \xDAltimo: <strong>@${d(e.lastAuthor)}</strong> \u2022 ${d(T(e.lastActivityAt))}
            </div>
          </div>
        </div>`}).join("")}function Re(t,i){let e=t.filter(n=>!(i.typeFilter!=="ALL"&&n.activityType!==i.typeFilter||i.userFilter&&n.githubUsername.toLowerCase()!==i.userFilter.toLowerCase()||i.branchFilter&&n.refName!==i.branchFilter));return e.length===0?`
      <div class="alert alert-light border small text-muted mb-0">
        No hay eventos registrados para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para traer commits, merges y ramas de este repositorio.
      </div>`:e.map(n=>{let r="timeline-dot--commit",s="bi-git";return n.activityType==="MERGE"?(r="timeline-dot--merge",s="bi-sign-merge-left-fill"):n.activityType==="BRANCH"&&(n.eventSubtype==="DELETED"?(r="timeline-dot--deleted",s="bi-trash-fill"):n.eventSubtype==="UPDATED"?(r="timeline-dot--updated",s="bi-arrow-up-circle-fill"):(r="timeline-dot--created",s="bi-diagram-2-fill")),`
        <div class="timeline-item">
          <div class="timeline-dot ${r}">
            <i class="bi ${s}"></i>
          </div>
          <div class="timeline-card">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-1 mb-1">
              <div class="d-flex flex-wrap align-items-center gap-1" style="min-width: 0;">
                ${oe(n.activityType,n.eventSubtype)}
                <span class="fw-bold text-break" style="color: var(--uptpc-blue); font-size: 0.78rem;">@${d(n.githubUsername)}</span>
                <code class="text-break" style="font-size: 0.75rem;">${d(n.refName)}</code>
              </div>
              <span class="text-muted flex-shrink-0" style="font-size: 0.72rem;">${d(T(n.recordedAt))}</span>
            </div>
            <div class="text-dark fw-medium text-break" style="font-size: 0.8rem;">${d(n.summary)}</div>
          </div>
        </div>`}).join("")}var y={currentOptions:null,payload:null,filters:{typeFilter:"ALL",userFilter:"",branchFilter:""}};function w(){let t=a("uptpc-tp-loading"),i=a("uptpc-tp-error"),e=a("uptpc-tp-content");if(!y.payload){e.classList.add("d-none");return}t.classList.add("d-none"),i.classList.add("d-none"),e.classList.remove("d-none");let n=y.payload;a("uptpc-tp-kpis").innerHTML=Ce(n.totals);let r=a("uptpc-tp-members");r.innerHTML=$e(n.userSummaries,y.filters.userFilter),r.querySelectorAll(".member-contrib-card").forEach(u=>{u.addEventListener("click",()=>{let c=u.dataset.username||"";y.filters.userFilter=y.filters.userFilter.toLowerCase()===c.toLowerCase()?"":c,w()})});let s=a("uptpc-tp-branches");s.innerHTML=Se(n.branchInsights,y.filters.branchFilter),s.querySelectorAll(".branch-card-clickable").forEach(u=>{u.addEventListener("click",()=>{let c=u.dataset.branch||"";y.filters.branchFilter=y.filters.branchFilter===c?"":c,w()})});let l=a("uptpc-tp-clear-user");l.classList.toggle("d-none",!y.filters.userFilter),l.textContent=y.filters.userFilter?`Quitar filtro @${y.filters.userFilter}`:"Todos";let m=a("uptpc-tp-clear-branch");m.classList.toggle("d-none",!y.filters.branchFilter),m.textContent=y.filters.branchFilter?`Quitar rama ${y.filters.branchFilter}`:"Todas las ramas",a("uptpc-tp-timeline").innerHTML=Re(n.logs,y.filters)}function Ne(){let t=document.getElementById("uptpc-team-progress-modal");return t||(t=document.createElement("div"),t.id="uptpc-team-progress-modal",t.className="modal fade",t.tabIndex=-1,t.setAttribute("aria-hidden","true"),t.innerHTML=`
    <div class="modal-dialog modal-xl modal-fullscreen-md-down modal-dialog-scrollable modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg">
        <div class="modal-header text-white py-2 px-3 px-md-4" style="background: linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%);">
          <div style="min-width: 0;">
            <h2 id="uptpc-tp-title" class="modal-title fw-bold mb-0 text-break" style="font-size: 0.98rem;"></h2>
            <div id="uptpc-tp-subtitle" class="text-white-50 text-break" style="font-size: 0.78rem;"></div>
          </div>
          <div class="d-flex align-items-center gap-2 ms-auto ps-2">
            <button type="button" id="uptpc-tp-sync-btn" class="btn btn-sm btn-light fw-semibold d-none" style="font-size: 0.76rem;">
              <i class="bi bi-arrow-repeat me-1"></i>Sincronizar GitHub
            </button>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
          </div>
        </div>
        <div class="modal-body p-3 p-md-4 bg-light">
          <div id="uptpc-tp-loading" class="text-center py-4 small text-muted">
            <div class="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
            Cargando ramas, aportes individuales y l\xEDnea de tiempo desde Turso...
          </div>
          <div id="uptpc-tp-error" class="alert alert-danger small d-none mb-0"></div>
          <div id="uptpc-tp-content" class="d-none">
            <div class="row g-2 mb-3" id="uptpc-tp-kpis"></div>

            <div class="uptpc-card p-3 mb-3">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <h3 class="fw-bold mb-0" style="color: var(--uptpc-blue); font-size: 0.88rem;">
                  <i class="bi bi-people-fill me-1"></i>Aportes y Commits por Integrante
                </h3>
                <button type="button" id="uptpc-tp-clear-user" class="btn btn-xs btn-outline-secondary d-none"></button>
              </div>
              <div class="row g-2" id="uptpc-tp-members"></div>
            </div>

            <div class="uptpc-card p-3 mb-3">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <h3 class="fw-bold mb-0" style="color: var(--uptpc-blue); font-size: 0.88rem;">
                  <i class="bi bi-diagram-3-fill me-1"></i>Ramas del Repositorio (Creadas, Actualizadas, Eliminadas y M\xE1s Activa)
                </h3>
                <button type="button" id="uptpc-tp-clear-branch" class="btn btn-xs btn-outline-secondary d-none"></button>
              </div>
              <div class="row g-2" id="uptpc-tp-branches"></div>
            </div>

            <div class="uptpc-card p-3">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <h3 class="fw-bold mb-0" style="color: var(--uptpc-blue); font-size: 0.88rem;">
                  <i class="bi bi-clock-history me-1"></i>L\xEDnea de Tiempo de Commits, Merges y Ramas
                </h3>
                <div class="btn-group btn-group-sm" role="group" aria-label="Filtrar eventos del modal">
                  <button type="button" class="btn btn-outline-primary active tp-type-btn" data-type="ALL">Todos</button>
                  <button type="button" class="btn btn-outline-primary tp-type-btn" data-type="COMMIT">Commits</button>
                  <button type="button" class="btn btn-outline-primary tp-type-btn" data-type="MERGE">Merges</button>
                  <button type="button" class="btn btn-outline-primary tp-type-btn" data-type="BRANCH">Ramas</button>
                </div>
              </div>
              <div id="uptpc-tp-timeline" class="uptpc-timeline"></div>
            </div>
          </div>
        </div>
        <div class="modal-footer bg-white py-2 px-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <a id="uptpc-tp-repo-link" href="#" target="_blank" rel="noopener" class="small text-decoration-none fw-semibold text-break" style="color: var(--uptpc-blue);">
            <i class="bi bi-github me-1"></i>Ver repositorio en GitHub
          </a>
          <button type="button" class="btn btn-sm btn-outline-secondary px-3" data-bs-dismiss="modal">Cerrar</button>
        </div>
      </div>
    </div>
  `,document.body.appendChild(t),a("uptpc-tp-clear-user").addEventListener("click",()=>{y.filters.userFilter="",w()}),a("uptpc-tp-clear-branch").addEventListener("click",()=>{y.filters.branchFilter="",w()}),t.querySelectorAll(".tp-type-btn").forEach(i=>{i.addEventListener("click",()=>{t.querySelectorAll(".tp-type-btn").forEach(e=>e.classList.remove("active")),i.classList.add("active"),y.filters.typeFilter=i.dataset.type||"ALL",w()})}),a("uptpc-tp-sync-btn").addEventListener("click",async()=>{let i=y.currentOptions;if(!i)return;let e=a("uptpc-tp-sync-btn");e.disabled=!0;let n=e.innerHTML;e.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Sincronizando...';try{await g("/sync",{method:"POST",body:{olympiadId:i.olympiadId,teamId:i.teamId}}),await me(i),await i.onAfterSync?.()}catch(r){let s=a("uptpc-tp-error");s.textContent=r instanceof Error?r.message:"Error sincronizando GitHub.",s.classList.remove("d-none")}finally{e.disabled=!1,e.innerHTML=n}}),t)}async function me(t){let i=new URLSearchParams({olympiadId:String(t.olympiadId),teamId:String(t.teamId)}),e=await g(`/progress?${i.toString()}`);y.payload=e,w()}async function ue(t){let i=Ne();y.currentOptions=t,y.payload=null,y.filters={typeFilter:"ALL",userFilter:"",branchFilter:""},i.querySelectorAll(".tp-type-btn").forEach(r=>{r.classList.toggle("active",r.dataset.type==="ALL")}),a("uptpc-tp-title").textContent=`${t.projectName} \u2022 ${t.teamName}`,a("uptpc-tp-subtitle").textContent=`Repositorio UPTPC/${t.githubRepo}`;let e=a("uptpc-tp-repo-link");e.href=t.githubUrl,e.innerHTML=`<i class="bi bi-github me-1"></i>UPTPC/${d(t.githubRepo)}`,a("uptpc-tp-sync-btn").classList.toggle("d-none",t.canSync===!1),a("uptpc-tp-loading").classList.remove("d-none"),a("uptpc-tp-error").classList.add("d-none"),a("uptpc-tp-content").classList.add("d-none"),k(i);try{await me(t)}catch(r){a("uptpc-tp-loading").classList.add("d-none");let s=a("uptpc-tp-error");s.textContent=r instanceof Error?r.message:"No se pudo cargar el progreso del repositorio.",s.classList.remove("d-none")}}function pe(t){let i=document.getElementById("uptpc-header");i&&(i.className="uptpc-header",i.innerHTML=`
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
    `)}var o={user:null,olympiads:[],selectedOlympiadId:null,teams:[],rubrics:[],users:[],pollTimer:null},U="__CUSTOM__",_={selectId:"new-oly-category-select",customInputId:"new-oly-category-custom"},X={selectId:"edit-oly-category-select",customInputId:"edit-oly-category-custom"},G={selectId:"dup-oly-category-select",customInputId:"dup-oly-category-custom"};function p(t,i="info",e,n){ne({title:e,message:t,variant:i,details:n},"admin-alert")}function P(t){let i=a(t);window.bootstrap?.Modal?.getOrCreateInstance(i).hide()}function Z(t){let i=a(t);window.bootstrap?.Modal?.getOrCreateInstance(i).show()}function W(){a("tab-btn-olympiads").click(),window.setTimeout(()=>{let i=document.getElementById("new-oly-name");i?.focus(),i?.scrollIntoView({behavior:"smooth",block:"center"})},150)}function q(t){let i=a(t.selectId),e=a(t.customInputId);i.innerHTML=[...S.map(n=>`<option value="${d(n)}">${d(n)}</option>`),`<option value="${U}">Otra categor\xEDa (personalizada)...</option>`].join(""),i.addEventListener("change",()=>{let n=i.value===U;e.classList.toggle("d-none",!n),e.required=n,n&&e.focus()})}var be="__CUSTOM__";function ge(t){let i=a(t.selectId),e=new Map;L.forEach((r,s)=>{let l=e.get(r.group)??[];l.push({index:s,title:r.title}),e.set(r.group,l)});let n=Array.from(e.entries()).map(([r,s])=>`<optgroup label="${d(r)}">${s.map(l=>`<option value="${l.index}">${d(l.title)}</option>`).join("")}</optgroup>`).join("");i.innerHTML=[`<option value="">${d(t.placeholderLabel)}</option>`,n,`<option value="${be}">Otro criterio personalizado (escribir manualmente)...</option>`].join(""),i.addEventListener("change",()=>{let r=i.value,s=a(t.titleId),l=a(t.descId);if(r===be){s.value="",l.value="",s.focus();return}let m=Number(r);if(r!==""&&Number.isInteger(m)&&L[m]){let u=L[m];s.value=u.title,l.value=u.description,t.maxId&&a(t.maxId).focus()}})}function K(t,i){let e=a(t.selectId),n=a(t.customInputId),r=i.trim()||H;S.includes(r)?(e.value=r,n.value="",n.classList.add("d-none"),n.required=!1):(e.value=U,n.value=r,n.classList.remove("d-none"),n.required=!0)}function V(t){let i=a(t.selectId);return i.value===U?a(t.customInputId).value.trim()||H:i.value||H}function J(t){let i=Math.max(1,Math.min(20,Math.trunc(t)||4)),e=document.getElementById("edit-oly-members-hint");e&&(e.textContent=i===1?"{{INTEGRANTE_1}}":`{{INTEGRANTE_1}}..{{INTEGRANTE_${i}}}`)}function h(){return o.olympiads.find(t=>t.id===o.selectedOlympiadId)}function Te(){o.pollTimer!==null&&(window.clearInterval(o.pollTimer),o.pollTimer=null)}var ke=3*1024*1024,Oe=new Set(["image/png","image/jpeg","image/webp","image/gif"]);function A(t,i,e=""){let n=a(`${t}-image-url`),r=a(`${t}-image-file`),s=a(`${t}-image-clear`),l=a(`${t}-image-status`),m=a(`${t}-image-preview-wrap`),u=a(`${t}-image-preview`),c=(i||"").trim();if(n.value=c,c){u.src=c,m.classList.remove("d-none"),s.classList.remove("d-none"),l.innerHTML=e||'<i class="bi bi-cloud-check-fill text-success me-1"></i>Imagen en Cloudflare R2 (<button type="button" class="btn btn-link btn-sm p-0 align-baseline text-decoration-underline js-open-img-modal">ver en grande</button>)';let b=l.querySelector(".js-open-img-modal"),v=()=>{let E=document.getElementById(`${t}-name`)?.value.trim()||h()?.name||"Imagen del Evento";re({title:E,imageUrl:c})};u.onclick=v,b&&(b.onclick=v)}else u.removeAttribute("src"),u.onclick=null,m.classList.add("d-none"),s.classList.add("d-none"),r.value="",l.textContent=e}function Ue(t){return Oe.has(t.type)?t.size>ke?Promise.reject(new Error("La imagen supera el l\xEDmite m\xE1ximo permitido de 3 MB.")):new Promise((i,e)=>{let n=new FileReader;n.onload=()=>{if(typeof n.result!="string"){e(new Error("No se pudo leer la imagen seleccionada."));return}i({base64Data:n.result,contentType:t.type})},n.onerror=()=>e(new Error("Error leyendo el archivo de imagen.")),n.readAsDataURL(t)}):Promise.reject(new Error("Formato no soportado. Usa PNG, JPG, WEBP o GIF."))}function Y(t,i,e){let n=a(`${t}-image-file`),r=a(`${t}-image-clear`),s=a(`${t}-image-status`),l=a(`${t}-image-url`);n.addEventListener("change",async()=>{let m=n.files?.[0];if(!m)return;let u=e?document.getElementById(e):null;u&&(u.disabled=!0),r.disabled=!0,s.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Subiendo imagen a Cloudflare R2...';try{let c=await Ue(m),b=document.getElementById(i)?.value.trim()||t,v=await g("/uploads/olympiad-image",{method:"POST",body:{base64Data:c.base64Data,contentType:c.contentType,slugHint:b}});A(t,v.imageUrl,`<i class="bi bi-cloud-check-fill text-success me-1"></i>Subida a R2 (${Math.round(v.sizeBytes/1024)} KB). <button type="button" class="btn btn-link btn-sm p-0 align-baseline text-decoration-underline js-open-img-modal">Ver en grande</button>`)}catch(c){n.value="",A(t,l.value||null),p(c instanceof Error?c.message:"No se pudo subir la imagen a Cloudflare R2.","danger","Error al Subir Imagen (R2)")}finally{r.disabled=!1,u&&(u.disabled=!1)}}),r.addEventListener("click",()=>{A(t,null,t==="edit-oly"?"Imagen quitada (haz clic en Guardar para aplicar).":"")})}function he(){Te(),!(!a("toggle-live-poll").checked||!o.user)&&(o.pollTimer=window.setInterval(()=>{document.visibilityState==="visible"&&o.user&&o.selectedOlympiadId&&f(!1)},1e4))}function De(t){a("login-view").classList.add("d-none"),a("admin-workspace").classList.remove("d-none");let i=a("session-bar");i.classList.remove("d-none"),i.classList.add("d-flex"),a("session-user-label").textContent=`${t.displayName} (${t.username})`,a("session-role-badge").innerHTML=j(t.role);let e=M(t.role),n=I(t.role);a("nav-item-olympiads").classList.toggle("d-none",!n),a("create-olympiad-col").classList.toggle("d-none",!e),a("edit-olympiad-col").className=e?"col-lg-7":"col-12",a("super-admin-oly-fields").classList.toggle("d-none",!e),a("btn-delete-olympiad").classList.toggle("d-none",!e),a("rubrics-config-col").classList.toggle("d-none",!I(t.role)),a("team-eval-col").className=I(t.role)?"col-lg-7":"col-12",a("rubric-scores-form").classList.toggle("d-none",!I(t.role));let r=a("super-admin-team-crud");r.classList.toggle("d-none",!e),r.classList.toggle("d-flex",e);let s=a("freeze-control-box");s.classList.toggle("d-none",!z(t.role)),s.classList.toggle("d-flex",z(t.role)),a("nav-item-users").classList.toggle("d-none",!D(t.role));let l=a("quick-oly-actions");l.classList.toggle("d-none",!e),l.classList.toggle("d-flex",e)}function Le(){let t=a("admin-olympiad-select"),i=a("admin-olympiad-badge"),e=a("admin-olympiad-category"),n=a("btn-quick-toggle-status"),r=a("btn-open-duplicate"),s=a("btn-delete-olympiad"),l=a("empty-olympiads-cta"),u=!!(o.user&&M(o.user.role))&&o.olympiads.length===0;if(l.classList.toggle("d-none",!u),l.classList.toggle("d-flex",u),o.olympiads.length===0){t.innerHTML='<option value="">Sin olimpiadas creadas</option>',i.innerHTML="",e.textContent="",n.disabled=!0,r.disabled=!0,s.disabled=!0,a("edit-oly-template").value="";return}if(t.innerHTML=o.olympiads.map(b=>`<option value="${b.id}">${d(b.name)} \u2022 ${d(b.category)} (${d(b.status)})</option>`).join(""),!o.selectedOlympiadId||!o.olympiads.some(b=>b.id===o.selectedOlympiadId)){let b=o.olympiads.find(v=>v.status==="ACTIVE")??o.olympiads[0];o.selectedOlympiadId=b?.id??null}o.selectedOlympiadId&&(t.value=String(o.selectedOlympiadId));let c=h();n.disabled=!c,r.disabled=!c,s.disabled=!c,c&&(i.innerHTML=se(c.status),e.innerHTML=`<span class="badge bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-tag-fill me-1"></i>${d(c.category)}</span> <span class="badge bg-light text-dark border ms-1">M\xE1x. ${c.maxMembers} integrantes</span> Topic: <code>${d(c.githubTopic)}</code>`,a("edit-oly-name").value=c.name,a("edit-oly-slug").value=c.slug,a("edit-oly-topic").value=c.githubTopic,a("edit-oly-status").value=c.status,a("edit-oly-max-members").value=String(c.maxMembers),a("edit-oly-description").value=c.description||"",A("edit-oly",c.imageUrl),K(X,c.category),a("edit-oly-template").value=c.readmeTemplate,J(c.maxMembers),c.status==="ACTIVE"?(n.className="btn btn-sm btn-outline-danger",n.innerHTML='<i class="bi bi-lock-fill me-1"></i>Cerrar Olimpiada'):(n.className="btn btn-sm btn-outline-success",n.innerHTML='<i class="bi bi-unlock-fill me-1"></i>Abrir Inscripciones'))}function ye(){let t=o.teams.length,i=o.teams.reduce((l,m)=>l+m.activity.commits,0),e=o.teams.reduce((l,m)=>l+m.activity.branches,0),n=o.teams.reduce((l,m)=>l+m.activity.merges,0),r=o.teams.filter(l=>l.mainFrozen).length;a("monitor-kpis").innerHTML=`
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${t}</div>
        <div class="kpi-label">Equipos Participantes</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${i}</div>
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
  `;let s=a("monitor-teams-body");s.innerHTML=ce(o.teams,{showNotes:!0,inspectableTeamIds:"ALL"}),de(s,o.teams,l=>{o.selectedOlympiadId&&ue({olympiadId:o.selectedOlympiadId,teamId:l.id,projectName:l.projectName,teamName:l.teamName,githubRepo:l.githubRepo,githubUrl:l.githubUrl,canSync:!0,onAfterSync:()=>f(!1)})}),a("monitor-last-update").textContent=`\xDAltima lectura en vivo desde Turso: ${T(new Date().toISOString())}`}function ve(){let t=a("rubrics-list"),i=a("rubrics-total-badge"),e=o.rubrics.reduce((n,r)=>n+(Number(r.maxPoints)||0),0);if(i.textContent=`Total: ${Math.round(e*100)/100} pts`,o.rubrics.length===0){t.innerHTML='<li class="list-group-item text-muted">No hay criterios definidos a\xFAn para esta olimpiada.</li>';return}t.innerHTML=o.rubrics.map(n=>`
    <li class="list-group-item d-flex justify-content-between align-items-start gap-2 px-0">
      <div>
        <div class="fw-bold">${d(n.title)} <span class="badge bg-primary-subtle text-primary">${n.maxPoints} pts</span></div>
        <div class="text-muted">${d(n.description||"Sin descripci\xF3n")}</div>
      </div>
      <div class="d-flex gap-1">
        <button type="button" class="btn btn-sm btn-outline-primary btn-edit-rubric" data-id="${n.id}" title="Editar criterio">
          <i class="bi bi-pencil"></i>
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger btn-del-rubric" data-id="${n.id}" title="Eliminar criterio">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    </li>`).join(""),t.querySelectorAll(".btn-edit-rubric").forEach(n=>{n.addEventListener("click",()=>{let r=Number(n.dataset.id),s=o.rubrics.find(m=>m.id===r);if(!s)return;a("edit-rubric-id").value=String(s.id);let l=L.findIndex(m=>m.title.toLowerCase()===s.title.trim().toLowerCase());a("edit-rubric-preset-select").value=l>=0?String(l):"",a("edit-rubric-title").value=s.title,a("edit-rubric-max").value=String(s.maxPoints),a("edit-rubric-desc").value=s.description,Z("edit-rubric-modal")})}),t.querySelectorAll(".btn-del-rubric").forEach(n=>{n.addEventListener("click",async()=>{let r=Number(n.dataset.id);if(r)try{await g(`/rubrics/${r}`,{method:"DELETE"}),await f(!0),p("Criterio eliminado y puntajes recalculados en Turso.","success","R\xFAbrica Actualizada")}catch(s){p(s instanceof Error?s.message:"Error eliminando criterio.","danger")}})})}async function Q(){let t=a("eval-team-select"),i=Number(t.value),e=o.teams.find(u=>u.id===i),n=a("eval-team-details"),r=a("btn-open-edit-team"),s=a("btn-delete-team");if(r.disabled=!e,s.disabled=!e,!e){n.textContent="No hay equipos inscritos en esta olimpiada.",a("rubric-score-inputs").innerHTML="",a("eval-bonus-score").value="0",a("eval-notes").value="";return}n.innerHTML=`
    <strong>${d(e.projectName)}</strong> (${d(e.teamName)}) \u2022
    <a href="${d(e.githubUrl)}" target="_blank" rel="noopener">UPTPC/${d(e.githubRepo)}</a> \u2022
    R\xFAbrica: <strong>${e.rubricScore.toFixed(2)}</strong> + Manual: <strong>${e.manualBonusScore.toFixed(2)}</strong> =
    <strong style="color: var(--uptpc-blue);">${e.totalScore.toFixed(2)} pts</strong>
  `,a("eval-bonus-score").value=String(e.manualBonusScore),a("eval-notes").value=e.evaluatorNotes;let l=a("freeze-status-label"),m=a("btn-toggle-freeze");if(l.innerHTML=O(e.mainFrozen),m.textContent=e.mainFrozen?"Descongelar main":"Congelar main",m.className=e.mainFrozen?"btn btn-sm btn-outline-success":"btn btn-sm btn-outline-danger",o.user&&I(o.user.role)){let u=await g(`/teams/${e.id}/scores`),c=new Map(u.scores.map(v=>[v.rubricId,v.score])),b=a("rubric-score-inputs");o.rubrics.length===0?b.innerHTML='<div class="small text-muted">Agrega criterios en la columna de R\xFAbrica para calificar.</div>':b.innerHTML=o.rubrics.map(v=>`
        <div class="d-flex justify-content-between align-items-center gap-2 border rounded p-2">
          <div class="small">
            <div class="fw-semibold">${d(v.title)}</div>
            <div class="text-muted">M\xE1ximo: ${v.maxPoints} pts</div>
          </div>
          <input type="number" class="form-control form-control-sm rubric-score-input" style="width: 110px;"
            data-rubric-id="${v.id}" min="0" max="${v.maxPoints}" step="0.5"
            value="${c.get(v.id)??0}">
        </div>`).join("")}}function fe(){let t=a("eval-team-select"),i=t.value;t.innerHTML="";for(let e of o.teams){let n=document.createElement("option");n.value=String(e.id),n.textContent=`${e.teamName} \u2014 ${e.projectName}`,t.appendChild(n)}i&&o.teams.some(e=>String(e.id)===i)&&(t.value=i)}async function C(){if(!o.user||!D(o.user.role))return;let t=await g("/users");o.users=t.users;let i=a("users-table-body");i.innerHTML=o.users.map(e=>{let r=e.username==="CIENCIA_TECNOLOGIA"||e.role==="SUPER_ADMIN"?`<button type="button" class="btn btn-sm btn-outline-uptpc" data-bs-toggle="modal" data-bs-target="#change-password-modal">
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
          <td class="fw-bold">${d(e.username)}</td>
          <td>${d(e.displayName)}</td>
          <td>${j(e.role)}</td>
          <td>${e.isActive?'<span class="badge bg-success">Activo</span>':'<span class="badge bg-secondary">Inactivo</span>'}</td>
          <td class="text-end">${r}</td>
        </tr>
      `}).join(""),i.querySelectorAll(".btn-edit-user").forEach(e=>{e.addEventListener("click",()=>{let n=Number(e.dataset.id),r=o.users.find(s=>s.id===n);r&&(a("edit-user-id").value=String(r.id),a("edit-user-username").value=r.username,a("edit-user-display").value=r.displayName,a("edit-user-role").value=r.role==="ADMIN"?"ADMIN":"EVALUADOR",a("edit-user-password").value="",a("edit-user-active").checked=r.isActive,Z("edit-user-modal"))})}),i.querySelectorAll(".btn-toggle-user").forEach(e=>{e.addEventListener("click",async()=>{let n=e,r=Number(n.dataset.id),s=n.dataset.active==="1";try{await g(`/users/${r}`,{method:"PATCH",body:{isActive:!s}}),await C(),p(s?"Cuenta desactivada en Turso.":"Cuenta activada en Turso.","success","Estado de Cuenta")}catch(l){p(l instanceof Error?l.message:"Error actualizando usuario.","danger")}})}),i.querySelectorAll(".btn-delete-user").forEach(e=>{e.addEventListener("click",async()=>{let n=Number(e.dataset.id),r=o.users.find(s=>s.id===n);if(!(!r||!window.confirm(`\xBFEliminar definitivamente la cuenta "${r.username}"?`)))try{await g(`/users/${n}`,{method:"DELETE"}),await C(),p(`Cuenta "${r.username}" eliminada de Turso.`,"success","Usuario Eliminado")}catch(s){p(s instanceof Error?s.message:"Error eliminando cuenta.","danger")}})})}async function x(){let t=await g("/olympiads?scope=all");o.olympiads=t.olympiads,Le()}async function f(t=!0){if(!o.selectedOlympiadId){o.teams=[],o.rubrics=[],ye(),ve(),fe(),await Q();return}let[i,e]=await Promise.all([g(`/teams?olympiadId=${o.selectedOlympiadId}`),g(`/rubrics?olympiadId=${o.selectedOlympiadId}`)]);o.teams=i.teams,o.rubrics=e.rubrics,ye(),ve(),t&&(fe(),await Q())}async function Ee(t){o.user=t,De(t),await x(),await Promise.all([f(!0),C()]),he(),M(t.role)&&o.olympiads.length===0&&W()}async function ze(){pe("admin"),le(),q(_),q(X),q(G),ge({selectId:"rubric-preset-select",titleId:"rubric-title",descId:"rubric-desc",maxId:"rubric-max",placeholderLabel:`-- Selecciona un criterio de evaluaci\xF3n (${L.length} disponibles) --`}),ge({selectId:"edit-rubric-preset-select",titleId:"edit-rubric-title",descId:"edit-rubric-desc",placeholderLabel:`-- Mantener actual o elegir del cat\xE1logo (${L.length}) --`}),Y("new-oly","new-oly-slug","btn-create-olympiad-submit"),Y("edit-oly","edit-oly-slug"),Y("dup-oly","dup-oly-slug"),a("btn-jump-create-olympiad").addEventListener("click",()=>W()),a("btn-empty-create-oly").addEventListener("click",()=>W()),a("login-form").addEventListener("submit",async i=>{i.preventDefault();let e=a("login-username").value.trim(),n=a("login-password").value;try{let r=await g("/auth/login",{method:"POST",body:{username:e,password:n}});await Ee(r.user),N("admin-alert",`Sesi\xF3n iniciada como ${r.user.displayName} (${r.user.role}).`,"success")}catch(r){p(r instanceof Error?r.message:"Error al iniciar sesi\xF3n.","danger","Error de Autenticaci\xF3n")}}),a("btn-logout").addEventListener("click",async()=>{Te(),await g("/auth/logout",{method:"POST"}),o.user=null,a("admin-workspace").classList.add("d-none"),a("session-bar").classList.add("d-none"),a("login-view").classList.remove("d-none")}),a("change-password-form").addEventListener("submit",async i=>{i.preventDefault();let e=a("my-current-password").value,n=a("my-new-password").value,r=a("my-confirm-password").value;if(n!==r){p("La confirmaci\xF3n no coincide con la nueva contrase\xF1a.","warning","Validaci\xF3n");return}try{await g("/auth/password",{method:"PATCH",body:{currentPassword:e,newPassword:n}}),a("change-password-form").reset(),P("change-password-modal"),p("Tu contrase\xF1a ha sido actualizada correctamente en Turso.","success","Contrase\xF1a Actualizada")}catch(s){p(s instanceof Error?s.message:"Error cambiando contrase\xF1a.","danger")}}),a("admin-olympiad-select").addEventListener("change",i=>{o.selectedOlympiadId=Number(i.target.value)||null,Le(),f(!0)}),a("toggle-live-poll").addEventListener("change",()=>he()),a("btn-refresh-now").addEventListener("click",()=>void f(!0)),a("btn-sync-github-now").addEventListener("click",async()=>{if(!o.selectedOlympiadId)return;let i=a("btn-sync-github-now");i.disabled=!0;try{let e=await g("/sync",{method:"POST",body:{olympiadId:o.selectedOlympiadId}});await f(!0),p(`GitHub sincronizado en Turso: ${e.syncedTeams} equipo(s), ${e.newLogs} nuevo(s) evento(s).`,e.errors.length>0?"warning":"success","Sincronizaci\xF3n GitHub \u2192 Turso",[{label:"Equipos sincronizados",value:String(e.syncedTeams)},{label:"Nuevos eventos",value:String(e.newLogs)},{label:"Errores",value:String(e.errors.length)}])}catch(e){p(e instanceof Error?e.message:"Error sincronizando GitHub.","danger")}finally{i.disabled=!1}}),a("create-olympiad-form").addEventListener("submit",async i=>{i.preventDefault();try{let e=await g("/olympiads",{method:"POST",body:{name:a("new-oly-name").value.trim(),slug:a("new-oly-slug").value.trim(),githubTopic:a("new-oly-topic").value.trim(),category:V(_),maxMembers:Number(a("new-oly-max-members").value),description:a("new-oly-description").value.trim(),imageUrl:a("new-oly-image-url").value.trim()||null,status:a("new-oly-status").value}});a("create-olympiad-form").reset(),a("new-oly-max-members").value="4",A("new-oly",null),K(_,H),o.selectedOlympiadId=e.olympiad.id,await x(),await f(!0),p(`Olimpiada "${e.olympiad.name}" creada correctamente en Turso.`,"success","Olimpiada Creada",[{label:"Nombre",value:e.olympiad.name},{label:"Categor\xEDa",value:e.olympiad.category},{label:"M\xE1x. integrantes",value:String(e.olympiad.maxMembers)},{label:"Estado",value:e.olympiad.status}])}catch(e){p(e instanceof Error?e.message:"Error creando olimpiada.","danger")}}),a("btn-quick-toggle-status").addEventListener("click",async()=>{let i=h();if(!i||!o.user||!M(o.user.role))return;let e=i.status==="ACTIVE"?"CLOSED":"ACTIVE";try{await g(`/olympiads/${i.id}`,{method:"PATCH",body:{status:e}}),await x(),p(e==="ACTIVE"?`Olimpiada "${i.name}" ABIERTA para inscripciones.`:`Olimpiada "${i.name}" CERRADA (solo consulta de resultados).`,"success","Estado Actualizado")}catch(n){p(n instanceof Error?n.message:"Error cambiando estado.","danger")}}),a("btn-open-duplicate").addEventListener("click",()=>{let i=h();if(!i)return;let e=ae(i);a("dup-oly-name").value=e.name,a("dup-oly-slug").value=e.slug,a("dup-oly-topic").value=e.githubTopic,a("dup-oly-max-members").value=String(i.maxMembers),a("dup-oly-description").value=i.description||"",A("dup-oly",i.imageUrl),K(G,i.category),a("dup-oly-status").value="DRAFT",a("dup-copy-rubrics").checked=!0,a("dup-oly-template").value=i.readmeTemplate}),a("duplicate-olympiad-form").addEventListener("submit",async i=>{i.preventDefault();let e=h();if(e)try{let n=await g(`/olympiads/${e.id}/duplicate`,{method:"POST",body:{name:a("dup-oly-name").value.trim(),slug:a("dup-oly-slug").value.trim(),githubTopic:a("dup-oly-topic").value.trim(),category:V(G),maxMembers:Number(a("dup-oly-max-members").value),description:a("dup-oly-description").value.trim(),imageUrl:a("dup-oly-image-url").value.trim()||null,status:a("dup-oly-status").value,copyRubrics:a("dup-copy-rubrics").checked,readmeTemplate:a("dup-oly-template").value}});P("duplicate-olympiad-modal"),o.selectedOlympiadId=n.olympiad.id,await x(),await f(!0),p(`Edici\xF3n "${n.olympiad.name}" duplicada correctamente en Turso.`,"success","Edici\xF3n Duplicada",[{label:"Nueva edici\xF3n",value:n.olympiad.name},{label:"Categor\xEDa",value:n.olympiad.category},{label:"M\xE1x. integrantes",value:String(n.olympiad.maxMembers)},{label:"R\xFAbricas copiadas",value:String(n.copiedRubricsCount)}])}catch(n){p(n instanceof Error?n.message:"Error duplicando olimpiada.","danger")}}),a("edit-olympiad-form").addEventListener("submit",async i=>{if(i.preventDefault(),!o.selectedOlympiadId||!o.user)return;let e={readmeTemplate:a("edit-oly-template").value};M(o.user.role)&&(e.name=a("edit-oly-name").value.trim(),e.slug=a("edit-oly-slug").value.trim(),e.githubTopic=a("edit-oly-topic").value.trim(),e.category=V(X),e.maxMembers=Number(a("edit-oly-max-members").value),e.description=a("edit-oly-description").value.trim(),e.imageUrl=a("edit-oly-image-url").value.trim()||null,e.status=a("edit-oly-status").value);try{let n=await g(`/olympiads/${o.selectedOlympiadId}`,{method:"PATCH",body:e});await x(),p("Olimpiada y plantilla README.md actualizadas en Turso.","success","Cambios Guardados en Turso",[{label:"Olimpiada",value:n.olympiad.name},{label:"Categor\xEDa",value:n.olympiad.category},{label:"M\xE1x. integrantes",value:String(n.olympiad.maxMembers)},{label:"Estado",value:n.olympiad.status},{label:"Plantilla README.md",value:`${n.olympiad.readmeTemplate.length} caracteres`}])}catch(n){p(n instanceof Error?n.message:"Error guardando olimpiada.","danger","Error al Guardar en Turso")}}),a("btn-delete-olympiad").addEventListener("click",async()=>{let i=h();if(!(!i||!window.confirm(`\xBFEliminar la olimpiada "${i.name}" y todos sus equipos/r\xFAbricas en Turso?`)))try{await g(`/olympiads/${i.id}`,{method:"DELETE"}),o.selectedOlympiadId=null,await x(),await f(!0),p(`Olimpiada "${i.name}" eliminada de Turso.`,"success","Olimpiada Eliminada")}catch(e){p(e instanceof Error?e.message:"Error eliminando olimpiada.","danger")}});let t=(i,e,n=!1)=>{a(i).addEventListener("input",()=>{let r=Number(a(i).value);if(!Number.isInteger(r)||r<1||r>20)return;let s=a(e);s.value=B(s.value,r),n&&J(r)})};t("edit-oly-max-members","edit-oly-template",!0),t("dup-oly-max-members","dup-oly-template",!1),a("btn-preview-readme").addEventListener("click",()=>{let i=h(),e=Math.max(1,Math.min(20,Math.trunc(Number(a("edit-oly-max-members").value)||i?.maxMembers||4))),n=a("edit-oly-name").value.trim()||i?.name||"Olimpiada UPTPC",r=a("edit-oly-slug").value.trim()||i?.slug||"olimpiada",s=a("edit-oly-template").value,l=Array.from({length:e},(u,c)=>({name:`Integrante Ejemplo ${c+1}`,github:`usuario${c+1}`})),m=ie(s,{projectName:"Sistema Inteligente UPTPC",teamName:"Equipo Innovaci\xF3n",description:"Descripci\xF3n generada autom\xE1ticamente con los datos registrados por el equipo.",members:l,repoUrl:`https://github.com/UPTPC/${r}-equipo-innovacion`,repoSlug:`${r}-equipo-innovacion`,olympiadName:n});a("preview-readme-subtitle").textContent=`Simulaci\xF3n con {{NOMBRE_PROYECTO}}, {{NOMBRE_EQUIPO}} y ${e} integrante(s)`,a("preview-readme-content").textContent=m,Z("preview-readme-modal")}),a("btn-restore-template").addEventListener("click",async()=>{try{let i=h(),e=Number(a("edit-oly-max-members").value)||i?.maxMembers||4,n=await g(`/olympiads/default-template?maxMembers=${e}`);a("edit-oly-template").value=n.template,J(e),N("admin-alert",`Borrador oficial cargado con ${e} espacio(s) de integrantes (recuerda presionar Guardar).`,"info")}catch(i){p(i instanceof Error?i.message:"Error cargando plantilla.","danger")}}),a("add-rubric-form").addEventListener("submit",async i=>{if(i.preventDefault(),!!o.selectedOlympiadId)try{await g("/rubrics",{method:"POST",body:{olympiadId:o.selectedOlympiadId,title:a("rubric-title").value.trim(),maxPoints:Number(a("rubric-max").value),description:a("rubric-desc").value.trim(),sortOrder:o.rubrics.length+1}}),a("add-rubric-form").reset(),a("rubric-preset-select").value="",await f(!0),p("Criterio de r\xFAbrica agregado correctamente en Turso.","success","R\xFAbrica Actualizada")}catch(e){p(e instanceof Error?e.message:"Error creando criterio.","danger")}}),a("edit-rubric-form").addEventListener("submit",async i=>{i.preventDefault();let e=Number(a("edit-rubric-id").value);if(e)try{await g(`/rubrics/${e}`,{method:"PATCH",body:{title:a("edit-rubric-title").value.trim(),maxPoints:Number(a("edit-rubric-max").value),description:a("edit-rubric-desc").value.trim()}}),P("edit-rubric-modal"),await f(!0),p("Criterio de r\xFAbrica actualizado en Turso.","success","R\xFAbrica Actualizada")}catch(n){p(n instanceof Error?n.message:"Error actualizando criterio.","danger")}}),a("eval-team-select").addEventListener("change",()=>void Q()),a("btn-open-edit-team").addEventListener("click",()=>{let i=Number(a("eval-team-select").value),e=o.teams.find(n=>n.id===i);e&&(a("edit-team-project").value=e.projectName,a("edit-team-name").value=e.teamName,a("edit-team-desc").value=e.description,a("edit-team-members").value=e.members.map(n=>`${n.name} | @${n.github}`).join(`
`))}),a("edit-team-form").addEventListener("submit",async i=>{i.preventDefault();let e=Number(a("eval-team-select").value);if(!e)return;let r=a("edit-team-members").value.split(`
`).map(s=>s.trim()).filter(Boolean).map(s=>{let[l,m]=s.split("|");return{name:(l||"").trim(),github:(m||"").trim().replace(/^@+/,"")}});try{await g(`/teams/${e}`,{method:"PATCH",body:{projectName:a("edit-team-project").value.trim(),teamName:a("edit-team-name").value.trim(),description:a("edit-team-desc").value.trim(),...r.length>0?{members:r}:{}}}),P("edit-team-modal"),await f(!0),p("Datos del equipo actualizados en Turso.","success","Equipo Actualizado")}catch(s){p(s instanceof Error?s.message:"Error actualizando equipo.","danger")}}),a("btn-delete-team").addEventListener("click",async()=>{let i=Number(a("eval-team-select").value),e=o.teams.find(n=>n.id===i);if(!(!e||!window.confirm(`\xBFEliminar el equipo "${e.teamName}" de Turso?`)))try{await g(`/teams/${e.id}`,{method:"DELETE"}),await f(!0),p(`Equipo "${e.teamName}" eliminado de Turso.`,"success","Equipo Eliminado")}catch(n){p(n instanceof Error?n.message:"Error eliminando equipo.","danger")}}),a("rubric-scores-form").addEventListener("submit",async i=>{i.preventDefault();let e=Number(a("eval-team-select").value);if(!e)return;let n=[];document.querySelectorAll(".rubric-score-input").forEach(r=>{let s=r;n.push({rubricId:Number(s.dataset.rubricId),score:Number(s.value)})});try{await g(`/teams/${e}/rubric-scores`,{method:"PUT",body:{scores:n}}),await f(!0),p("Puntajes de r\xFAbrica guardados en Turso.","success","Evaluaci\xF3n Guardada")}catch(r){p(r instanceof Error?r.message:"Error guardando r\xFAbrica.","danger")}}),a("bonus-score-form").addEventListener("submit",async i=>{i.preventDefault();let e=Number(a("eval-team-select").value);if(e)try{await g(`/teams/${e}/bonus`,{method:"PATCH",body:{manualBonusScore:Number(a("eval-bonus-score").value),evaluatorNotes:a("eval-notes").value.trim()}}),await f(!0),p("Puntaje manual del evaluador actualizado en Turso.","success","Puntaje Guardado")}catch(n){p(n instanceof Error?n.message:"Error guardando puntaje manual.","danger")}}),a("btn-toggle-freeze").addEventListener("click",async()=>{let i=Number(a("eval-team-select").value),e=o.teams.find(n=>n.id===i);if(e)try{let n=await g(`/teams/${e.id}/freeze`,{method:"PATCH",body:{freeze:!e.mainFrozen}});await f(!0);let r=n.githubBranchProtection.warning?`Estado main actualizado. ${n.githubBranchProtection.warning}`:"Estado de rama main actualizado correctamente.";p(r,n.githubBranchProtection.warning?"warning":"success","Control de Rama main")}catch(n){p(n instanceof Error?n.message:"Error cambiando congelamiento.","danger")}}),a("create-user-form").addEventListener("submit",async i=>{i.preventDefault();try{await g("/users",{method:"POST",body:{username:a("new-user-username").value.trim(),displayName:a("new-user-display").value.trim(),role:a("new-user-role").value,password:a("new-user-password").value}}),a("create-user-form").reset(),await C(),p("Cuenta creada correctamente en Turso.","success","Usuario Creado")}catch(e){p(e instanceof Error?e.message:"Error creando cuenta.","danger")}}),a("edit-user-form").addEventListener("submit",async i=>{i.preventDefault();let e=Number(a("edit-user-id").value);if(!e)return;let n={displayName:a("edit-user-display").value.trim(),role:a("edit-user-role").value,isActive:a("edit-user-active").checked},r=a("edit-user-password").value.trim();r&&(n.password=r);try{await g(`/users/${e}`,{method:"PATCH",body:n}),P("edit-user-modal"),await C(),p("Cuenta actualizada correctamente en Turso.","success","Usuario Actualizado")}catch(s){p(s instanceof Error?s.message:"Error actualizando cuenta.","danger")}});try{let i=await g("/auth/me");i.user&&await Ee(i.user)}catch{}}ze();
//# sourceMappingURL=admin.js.map
