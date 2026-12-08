import { CURRENT_SCHEMA_VERSION } from "../services/progressDatabase.mjs";
import { getExamDateWorkspaceKey, SAEP_REDES_COURSE } from "./preparation";

function daysAgoIso(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
}

function dateKeyDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function futureDateIso(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Gera um snapshot completo de conta estática para testes manuais na plataforma,
 * populando trilhas, desafios, conquistas, roadmaps, histórico, data da prova,
 * biblioteca local, tentativas de simulado, cobertura técnica e caderno de erros.
 */
export function buildTestProfileBackup() {
  const subtopicProgress: Record<
    string,
    {
      subtopicId: string;
      examId: string;
      courseId: string;
      blockId: string;
      subjectId: string;
      status: "studied" | "in_progress";
      updatedAt: string;
    }
  > = {};

  // Marca blocos 1, 2 e 9 da matriz SAEP como estudados / em andamento
  for (const blk of SAEP_REDES_COURSE.blocks.slice(0, 3)) {
    for (const subj of blk.subjects) {
      for (const st of subj.subtopics) {
        subtopicProgress[st.id] = {
          subtopicId: st.id,
          examId: "saep",
          courseId: "redes",
          blockId: blk.id,
          subjectId: subj.id,
          status: blk.number === 3 ? "in_progress" : "studied",
          updatedAt: daysAgoIso(2),
        };
      }
    }
  }

  return {
    version: CURRENT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      settings: {
        displayName: "Marina (Teste)",
        theme: "dark",
        themePalette: "dark-violet",
        activeTrackId: "networks",
        dailyGoalMinutes: 45,
        studySecondsTotal: 14820,
        onboardingCompleted: true,
        profileSetupCompleted: true,
        reducedMotion: false,
      },
      lessonProgress: {
        "logic-01": { lessonId: "logic-01", trackId: "logic", completed: true, objectivesDone: ["obj-1"], attempts: 1, lastAttemptAt: daysAgoIso(6), completedAt: daysAgoIso(6), xpAwarded: 40 },
        "logic-02": { lessonId: "logic-02", trackId: "logic", completed: true, objectivesDone: ["obj-1"], attempts: 1, lastAttemptAt: daysAgoIso(6), completedAt: daysAgoIso(6), xpAwarded: 40 },
        "logic-03": { lessonId: "logic-03", trackId: "logic", completed: true, objectivesDone: ["obj-1"], attempts: 2, lastAttemptAt: daysAgoIso(5), completedAt: daysAgoIso(5), xpAwarded: 40 },
        "logic-04": { lessonId: "logic-04", trackId: "logic", completed: true, objectivesDone: ["obj-1"], attempts: 1, lastAttemptAt: daysAgoIso(5), completedAt: daysAgoIso(5), xpAwarded: 45 },
        "net-01": { lessonId: "net-01", trackId: "networks", completed: true, objectivesDone: ["obj-1"], attempts: 1, lastAttemptAt: daysAgoIso(4), completedAt: daysAgoIso(4), xpAwarded: 45 },
        "net-02": { lessonId: "net-02", trackId: "networks", completed: true, objectivesDone: ["obj-1"], attempts: 1, lastAttemptAt: daysAgoIso(3), completedAt: daysAgoIso(3), xpAwarded: 45 },
        "net-03": { lessonId: "net-03", trackId: "networks", completed: true, objectivesDone: ["obj-1"], attempts: 2, lastAttemptAt: daysAgoIso(2), completedAt: daysAgoIso(2), xpAwarded: 50 },
        "net-04": { lessonId: "net-04", trackId: "networks", completed: true, objectivesDone: ["obj-1"], attempts: 1, lastAttemptAt: daysAgoIso(1), completedAt: daysAgoIso(1), xpAwarded: 50 },
        "linux-01": { lessonId: "linux-01", trackId: "linux", completed: true, objectivesDone: ["obj-1"], attempts: 1, lastAttemptAt: daysAgoIso(3), completedAt: daysAgoIso(3), xpAwarded: 40 },
        "linux-02": { lessonId: "linux-02", trackId: "linux", completed: true, objectivesDone: ["obj-1"], attempts: 1, lastAttemptAt: daysAgoIso(2), completedAt: daysAgoIso(2), xpAwarded: 40 },
        "js-01": { lessonId: "js-01", trackId: "js", completed: true, objectivesDone: ["obj-1"], attempts: 1, lastAttemptAt: daysAgoIso(4), completedAt: daysAgoIso(4), xpAwarded: 40 },
        "py-01": { lessonId: "py-01", trackId: "python", completed: true, objectivesDone: ["obj-1"], attempts: 1, lastAttemptAt: daysAgoIso(1), completedAt: daysAgoIso(1), xpAwarded: 40 },
      },
      challengeProgress: {
        "ch-lg-1": { challengeId: "ch-lg-1", trackId: "logic", completed: true, attempts: 1, bestTimeMs: 42000, lastAttemptAt: daysAgoIso(5), completedAt: daysAgoIso(5), xpAwarded: 75 },
        "ch-net-1": { challengeId: "ch-net-1", trackId: "networks", completed: true, attempts: 2, bestTimeMs: 68000, lastAttemptAt: daysAgoIso(2), completedAt: daysAgoIso(2), xpAwarded: 85 },
        "ch-net-2": { challengeId: "ch-net-2", trackId: "networks", completed: true, attempts: 1, bestTimeMs: 54000, lastAttemptAt: daysAgoIso(1), completedAt: daysAgoIso(1), xpAwarded: 90 },
        "ch-lx-1": { challengeId: "ch-lx-1", trackId: "linux", completed: true, attempts: 1, bestTimeMs: 49000, lastAttemptAt: daysAgoIso(2), completedAt: daysAgoIso(2), xpAwarded: 80 },
      },
      drafts: {},
      history: [
        { eventType: "lesson", trackId: "networks", itemId: "net-04", title: "Segmentação com Prefixos /26 e /27", status: "success", detail: "Aula concluída na trilha Redes", xpDelta: 50, durationMs: 320000, createdAt: daysAgoIso(1) },
        { eventType: "challenge", trackId: "networks", itemId: "ch-net-2", title: "Sub-rede Corporativa /28", status: "success", detail: "Desafio concluído", xpDelta: 90, durationMs: 54000, createdAt: daysAgoIso(1) },
        { eventType: "lesson", trackId: "python", itemId: "py-01", title: "print(), Variáveis e f-strings", status: "success", detail: "Aula concluída", xpDelta: 40, durationMs: 210000, createdAt: daysAgoIso(1) },
        { eventType: "challenge", trackId: "networks", itemId: "ch-net-1", title: "Cálculo de Sub-rede /25", status: "success", detail: "Desafio concluído", xpDelta: 85, durationMs: 68000, createdAt: daysAgoIso(2) },
        { eventType: "lesson", trackId: "linux", itemId: "linux-02", title: "Listagem, Pastas e Leitura", status: "success", detail: "Aula concluída", xpDelta: 40, durationMs: 185000, createdAt: daysAgoIso(2) },
        { eventType: "lesson", trackId: "logic", itemId: "logic-01", title: "Variáveis e Saída", status: "success", detail: "Primeira aula concluída", xpDelta: 40, durationMs: 190000, createdAt: daysAgoIso(6) },
      ],
      achievements: {
        "first-lesson": daysAgoIso(6),
        "first-challenge": daysAgoIso(5),
        "streak-3": daysAgoIso(2),
        "polyglot-3": daysAgoIso(1),
        "xp-500": daysAgoIso(1),
      },
      workspaces: {
        [getExamDateWorkspaceKey("saep", "redes")]: {
          examDate: futureDateIso(28),
        },
      },
      dailyStudyLog: {
        [dateKeyDaysAgo(6)]: 1800,
        [dateKeyDaysAgo(5)]: 2400,
        [dateKeyDaysAgo(4)]: 1920,
        [dateKeyDaysAgo(3)]: 2100,
        [dateKeyDaysAgo(2)]: 2700,
        [dateKeyDaysAgo(1)]: 2550,
        [dateKeyDaysAgo(0)]: 1350,
      },
      roadmapProgress: {
        "rm-net-osi": { topicId: "rm-net-osi", roadmapId: "redes", status: "completed", updatedAt: daysAgoIso(4) },
        "rm-net-ipv4": { topicId: "rm-net-ipv4", roadmapId: "redes", status: "completed", updatedAt: daysAgoIso(2) },
        "rm-net-vlan": { topicId: "rm-net-vlan", roadmapId: "redes", status: "in_progress", updatedAt: daysAgoIso(1) },
      },
      savedRoadmaps: ["redes"],
      prepSubtopicProgress: subtopicProgress,
      prepMaterials: [
        {
          id: "demo-fc-portas",
          kind: "flashcard-deck",
          title: "Portas e Protocolos Essenciais",
          description: "Baralho rápido de revisão para SSH, DNS, DHCP, HTTP/HTTPS e SNMP.",
          examId: "saep",
          courseId: "redes",
          blockId: "saep-redes-b09",
          category: "Transporte & Aplicação",
          difficulty: "Básico",
          tags: ["tcp", "udp", "portas"],
          author: { id: "demo-marina", name: "Marina (Teste)", role: "student" },
          origin: "user-authorial",
          visibility: "private",
          license: "CC-BY-4.0",
          provenanceNote: "Criado para revisão rápida da conta de teste.",
          rightsConfirmed: true,
          version: 1,
          versionHistory: [],
          moderationStatus: "clean",
          reports: [],
          verifiedByCurator: false,
          createdAt: daysAgoIso(5),
          updatedAt: daysAgoIso(2),
          payload: {
            kind: "flashcard-deck",
            cards: [
              { id: "dfc-1", front: "Qual porta e protocolo o SSH usa por padrão?", back: "TCP porta 22", hint: "Acesso remoto criptografado" },
              { id: "dfc-2", front: "Quais portas o DHCP usa na negociação?", back: "UDP 67 (servidor) e UDP 68 (cliente)", hint: "DORA" },
              { id: "dfc-3", front: "Qual porta o DNS usa para consultas padrão?", back: "UDP 53 (e TCP 53 para transferência de zona)", hint: "Resolução de nomes" },
              { id: "dfc-4", front: "Qual padrão IEEE define VLAN tagging em trunks?", back: "IEEE 802.1Q", hint: "Tag de 4 bytes no quadro Ethernet" },
            ],
          },
        },
        {
          id: "demo-qb-redes",
          kind: "question-bank",
          title: "Banco Prático — OSI, IPv4, Switching e Segurança",
          description: "Questões comentadas abrangendo arquitetura, endereçamento, redes locais e segurança.",
          examId: "saep",
          courseId: "redes",
          blockId: "saep-redes-b04",
          category: "Redes & Infraestrutura",
          difficulty: "Intermediário",
          tags: ["osi", "ipv4", "vlan", "firewall"],
          author: { id: "demo-grupo", name: "Grupo Redes", role: "student" },
          origin: "community-shared",
          visibility: "private",
          license: "CC-BY-SA-4.0",
          provenanceNote: "Material de exemplo importado na conta de teste.",
          rightsConfirmed: true,
          version: 1,
          versionHistory: [],
          moderationStatus: "clean",
          reports: [],
          verifiedByCurator: false,
          createdAt: daysAgoIso(4),
          updatedAt: daysAgoIso(2),
          payload: {
            kind: "question-bank",
            questions: [
              {
                id: "dq-1",
                stem: "Em uma sub-rede IPv4 /26, quantos endereços de host utilizáveis existem?",
                options: ["30 hosts", "62 hosts", "64 hosts", "126 hosts"],
                correctIndex: 1,
                explanation: "Com prefixo /26 restam 6 bits para host: 2^6 - 2 = 62 endereços válidos.",
                difficulty: "Intermediário",
              },
              {
                id: "dq-2",
                stem: "Em qual camada do modelo OSI opera um switch Ethernet tradicional baseado em endereços MAC?",
                options: ["Camada Física (1)", "Camada de Enlace (2)", "Camada de Rede (3)", "Camada de Transporte (4)"],
                correctIndex: 1,
                explanation: "Switches L2 encaminham quadros consultando a tabela MAC na Camada de Enlace.",
                difficulty: "Básico",
              },
              {
                id: "dq-3",
                stem: "Qual protocolo oferece transporte orientado à conexão com confirmação de entrega e controle de fluxo?",
                options: ["UDP", "ICMP", "TCP", "ARP"],
                correctIndex: 2,
                explanation: "TCP realiza handshake em 3 vias, sequenciamento, ACKs e controle de janela.",
                difficulty: "Básico",
              },
              {
                id: "dq-4",
                stem: "Para permitir múltiplas VLANs em um único enlace entre dois switches, qual porta deve ser configurada?",
                options: ["Porta Access", "Porta Trunk (802.1Q)", "Porta Loopback", "Porta Console"],
                correctIndex: 1,
                explanation: "Links Trunk encapsulam quadros com tags 802.1Q para transportar várias VLANs.",
                difficulty: "Intermediário",
              },
            ],
          },
        },
        {
          id: "demo-sim-saep",
          kind: "simulado",
          title: "Simulado Diagnóstico de Redes",
          description: "Simulado cronometrado de 20 minutos usando o banco prático.",
          examId: "saep",
          courseId: "redes",
          blockId: "saep-redes-b04",
          category: "Simulado",
          difficulty: "Intermediário",
          tags: ["simulado"],
          author: { id: "demo-marina", name: "Marina (Teste)", role: "student" },
          origin: "user-authorial",
          visibility: "private",
          license: "CC-BY-4.0",
          provenanceNote: "Configuração local de simulado.",
          rightsConfirmed: true,
          version: 1,
          versionHistory: [],
          moderationStatus: "clean",
          reports: [],
          verifiedByCurator: false,
          createdAt: daysAgoIso(2),
          updatedAt: daysAgoIso(1),
          payload: {
            kind: "simulado",
            simulado: {
              durationMinutes: 20,
              questionBankIds: ["demo-qb-redes"],
              blockIds: [],
              shuffleQuestions: false,
            },
          },
        },
      ],
      prepAttempts: [
        {
          id: "demo-att-1",
          examId: "saep",
          courseId: "redes",
          blockId: "saep-redes-b04",
          materialId: "demo-sim-saep",
          kind: "simulado",
          title: "Simulado Diagnóstico 01",
          totalItems: 12,
          answeredItems: 12,
          blankItems: 0,
          correctItems: 9,
          scorePercent: 75,
          durationSec: 540,
          breakdownByBlock: {
            "saep-redes-b02": { total: 3, correct: 3 },
            "saep-redes-b04": { total: 3, correct: 2 },
            "saep-redes-b07": { total: 3, correct: 3 },
            "saep-redes-b17": { total: 3, correct: 1 },
          },
          createdAt: daysAgoIso(3),
        },
        {
          id: "demo-att-2",
          examId: "saep",
          courseId: "redes",
          blockId: "saep-redes-b09",
          materialId: "demo-qb-redes",
          kind: "question",
          title: "Prática — Transporte, DHCP e Segurança",
          totalItems: 8,
          answeredItems: 7,
          blankItems: 1,
          correctItems: 6,
          scorePercent: 86,
          durationSec: 260,
          breakdownByBlock: {
            "saep-redes-b09": { total: 4, correct: 4 },
            "saep-redes-b17": { total: 3, correct: 2 },
          },
          createdAt: daysAgoIso(1),
        },
        {
          id: "demo-att-3",
          examId: "saep",
          courseId: "redes",
          blockId: "saep-redes-b09",
          materialId: "demo-fc-portas",
          kind: "flashcard",
          title: "Portas e Protocolos Essenciais",
          totalItems: 4,
          answeredItems: 4,
          blankItems: 0,
          correctItems: 3,
          scorePercent: 75,
          durationSec: 75,
          createdAt: daysAgoIso(1),
        },
      ],
      prepMistakes: [
        {
          examId: "saep",
          courseId: "redes",
          materialId: "demo-qb-redes",
          materialTitle: "Banco Prático — OSI, IPv4, Switching e Segurança",
          materialOrigin: "community-shared",
          materialAuthorName: "Grupo Redes",
          questionId: "dq-1",
          stem: "Em uma sub-rede IPv4 /26, quantos endereços de host utilizáveis existem?",
          options: ["30 hosts", "62 hosts", "64 hosts", "126 hosts"],
          correctIndex: 1,
          lastChosenIndex: 2,
          explanation: "Com prefixo /26 restam 6 bits para host: 2^6 - 2 = 62 endereços válidos.",
          difficulty: "Intermediário",
          blockId: "saep-redes-b04",
          topicLabel: "Endereçamento IPv4 e Sub-redes",
          wrongCount: 2,
          reviewAttemptsCount: 0,
          reviewCorrectCount: 0,
          lastOutcome: "wrong",
          firstWrongAt: daysAgoIso(3),
          lastWrongAt: daysAgoIso(1),
        },
        {
          examId: "saep",
          courseId: "redes",
          materialId: "demo-qb-redes",
          materialTitle: "Banco Prático — OSI, IPv4, Switching e Segurança",
          materialOrigin: "community-shared",
          materialAuthorName: "Grupo Redes",
          questionId: "dq-4",
          stem: "Para permitir múltiplas VLANs em um único enlace entre dois switches, qual porta deve ser configurada?",
          options: ["Porta Access", "Porta Trunk (802.1Q)", "Porta Loopback", "Porta Console"],
          correctIndex: 1,
          lastChosenIndex: 0,
          explanation: "Links Trunk encapsulam quadros com tags 802.1Q para transportar várias VLANs.",
          difficulty: "Intermediário",
          blockId: "saep-redes-b07",
          topicLabel: "Switching e VLANs",
          wrongCount: 1,
          reviewAttemptsCount: 1,
          reviewCorrectCount: 1,
          lastOutcome: "correct",
          firstWrongAt: daysAgoIso(3),
          lastWrongAt: daysAgoIso(3),
          lastReviewedAt: daysAgoIso(1),
        },
        {
          examId: "saep",
          courseId: "redes",
          materialId: "demo-qb-redes",
          materialTitle: "Banco Prático — OSI, IPv4, Switching e Segurança",
          materialOrigin: "community-shared",
          materialAuthorName: "Grupo Redes",
          questionId: "dq-sec-acl",
          stem: "Em uma ACL estendida padrão de firewall, qual característica a diferencia de uma ACL simples?",
          options: [
            "Filtra apenas por endereço MAC de origem",
            "Permite filtrar por IP de origem/destino, protocolo e porta",
            "Funciona somente na camada física",
            "Substitui a tabela de roteamento",
          ],
          correctIndex: 1,
          lastChosenIndex: 0,
          explanation: "ACLs estendidas avaliam origem, destino, protocolo (TCP/UDP/ICMP) e portas.",
          difficulty: "Intermediário",
          blockId: "saep-redes-b17",
          topicLabel: "Segurança de Redes e ACLs",
          wrongCount: 1,
          reviewAttemptsCount: 0,
          reviewCorrectCount: 0,
          lastOutcome: "wrong",
          firstWrongAt: daysAgoIso(1),
          lastWrongAt: daysAgoIso(1),
        },
      ],
    },
  };
}
