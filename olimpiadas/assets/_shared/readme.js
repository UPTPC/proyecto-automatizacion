                                             
import { syncReadmeTemplateMembers } from './utils.js';

export const DEFAULT_README_TEMPLATE = `# Nombre del Proyecto
{{NOMBRE_PROYECTO}}

# Nombre del Equipo
{{NOMBRE_EQUIPO}}

# Integrantes
- {{INTEGRANTE_1}}
- {{INTEGRANTE_2}}
- {{INTEGRANTE_3}}
- {{INTEGRANTE_4}}

# Descripción del Proyecto
{{DESCRIPCION_PROYECTO}}

# Despliegue
- **Repositorio oficial:** {{REPO_URL}}
- **Olimpiada:** {{NOMBRE_OLIMPIADA}}
- **Rama de despliegue en tiempo real:** \`produccion\`
- **URL de despliegue en vivo:** *(Colocar aquí el enlace del despliegue cuando esté disponible)*

# Tecnologia Utilizada
- *(Indicar lenguajes, frameworks, bases de datos y herramientas utilizadas por el equipo)*

---

## Reglas Oficiales de Participación y Evaluación

### 1. Licencia de Software Libre
Todo el código fuente, documentación y entregables de este repositorio deben publicarse y mantenerse bajo la **Licencia Pública General de GNU v3.0 (GNU GPL v3.0)**.

### 2. Propiedad Intelectual de Terceros
Se sugiere y advierte estrictamente **no utilizar audios, músicas, imágenes, tipografías ni videos que violen derechos de propiedad intelectual de terceros**. El uso de recursos sin licencia o con derechos de autor restringidos puede ser **causal directa de descalificación** de la competencia. Utiliza únicamente recursos propios, libres de regalías o con licencias compatibles verificables.

### 3. Criterios de Evaluación del Desarrollo
Durante la competencia se evaluará de forma continua:
- **Historial y calidad de los commits** (mensajes claros, progresión real del trabajo y participación de los integrantes).
- **Organización de las ramas** y flujo de integración.
- **Limpieza, orden y documentación** del código en producción.

### 4. Estructura y Uso Obligatorio de Ramas
- **\`main\` (Rama de Evaluación):** **Siempre se evalúa únicamente lo entregado en la rama \`main\`.** Asegúrate de fusionar (\`merge\`) aquí la versión estable y funcional antes del cierre de la competencia.
- **\`avance\` (Opcional):** Pueden utilizar de forma opcional una rama llamada \`avance\` para integrar y probar adelantos del equipo antes de pasarlos a \`main\`.
- **\`produccion\` (Despliegues en tiempo real):** Para realizar despliegues en tiempo real (Vercel, GitHub Pages u otro entorno), deben utilizar una rama llamada \`produccion\`.

---

## Guía Rápida de Trabajo con Git (HTTPS)

1. **Aceptar la invitación:** Antes de hacer \`push\`, acepta la invitación al repositorio en {{REPO_URL}}/invitations.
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
   git commit -m "Descripción clara del avance"
   git push
   \`\`\`
5. **Entregar en \`main\`:**
   \`\`\`bash
   git checkout main
   git pull origin main
   git merge avance
   git push origin main
   \`\`\`
`;

                                     
                      
                   
                      
                        
                  
                   
                       
 

/**
 * Builds the default template synced to a specific maxMembers count.
 */
export function buildDefaultReadmeTemplate(maxMembers = 4)         {
  return syncReadmeTemplateMembers(DEFAULT_README_TEMPLATE, maxMembers);
}

/**
 * Renders the olympiad README.md template with team fields:
 * - Replaces all `{{INTEGRANTE_1}}..{{INTEGRANTE_N}}` present in the template or member list.
 * - Cleanly removes unused `- {{INTEGRANTE_K}}` bullet lines.
 * - Appends extra members inside `# Integrantes` if a team has more members than template placeholders.
 * - Replaces `{{NOMBRE_PROYECTO}}`, `{{NOMBRE_EQUIPO}}`, `{{DESCRIPCION_PROYECTO}}`, etc.
 */
