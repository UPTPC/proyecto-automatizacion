import type { TeamMember } from '../shared/types.js';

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

export interface ReadmeTemplateVars {
  projectName: string;
  teamName: string;
  description: string;
  members: TeamMember[];
  repoUrl: string;
  repoSlug: string;
  olympiadName: string;
}

/**
 * Renders the olympiad README.md template with team fields, omitting unused member bullet lines cleanly
 * and appending extra members if maxMembers > 4.
 */
export function renderReadmeTemplate(template: string, vars: ReadmeTemplateVars): string {
  const source = template.trim() ? template : DEFAULT_README_TEMPLATE;
  let rendered = source;
  const maxSlot = Math.max(4, vars.members.length);
  const appendedLines: string[] = [];

  for (let i = 1; i <= maxSlot; i++) {
    const placeholder = `{{INTEGRANTE_${i}}}`;
    const member = vars.members[i - 1];
    if (member) {
      const formatted = `${member.name} (@${member.github})`;
      if (rendered.includes(placeholder)) {
        rendered = rendered.split(placeholder).join(formatted);
      } else {
        appendedLines.push(`- ${formatted}`);
      }
    } else if (rendered.includes(placeholder)) {
      const lineRegex = new RegExp(`^[ \\t]*[-*][ \\t]*\\{\\{INTEGRANTE_${i}\\}\\}[ \\t]*\\r?\\n?`, 'gm');
      rendered = rendered.replace(lineRegex, '');
      rendered = rendered.split(placeholder).join('');
    }
  }

  if (appendedLines.length > 0) {
    const extraBlock = `\n${appendedLines.join('\n')}`;
    if (rendered.includes('# Descripción del Proyecto')) {
      rendered = rendered.replace('# Descripción del Proyecto', `${appendedLines.join('\n')}\n\n# Descripción del Proyecto`);
    } else if (rendered.includes('# Integrantes')) {
      rendered = rendered.replace(/^(# Integrantes[^\n]*\n(?:[ \t]*[-*][^\n]*\n)*)/m, `$1${appendedLines.join('\n')}\n`);
    } else {
      rendered += extraBlock;
    }
  }

  const replacements: Record<string, string> = {
    '{{NOMBRE_PROYECTO}}': vars.projectName,
    '{{NOMBRE_EQUIPO}}': vars.teamName,
    '{{DESCRIPCION_PROYECTO}}': vars.description || 'Proyecto participante en las Olimpiadas de Programación UPTPC.',
    '{{REPO_URL}}': vars.repoUrl,
    '{{REPO_SLUG}}': vars.repoSlug,
    '{{NOMBRE_OLIMPIADA}}': vars.olympiadName,
  };

  for (const [token, value] of Object.entries(replacements)) {
    rendered = rendered.split(token).join(value);
  }

  return `${rendered.replace(/\n{3,}/g, '\n\n').trim()}\n`;
}
