/**
 * ====================================================
 * 📊 ESTRUTURA DE DADOS DA APRESENTAÇÃO
 * ====================================================
 * Este arquivo define:
 * 1. A interface `SlideData` — os campos aceitos por cada slide
 * 2. A interface `PresentationData` — a estrutura geral da apresentação
 * 3. Os dados concretos (conteúdo dos slides)
 *
 * O player em page.tsx percorre os slides e renderiza
 * cada um com o componente correto (TitleSlide, ContentSlide, etc.)
 *
 * Step frames: cada slide pode ter `stepFrames` — uma lista de offsets
 * de frame dentro do slide onde o player pausa automaticamente.
 * O usuário clica/pressiona para continuar. Ideal para bullet-by-bullet.
 *
 * Variantes visuais: default | gradient | dark | accent | video
 * A variante 'video' deixa o fundo transparente → vídeo aparece.
 * ====================================================
 */

export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface SlideData {
  type: 'title' | 'content' | 'quote' | 'image' | 'two-column' | 'chart';
  // Common
  title?: string;
  subtitle?: string;
  // Title slide
  author?: string;
  date?: string;
  // Content slide
  bullets?: string[];
  icon?: string;
  // Quote slide
  quote?: string;
  quoteAuthor?: string;
  quoteRole?: string;
  // Image slide
  imageSrc?: string;
  imagePosition?: 'left' | 'right' | 'background' | 'center';
  // Two column
  leftTitle?: string;
  rightTitle?: string;
  leftBullets?: string[];
  rightBullets?: string[];
  // Chart slide
  chartType?: 'bar' | 'line' | 'pie';
  chartData?: ChartDataPoint[];
  // Styling
  variant?: 'default' | 'gradient' | 'dark' | 'accent' | 'video';
  accentColor?: string;
  /**
   * Frame-based pause markers within this slide.
   * Each number = a frame offset (relative to slide start) where the player pauses.
   * e.g. stepFrames: [30, 90, 120] → pause at frame 30, 90, 120 of this slide
   * User clicks to resume. Background video keeps playing.
   * If omitted → no pauses within this slide (plays through).
   */
  stepFrames?: number[];
}

export interface PresentationData {
  title: string;
  slides: SlideData[];
  /** Frames per slide (default 150 = 5s @30fps) */
  slideDuration?: number;
  /** Frames for transition (default 20) */
  transitionDuration?: number;
}

// ====================================================
// DADOS DA APRESENTAÇÃO — Kutlikova et al. (2023)
// Testosterona e Comportamento Prossocial Estratégico
// ====================================================

