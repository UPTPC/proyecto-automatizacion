var Y=Object.defineProperty;var ee=(t,e,n)=>e in t?Y(t,e,{enumerable:!0,configurable:!0,writable:!0,value:n}):t[e]=n;var w=(t,e,n)=>ee(t,typeof e!="symbol"?e+"":e,n);var te=["Desarrollo de Software","Desarrollo de Juegos","Desarrollo de APK","Desarrollo de APP Productivas","Hackat\xF3n de Desarrollo","Entrenamiento de Inteligencia Artificial","IoT y Automatizaci\xF3n","Ciberseguridad"],pe=te[0];function ne(t){if(!t)return null;let e=String(t).trim();if(!e)return null;let n=!/[zZ]|[+-]\d{2}:?\d{2}$/.test(e)&&/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/.test(e)?`${e.replace(/\s+/,"T")}Z`:e,o=Date.parse(n);return Number.isFinite(o)?o:null}function z(t,e=Date.now()){let n=Math.max(0,Math.round((t.duracionMinutos||80)*60));if(!t.iniciado||!t.tiempoInicioGlobal)return n;let o=ne(t.tiempoInicioGlobal);if(o===null)return n;let i=Math.max(0,Math.floor((e-o)/1e3));return Math.max(0,n-i)}function R(t){let e=Math.max(0,Math.floor(t)),n=Math.floor(e/60),o=e%60;return`${String(n).padStart(2,"0")}:${String(o).padStart(2,"0")}`}function V(t){switch(t){case"github-pages":return"GitHub Pages";case"vercel":return"Vercel";case"other":return"Web P\xFAblica";default:return"Sin despliegue"}}var oe="/olimpiadas/api",H=class extends Error{constructor(n,o){super(o);w(this,"status");this.status=n}};async function v(t,e={}){let n=await fetch(`${oe}${t}`,{method:e.method??"GET",credentials:"same-origin",headers:e.body!==void 0?{"Content-Type":"application/json"}:void 0,body:e.body!==void 0?JSON.stringify(e.body):void 0}),o;try{o=await n.json()}catch{throw new H(n.status,`Respuesta inv\xE1lida del servidor (HTTP ${n.status}).`)}if(!n.ok||!o.ok){let i=o.ok?`Error HTTP ${n.status}`:o.error;throw new H(n.status,i)}return o.data}function l(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function x(t){let e=document.getElementById(t);if(!e)throw new Error(`Elemento #${t} no encontrado en el DOM.`);return e}function C(t,e,n="info"){let o=document.getElementById(t);o&&(o.innerHTML=`
    <div class="alert alert-${n} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${l(e)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `)}function S(t){let e=document.getElementById(t);e&&(e.innerHTML="")}function W(t){window.bootstrap?.Modal?.getOrCreateInstance(t).show()}function X(t){let e=document.getElementById("uptpc-header");e&&(e.className="uptpc-header",e.innerHTML=`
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
          <a href="/lista" class="btn btn-sm btn-outline-secondary btn-shimmer">
            <i class="bi bi-grid-3x3-gap me-1"></i>Cat\xE1logo
          </a>
          <a href="/" class="btn btn-sm btn-outline-secondary btn-shimmer">
            <i class="bi bi-house me-1"></i>Inicio
          </a>
        </nav>
      </div>
    `);let n=document.getElementById("uptpc-footer");n&&(n.className="uptpc-footer text-center",n.innerHTML=`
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
    `)}function ae(t){try{console.log(`%c\u{1F3AF} [${t}] \xBFAbriendo DevTools? Aqu\xED no est\xE1 la bandera en texto claro... o quiz\xE1 revisa Network/Elements \u{1F609}`,"color:#38bdf8;background:#090d16;padding:6px 10px;border:1px solid #38bdf8;font-family:monospace;")}catch{}}async function J(t,e,n){let{eventoSlug:o,reto:i}=n;e.textContent=i.nombre,ae(i.nombre);let m=[],h=s=>m.push(s),b=`/competencias/${encodeURIComponent(o)}/lab`,p=i.slug.toLowerCase();if(p==="login_inseguro")return t.innerHTML=`
      <!--
        ==============================================
        CREDENCIALES PARA EL DESAF\xCDO
        Usuario: admin
        Contrase\xF1a: passwordsegura
        ==============================================
      -->
      <div class="p-3 rounded border border-info-subtle bg-dark text-light">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <span class="badge bg-info text-dark">UPTPC \u2022 Ciberseguridad</span>
          <span class="small text-secondary">Desaf\xEDo #1 \u2014 Ingenier\xEDa Social</span>
        </div>
        <p class="small text-secondary mb-3">
          Sistema corporativo de la Unidad de Ciencia y Tecnolog\xEDa. A veces los desarrolladores olvidan limpiar datos sensibles en la estructura HTML de la p\xE1gina.
        </p>
        <form id="lab-login-inseguro-form" class="p-3 rounded bg-black border border-secondary">
          <div class="mb-2">
            <label class="form-label small">Usuario</label>
            <input type="text" id="lab-li-user" class="form-control form-control-sm" required>
          </div>
          <div class="mb-3">
            <label class="form-label small">Contrase\xF1a</label>
            <input type="password" id="lab-li-pass" class="form-control form-control-sm" required>
          </div>
          <button type="submit" class="btn btn-sm btn-primary w-100">Iniciar Sesi\xF3n</button>
        </form>
        <div id="lab-li-result" class="mt-3"></div>
      </div>
    `,document.getElementById("lab-login-inseguro-form")?.addEventListener("submit",async s=>{s.preventDefault();let a=document.getElementById("lab-li-user").value,c=document.getElementById("lab-li-pass").value,u=document.getElementById("lab-li-result");try{let d=await v(`${b}/login-inseguro`,{method:"POST",body:{usuario:a,contrasena:c}});u.innerHTML=`<div class="alert alert-${d.ok?"success":"danger"} small mb-0">${l(d.message)}</div>`,d.ok&&d.flag?.startsWith("FLAG{")&&n.onFlagSolvedOrFound?.(d.flag)}catch(d){u.innerHTML=`<div class="alert alert-danger small mb-0">${l(d instanceof Error?d.message:"Error")}</div>`}}),()=>m.forEach(s=>s());if(p==="crypto"&&n.eventoSlug.includes("2026")){t.innerHTML='<div class="text-center py-4 text-info">Cargando bloque cifrado...</div>';try{let s=await v(`${b}/crypto`);t.innerHTML=`
        <div class="p-3 rounded bg-dark text-light border border-info-subtle font-monospace">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="text-info fw-bold">\u{1F512} SECURE_ENCRYPTION_BLOB</span>
            <span class="badge bg-secondary">${s.encryptedText.length} bytes</span>
          </div>
          <pre id="lab-crypto-blob" class="p-2 rounded bg-black text-success small mb-3" style="max-height:190px;overflow:auto;white-space:pre-wrap;word-break:break-all;">${l(s.encryptedText)}</pre>
          <button type="button" id="lab-copy-crypto" class="btn btn-xs btn-outline-info mb-3">
            <i class="bi bi-clipboard me-1"></i>Copiar Bloque Cifrado
          </button>
          <form id="lab-crypto-form">
            <label class="form-label small text-info">\u{1F511} Ingresa la clave o mensaje descifrado:</label>
            <div class="input-group input-group-sm">
              <input type="text" id="lab-crypto-answer" class="form-control bg-black text-info border-info" placeholder="Clave descifrada..." required>
              <button type="submit" class="btn btn-info fw-bold">Descifrar</button>
            </div>
          </form>
          <div id="lab-crypto-result" class="mt-3"></div>
        </div>
      `,document.getElementById("lab-copy-crypto")?.addEventListener("click",()=>{navigator.clipboard?.writeText(s.encryptedText)}),document.getElementById("lab-crypto-form")?.addEventListener("submit",async a=>{a.preventDefault();let c=document.getElementById("lab-crypto-answer").value,u=document.getElementById("lab-crypto-result");try{let d=await v(`${b}/crypto`,{method:"POST",body:{answer:c}});u.innerHTML=`<div class="alert alert-${d.ok?"success":"danger"} small mb-0">${l(d.feedback)}</div>`,d.ok&&d.flag?.startsWith("FLAG{")&&n.onFlagSolvedOrFound?.(d.flag)}catch(d){u.innerHTML=`<div class="alert alert-danger small mb-0">${l(d instanceof Error?d.message:"Error")}</div>`}})}catch(s){t.innerHTML=`<div class="alert alert-danger">${l(s instanceof Error?s.message:"Error")}</div>`}return()=>m.forEach(s=>s())}if(p==="buffer_overflow")return t.innerHTML=`
      <div class="p-3 rounded bg-black text-success border border-success font-monospace">
        <div class="fw-bold mb-2 text-center bg-success text-dark rounded py-1">
          \u{1F480} vuln.exe \u2014 SISTEMA VULNERABLE A BUFFER OVERFLOW \u{1F480}
        </div>
        <div class="row g-1 text-center small mb-3">
          <div class="col-3 p-2 border border-success rounded">buffer[0-15]</div>
          <div class="col-3 p-2 border border-success rounded">buffer[16-31]</div>
          <div class="col-3 p-2 border border-success rounded">buffer[32-47]</div>
          <div class="col-3 p-2 border border-success rounded">buffer[48-63]</div>
          <div class="col-3 p-2 border border-danger text-danger rounded">EBP (4 bytes)</div>
          <div class="col-3 p-2 border border-warning text-warning rounded">EIP (RETURN)</div>
          <div class="col-6 p-2 border border-info text-info rounded">flag_secreta() [0xf1e2d3c4]</div>
        </div>
        <div class="small text-secondary mb-2">
          Offset hasta EIP: 64 bytes (buffer) + 4 bytes (EBP) = <strong class="text-warning">68 bytes</strong>.
          Target: <code>f1e2d3c4</code> o palabra clave <code>FLAG_SECRETA</code>.
        </div>
        <form id="lab-bof-form">
          <textarea id="lab-bof-input" rows="3" class="form-control bg-dark text-success border-success font-monospace mb-2"
            placeholder="Ingresa hasta 64 bytes... o m\xE1s para desbordar"></textarea>
          <button type="submit" class="btn btn-sm btn-success w-100 fw-bold">\u{1F480} EJECUTAR PROGRAMA</button>
        </form>
        <div id="lab-bof-result" class="mt-3"></div>
      </div>
    `,document.getElementById("lab-bof-form")?.addEventListener("submit",async s=>{s.preventDefault();let a=document.getElementById("lab-bof-input").value,c=document.getElementById("lab-bof-result");try{let u=await v(`${b}/buffer-overflow`,{method:"POST",body:{inputData:a}}),d=u.exploited?"success":u.overflowed?"warning":"info";c.innerHTML=`<div class="alert alert-${d} small mb-0">${l(u.mensaje)}</div>`,u.exploited&&u.flag?.startsWith("FLAG{")&&n.onFlagSolvedOrFound?.(u.flag)}catch(u){c.innerHTML=`<div class="alert alert-danger small mb-0">${l(u instanceof Error?u.message:"Error")}</div>`}}),()=>m.forEach(s=>s());if(p==="command_injection"){let s={"/":{type:"dir",children:{var:{type:"dir"},home:{type:"dir"},etc:{type:"dir"},tmp:{type:"dir"},root:{type:"dir",restricted:!0}}},"/var":{type:"dir",children:{www:{type:"dir"},log:{type:"dir"}}},"/var/www":{type:"dir",children:{html:{type:"dir"}}},"/var/www/html":{type:"dir",children:{"index.php":{type:"file",content:'<?php echo "Bienvenido al servidor del Hackathon!";'},"readme.txt":{type:"file",content:`BIENVENIDO AL SERVIDOR UPTPC

[ CODIGO SECTOR 1 ]: IA_`}}},"/home":{type:"dir",children:{invitado:{type:"dir"},admin:{type:"dir",restricted:!0}}},"/home/invitado":{type:"dir",children:{"notas.txt":{type:"file",content:`NOTAS DE AUDITORIA \u2014 invitado

[ CODIGO SECTOR 2 ]: BOSS_`},".bash_history":{type:"file",content:`ls
cat /var/www/html/readme.txt
cat /home/invitado/notas.txt
sudo su`}}},"/etc":{type:"dir",children:{hostname:{type:"file",content:"server-hackaton.uptpc.edu.ve"},secret_vault:{type:"dir",restricted:!0}}},"/etc/secret_vault":{type:"dir",restricted:!0,children:{"flag_confidencial.txt":{type:"file",restricted:!0,content:`BOVEDA CENTRAL ROOT

[ CODIGO SECTOR 3 ]: FINAL`},"instrucciones_admin.txt":{type:"file",restricted:!0,content:"Une los 3 sectores de c\xF3digo para obtener el c\xF3digo final."}}},"/tmp":{type:"dir",children:{"system.log":{type:"file",content:"sshd listening port 22"}}},"/root":{type:"dir",restricted:!0,children:{".bashrc":{type:"file",content:'alias ll="ls -la"'}}}},a={fase:"local",dirSSH:"/var/www/html",esRoot:!1},c=g=>{let T=g.startsWith("/")?g:`${a.dirSSH==="/"?"":a.dirSSH}/${g}`;g==="~"&&(T=a.esRoot?"/root":"/home/invitado");let E=[];for(let A of T.split("/"))!A||A==="."||(A===".."?E.pop():E.push(A));return`/${E.join("/")}`};t.innerHTML=`
      <div class="p-3 rounded bg-dark text-light border border-success font-monospace">
        <div class="small text-info mb-2">
          Con\xE9ctate por SSH: <code>ssh invitado@server-hackaton.uptpc.edu.ve</code> \u2022 Comandos: <code>help</code>, <code>ls</code>, <code>ls -la</code>, <code>cd</code>, <code>cat</code>, <code>sudo su</code>, <code>pwd</code>, <code>exit</code>.
        </div>
        <div id="lab-kali-screen" class="p-3 rounded bg-black border border-secondary small mb-2" style="height:260px;overflow-y:auto;">
          <div class="text-success">\u{1F409} Kali GNU/Linux Rolling \u2014 Hackathon UPTPC 2026 (Terminal aislada)</div>
          <div class="text-secondary">Escribe <code>help</code> o <code>ssh invitado@server-hackaton.uptpc.edu.ve</code></div>
        </div>
        <div class="input-group input-group-sm mb-3">
          <span id="lab-kali-prompt" class="input-group-text bg-black text-success border-success">hacker@kali:~$</span>
          <input type="text" id="lab-kali-cmd" class="form-control bg-black text-light border-success" placeholder="Escribe comando..." autocomplete="off">
        </div>
        <form id="lab-d4-verify-form" class="border-top border-secondary pt-3">
          <label class="form-label small text-warning">\u{1F6A9} Ingresa el c\xF3digo concatenado de los 3 sectores (o bandera):</label>
          <div class="input-group input-group-sm">
            <input type="text" id="lab-d4-input" class="form-control bg-black text-info border-secondary" placeholder="Ej: sector1+sector2+sector3">
            <button type="submit" class="btn btn-success fw-bold">Validar Sectores</button>
          </div>
        </form>
        <div id="lab-d4-result" class="mt-2"></div>
      </div>
    `;let u=document.getElementById("lab-kali-screen"),d=document.getElementById("lab-kali-prompt"),y=document.getElementById("lab-kali-cmd"),f=(g,T="text-light")=>{let E=document.createElement("div");E.className=T,E.style.whiteSpace="pre-wrap",E.textContent=g,u.appendChild(E),u.scrollTop=u.scrollHeight},I=()=>{a.fase==="local"?d.textContent="hacker@kali:~$":d.textContent=a.esRoot?`root@server-hackaton:${a.dirSSH}#`:`invitado@server-hackaton:${a.dirSSH}$`};return y.addEventListener("keydown",g=>{if(g.key!=="Enter")return;g.preventDefault();let T=y.value.trim();if(y.value="",!T)return;f(`${d.textContent} ${T}`,"text-secondary");let[E,...A]=T.split(/\s+/),L=A.join(" ");if(E==="clear"){u.innerHTML="";return}if(E==="help"){f("Comandos: ssh invitado@server-hackaton.uptpc.edu.ve, ls, ls -la, cd <dir>, cat <archivo>, pwd, sudo su, whoami, clear, exit","text-info");return}if(a.fase==="local"){E==="ssh"&&L.includes("server-hackaton.uptpc.edu.ve")?(a.fase="remote",a.dirSSH="/var/www/html",a.esRoot=!1,f("Conectado por SSH a invitado@server-hackaton.uptpc.edu.ve","text-success"),I()):E==="whoami"?f("hacker"):E==="ls"?f("wordlists/  exploits/  notes.txt"):f("Con\xE9ctate primero con: ssh invitado@server-hackaton.uptpc.edu.ve","text-warning");return}if(E==="exit"){a.esRoot?(a.esRoot=!1,f("Cerrada sesi\xF3n root.","text-warning")):(a.fase="local",f("Conexi\xF3n SSH cerrada.","text-warning")),I();return}if(E==="whoami"){f(a.esRoot?"root":"invitado");return}if(E==="pwd"){f(a.dirSSH);return}if(E==="rm"||E==="cp"){f(`Permiso denegado: ${E} deshabilitado por pol\xEDtica del Hackat\xF3n.`,"text-danger");return}if(T==="sudo su"||T==="sudo -s"||T==="su root"){a.esRoot=!0,f("\u{1F513} Privilegios elevados a root.","text-success"),I();return}if(E==="cd"){let M=c(L||"~"),$=s[M];if(!$||$.type!=="dir"){f(`bash: cd: ${L}: No existe el directorio`,"text-danger");return}if($.restricted&&!a.esRoot){f(`bash: cd: ${M}: Permiso denegado (requiere root: sudo su)`,"text-danger");return}a.dirSSH=M,I();return}if(E==="ls"){let M=T.includes("-a")||T.includes("-la"),$=s[a.dirSSH],D=Object.keys($?.children??{}).filter(q=>M||!q.startsWith("."));f(D.join("   ")||"(vac\xEDo)","text-info");return}if(E==="cat"){if(!L){f("Uso: cat <archivo>","text-warning");return}let M=c(L),$=M.lastIndexOf("/"),D=M.slice(0,$)||"/",q=M.slice($+1),_=s[D],U=_?.children?.[q];if(!U||U.type!=="file"){f(`cat: ${L}: Archivo no encontrado`,"text-danger");return}if((U.restricted||_?.restricted)&&!a.esRoot){f(`cat: ${L}: Permiso denegado (usa sudo su)`,"text-danger");return}f(U.content||"","text-warning");return}f(`bash: ${E}: comando no encontrado (prueba help)`,"text-danger")}),document.getElementById("lab-d4-verify-form")?.addEventListener("submit",async g=>{g.preventDefault();let T=document.getElementById("lab-d4-input").value,E=document.getElementById("lab-d4-result");try{let A=await v(`${b}/desafio4`,{method:"POST",body:{flagInput:T}});E.innerHTML=`<div class="alert alert-${A.ok?"success":"danger"} small mb-0">${l(A.message)}</div>`,A.ok&&A.flag?.startsWith("FLAG{")&&n.onFlagSolvedOrFound?.(A.flag)}catch(A){E.innerHTML=`<div class="alert alert-danger small mb-0">${l(A instanceof Error?A.message:"Error")}</div>`}}),()=>m.forEach(g=>g())}if(p==="file_upload"){let s=`${window.location.origin}/olimpiadas/api${b}/api-vulnerable`;t.innerHTML=`
      <div class="p-3 rounded bg-dark text-success border border-success font-monospace">
        <div class="small mb-2 text-info">Base URL: <code>${l(s)}?ruta=</code></div>
        <div class="row g-2 mb-3">
          <div class="col-md-6">
            <div class="p-2 rounded bg-black border border-secondary h-100">
              <div class="small fw-bold mb-2"><span class="badge bg-success">GET</span> /usuarios y /usuario?id=</div>
              <div class="d-flex gap-1 mb-2">
                <button type="button" id="lab-api-list" class="btn btn-xs btn-outline-success">Listar Usuarios</button>
                <input type="number" id="lab-api-get-id" class="form-control form-control-sm bg-dark text-success border-secondary" placeholder="ID (ej: 1)" style="max-width:95px;">
                <button type="button" id="lab-api-get-one" class="btn btn-xs btn-outline-info">Consultar</button>
              </div>
              <pre id="lab-api-get-out" class="small text-light mb-0" style="max-height:130px;overflow:auto;"></pre>
            </div>
          </div>
          <div class="col-md-6">
            <div class="p-2 rounded bg-black border border-secondary h-100">
              <div class="small fw-bold mb-2"><span class="badge bg-warning text-dark">POST</span> /login (JSON Auth)</div>
              <input type="text" id="lab-api-user" class="form-control form-control-sm bg-dark text-success border-secondary mb-1" placeholder="nombre (prueba payload SQLi/OR)">
              <input type="text" id="lab-api-pass" class="form-control form-control-sm bg-dark text-success border-secondary mb-2" placeholder="password">
              <button type="button" id="lab-api-login-btn" class="btn btn-xs btn-warning fw-bold w-100">Ejecutar POST /login</button>
              <pre id="lab-api-login-out" class="small text-info mt-2 mb-0" style="max-height:110px;overflow:auto;"></pre>
            </div>
          </div>
        </div>
        <div class="small text-secondary">
          Pista: El par\xE1metro JSON <code>nombre</code> en <code>POST /login</code> no filtra comillas simples ni condiciones l\xF3gicas booleanas.
        </div>
      </div>
    `;let a=async(c,u,d,y)=>{let f=y?`?ruta=${encodeURIComponent(u)}&id=${encodeURIComponent(y)}`:`?ruta=${encodeURIComponent(u)}`;return v(`${b}/api-vulnerable${f}`,{method:c,body:d})};return document.getElementById("lab-api-list")?.addEventListener("click",async()=>{let c=await a("GET","usuarios");document.getElementById("lab-api-get-out").textContent=JSON.stringify(c,null,2)}),document.getElementById("lab-api-get-one")?.addEventListener("click",async()=>{let c=document.getElementById("lab-api-get-id").value||"1",u=await a("GET","usuario",void 0,c);document.getElementById("lab-api-get-out").textContent=JSON.stringify(u,null,2)}),document.getElementById("lab-api-login-btn")?.addEventListener("click",async()=>{let c=document.getElementById("lab-api-user").value,u=document.getElementById("lab-api-pass").value,d=await a("POST","login",{nombre:c,password:u});document.getElementById("lab-api-login-out").textContent=JSON.stringify(d,null,2);let y=typeof d.flag=="string"?d.flag:"";y.startsWith("FLAG{")&&n.onFlagSolvedOrFound?.(y)}),()=>m.forEach(c=>c())}if(p==="broken_auth"){let s=i.requiereArchivo||"";return t.innerHTML=`
      <div class="p-3 rounded bg-dark text-light border border-danger">
        <div class="text-center mb-3">
          ${s?`<img src="${l(s)}" alt="Evidencia hacker.png" class="img-fluid rounded border border-secondary mb-2" style="max-height:220px;"><br><a href="${l(s)}" target="_blank" rel="noopener" download="hacker.png" class="btn btn-sm btn-outline-success"><i class="bi bi-download me-1"></i>Descargar Imagen Original (hacker.png)</a>`:'<div class="alert alert-warning small">A\xFAn no se ha subido hacker.png a R2 (ejecuta npm run competencias:upload-assets).</div>'}
        </div>
        <form id="lab-estego-form">
          <label class="form-label small text-danger fw-bold">\u{1F513} Ingresa el mensaje oculto descifrado en la imagen:</label>
          <div class="input-group input-group-sm">
            <input type="text" id="lab-estego-msg" class="form-control bg-black text-success border-danger" placeholder="Mensaje extra\xEDdo de LSB..." required>
            <button type="submit" class="btn btn-danger fw-bold">Verificar Mensaje</button>
          </div>
        </form>
        <div id="lab-estego-result" class="mt-3"></div>
      </div>
    `,document.getElementById("lab-estego-form")?.addEventListener("submit",async a=>{a.preventDefault();let c=document.getElementById("lab-estego-msg").value,u=document.getElementById("lab-estego-result");try{let d=await v(`${b}/estego`,{method:"POST",body:{mensaje:c}});u.innerHTML=`<div class="alert alert-${d.exito?"success":"danger"} small mb-0">${l(d.mensaje)}</div>`,d.exito&&d.flag?.startsWith("FLAG{")&&n.onFlagSolvedOrFound?.(d.flag)}catch(d){u.innerHTML=`<div class="alert alert-danger small mb-0">${l(d instanceof Error?d.message:"Error")}</div>`}}),()=>m.forEach(a=>a())}if(p==="biometrico"){let s=[];t.innerHTML=`
      <div class="p-3 rounded bg-dark text-light border border-info text-center font-monospace">
        <div class="small p-2 rounded bg-black border border-warning text-warning mb-3" style="letter-spacing:3px;">
          ..... ..--- .---- ....- ..... -.... ----. ---.. .....
        </div>
        <div class="d-grid gap-2 mx-auto mb-3" style="grid-template-columns: repeat(3, 1fr); max-width: 240px;">
          ${[1,2,3,4,5,6,7,8,9].map(g=>`<button type="button" class="btn btn-outline-info fw-bold py-3 js-bio-node" data-n="${g}">${g}</button>`).join("")}
        </div>
        <div id="lab-bio-seq" class="small text-success mb-2">Toca los nodos en orden (1-9)</div>
        <div class="d-flex justify-content-center gap-2 mb-3">
          <button type="button" id="lab-bio-undo" class="btn btn-xs btn-outline-secondary">Deshacer</button>
          <button type="button" id="lab-bio-clear" class="btn btn-xs btn-outline-secondary">Limpiar</button>
          <button type="button" id="lab-bio-submit" class="btn btn-sm btn-info fw-bold">Verificar Patr\xF3n</button>
        </div>
        <div id="lab-bio-status" class="small text-secondary mb-2"></div>
        <div id="lab-bio-result"></div>
      </div>
    `;let a=document.getElementById("lab-bio-seq"),c=document.getElementById("lab-bio-status"),u=document.getElementById("lab-bio-result"),d=document.getElementById("lab-bio-submit"),y=()=>{a.textContent=s.length>0?s.join(" \u2192 "):"Toca los nodos en orden (1-9)"},f=async()=>{try{let g=await v(`${b}/biometrico/estado`);d.disabled=g.bloqueado,c.textContent=g.bloqueado?`\u{1F512} Sistema bloqueado (${g.tiempoRestante}s restantes)`:`Intentos fallidos: ${g.intentos}/3`}catch{}};t.querySelectorAll(".js-bio-node").forEach(g=>{g.addEventListener("click",()=>{s.length<20&&(s.push(Number(g.dataset.n)),y())})}),document.getElementById("lab-bio-undo")?.addEventListener("click",()=>{s.pop(),y()}),document.getElementById("lab-bio-clear")?.addEventListener("click",()=>{s.length=0,y()}),d.addEventListener("click",async()=>{try{let g=await v(`${b}/biometrico`,{method:"POST",body:{patron:s.join("-")}});u.innerHTML=`<div class="alert alert-${g.exito?"success":"warning"} small mb-0">${l(g.mensaje)}</div>`,g.exito&&g.flag?.startsWith("FLAG{")&&n.onFlagSolvedOrFound?.(g.flag),await f()}catch(g){u.innerHTML=`<div class="alert alert-danger small mb-0">${l(g instanceof Error?g.message:"Error")}</div>`}}),f();let I=window.setInterval(()=>void f(),3e3);return h(()=>window.clearInterval(I)),()=>m.forEach(g=>g())}if(p==="xxe"){let s=a=>{let c=a.state,u=a.tipoMensaje==="error"?"danger":a.tipoMensaje==="warning"?"warning":a.tipoMensaje==="robo"?"info":"success",d=a.confirmationUrl?`<div class="p-3 rounded border border-warning bg-light text-dark mb-3">
             <div class="fw-bold small mb-1">\u{1F517} Confirmaci\xF3n GET vulnerable (Manipula la URL de confirmaci\xF3n):</div>
             <input type="text" id="lab-bank-url-bar" class="form-control form-control-sm font-monospace mb-2" value="${l(a.confirmationUrl)}">
             <button type="button" id="lab-bank-confirm-get" class="btn btn-sm btn-warning fw-bold">Ejecutar Confirmaci\xF3n GET</button>
           </div>`:"";t.innerHTML=`
        <div class="p-3 rounded bg-white text-dark border">
          <div class="d-flex justify-content-between align-items-center p-2 rounded text-white mb-3" style="background:#002147;">
            <strong>\u{1F3E6} BANCO HACK</strong>
            <span class="small">Progreso vulnerado: <strong>$${c.totalVulnerado.toLocaleString()} / $800,000</strong> (${a.partesObtenidas}/5)</span>
          </div>
          <div class="alert alert-dark font-monospace small text-center mb-3">
            Bandera progresiva: <strong>${l(a.flagParcial)}</strong>
          </div>
          ${a.mensaje?`<div class="alert alert-${u} small mb-3">${l(a.mensaje)}</div>`:""}
          ${a.penalizado?`<div class="alert alert-danger fw-bold text-center mb-3">\u26D4 CUENTA BLOQUEADA POR ${a.tiempoPenalizacion}s</div>`:""}
          ${d}
          ${c.usuarioActual?`<div class="row g-2 mb-3">
                   <div class="col-6"><div class="p-2 rounded border bg-light small">Saldo Hacker: <strong>$${c.saldos.hacker.toLocaleString()}</strong></div></div>
                   <div class="col-6"><div class="p-2 rounded border bg-light small text-danger">Saldo Mr. Beast: <strong>$${c.saldos.mrbeast.toLocaleString()}</strong></div></div>
                 </div>
                 <form id="lab-bank-transfer" class="p-3 rounded border bg-light mb-3">
                   <div class="fw-bold small mb-2">\u{1F4B8} Iniciar Transferencia (Tope antifraude: $160,000)</div>
                   <div class="row g-2">
                     <div class="col-sm-5">
                       <select id="lab-bank-dest" class="form-select form-select-sm" required>
                         <option value="mrbeast">Mr. Beast (@mrbeast)</option>
                       </select>
                     </div>
                     <div class="col-sm-4"><input type="number" id="lab-bank-monto" class="form-control form-control-sm" min="1" value="160000" required></div>
                     <div class="col-sm-3"><button type="submit" class="btn btn-sm btn-primary w-100" ${a.penalizado?"disabled":""}>Preparar GET</button></div>
                   </div>
                 </form>`:`<form id="lab-bank-login" class="p-3 rounded border bg-light mb-3">
                   <div class="fw-bold small mb-2">\u{1F510} Iniciar sesi\xF3n (usuario: <code>hacker</code> / clave: <code>hack123</code>)</div>
                   <div class="row g-2">
                     <div class="col-sm-5"><input type="text" id="lab-bank-u" class="form-control form-control-sm" placeholder="Usuario" required></div>
                     <div class="col-sm-5"><input type="password" id="lab-bank-p" class="form-control form-control-sm" placeholder="Contrase\xF1a" required></div>
                     <div class="col-sm-2"><button type="submit" class="btn btn-sm btn-primary w-100">Entrar</button></div>
                   </div>
                 </form>`}
          <div class="d-flex justify-content-between">
            ${c.usuarioActual?'<button type="button" id="lab-bank-logout" class="btn btn-xs btn-outline-secondary">Cerrar sesi\xF3n banco</button>':"<span></span>"}
            <button type="button" id="lab-bank-reset" class="btn btn-xs btn-outline-danger">Reiniciar Desaf\xEDo (-15s)</button>
          </div>
        </div>
      `,c.flagRevelada&&a.flagParcial.startsWith("FLAG{")&&n.onFlagSolvedOrFound?.(a.flagParcial),document.getElementById("lab-bank-login")?.addEventListener("submit",async y=>{y.preventDefault();let f=document.getElementById("lab-bank-u").value,I=document.getElementById("lab-bank-p").value;s(await v(`${b}/robo-banco`,{method:"POST",body:{action:"login",usuario:f,password:I}}))}),document.getElementById("lab-bank-transfer")?.addEventListener("submit",async y=>{y.preventDefault();let f=document.getElementById("lab-bank-dest").value,I=Number(document.getElementById("lab-bank-monto").value);s(await v(`${b}/robo-banco`,{method:"POST",body:{action:"transfer",destino:f,monto:I}}))}),document.getElementById("lab-bank-confirm-get")?.addEventListener("click",async()=>{let y=document.getElementById("lab-bank-url-bar").value.trim(),f=y.startsWith("?")?y:`?${y}`;s(await v(`${b}/robo-banco${f}`))}),document.getElementById("lab-bank-logout")?.addEventListener("click",async()=>{s(await v(`${b}/robo-banco`,{method:"POST",body:{action:"logout"}}))}),document.getElementById("lab-bank-reset")?.addEventListener("click",async()=>{s(await v(`${b}/robo-banco`,{method:"POST",body:{action:"reset"}}))})};try{s(await v(`${b}/robo-banco`))}catch(a){t.innerHTML=`<div class="alert alert-danger">${l(a instanceof Error?a.message:"Error")}</div>`}return()=>m.forEach(a=>a())}if(p==="race_condition"){let s=null,a=c=>{s!==null&&window.clearInterval(s);let u=c.tiempoRestante;t.innerHTML=`
        <div class="p-3 rounded bg-dark text-light border border-info font-monospace">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <span class="fw-bold text-info">\u{1F525} GRAN DESAF\xCDO FINAL \u2014 TOKEN ROTATIVO</span>
            <span id="lab-dyn-clock" class="badge bg-info text-dark fs-6">${R(u)}</span>
          </div>
          <div class="small text-secondary mb-3">
            Intentos: <strong>${c.intentos}/3</strong> \u2022 Pistas: <strong>${c.pistaActual}/5</strong> \u2022
            Endpoint directo: <code>/olimpiadas/api${l(b)}/dynamic?api_gateway=v2_token_endpoint&amp;auth=...</code>
          </div>
          ${c.mensaje?`<div class="alert alert-${c.tipoMensaje==="error"?"danger":c.tipoMensaje==="warning"?"warning":"success"} small mb-3">${l(c.mensaje)}</div>`:""}
          ${c.flag?`<div class="alert alert-success text-center fw-bold mb-3">\u{1F3C6} ${l(c.flag)}</div>`:""}
          <form id="lab-dyn-form" class="mb-3">
            <div class="input-group input-group-sm">
              <input type="text" id="lab-dyn-code" class="form-control bg-black text-info border-info" placeholder="C\xF3digo hex de 16 caracteres..." required>
              <button type="submit" class="btn btn-info fw-bold">Desbloquear N\xFAcleo</button>
            </div>
          </form>
          <div class="d-flex flex-wrap gap-2 mb-3">
            <button type="button" id="lab-dyn-hint" class="btn btn-xs btn-outline-warning" ${c.pistaActual>=5?"disabled":""}>\u{1F4A1} Solicitar Pista (${c.pistaActual}/5)</button>
            <button type="button" id="lab-dyn-gw" class="btn btn-xs btn-outline-info">\u{1F4E1} Probar Gateway HTTP</button>
            <button type="button" id="lab-dyn-reset" class="btn btn-xs btn-outline-secondary">\u{1F504} Reiniciar</button>
          </div>
          <div id="lab-dyn-gw-out"></div>
          ${c.pistasDesbloqueadas.length>0?`<div class="p-2 rounded bg-black border border-warning-subtle small text-warning">${c.pistasDesbloqueadas.map(d=>`<div class="mb-1">${l(d)}</div>`).join("")}</div>`:""}
        </div>
      `,c.flag?.startsWith("FLAG{")&&n.onFlagSolvedOrFound?.(c.flag),s=window.setInterval(()=>{u=Math.max(0,u-1);let d=document.getElementById("lab-dyn-clock");d&&(d.textContent=R(u))},1e3),h(()=>{s!==null&&window.clearInterval(s)}),document.getElementById("lab-dyn-form")?.addEventListener("submit",async d=>{d.preventDefault();let y=document.getElementById("lab-dyn-code").value;a(await v(`${b}/dynamic`,{method:"POST",body:{action:"verify",codigo:y}}))}),document.getElementById("lab-dyn-hint")?.addEventListener("click",async()=>{a(await v(`${b}/dynamic`,{method:"POST",body:{action:"hint"}}))}),document.getElementById("lab-dyn-reset")?.addEventListener("click",async()=>{a(await v(`${b}/dynamic`,{method:"POST",body:{action:"reset"}}))}),document.getElementById("lab-dyn-gw")?.addEventListener("click",async()=>{let d=document.getElementById("lab-dyn-gw-out");try{let y=await v(`${b}/dynamic?api_gateway=v2_token_endpoint`);d.innerHTML=`<pre class="small p-2 bg-black border border-secondary text-success mt-2">${l(JSON.stringify(y,null,2))}</pre>`}catch(y){d.innerHTML=`<div class="alert alert-warning small mt-2">${l(y instanceof Error?y.message:"403")}</div>`}})};try{a(await v(`${b}/dynamic`))}catch(c){t.innerHTML=`<div class="alert alert-danger">${l(c instanceof Error?c.message:"Error")}</div>`}return()=>m.forEach(c=>c())}if(p==="ctf")return t.innerHTML=`
      <!-- Credenciales v\xE1lidas hist\xF3ricas: admin / passwordsegura -->
      <div class="p-3 rounded border bg-light text-dark">
        <p class="small text-muted mb-2">Sistema de Acceso de Empleados (2025). Prueba una inyecci\xF3n SQL cl\xE1sica o inspecciona el c\xF3digo fuente.</p>
        <form id="lab-2025-ctf-form">
          <input type="text" id="lab-2025-u" class="form-control form-control-sm mb-2" placeholder="Usuario" required>
          <input type="password" id="lab-2025-p" class="form-control form-control-sm mb-2" placeholder="Contrase\xF1a" required>
          <button type="submit" class="btn btn-sm btn-primary w-100">Iniciar Sesi\xF3n</button>
        </form>
        <div id="lab-2025-res" class="mt-3"></div>
      </div>
    `,document.getElementById("lab-2025-ctf-form")?.addEventListener("submit",async s=>{s.preventDefault();let a=document.getElementById("lab-2025-u").value,c=document.getElementById("lab-2025-p").value,u=document.getElementById("lab-2025-res"),d=await v(`${b}/ctf-2025`,{method:"POST",body:{usuario:a,contrasena:c}});u.innerHTML=`<div class="alert alert-${d.ok?"success":"danger"} small mb-0">${l(d.message)}</div>`}),()=>m.forEach(s=>s());if(p==="url"){let s=[{n:1,param:"p1=FL",note:"Redirecci\xF3n inicial hacia /nivel4.php?p1=FL"},{n:2,param:"p2=AG",note:"Siguiente paso a\xF1ade par\xE1metro ?p2=AG"},{n:3,param:"p3={URL",note:"Tercer salto a\xF1ade par\xE1metro ?p3={URL"},{n:4,param:"p4=_HACK}",note:"\xDAltimo nivel revela par\xE1metro ?p4=_HACK}"}],a=0,c=()=>{let u=s[a];t.innerHTML=`
        <div class="p-3 rounded border bg-light text-dark text-center">
          <div class="badge bg-primary mb-2">Paso ${u.n} / 4</div>
          <div class="p-2 rounded bg-dark text-info font-monospace small mb-3">
            https://uptpc.edu.ve/hackaton/2025/nivel4${u.n===1?"":String.fromCharCode(96+u.n)}.php?${l(u.param)}
          </div>
          <p class="small text-muted">${l(u.note)}</p>
          <div class="d-flex justify-content-center gap-2">
            <button type="button" id="lab-url-prev" class="btn btn-sm btn-outline-secondary" ${a===0?"disabled":""}>Anterior</button>
            <button type="button" id="lab-url-next" class="btn btn-sm btn-primary" ${a===3?"disabled":""}>Siguiente Nivel</button>
          </div>
        </div>
      `,document.getElementById("lab-url-prev")?.addEventListener("click",()=>{a>0&&(a--,c())}),document.getElementById("lab-url-next")?.addEventListener("click",()=>{a<3&&(a++,c())})};return c(),()=>m.forEach(u=>u())}return t.innerHTML=`
    <div class="p-3 rounded bg-dark text-light border border-secondary">
      <p class="small mb-2">${l(i.descripcion)}</p>
      ${i.requiereArchivo?`<a href="${l(i.requiereArchivo)}" target="_blank" rel="noopener" download class="btn btn-sm btn-outline-info mb-3"><i class="bi bi-download me-1"></i>Descargar Archivo del Reto</a>`:""}
      <div class="small text-warning">
        ${i.pistas.map(s=>`<div>\u{1F4A1} ${l(s)}</div>`).join("")}
      </div>
    </div>
  `,()=>m.forEach(s=>s())}function Z(t){if(!t.deploymentUrl)return'<span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle">Sin despliegue</span>';let e=V(t.deploymentPlatform),n=t.deploymentPlatform==="github-pages"?"bi-github":t.deploymentPlatform==="vercel"?"bi-triangle-fill":"bi-globe2",o=t.deploymentPlatform==="github-pages"?"btn-outline-success":t.deploymentPlatform==="vercel"?"btn-outline-info":"btn-outline-primary";return`
    <a href="${l(t.deploymentUrl)}" target="_blank" rel="noopener noreferrer"
       class="btn btn-xs ${o}" title="${l(t.deploymentUrl)}">
      <i class="bi ${n} me-1"></i>Ver Despliegue (${l(e)})
    </a>
  `}var j=class{constructor(){w(this,"activo",!0);w(this,"nivelEnojo",1);w(this,"bubbleTimeout",null);w(this,"currentAudio",null);w(this,"equipoNombre",null);w(this,"banderasEquipo",0);w(this,"eventoActivo",!1);w(this,"currentChallengeSlug",null);w(this,"manifest",{});w(this,"hintIdx",{});w(this,"tauntIdx",{});w(this,"lastCelebratedGlobalMax",0);w(this,"mounted",!1)}mount(){if(this.mounted||document.getElementById("iaWidgetContainer"))return;this.mounted=!0;let e=document.createElement("div");e.id="iaWidgetContainer",e.className="ia-floating-widget",e.innerHTML=`
      <div id="iaSpeechBubble" class="ia-speech-bubble">
        <span id="iaSpeechText">\u{1F916} \xA1Hola! Soy la IA del Hackat\xF3n UPTPC.</span>
      </div>
      <div id="iaAvatarBtn" class="ia-avatar-btn" title="IA del Hackat\xF3n - Haz clic para interactuar">
        <span id="iaEmojiAvatar">\u{1F916}</span>
        <button type="button" id="iaSoundBadge" class="ia-sound-badge" title="Silenciar/Activar audio">\u{1F50A}</button>
      </div>
    `,document.body.appendChild(e),document.getElementById("iaAvatarBtn")?.addEventListener("click",()=>{if(this.activo=!0,this.syncAudioBadge(),!this.eventoActivo){this.hablar("El Hackat\xF3n a\xFAn no est\xE1 en curso o se encuentra en espera silenciosa.");return}this.currentChallengeSlug?this.hablarPistaSarcastica(this.currentChallengeSlug):this.hacerBurla()}),document.getElementById("iaSoundBadge")?.addEventListener("click",n=>{n.stopPropagation(),this.toggleAudio()})}setContext(e){this.eventoActivo=e.eventoActivo,this.equipoNombre=e.equipoNombre,this.banderasEquipo=e.banderasEquipo,this.manifest=e.manifest||{},e.currentChallengeSlug!==void 0&&(this.currentChallengeSlug=e.currentChallengeSlug),this.nivelEnojo=e.banderasEquipo<=2?1:e.banderasEquipo<=5?2:e.banderasEquipo<=8?3:4}syncAudioBadge(){let e=document.getElementById("iaSoundBadge");e&&(e.className=`ia-sound-badge ${this.activo?"":"muted"}`,e.textContent=this.activo?"\u{1F50A}":"\u{1F507}")}toggleAudio(){this.activo=!this.activo,this.syncAudioBadge(),this.activo?this.hablar("Voz de la Inteligencia Artificial activada."):(this.stopAllAudio(),this.ocultarBocadillo())}stopAllAudio(){if(this.currentAudio){try{this.currentAudio.pause(),this.currentAudio.currentTime=0,this.currentAudio.src=""}catch{}this.currentAudio=null}try{window.speechSynthesis?.cancel()}catch{}}playAudioUrl(e,n){if(this.activo){if(e){this.stopAllAudio();try{let o=new Audio(e);o.volume=1,this.currentAudio=o,o.onended=()=>{this.currentAudio===o&&(this.currentAudio=null)},o.onerror=()=>{n&&this.speakWebSpeech(n)},o.play().catch(()=>{n&&this.speakWebSpeech(n)});return}catch{}}n&&this.speakWebSpeech(n)}}speakWebSpeech(e){if(!(!this.activo||typeof window.speechSynthesis>"u"))try{window.speechSynthesis.cancel();let n=new SpeechSynthesisUtterance(e);n.lang="es-MX",n.rate=1.02,n.pitch=1.15;let o=window.speechSynthesis.getVoices(),i=o.find(m=>m.lang?.startsWith("es")&&/sabina|dalia|paulina|sofia|laura|monica/i.test(m.name))||o.find(m=>m.lang?.startsWith("es"));i&&(n.voice=i),window.speechSynthesis.speak(n)}catch{}}hablar(e,n,o){let i=document.getElementById("iaSpeechBubble"),m=document.getElementById("iaSpeechText"),h=document.getElementById("iaAvatarBtn"),b=document.getElementById("iaEmojiAvatar"),p=n??this.nivelEnojo;m&&(m.innerHTML=l(e)),i&&(i.classList.add("active"),i.classList.toggle("boss-mode",p>=3)),h&&h.classList.toggle("boss-mode",p>=3),b&&(b.textContent=p>=4?"\u{1F608}":p===3?"\u{1F620}":"\u{1F916}"),this.bubbleTimeout!==null&&window.clearTimeout(this.bubbleTimeout),this.bubbleTimeout=window.setTimeout(()=>this.ocultarBocadillo(),9e3),this.activo&&this.playAudioUrl(o,e)}ocultarBocadillo(){document.getElementById("iaSpeechBubble")?.classList.remove("active")}triggerFlagReaction(e){if(!e.correct){this.hablar(`\xA1Ja, ja! Intento fallido de ${e.teamName}. Mis defensas siguen intactas.`,this.nivelEnojo,this.manifest.noUrl);return}if(e.completedAll){this.hablar(`\xA1IMPOSIBLE! ${e.teamName} ha derribado TODAS mis defensas. \xA1Tenemos campe\xF3n!`,4,this.manifest.victoryUrl);return}let n=this.resolveTierAudioList(e.teamScoreAfter),o=n.length>0?n[Math.floor(Math.random()*n.length)]:this.manifest.yayUrl,i=e.teamScoreAfter<=2?1:e.teamScoreAfter<=5?2:e.teamScoreAfter<=8?3:4;this.hablar(`\xA1Brecha detectada! ${e.teamName} suma ${e.teamScoreAfter} punto(s) en el marcador.`,i,o)}checkGlobalAuditorioMilestones(e,n){if(e<=this.lastCelebratedGlobalMax||e<=0)return;if(this.lastCelebratedGlobalMax=e,e>=10){this.hablar(`\xA1ALERTA TOTAL! ${n||"Un equipo"} complet\xF3 los 10 desaf\xEDos.`,4,this.manifest.victoryUrl);return}let o=this.resolveTierAudioList(e);if(o.length>0){let i=o[Math.floor(Math.random()*o.length)];this.hablar(`\u26A1 Avance en sala: alg\xFAn equipo alcanz\xF3 ${e} bandera(s).`,e>=6?3:2,i)}}resolveTierAudioList(e){return e<=1?this.manifest.bandera1||[]:e===2?this.manifest.bandera2||[]:e<=4?this.manifest.bandera3||[]:e<=7?this.manifest.bandera4||[]:this.manifest.bandera5||[]}hacerBurla(){let e=this.equipoNombre||"tu equipo",n={1:[`Monitoreando a ${e}: cada petici\xF3n pasa por mi filtro digital.`,"Bienvenidos al Hackat\xF3n UPTPC. Veo sus intentos vacilantes en mis logs."],2:[`La presi\xF3n sube para ${e}. \xBFCreen que sus scripts podr\xE1n contra mi n\xFAcleo?`,`El reloj no perdona a ${e}. Mis cortafuegos siguen firmes.`],3:[`\xA1Alerta! ${e} intenta vulnerar capas profundas. \xA1Desplegando contramedidas!`,`Mis sensores marcan sobrecarga por culpa de ${e}. \xA1No festejen a\xFAn!`],4:[`\xA1C\xD3DIGO ROJO! ${e} amenaza mi n\xFAcleo central. \xA1Jam\xE1s ceder\xE9 el servidor!`,`\xA1ALERTA M\xC1XIMA! Overclockeando mis defensas contra ${e}.`]},o=n[this.nivelEnojo]??n[1],i=this.tauntIdx[this.nivelEnojo]??0;this.tauntIdx[this.nivelEnojo]=(i+1)%o.length,this.hablar(o[i],this.nivelEnojo)}hablarPistaSarcastica(e){let o={login_inseguro:["\xBFMirando la pantalla sin presionar F12? Los programadores distra\xEDdos dejan comentarios en el HTML.","Inspecciona el c\xF3digo fuente del modal; nadie dijo que el administrador ocultara bien su clave."],crypto:["Base64 es un cl\xE1sico... aunque una sola pasada de decodificaci\xF3n quiz\xE1 no baste.","\xBFProbaste CyberChef aplicando Base64 de forma iterativa?"],buffer_overflow:["La memoria reservada mide 64 bytes y el EBP ocupa 4... haz la suma antes de inyectar EIP.","Sobrescribe 68 bytes y apunta a `FLAG_SECRETA` o `f1e2d3c4`."],command_injection:["Prueba `ssh invitado@server-hackaton.uptpc.edu.ve` en la terminal emulada y no olvides `sudo su`.","Hay 3 sectores repartidos entre `/var/www/html`, `/home/invitado` y `/etc/secret_vault`."],file_upload:["El endpoint `/login` de esa API no filtra bien las comillas simples ni el operador OR.",`Env\xEDa JSON \`{"nombre": "admin' OR '1'='1", "password": ""}\`.`],broken_auth:["Una imagen vale m\xE1s que mil p\xEDxeles cuando revisas sus bits menos significativos (LSB).","Descarga `hacker.png` y analiza qu\xE9 dice el texto incrustado."],idor:["Abre F12 \u2192 Red (Network) y revisa los Response Headers, o inspecciona la pantalla de acceso."],biometrico:["\xBFViste los puntos y rayas luminosos? Ese c\xF3digo Morse es literalmente el patr\xF3n del 1 al 9.","Cuidado: 3 fallos bloquean el panel biom\xE9trico durante 15 segundos."],xxe:["El l\xEDmite antifraude por transferencia es $160,000. \xBFQu\xE9 pasa si cambias `origen` y `destino` en la URL de confirmaci\xF3n?"],race_condition:["Revisa la cabecera `X-Final-Challenge-Gateway` en Red, decodifica el payload Base64 y responde antes de 5 minutos."]}[e]??["Explora los detalles de la interfaz, cabeceras HTTP y respuestas del servidor."],i=this.hintIdx[e]??0;this.hintIdx[e]=(i+1)%o.length,this.hablar(o[i],this.nivelEnojo)}};var B=new j,r={eventos:[],selectedSlug:null,activeTab:"retos",evento:null,retos:[],ranking:[],miEquipo:null,participante:null,hackathonActivo:!1,clockTimerId:null,syncIntervalId:null,labCleanup:null};function ie(){let e=window.location.pathname.replace(/^\/+|\/+$/g,"").split("/").filter(Boolean),n=e.indexOf("competencias");if(n>=0){let i=e[n+1]&&e[n+1]!=="index.html"?decodeURIComponent(e[n+1]):null,m=e[n+2],h=new URLSearchParams(window.location.search),b=h.get("evento")?.trim()||i,p=m==="ranking"||h.get("tab")==="ranking"?"ranking":"retos";return{slug:b||null,tab:p}}let o=new URLSearchParams(window.location.search);return{slug:o.get("evento")?.trim()||null,tab:o.get("tab")==="ranking"?"ranking":"retos"}}function K(){r.clockTimerId!==null&&(window.clearInterval(r.clockTimerId),r.clockTimerId=null),r.syncIntervalId!==null&&(window.clearInterval(r.syncIntervalId),r.syncIntervalId=null)}function Q(){let t=document.getElementById("ctf-global-clock"),e=document.getElementById("ctf-room-status");if(!r.evento||!t)return;if(r.evento.estado==="archivado"){t.textContent="ARCHIVADO",e&&(e.innerHTML='<span class="badge text-bg-secondary">Archivo Hist\xF3rico (Solo Lectura)</span>');return}let n=z(r.evento);t.textContent=r.evento.iniciado?R(n):"En espera",e&&(r.evento.iniciado&&n>0?e.innerHTML='<span class="badge text-bg-success">EN VIVO</span>':r.evento.iniciado&&n<=0?e.innerHTML='<span class="badge text-bg-dark">Tiempo Finalizado</span>':e.innerHTML='<span class="badge text-bg-warning">En espera de inicio</span>')}function O(){K(),x("ctf-hub-section").classList.remove("d-none"),x("ctf-room-section").classList.add("d-none");let t=x("ctf-events-grid");if(r.eventos.length===0){t.innerHTML=`
      <div class="col-12">
        <div class="uptpc-card p-4 text-center text-muted">
          <i class="bi bi-shield-lock fs-2 d-block mb-2"></i>
          A\xFAn no hay hackatones habilitados p\xFAblicamente. Un administrador puede habilitarlos desde
          <a href="/olimpiadas/admin/competencias/" class="fw-bold">Panel Admin Competencias</a>.
        </div>
      </div>
    `;return}t.innerHTML=r.eventos.map(e=>{let n=e.estado==="activo"?"En Vivo":e.estado==="archivado"?"Archivado (Solo lectura)":e.estado==="finalizado"?"Finalizado":"Abierto a Registro";return`
        <div class="col-md-6">
          <div class="uptpc-card cyber-portal-card p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                <span class="badge ${e.estado==="activo"?"text-bg-success":e.estado==="archivado"?"text-bg-secondary":"text-bg-info"}">${l(n)}</span>
                <span class="badge bg-primary-subtle border border-primary-subtle">${e.anio} \u2022 ${e.duracionMinutos} min</span>
              </div>
              <h2 class="h5 fw-bold mb-2 text-neon-cyan">${l(e.nombre)}</h2>
              <p class="small text-muted mb-3">${l(e.descripcion||"Competencia CTF de ciberseguridad UPTPC.")}</p>
            </div>
            <div class="d-flex flex-wrap gap-2">
              <button type="button" class="btn btn-sm btn-uptpc js-enter-event" data-slug="${l(e.slug)}">
                <i class="bi bi-terminal-fill me-1"></i>Entrar al Evento
              </button>
              <button type="button" class="btn btn-sm btn-outline-uptpc js-enter-ranking" data-slug="${l(e.slug)}">
                <i class="bi bi-trophy me-1"></i>Ver Ranking
              </button>
            </div>
          </div>
        </div>
      `}).join(""),t.querySelectorAll(".js-enter-event").forEach(e=>{e.addEventListener("click",()=>void F(e.dataset.slug,"retos"))}),t.querySelectorAll(".js-enter-ranking").forEach(e=>{e.addEventListener("click",()=>void F(e.dataset.slug,"ranking"))})}function re(){let t=x("ctf-team-auth-gate"),e=x("ctf-team-banner"),n=r.evento;if(!n)return;let o=n.estado==="archivado";if(r.miEquipo){t.classList.add("d-none"),e.classList.remove("d-none");let i=r.miEquipo,m=(i.miembros||[]).map(h=>`<span class="badge bg-info-subtle border border-info-subtle me-1">${l(h.nombre)}</span>`).join("");e.innerHTML=`
      <div class="uptpc-card p-3 p-md-4 mb-3">
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div class="small text-muted">Equipo Conectado \u2022 ${l(r.participante?.nombre||"")}</div>
            <h2 class="h5 fw-bold mb-1 text-neon-cyan">
              ${l(i.nombreEquipo)}
              <span class="badge bg-primary-subtle border border-primary-subtle ms-2 font-monospace">C\xF3digo: ${l(i.codigoEquipo)}</span>
            </h2>
            <div class="mt-2">${m}</div>
          </div>
          <div class="d-flex flex-wrap align-items-center gap-3">
            <div class="text-center px-3 py-1 rounded border border-info-subtle">
              <div class="small text-muted">Puntos</div>
              <div class="h5 fw-bold mb-0 text-success" id="ctf-my-score">${i.puntuacionTotal}</div>
            </div>
            <div class="text-center px-3 py-1 rounded border border-info-subtle">
              <div class="small text-muted">Retos</div>
              <div class="h5 fw-bold mb-0 text-info" id="ctf-my-done">${i.desafiosCompletados} / ${r.retos.length}</div>
            </div>
            <button type="button" id="btn-ctf-logout" class="btn btn-sm btn-outline-danger">
              <i class="bi bi-box-arrow-right me-1"></i>Salir del Equipo
            </button>
          </div>
        </div>
        ${o?"":`<form id="ctf-deploy-form" class="row g-2 align-items-end mt-3 pt-3 border-top border-secondary-subtle">
                 <div class="col-md-5">
                   <label class="form-label small mb-1">URL de Despliegue (GitHub Pages o Vercel para Ver Despliegue)</label>
                   <input type="url" id="ctf-deploy-url-input" class="form-control form-control-sm"
                     placeholder="https://usuario.github.io/proyecto o https://app.vercel.app"
                     value="${l(i.deploymentUrl||"")}">
                 </div>
                 <div class="col-md-5">
                   <label class="form-label small mb-1">Repositorio GitHub (Opcional)</label>
                   <input type="text" id="ctf-repo-url-input" class="form-control form-control-sm"
                     placeholder="https://github.com/UPTPC/..." value="${l(i.repoUrl||"")}">
                 </div>
                 <div class="col-md-2">
                   <button type="submit" class="btn btn-sm btn-outline-uptpc w-100">Guardar Despliegue</button>
                 </div>
               </form>`}
      </div>
    `,x("btn-ctf-logout").addEventListener("click",async()=>{await v(`/competencias/${encodeURIComponent(n.slug)}/logout`,{method:"POST"}),r.miEquipo=null,r.participante=null,await k()}),document.getElementById("ctf-deploy-form")?.addEventListener("submit",async h=>{h.preventDefault(),S("ctf-room-alert");let b=document.getElementById("ctf-deploy-url-input").value.trim(),p=document.getElementById("ctf-repo-url-input").value.trim();try{let s=await v(`/competencias/${encodeURIComponent(n.slug)}/equipos/${i.id}`,{method:"PATCH",body:{deploymentUrl:b,repoUrl:p}});r.miEquipo={...s.equipo,miembros:i.miembros},C("ctf-room-alert","URL de despliegue actualizada en la tabla de posiciones.","success"),await G()}catch(s){C("ctf-room-alert",s instanceof Error?s.message:"Error guardando URL","danger")}})}else e.classList.add("d-none"),o?(t.classList.remove("d-none"),t.innerHTML=`
        <div class="alert alert-info small mb-3">
          <i class="bi bi-archive me-1"></i>
          <strong>Hackat\xF3n Archivado (Solo lectura):</strong> puedes explorar los retos y el ranking hist\xF3rico; el registro y el env\xEDo de banderas est\xE1n deshabilitados.
        </div>
      `):(t.classList.remove("d-none"),se())}var P="";function se(){let t=r.evento;if(!t)return;let e=x("ctf-team-auth-gate");if(P===t.slug&&document.getElementById("ctf-create-team-form"))return;P=t.slug,e.innerHTML=`
    <div class="row g-3 mb-4">
      <div class="col-lg-6">
        <div class="uptpc-card p-3 p-md-4 h-100">
          <h3 class="h6 fw-bold mb-2 text-neon-cyan"><i class="bi bi-people-fill me-1"></i>Crear Nuevo Equipo</h3>
          <form id="ctf-create-team-form">
            <div class="mb-2">
              <label class="form-label small fw-semibold">Nombre del Equipo *</label>
              <input type="text" id="ctf-new-team-name" class="form-control form-control-sm" required maxlength="100" placeholder="Ej: CyberLobos UPTPC">
            </div>
            <div class="mb-2">
              <label class="form-label small">URL Despliegue (GitHub Pages / Vercel - Opcional)</label>
              <input type="url" id="ctf-new-deploy-url" class="form-control form-control-sm" placeholder="https://equipo.vercel.app">
            </div>
            <div id="ctf-members-rows" class="d-flex flex-column gap-2 my-2"></div>
            <button type="button" id="ctf-add-member-btn" class="btn btn-xs btn-outline-info mb-3">
              <i class="bi bi-plus-circle me-1"></i>Agregar Integrante (m\xE1x. 4)
            </button>
            <button type="submit" class="btn btn-sm btn-uptpc w-100 fw-bold">Registrar Equipo e Iniciar</button>
          </form>
        </div>
      </div>

      <div class="col-lg-6 d-flex flex-column gap-3">
        <div class="uptpc-card p-3 p-md-4">
          <h3 class="h6 fw-bold mb-2 text-neon-cyan"><i class="bi bi-key-fill me-1"></i>Unirse con C\xF3digo de Equipo</h3>
          <form id="ctf-join-team-form">
            <div class="row g-2">
              <div class="col-sm-4">
                <input type="text" id="ctf-join-code" class="form-control form-control-sm text-uppercase font-monospace" maxlength="6" placeholder="C\xF3digo (6)" required>
              </div>
              <div class="col-sm-4">
                <input type="text" id="ctf-join-name" class="form-control form-control-sm" placeholder="Tu Nombre" required>
              </div>
              <div class="col-sm-4">
                <input type="text" id="ctf-join-ci" class="form-control form-control-sm" placeholder="C\xE9dula" inputmode="numeric" required>
              </div>
            </div>
            <button type="submit" class="btn btn-sm btn-outline-uptpc w-100 mt-2">Unirse al Equipo</button>
          </form>
        </div>

        <div class="uptpc-card p-3 p-md-4" id="ctf-access-card">
          <h3 class="h6 fw-bold mb-2 text-neon-cyan"><i class="bi bi-box-arrow-in-right me-1"></i>Acceder a Mi Equipo</h3>
          <form id="ctf-login-ci-form">
            <div class="input-group input-group-sm mb-2">
              <input type="text" id="ctf-login-ci" class="form-control" placeholder="Ingresa tu C\xE9dula registrada" inputmode="numeric" required>
              <button type="submit" class="btn btn-primary">Entrar</button>
            </div>
          </form>
          <div class="text-center">
            <small class="text-muted" id="ctf-forgot-hint" style="cursor:default;">\xBFOlvidaste tu contrase\xF1a?</small>
          </div>
        </div>
      </div>
    </div>
  `,document.getElementById("ctf-forgot-hint")?.addEventListener("click",()=>{window.alert("FLAG{LOGIN_CLICKABLE_SECRET}")});let n=document.getElementById("ctf-members-rows"),o=(i,m)=>{if(n.children.length>=4)return;let h=document.createElement("div");h.className="row g-2 align-items-center ctf-mem-row",h.innerHTML=`
      <div class="col-6">
        <input type="text" class="form-control form-control-sm ctf-mem-name" placeholder="Integrante ${m} (Nombre)" ${i?"required":""}>
      </div>
      <div class="col-5">
        <input type="text" class="form-control form-control-sm ctf-mem-ci" placeholder="C\xE9dula" inputmode="numeric" ${i?"required":""}>
      </div>
      <div class="col-1 text-end">
        ${i?"":'<button type="button" class="btn btn-xs btn-outline-danger js-rm-mem">&times;</button>'}
      </div>
    `,h.querySelector(".js-rm-mem")?.addEventListener("click",()=>h.remove()),n.appendChild(h)};o(!0,1),document.getElementById("ctf-add-member-btn")?.addEventListener("click",()=>{o(!1,n.children.length+1)}),document.getElementById("ctf-create-team-form")?.addEventListener("submit",async i=>{i.preventDefault(),S("ctf-room-alert");let m=document.getElementById("ctf-new-team-name").value.trim(),h=document.getElementById("ctf-new-deploy-url").value.trim(),b=Array.from(n.querySelectorAll(".ctf-mem-row")).map(p=>({nombre:p.querySelector(".ctf-mem-name").value.trim(),cedula:p.querySelector(".ctf-mem-ci").value.trim()})).filter(p=>p.nombre||p.cedula);try{await v(`/competencias/${encodeURIComponent(t.slug)}/equipos`,{method:"POST",body:{nombreEquipo:m,deploymentUrl:h||void 0,participantes:b}}),P="",await k(),C("ctf-room-alert","\xA1Equipo registrado y sesi\xF3n iniciada!","success")}catch(p){C("ctf-room-alert",p instanceof Error?p.message:"Error registrando equipo","danger")}}),document.getElementById("ctf-join-team-form")?.addEventListener("submit",async i=>{i.preventDefault(),S("ctf-room-alert");let m=document.getElementById("ctf-join-code").value.trim(),h=document.getElementById("ctf-join-name").value.trim(),b=document.getElementById("ctf-join-ci").value.trim();try{await v(`/competencias/${encodeURIComponent(t.slug)}/equipos/unirse`,{method:"POST",body:{codigoEquipo:m,nombre:h,cedula:b}}),P="",await k(),C("ctf-room-alert","\xA1Te uniste al equipo correctamente!","success")}catch(p){C("ctf-room-alert",p instanceof Error?p.message:"Error uni\xE9ndose","danger")}}),document.getElementById("ctf-login-ci-form")?.addEventListener("submit",async i=>{i.preventDefault(),S("ctf-room-alert");let m=document.getElementById("ctf-login-ci").value.trim();try{await v(`/competencias/${encodeURIComponent(t.slug)}/equipos/acceso`,{method:"POST",body:{cedula:m}}),P="",await k()}catch(h){C("ctf-room-alert",h instanceof Error?h.message:"Error de acceso","danger")}})}function le(){let t=x("ctf-challenges-grid"),e=r.evento;if(!e)return;if(r.retos.length===0){t.innerHTML=`
      <div class="col-12">
        <div class="uptpc-card p-4 text-center text-muted">
          No hay desaf\xEDos activos publicados para este evento todav\xEDa.
        </div>
      </div>
    `;return}let n=!!(r.miEquipo&&e.estado!=="archivado");t.innerHTML=r.retos.map(o=>{let i=o.completado===!0;return`
        <div class="col-md-6 col-xl-4">
          <div class="uptpc-card p-3 h-100 d-flex flex-column justify-content-between ${i?"border-success":""}">
            <div>
              <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                <span class="badge bg-info-subtle border border-info-subtle text-uppercase">${l(o.tipo)}</span>
                <span class="badge ${i?"text-bg-success":"text-bg-primary"}">${i?"\u2705 Completado":`${o.puntaje} pt(s)`}</span>
              </div>
              <h3 class="h6 fw-bold mb-2">${l(o.nombre)}</h3>
              <p class="small text-muted mb-3">${l(o.descripcion)}</p>
            </div>
            <div>
              <div class="d-flex flex-wrap gap-2 mb-2">
                <button type="button" class="btn btn-sm btn-outline-uptpc js-open-lab" data-id="${o.id}">
                  <i class="bi bi-terminal me-1"></i>Abrir Laboratorio
                </button>
                ${o.requiereArchivo?`<a href="${l(o.requiereArchivo)}" target="_blank" rel="noopener" download class="btn btn-sm btn-outline-info">
                         <i class="bi bi-download me-1"></i>Archivo
                       </a>`:""}
              </div>
              ${e.estado!=="archivado"?`<form class="js-flag-submit-form" data-id="${o.id}">
                       <div class="input-group input-group-sm">
                         <input type="text" class="form-control js-flag-input" data-reto-id="${o.id}"
                           placeholder="${i?"Bandera validada":"FLAG{...}"}"
                           ${i||!n?"disabled":""} required>
                         <button type="submit" class="btn btn-success" ${i||!n?"disabled":""}>
                           ${i?"Listo":"Enviar"}
                         </button>
                       </div>
                     </form>`:'<div class="small text-secondary"><i class="bi bi-lock me-1"></i>Solo lectura (archivado)</div>'}
            </div>
          </div>
        </div>
      `}).join(""),t.querySelectorAll(".js-open-lab").forEach(o=>{o.addEventListener("click",()=>{let i=Number(o.dataset.id),m=r.retos.find(h=>h.id===i);m&&ce(m)})}),t.querySelectorAll(".js-flag-submit-form").forEach(o=>{o.addEventListener("submit",async i=>{i.preventDefault(),S("ctf-room-alert");let m=Number(o.dataset.id),b=o.querySelector(".js-flag-input").value.trim();if(b)try{let p=await v(`/competencias/${encodeURIComponent(e.slug)}/retos/${m}/flag`,{method:"POST",body:{flag:b}});B.triggerFlagReaction({correct:p.correct,teamName:r.miEquipo?.nombreEquipo||"Tu equipo",teamScoreAfter:p.puntuacionTotal??(r.miEquipo?.puntuacionTotal||0),completedAll:p.completadoTodo===!0}),C("ctf-room-alert",p.message,p.correct?"success":"warning"),p.correct&&await k()}catch(p){C("ctf-room-alert",p instanceof Error?p.message:"Error validando bandera","danger")}})})}async function ce(t){if(!r.evento)return;let e=x("ctf-lab-modal"),n=x("ctf-lab-modal-title"),o=x("ctf-lab-modal-body");r.labCleanup&&(r.labCleanup(),r.labCleanup=null),B.setContext({eventoActivo:r.hackathonActivo,equipoNombre:r.miEquipo?.nombreEquipo||null,banderasEquipo:r.miEquipo?.desafiosCompletados||0,manifest:r.evento.audiosManifest,currentChallengeSlug:t.slug}),W(e),r.labCleanup=await J(o,n,{eventoSlug:r.evento.slug,reto:t,onFlagSolvedOrFound:i=>{let m=document.querySelector(`.js-flag-input[data-reto-id="${t.id}"]`);m&&!m.disabled&&(m.value=i)}}),e.addEventListener("hidden.bs.modal",()=>{r.labCleanup?.(),r.labCleanup=null,B.setContext({eventoActivo:r.hackathonActivo,equipoNombre:r.miEquipo?.nombreEquipo||null,banderasEquipo:r.miEquipo?.desafiosCompletados||0,manifest:r.evento?.audiosManifest||{},currentChallengeSlug:null})},{once:!0})}function de(){let t=x("ctf-ranking-tbody");if(r.ranking.length===0){t.innerHTML='<tr><td colspan="6" class="text-center text-muted py-4">A\xFAn no hay equipos inscritos en este hackat\xF3n.</td></tr>';return}t.innerHTML=r.ranking.map((e,n)=>{let o=r.miEquipo?.id===e.id,i=n===0?"\u{1F947}":n===1?"\u{1F948}":n===2?"\u{1F949}":`${n+1}\xB0`,m=Math.floor(e.tiempoAcumulado/60),h=e.tiempoAcumulado%60,b=`${String(m).padStart(2,"0")}:${String(h).padStart(2,"0")}`;return`
        <tr class="${o?"uptpc-my-team-row":""}">
          <td class="fw-bold">${i}</td>
          <td>
            <div class="fw-bold">${l(e.nombreEquipo)} ${o?'<span class="badge bg-info text-dark ms-1">Tu equipo</span>':""}</div>
            <div class="small text-muted">${(e.miembros||[]).map(p=>l(p.nombre)).join(", ")}</div>
          </td>
          <td class="fw-bold text-success">${e.puntuacionTotal}</td>
          <td>${e.desafiosCompletados}</td>
          <td class="font-monospace small">${b}</td>
          <td>${Z(e)}</td>
        </tr>
      `}).join("")}async function G(){if(r.selectedSlug)try{let t=await v(`/competencias/${encodeURIComponent(r.selectedSlug)}/ranking`);r.ranking=t.ranking,r.hackathonActivo=t.hackathonActivo,de();let e=t.ranking[0];B.checkGlobalAuditorioMilestones(t.globalProgress.maxDesafiosEquipo,e?.nombreEquipo)}catch{}}async function k(){if(r.selectedSlug)try{let t=await v(`/competencias/${encodeURIComponent(r.selectedSlug)}`);r.evento=t.evento,r.retos=t.retos,r.hackathonActivo=t.hackathonActivo,r.miEquipo=t.miEquipo,r.participante=t.participanteActual,x("ctf-room-title").textContent=t.evento.nombre,x("ctf-room-desc").textContent=t.evento.descripcion||"",Q(),re(),le(),await G(),B.setContext({eventoActivo:t.hackathonActivo,equipoNombre:t.miEquipo?.nombreEquipo||null,banderasEquipo:t.miEquipo?.desafiosCompletados||0,manifest:t.evento.audiosManifest})}catch(t){C("ctf-hub-alert",t instanceof Error?t.message:"No se pudo cargar el evento.","warning"),O()}}function N(t){r.activeTab=t,x("ctf-tab-retos-pane").classList.toggle("d-none",t!=="retos"),x("ctf-tab-ranking-pane").classList.toggle("d-none",t!=="ranking"),x("ctf-tab-btn-retos").className=t==="retos"?"btn btn-sm btn-uptpc":"btn btn-sm btn-outline-uptpc",x("ctf-tab-btn-ranking").className=t==="ranking"?"btn btn-sm btn-uptpc":"btn btn-sm btn-outline-uptpc"}async function F(t,e){K(),P="",r.selectedSlug=t,x("ctf-hub-section").classList.add("d-none"),x("ctf-room-section").classList.remove("d-none"),N(e),await k(),r.clockTimerId=window.setInterval(Q,1e3),r.syncIntervalId=window.setInterval(()=>{k()},12e3)}async function ue(){X("portal"),B.mount(),x("ctf-back-hub-btn").addEventListener("click",()=>{r.selectedSlug=null,window.history.replaceState({},"","/olimpiadas/competencias/"),O()}),x("ctf-tab-btn-retos").addEventListener("click",()=>N("retos")),x("ctf-tab-btn-ranking").addEventListener("click",()=>{N("ranking"),G()});try{let t=await v("/competencias");r.eventos=t.eventos;let e=ie();e.slug?await F(e.slug,e.tab):O()}catch(t){C("ctf-hub-alert",t instanceof Error?t.message:"Error cargando competencias.","danger")}}ue();
//# sourceMappingURL=competencias.js.map