export function renderReadmeTemplate(template        , vars                    )         {
  const source = template.trim() ? template : DEFAULT_README_TEMPLATE;
  let rendered = source.replace(/\r\n/g, '\n');

  // Detect the highest {{INTEGRANTE_N}} placeholder present in the template
  let maxPlaceholder = 4;
  for (const match of rendered.matchAll(/\{\{\s*INTEGRANTE_(\d+)\s*\}\}/g)) {
    const n = Number(match[1]);
    if (Number.isFinite(n) && n > maxPlaceholder) {
      maxPlaceholder = n;
    }
  }

  const maxSlot = Math.max(maxPlaceholder, vars.members.length);
  const appendedLines           = [];

  for (let i = 1; i <= maxSlot; i++) {
    const tokenRegex = new RegExp(`\\{\\{\\s*INTEGRANTE_${i}\\s*\\}\\}`, 'g');
    const lineRegex = new RegExp(`^[ \\t]*[-*][ \\t]*\\{\\{\\s*INTEGRANTE_${i}\\s*\\}\\}[ \\t]*(?:\\n|$)`, 'gm');
    const member = vars.members[i - 1];

    if (member) {
      const roleSuffix = member.role ? ` [${member.role}]` : '';
      const capSuffix = member.isCaptain ? ' (Capitán)' : '';
      const formatted = `${member.name} (@${member.github})${capSuffix}${roleSuffix}`;
      if (tokenRegex.test(rendered)) {
        rendered = rendered.replace(tokenRegex, formatted);
      } else {
        appendedLines.push(`- ${formatted}`);
      }
    } else if (tokenRegex.test(rendered)) {
      rendered = rendered.replace(lineRegex, '');
      rendered = rendered.replace(tokenRegex, '');
    }
  }

  if (appendedLines.length > 0) {
    const extraLinesText = appendedLines.join('\n');
    if (/#[ \t]*Integrantes/i.test(rendered)) {
      rendered = rendered.replace(
        /^(#[ \t]*Integrantes[^\n]*\n(?:[ \t]*[-*][^\n]*\n)*)/im,
        `$1${extraLinesText}\n`
      );
    } else if (rendered.includes('# Descripción del Proyecto')) {
      rendered = rendered.replace('# Descripción del Proyecto', `${extraLinesText}\n\n# Descripción del Proyecto`);
    } else {
      rendered += `\n${extraLinesText}`;
    }
  }

  // Optional single-block {{INTEGRANTES}} support
  const allMembersBullets = vars.members
    .map((m) => {
      const roleSuffix = m.role ? ` [${m.role}]` : '';
      const capSuffix = m.isCaptain ? ' (Capitán)' : '';
      return `- ${m.name} (@${m.github})${capSuffix}${roleSuffix}`;
    })
    .join('\n');
  rendered = rendered.replace(/\{\{\s*INTEGRANTES\s*\}\}/g, allMembersBullets);

  const replacements                          = [
    [/\{\{\s*NOMBRE_PROYECTO\s*\}\}/g, vars.projectName],
    [/\{\{\s*NOMBRE_EQUIPO\s*\}\}/g, vars.teamName],
    [
      /\{\{\s*DESCRIPCION_PROYECTO\s*\}\}/g,
      vars.description || 'Proyecto participante en las Olimpiadas de Programación UPTPC.',
    ],
    [/\{\{\s*REPO_URL\s*\}\}/g, vars.repoUrl],
    [/\{\{\s*REPO_SLUG\s*\}\}/g, vars.repoSlug],
    [/\{\{\s*NOMBRE_OLIMPIADA\s*\}\}/g, vars.olympiadName],
  ];

  for (const [pattern, value] of replacements) {
    rendered = rendered.replace(pattern, () => value);
  }

  return `${rendered.replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

/**
 * Validates that the rendered README.md explicitly contains both the team name
 * and the repository name/slug.
 */
export function validateReadmeContainsTeamAndRepo(
  readmeContent        ,
  teamName        ,
  repoSlug        
)          {
  const normalized = readmeContent.toLowerCase();
  const hasTeam = teamName.trim().length > 0 && normalized.includes(teamName.trim().toLowerCase());
  const hasRepo = repoSlug.trim().length > 0 && normalized.includes(repoSlug.trim().toLowerCase());
  return hasTeam && hasRepo;
}


//# sourceURL=/home/marketingjh/Descargas/proyecto-automatizacion/olimpiadas/shared/readme.ts