export const examplePresentation: PresentationData = {
  title: 'Testosterona e Comportamento Prossocial',
  slideDuration: 150,
  transitionDuration: 20,
  slides: [
    // ── 1. TITLE ──
    {
      type: 'title',
      title: 'Testosterona Elimina Comportamento Prossocial Estratégico',
      subtitle: 'Kutlikova, van Honk, Eisenegger, Zhang & Lamm · Neuropsychopharmacology (2023)',
      author: 'Cairo',
      date: 'Fevereiro 2026',
      variant: 'video',
    },
    // ── 2. CONTEXTO ──
    {
      type: 'content',
      title: 'Por que estudar testosterona e comportamento social?',
      icon: '🧠',
      bullets: [
        'Humanos se comportam de forma mais prossocial quando são observados por outros',
        'Doações, caridade e cooperação aumentam sob observação social',
        'A testosterona está envolvida em comportamentos de dominância social',
        'Mas como a testosterona afeta a prossocialidade dependente de audiência?',
        'Este estudo investiga o mecanismo computacional por trás desse efeito',
      ],
      variant: 'video',
      stepFrames: [25, 60],
    },
    // ── 3. BACKGROUND ──
    {
      type: 'content',
      title: 'Testosterona e Dominância Social',
      icon: '💊',
      bullets: [
        'Testosterona exógena alivia a sensação de subordinação social',
        'Reduz respostas fisiológicas a ser avaliado por outros',
        'Implica em amplo espectro de comportamentos socialmente dominantes',
        'Hipótese: testosterona reduz a motivação prossocial por reputação',
        'Via possível: modulação do processamento de recompensa (dopamina no estriado ventral)',
      ],
      variant: 'video',
      stepFrames: [25, 70],
    },
    // ── 4. HIPÓTESE ──
    {
      type: 'quote',
      quote: 'A testosterona elimina o comportamento prossocial estratégico ao diminuir a consistência de escolha, impactando o threshold de decisão no modelo computacional de aprendizagem por reforço.',
      quoteAuthor: 'Kutlikova et al., 2023',
      quoteRole: 'Hipótese Central do Estudo',
      variant: 'video',
      stepFrames: [20],
    },
    // ── 5. MÉTODOS ──
    {
      type: 'two-column',
      title: 'Design Experimental',
      leftTitle: '👥 Participantes',
      leftBullets: [
        'N = 92 homens saudáveis',
        'Idade: 18–40 anos',
        'Duplo-cego, placebo-controlado',
        'Design between-subject',
        'Dose única: 150mg testosterona gel ou placebo',
      ],
      rightTitle: '🔬 Procedimento',
      rightBullets: [
        'Coleta de saliva (4 amostras)',
        'Administração tópica do gel',
        'Intervalo de 120min para absorção',
        'Tarefa de aprendizagem por reforço',
        'Condição: privado vs. observado',
      ],
      variant: 'video',
      stepFrames: [30],
    },
    // ── 6. TAREFA ──
    {
      type: 'content',
      title: 'Tarefa de Aprendizagem por Reforço Prossocial',
      icon: '🎮',
      bullets: [
        'Participantes aprendiam qual símbolo dava mais pontos',
        'Dois tipos: para si mesmo e para outro (ONG)',
        'Condição privada: ninguém assistia',
        'Condição observada: observador presente sinalizando por tela vermelha',
        '3 blocos × 16 trials — pontos convertidos em doação real',
        'Índice de prossocialidade: Δ accuracy (outro − self)',
      ],
      variant: 'video',
      stepFrames: [25, 70],
    },
    // ── 7. MODELO COMPUTACIONAL ──
    {
      type: 'content',
      title: 'Modelo Computacional: RLDDM',
      icon: '📐',
      bullets: [
        'Reinforcement Learning + Drift Diffusion Model combinados',
        'Learning rate (α): velocidade de aprendizado com feedback positivo/negativo',
        'Drift rate (v): acúmulo de evidência baseado nos valores aprendidos',
        'Inverse temperature: consistência das escolhas com valores aprendidos',
        'Threshold (a): quantidade de evidência necessária para tomar a decisão',
        'Modelo captura TANTO o aprendizado QUANTO o processo de decisão',
      ],
      variant: 'video',
      stepFrames: [25, 80],
    },
    // ── 8. RESULTADOS — GRÁFICO ESCOLHAS CORRETAS ──
    {
      type: 'chart',
      title: 'Escolhas Corretas para o Outro (%)',
      chartType: 'bar',
      chartData: [
        { label: 'Placebo Privado', value: 42, color: '#6B7280' },
        { label: 'Placebo Observado', value: 51, color: '#3B82F6' },
        { label: 'Testo Privado', value: 45, color: '#EF4444' },
        { label: 'Testo Observado', value: 44, color: '#F97316' },
      ],
      variant: 'video',
      stepFrames: [30],
    },
    // ── 9. RESULTADOS — CONSISTÊNCIA ──
    {
      type: 'chart',
      title: 'Consistência de Escolha (Inverse Temperature)',
      chartType: 'bar',
      chartData: [
        { label: 'Placebo Privado', value: 0.35, color: '#6B7280' },
        { label: 'Placebo Observado', value: 0.42, color: '#3B82F6' },
        { label: 'Testo Privado', value: 0.30, color: '#EF4444' },
        { label: 'Testo Observado', value: 0.28, color: '#F97316' },
      ],
      variant: 'video',
      stepFrames: [30],
    },
    // ── 10. EFEITO DA TESTOSTERONA ──
    {
      type: 'content',
      title: 'O que a Testosterona Fez?',
      icon: '⚡',
      bullets: [
        'Grupo placebo: mais escolhas corretas para o outro quando OBSERVADO',
        'Grupo testosterona: NENHUMA diferença entre privado e observado',
        'Testosterona eliminou o efeito da audiência na prossocialidade',
        'Mecanismo: redução na consistência de escolha (inverse temperature)',
        'Threshold de decisão no RLDDM captura esse efeito computacionalmente',
        'Aprendizado (learning rate) NÃO foi afetado pela testosterona',
      ],
      variant: 'video',
      stepFrames: [25, 70],
    },
    // ── 11. DISCUSSÃO ──
    {
      type: 'two-column',
      title: 'Discussão e Implicações',
      leftTitle: '🔍 Achados Principais',
      leftBullets: [
        'Testosterona elimina prossocialidade estratégica',
        'Afeta a decisão, não o aprendizado',
        'Consistente com papel da T no status social',
        'Promoção de reputação via prossocialidade é eliminada',
      ],
      rightTitle: '🌐 Contexto Mais Amplo',
      rightBullets: [
        'Efeito modulado pela dominância traço',
        'Diferenças culturais (Ocidente vs. Ásia)',
        'Conexão com processamento dopaminérgico',
        'Implicações para entender comportamento antissocial',
      ],
      variant: 'video',
      stepFrames: [30],
    },
    // ── 12. LIMITAÇÕES ──
    {
      type: 'content',
      title: 'Limitações e Direções Futuras',
      icon: '⚠️',
      bullets: [
        'Estudo apenas com homens — generalização para mulheres necessária',
        'Apenas participantes ocidentais na amostra',
        'Administração tópica única — efeitos crônicos podem diferir',
        'Cortisol não interagiu significativamente com testosterona',
        'Necessidade de neuroimagem (fMRI) para confirmar via estriatal',
        'Design within-subject melhoraria poder estatístico',
      ],
      variant: 'video',
      stepFrames: [25, 70],
    },
    // ── 13. CONCLUSÃO ──
    {
      type: 'title',
      title: 'Conclusão',
      subtitle: 'A testosterona reduz a consistência nas escolhas prossociais, eliminando o comportamento estratégico motivado por reputação social.',
      variant: 'video',
    },
  ],
};
