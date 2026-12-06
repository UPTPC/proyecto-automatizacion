// MIGRADO DESDE: competencias/2026/conf/ia_avatar.js y ia_avatar.css
// Widget IA Narradora con reproducción de MP3 desde Cloudflare R2 y respaldo TTS/WebSpeech
import type { CtfAudiosManifest } from '../../shared/competenciasTypes.js';
import { esc } from '../shared/dom.js';

export class CompetenciasIAAvatar {
  private activo = true;
  private nivelEnojo = 1;
  private bubbleTimeout: number | null = null;
  private currentAudio: HTMLAudioElement | null = null;
  private equipoNombre: string | null = null;
  private banderasEquipo = 0;
  private eventoActivo = false;
  private currentChallengeSlug: string | null = null;
  private manifest: CtfAudiosManifest = {};
  private hintIdx: Record<string, number> = {};
  private tauntIdx: Record<number, number> = {};
  private lastCelebratedGlobalMax = 0;
  private mounted = false;

  mount(): void {
    if (this.mounted || document.getElementById('iaWidgetContainer')) return;
    this.mounted = true;

    const wrapper = document.createElement('div');
    wrapper.id = 'iaWidgetContainer';
    wrapper.className = 'ia-floating-widget';
    wrapper.innerHTML = `
      <div id="iaSpeechBubble" class="ia-speech-bubble">
        <span id="iaSpeechText">🤖 ¡Hola! Soy la IA del Hackatón UPTPC.</span>
      </div>
      <div id="iaAvatarBtn" class="ia-avatar-btn" title="IA del Hackatón - Haz clic para interactuar">
        <span id="iaEmojiAvatar">🤖</span>
        <button type="button" id="iaSoundBadge" class="ia-sound-badge" title="Silenciar/Activar audio">🔊</button>
      </div>
    `;
    document.body.appendChild(wrapper);

    document.getElementById('iaAvatarBtn')?.addEventListener('click', () => {
      this.activo = true;
      this.syncAudioBadge();
      if (!this.eventoActivo) {
        this.hablar('El Hackatón aún no está en curso o se encuentra en espera silenciosa.');
        return;
      }
      if (this.currentChallengeSlug) {
        this.hablarPistaSarcastica(this.currentChallengeSlug);
      } else {
        this.hacerBurla();
      }
    });

    document.getElementById('iaSoundBadge')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleAudio();
    });
  }

  setContext(ctx: {
    eventoActivo: boolean;
    equipoNombre: string | null;
    banderasEquipo: number;
    manifest: CtfAudiosManifest;
    currentChallengeSlug?: string | null;
  }): void {
    this.eventoActivo = ctx.eventoActivo;
    this.equipoNombre = ctx.equipoNombre;
    this.banderasEquipo = ctx.banderasEquipo;
    this.manifest = ctx.manifest || {};
    if (ctx.currentChallengeSlug !== undefined) {
      this.currentChallengeSlug = ctx.currentChallengeSlug;
    }
    this.nivelEnojo =
      ctx.banderasEquipo <= 2 ? 1 : ctx.banderasEquipo <= 5 ? 2 : ctx.banderasEquipo <= 8 ? 3 : 4;
  }

  private syncAudioBadge(): void {
    const badge = document.getElementById('iaSoundBadge');
    if (!badge) return;
    badge.className = `ia-sound-badge ${this.activo ? '' : 'muted'}`;
    badge.textContent = this.activo ? '🔊' : '🔇';
  }

  toggleAudio(): void {
    this.activo = !this.activo;
    this.syncAudioBadge();
    if (!this.activo) {
      this.stopAllAudio();
      this.ocultarBocadillo();
    } else {
      this.hablar('Voz de la Inteligencia Artificial activada.');
    }
  }

  private stopAllAudio(): void {
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
        this.currentAudio.src = '';
      } catch {}
      this.currentAudio = null;
    }
    try {
      window.speechSynthesis?.cancel();
    } catch {}
  }

  private playAudioUrl(url: string | undefined, fallbackText?: string): void {
    if (!this.activo) return;
    if (url) {
      this.stopAllAudio();
      try {
        const audio = new Audio(url);
        audio.volume = 1.0;
        this.currentAudio = audio;
        audio.onended = () => {
          if (this.currentAudio === audio) this.currentAudio = null;
        };
        audio.onerror = () => {
          if (fallbackText) this.speakWebSpeech(fallbackText);
        };
        void audio.play().catch(() => {
          if (fallbackText) this.speakWebSpeech(fallbackText);
        });
        return;
      } catch {
        // Fallback below
      }
    }
    if (fallbackText) {
      this.speakWebSpeech(fallbackText);
    }
  }

  private speakWebSpeech(text: string): void {
    if (!this.activo || typeof window.speechSynthesis === 'undefined') return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-MX';
      utterance.rate = 1.02;
      utterance.pitch = 1.15;
      const voices = window.speechSynthesis.getVoices();
      const espVoice =
        voices.find((v) => v.lang?.startsWith('es') && /sabina|dalia|paulina|sofia|laura|monica/i.test(v.name)) ||
        voices.find((v) => v.lang?.startsWith('es'));
      if (espVoice) utterance.voice = espVoice;
      window.speechSynthesis.speak(utterance);
    } catch {}
  }

  hablar(texto: string, nivel?: number, mp3Url?: string): void {
    const bubble = document.getElementById('iaSpeechBubble');
    const bubbleText = document.getElementById('iaSpeechText');
    const avatarBtn = document.getElementById('iaAvatarBtn');
    const emoji = document.getElementById('iaEmojiAvatar');
    const effectiveLevel = nivel ?? this.nivelEnojo;

    if (bubbleText) bubbleText.innerHTML = esc(texto);
    if (bubble) {
      bubble.classList.add('active');
      bubble.classList.toggle('boss-mode', effectiveLevel >= 3);
    }
    if (avatarBtn) {
      avatarBtn.classList.toggle('boss-mode', effectiveLevel >= 3);
    }
    if (emoji) {
      emoji.textContent = effectiveLevel >= 4 ? '😈' : effectiveLevel === 3 ? '😠' : '🤖';
    }

    if (this.bubbleTimeout !== null) {
      window.clearTimeout(this.bubbleTimeout);
    }
    this.bubbleTimeout = window.setTimeout(() => this.ocultarBocadillo(), 9000);

    if (this.activo) {
      this.playAudioUrl(mp3Url, texto);
    }
  }

  ocultarBocadillo(): void {
    document.getElementById('iaSpeechBubble')?.classList.remove('active');
  }

  triggerFlagReaction(params: {
    correct: boolean;
    teamName: string;
    teamScoreAfter: number;
    completedAll: boolean;
  }): void {
    if (!params.correct) {
      this.hablar(
        `¡Ja, ja! Intento fallido de ${params.teamName}. Mis defensas siguen intactas.`,
        this.nivelEnojo,
        this.manifest.noUrl
      );
      return;
    }

    if (params.completedAll) {
      this.hablar(
        `¡IMPOSIBLE! ${params.teamName} ha derribado TODAS mis defensas. ¡Tenemos campeón!`,
        4,
        this.manifest.victoryUrl
      );
      return;
    }

    const tierList = this.resolveTierAudioList(params.teamScoreAfter);
    const chosenMp3 = tierList.length > 0 ? tierList[Math.floor(Math.random() * tierList.length)] : this.manifest.yayUrl;
    const nivel = params.teamScoreAfter <= 2 ? 1 : params.teamScoreAfter <= 5 ? 2 : params.teamScoreAfter <= 8 ? 3 : 4;
    this.hablar(
      `¡Brecha detectada! ${params.teamName} suma ${params.teamScoreAfter} punto(s) en el marcador.`,
      nivel,
      chosenMp3
    );
  }

  checkGlobalAuditorioMilestones(maxFlagsInEvent: number, winnerTeamName?: string): void {
    if (maxFlagsInEvent <= this.lastCelebratedGlobalMax || maxFlagsInEvent <= 0) return;
    this.lastCelebratedGlobalMax = maxFlagsInEvent;

    if (maxFlagsInEvent >= 10) {
      this.hablar(
        `¡ALERTA TOTAL! ${winnerTeamName || 'Un equipo'} completó los 10 desafíos.`,
        4,
        this.manifest.victoryUrl
      );
      return;
    }

    const tierList = this.resolveTierAudioList(maxFlagsInEvent);
    if (tierList.length > 0) {
      const mp3 = tierList[Math.floor(Math.random() * tierList.length)];
      this.hablar(
        `⚡ Avance en sala: algún equipo alcanzó ${maxFlagsInEvent} bandera(s).`,
        maxFlagsInEvent >= 6 ? 3 : 2,
        mp3
      );
    }
  }

  private resolveTierAudioList(flagsCount: number): string[] {
    if (flagsCount <= 1) return this.manifest.bandera1 || [];
    if (flagsCount === 2) return this.manifest.bandera2 || [];
    if (flagsCount <= 4) return this.manifest.bandera3 || [];
    if (flagsCount <= 7) return this.manifest.bandera4 || [];
    return this.manifest.bandera5 || [];
  }

  hacerBurla(): void {
    const team = this.equipoNombre || 'tu equipo';
    const taunts: Record<number, string[]> = {
      1: [
        `Monitoreando a ${team}: cada petición pasa por mi filtro digital.`,
        `Bienvenidos al Hackatón UPTPC. Veo sus intentos vacilantes en mis logs.`,
      ],
      2: [
        `La presión sube para ${team}. ¿Creen que sus scripts podrán contra mi núcleo?`,
        `El reloj no perdona a ${team}. Mis cortafuegos siguen firmes.`,
      ],
      3: [
        `¡Alerta! ${team} intenta vulnerar capas profundas. ¡Desplegando contramedidas!`,
        `Mis sensores marcan sobrecarga por culpa de ${team}. ¡No festejen aún!`,
      ],
      4: [
        `¡CÓDIGO ROJO! ${team} amenaza mi núcleo central. ¡Jamás cederé el servidor!`,
        `¡ALERTA MÁXIMA! Overclockeando mis defensas contra ${team}.`,
      ],
    };
    const list = taunts[this.nivelEnojo] ?? taunts[1]!;
    const idx = this.tauntIdx[this.nivelEnojo] ?? 0;
    this.tauntIdx[this.nivelEnojo] = (idx + 1) % list.length;
    this.hablar(list[idx]!, this.nivelEnojo);
  }

  hablarPistaSarcastica(slug: string): void {
    const pistas: Record<string, string[]> = {
      login_inseguro: [
        '¿Mirando la pantalla sin presionar F12? Los programadores distraídos dejan comentarios en el HTML.',
        'Inspecciona el código fuente del modal; nadie dijo que el administrador ocultara bien su clave.',
      ],
      crypto: [
        'Base64 es un clásico... aunque una sola pasada de decodificación quizá no baste.',
        '¿Probaste CyberChef aplicando Base64 de forma iterativa?',
      ],
      buffer_overflow: [
        'La memoria reservada mide 64 bytes y el EBP ocupa 4... haz la suma antes de inyectar EIP.',
        'Sobrescribe 68 bytes y apunta a `FLAG_SECRETA` o `f1e2d3c4`.',
      ],
      command_injection: [
        'Prueba `ssh invitado@server-hackaton.uptpc.edu.ve` en la terminal emulada y no olvides `sudo su`.',
        'Hay 3 sectores repartidos entre `/var/www/html`, `/home/invitado` y `/etc/secret_vault`.',
      ],
      file_upload: [
        'El endpoint `/login` de esa API no filtra bien las comillas simples ni el operador OR.',
        'Envía JSON `{"nombre": "admin\' OR \'1\'=\'1", "password": ""}`.',
      ],
      broken_auth: [
        'Una imagen vale más que mil píxeles cuando revisas sus bits menos significativos (LSB).',
        'Descarga `hacker.png` y analiza qué dice el texto incrustado.',
      ],
      idor: [
        'Abre F12 → Red (Network) y revisa los Response Headers, o inspecciona la pantalla de acceso.',
      ],
      biometrico: [
        '¿Viste los puntos y rayas luminosos? Ese código Morse es literalmente el patrón del 1 al 9.',
        'Cuidado: 3 fallos bloquean el panel biométrico durante 15 segundos.',
      ],
      xxe: [
        'El límite antifraude por transferencia es $160,000. ¿Qué pasa si cambias `origen` y `destino` en la URL de confirmación?',
      ],
      race_condition: [
        'Revisa la cabecera `X-Final-Challenge-Gateway` en Red, decodifica el payload Base64 y responde antes de 5 minutos.',
      ],
    };
    const list = pistas[slug] ?? ['Explora los detalles de la interfaz, cabeceras HTTP y respuestas del servidor.'];
    const idx = this.hintIdx[slug] ?? 0;
    this.hintIdx[slug] = (idx + 1) % list.length;
    this.hablar(list[idx]!, this.nivelEnojo);
  }
}
