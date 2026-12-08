import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import initSqlJs from "sql.js";
import {
  CodeEntryDatabase,
  CURRENT_SCHEMA_VERSION,
  StorageSchemaError,
} from "../src/services/progressDatabase.mjs";
import { executeSql, getDatasetSchema, listDatasets, setSqlDatabaseFactory } from "../src/engines/sql/sqlSandbox.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");

let passed = 0;
function pass(msg) {
  passed++;
  console.log(`PASS: ${msg}`);
}

// 1. Compila harness TypeScript via esbuild
const outBundle = path.join(ROOT_DIR, "node_modules", ".cache", "code-entry-verify.mjs");
fs.mkdirSync(path.dirname(outBundle), { recursive: true });
await build({
  entryPoints: [path.join(ROOT_DIR, "src", "tests", "verifyEntry.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  outfile: outBundle,
  logLevel: "silent",
});

const harness = await import(pathToFileURL(outBundle).href);
const {
  executeLogicCode,
  executeJavaScriptCode,
  executePythonCode,
  executeCppCode,
  LinuxShellEngine,
  calculateSubnet,
  calculateVlsm,
  createDefaultTopologyState,
  executeNetworkCommand,
  parseWebFiles,
  serializeWebFiles,
  validateWebFilesSize,
  MAX_WEB_FILE_CHARS,
  WEB_SANDBOX_ATTR,
  WEB_SANDBOX_CSP,
  sanitizeCssForStyleTag,
  sanitizeHtmlForSandbox,
  instrumentStudentJs,
  buildSandboxedSrcDoc,
  evaluateWebProjectHeadless,
  clearCodeEntryWebStorage,
  CORRUPT_BACKUP_KEY,
  createLocalStoreController,
  isCodeEntryStorageKey,
  LEGACY_STORAGE_KEYS,
  LocalStorageError,
  PRE_MIGRATION_BACKUP_KEY,
  STORAGE_PRIMARY_KEY,
  ALL_LESSONS,
  CHALLENGES,
  ACHIEVEMENTS,
  TRACKS,
  buildTestProfileBackup,
  PREPARATION_EXAMS,
  SAEP_REDES_COURSE,
  SAMPLE_SAEP_PACK_FILENAME,
  analyzePrepPackImport,
  buildPrepPackImportPlan,
  computeBlockProgress,
  computeCourseProgress,
  computeExamCountdown,
  computeMaterialFingerprint,
  computeSiacProgress,
  computeTechnicalCoverage,
  exportFlashcardsToTsv,
  exportMaterialBundle,
  exportPrepPack,
  getBlockSubtopicIds,
  getExamDateWorkspaceKey,
  parseFlashcardsFromTsv,
  parseImportedMaterialBundle,
  parsePrepPackJson,
  resolveCurriculumContext,
  validateQuestionItems,
} = harness;

// 2. Verifica banco SQLite (CodeEntryDatabase) + Migração e Meta Diária
{
  const db = new CodeEntryDatabase(new DatabaseSync(":memory:"));
  const init = db.getBootstrap();
  assert.equal(init.settings.displayName, "Estudante");
  assert.equal(init.settings.theme, "dark");
  assert.equal(init.settings.themePalette, "dark-violet");
  assert.equal(init.settings.activeTrackId, "logic");
  assert.equal(init.settings.onboardingCompleted, false);
  assert.equal(init.settings.profileSetupCompleted, false);
  assert.equal(init.settings.reducedMotion, false);

  // Testa todas as 8 paletas (4 escuras + 4 claras), sincronia modo/paleta e rejeição segura de paleta inválida
  const expectedPalettes = [
    ["dark-violet", "dark"],
    ["dark-crimson", "dark"],
    ["dark-cyber", "dark"],
    ["dark-amber", "dark"],
    ["light-arctic", "light"],
    ["light-ocean", "light"],
    ["light-mint", "light"],
    ["light-coral", "light"],
  ];
  for (const [pal, expectedMode] of expectedPalettes) {
    const updated = db.updateSettings({ themePalette: pal });
    assert.equal(updated.themePalette, pal);
    assert.equal(updated.theme, expectedMode);
  }
  const ignoredInvalid = db.updateSettings({ themePalette: "invalid-palette" });
  assert.equal(ignoredInvalid.themePalette, "light-coral");
  const flippedDark = db.updateSettings({ theme: "dark" });
  assert.equal(flippedDark.theme, "dark");
  assert.equal(flippedDark.themePalette, "dark-violet");

  db.updateSettings({
    displayName: "Carlo",
    theme: "light",
    themePalette: "light-mint",
    activeTrackId: "python",
    dailyGoalMinutes: 45,
    onboardingCompleted: true,
    profileSetupCompleted: true,
    reducedMotion: true,
  });
  db.addStudySeconds(90, "2026-11-19");
  const s = db.getSettings();
  assert.equal(s.displayName, "Carlo");
  assert.equal(s.theme, "light");
  assert.equal(s.themePalette, "light-mint");
  assert.equal(s.studySecondsTotal, 90);
  assert.equal(s.onboardingCompleted, true);
  assert.equal(s.profileSetupCompleted, true);
  assert.equal(s.reducedMotion, true);
  assert.equal(db.getDailyStudyLogMap()["2026-11-19"], 90);

  const lRes = db.recordLessonAttempt({
    lessonId: "js-01",
    trackId: "js",
    completed: true,
    objectivesDone: ["js01-const", "js01-let", "js01-log"],
    xpReward: 40,
  });
  assert.equal(lRes.newlyCompleted, true);
  assert.equal(lRes.xpAwarded, 40);

  // Não-duplicação ao re-concluir aula já finalizada
  const lRepeat = db.recordLessonAttempt({
    lessonId: "js-01",
    trackId: "js",
    completed: true,
    objectivesDone: ["js01-const", "js01-let", "js01-log"],
    xpReward: 40,
  });
  assert.equal(lRepeat.newlyCompleted, false);
  assert.equal(lRepeat.xpAwarded, 0);

  const cRes = db.recordChallengeAttempt({
    challengeId: "ch-js-1",
    trackId: "js",
    completed: true,
    durationMs: 12,
    xpReward: 90,
  });
  assert.equal(cRes.newlyCompleted, true);

  // Não-duplicação ao re-concluir desafio já resolvido
  const cRepeat = db.recordChallengeAttempt({
    challengeId: "ch-js-1",
    trackId: "js",
    completed: true,
    durationMs: 10,
    xpReward: 90,
  });
  assert.equal(cRepeat.newlyCompleted, false);
  assert.equal(cRepeat.xpAwarded, 0);

  db.saveDraft("lesson:js-02", "const a = 1;", "");
  assert.equal(db.getDraftsMap()["lesson:js-02"].code, "const a = 1;");

  db.addHistoryEvent({
    eventType: "lesson_completed",
    trackId: "js",
    itemId: "js-01",
    title: "Variáveis, const e console.log",
    status: "success",
    detail: "Concluída",
    xpDelta: 40,
    durationMs: 3,
  });
  assert.equal(db.getHistory().length, 1);

  const unlocked = db.unlockAchievements(["ach-first-step"]);
  assert.equal(unlocked.length, 1);

  const backup = db.exportBackup();
  assert.equal(backup.version, CURRENT_SCHEMA_VERSION);
  db.resetAll();
  assert.equal(db.getHistory().length, 0);
  assert.equal(db.getSettings().onboardingCompleted, false);
  assert.equal(db.getSettings().profileSetupCompleted, false);
  assert.equal(db.getSettings().themePalette, "dark-violet");
  assert.deepEqual(db.getDailyStudyLogMap(), {});

  // Testa restauração de backup v4 e compatibilidade com backup v1 (sem themePalette/onboarding)
  db.restoreBackup(backup);
  assert.equal(db.getSettings().displayName, "Carlo");
  assert.equal(db.getSettings().themePalette, "light-mint");
  assert.equal(db.getSettings().onboardingCompleted, true);
  assert.equal(db.getSettings().profileSetupCompleted, true);
  assert.equal(db.getDailyStudyLogMap()["2026-11-19"], 90);
  assert.equal(db.getLessonProgressMap()["js-01"].completed, true);

  const legacyBackup = {
    version: 1,
    exportedAt: backup.exportedAt,
    data: {
      ...backup.data,
      dailyStudyLog: undefined,
      settings: {
        displayName: "Legado",
        theme: "light",
        activeTrackId: "cpp",
        dailyGoalMinutes: 25,
        studySecondsTotal: 120,
      },
    },
  };
  db.restoreBackup(legacyBackup);
  assert.equal(db.getSettings().displayName, "Legado");
  assert.equal(db.getSettings().theme, "light");
  assert.equal(db.getSettings().themePalette, "light-arctic");
  assert.equal(db.getSettings().activeTrackId, "cpp");
  assert.equal(db.getSettings().onboardingCompleted, false);
  db.close();
  pass("SQLite Database CRUD, 8 paletas, meta diária, não-duplicação de XP, backup v1/v4 e reset");
}

// 2b. Verifica migração não-destrutiva de arquivo SQLite v1/v2/v3 real para v4
{
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ce-mig-test-"));
  const legacyDbPath = path.join(tmpDir, "legacy-v1.db");
  try {
    const raw = new DatabaseSync(legacyDbPath);
    raw.exec(`
      CREATE TABLE user_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        display_name TEXT NOT NULL DEFAULT 'Estudante',
        theme TEXT NOT NULL DEFAULT 'dark',
        active_track_id TEXT NOT NULL DEFAULT 'js',
        daily_goal_minutes INTEGER NOT NULL DEFAULT 30,
        study_seconds_total INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE lesson_progress (
        lesson_id TEXT PRIMARY KEY,
        track_id TEXT NOT NULL,
        completed INTEGER NOT NULL DEFAULT 0,
        objectives_json TEXT NOT NULL DEFAULT '[]',
        attempts INTEGER NOT NULL DEFAULT 0,
        last_attempt_at TEXT,
        completed_at TEXT,
        xp_awarded INTEGER NOT NULL DEFAULT 0
      );
      INSERT INTO user_settings (id, display_name, theme, active_track_id, daily_goal_minutes, study_seconds_total, updated_at)
      VALUES (1, 'Veterano', 'light', 'python', 50, 600, '2026-01-10T10:00:00.000Z');
      INSERT INTO lesson_progress (lesson_id, track_id, completed, objectives_json, attempts, xp_awarded)
      VALUES ('py-01', 'python', 1, '["py01-print"]', 2, 40);
    `);
    raw.close();

    const migrated = new CodeEntryDatabase(new DatabaseSync(legacyDbPath));
    const boot = migrated.getBootstrap();
    assert.equal(boot.settings.displayName, "Veterano");
    assert.equal(boot.settings.theme, "light");
    assert.equal(boot.settings.themePalette, "light-arctic");
    assert.equal(boot.settings.activeTrackId, "python");
    assert.equal(boot.settings.studySecondsTotal, 600);
    assert.equal(boot.settings.onboardingCompleted, false);
    assert.equal(boot.settings.profileSetupCompleted, true);
    assert.equal(boot.settings.reducedMotion, false);
    assert.equal(boot.lessonProgress["py-01"].completed, true);

    migrated.updateSettings({ onboardingCompleted: true, reducedMotion: true, themePalette: "dark-cyber" });
    assert.equal(migrated.getSettings().onboardingCompleted, true);
    assert.equal(migrated.getSettings().reducedMotion, true);
    assert.equal(migrated.getSettings().theme, "dark");
    assert.equal(migrated.getSettings().themePalette, "dark-cyber");
    migrated.close();

    // Reabre o mesmo arquivo já migrado para garantir idempotência sem sobrescrever preferências
    const reopened = new CodeEntryDatabase(new DatabaseSync(legacyDbPath));
    assert.equal(reopened.getSettings().displayName, "Veterano");
    assert.equal(reopened.getSettings().themePalette, "dark-cyber");
    assert.equal(reopened.getSettings().onboardingCompleted, true);
    assert.equal(reopened.getSchemaInfo().migrated, false);
    assert.equal(reopened.getLessonProgressMap()["py-01"].completed, true);
    reopened.close();
    pass("Migração SQLite legado -> v5 idempotente preservando progresso, tema e perfil");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

// 2c. Integridade, proteção contra versão futura, recuperação parcial, rollback e reset completo com sql.js
{
  const createMemoryStorage = (initial = {}) => {
    const map = new Map(Object.entries(initial).map(([k, v]) => [k, String(v)]));
    return {
      get length() {
        return map.size;
      },
      key(i) {
        return Array.from(map.keys())[i] ?? null;
      },
      getItem(k) {
        return map.has(k) ? map.get(k) : null;
      },
      setItem(k, v) {
        map.set(k, String(v));
      },
      removeItem(k) {
        map.delete(k);
      },
      snapshot() {
        return Object.fromEntries(map.entries());
      },
    };
  };

  const createMemoryKv = () => {
    const map = new Map();
    let failWrites = false;
    return {
      map,
      setFailWrites(v) {
        failWrites = v;
      },
      async get(k) {
        const b = map.get(k);
        return b ? b.slice() : undefined;
      },
      async put(k, bytes) {
        if (failWrites) throw new Error("Simulated QuotaExceededError");
        map.set(k, bytes.slice());
      },
      async delete(k) {
        map.delete(k);
      },
      async clear() {
        map.clear();
      },
    };
  };

  const SQL = await initSqlJs();
  const sqlJsRuntime = {
    async initialize() {},
    create(bytes) {
      const database = new SQL.Database(bytes);
      return {
        exec(sql) {
          database.exec(sql);
        },
        prepare(sql) {
          return {
            get(...params) {
              const stmt = database.prepare(sql);
              try {
                if (params.length) stmt.bind(params);
                return stmt.step() ? stmt.getAsObject() : undefined;
              } finally {
                stmt.free();
              }
            },
            all(...params) {
              const stmt = database.prepare(sql);
              const rows = [];
              try {
                if (params.length) stmt.bind(params);
                while (stmt.step()) rows.push(stmt.getAsObject());
                return rows;
              } finally {
                stmt.free();
              }
            },
            run(...params) {
              database.run(sql, params);
              const changes = database.getRowsModified();
              const inserted = /\b(?:insert|replace)\b/i.test(sql);
              const rowId = inserted
                ? Number(database.exec("SELECT last_insert_rowid() AS id")[0]?.values[0]?.[0] || 0)
                : 0;
              return { changes, lastInsertRowid: rowId };
            },
          };
        },
        export() {
          return database.export();
        },
        close() {
          database.close();
        },
      };
    },
  };

  // A. Proteção contra esquema futuro + recuperação de dados parcialmente corrompidos + rollback de restore inválido
  {
    const rawFuture = new DatabaseSync(":memory:");
    rawFuture.exec(`
      CREATE TABLE schema_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      INSERT INTO schema_meta (key, value) VALUES ('schema_version', '99');
    `);
    assert.throws(
      () => new CodeEntryDatabase(rawFuture),
      err => err instanceof StorageSchemaError && err.code === "FUTURE_SCHEMA_VERSION"
    );
    rawFuture.close();

    const partialRaw = new DatabaseSync(":memory:");
    partialRaw.exec(`
      CREATE TABLE schema_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      INSERT INTO schema_meta (key, value) VALUES ('schema_version', '4');
      CREATE TABLE user_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        display_name TEXT NOT NULL DEFAULT 'Estudante',
        theme TEXT NOT NULL DEFAULT 'dark',
        theme_palette TEXT NOT NULL DEFAULT 'dark-violet',
        active_track_id TEXT NOT NULL DEFAULT 'logic',
        daily_goal_minutes INTEGER NOT NULL DEFAULT 30,
        study_seconds_total INTEGER NOT NULL DEFAULT 0,
        onboarding_completed INTEGER NOT NULL DEFAULT 0,
        profile_setup_completed INTEGER NOT NULL DEFAULT 0,
        reduced_motion INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE lesson_progress (
        lesson_id TEXT PRIMARY KEY,
        track_id TEXT NOT NULL,
        completed INTEGER NOT NULL DEFAULT 0,
        objectives_json TEXT NOT NULL DEFAULT '[]',
        attempts INTEGER NOT NULL DEFAULT 0,
        last_attempt_at TEXT,
        completed_at TEXT,
        xp_awarded INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE workspace_state (
        workspace_key TEXT PRIMARY KEY,
        state_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      INSERT INTO lesson_progress (lesson_id, track_id, completed, objectives_json, attempts, xp_awarded)
      VALUES ('web-01', 'web', 1, '{bad-json', 3, 40);
      INSERT INTO workspace_state (workspace_key, state_json, updated_at)
      VALUES ('lesson:lx-01', 'not-valid-json', '2026-01-01T00:00:00Z');
    `);
    const recoveredDb = new CodeEntryDatabase(partialRaw);
    const bootPartial = recoveredDb.getBootstrap();
    assert.equal(bootPartial.lessonProgress["web-01"].completed, true);
    assert.equal(bootPartial.lessonProgress["web-01"].xpAwarded, 40);
    assert.deepEqual(bootPartial.lessonProgress["web-01"].objectivesDone, []);
    assert.deepEqual(bootPartial.workspaces["lesson:lx-01"], {});
    assert.equal(bootPartial.settings.dailyGoalMinutes, 30);
    assert.ok(recoveredDb.getRecoveryWarnings().length >= 2);

    // Backup inválido não apaga os dados existentes (rollback limpo)
    assert.throws(
      () => recoveredDb.restoreBackup({ invalidKey: true }),
      err => err instanceof StorageSchemaError && err.code === "INVALID_BACKUP"
    );
    assert.equal(recoveredDb.getLessonProgressMap()["web-01"].completed, true);

    // IDs estáveis de lições permanecem vinculados ao ID mesmo com reordenação/inclusão de aulas
    const stableMap = recoveredDb.getLessonProgressMap();
    const reorderedSubset = ["py-01", "web-new", "web-01"];
    assert.equal(stableMap[reorderedSubset[0]]?.completed ?? false, false);
    assert.equal(stableMap[reorderedSubset[2]]?.completed, true);
    recoveredDb.close();
  }

  // B. Migração de chave legada progress-v4 -> progress, estado interrompido, falha de gravação e reset escopado
  {
    const legacyMem = new SQL.Database();
    legacyMem.exec(`
      CREATE TABLE schema_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      INSERT INTO schema_meta (key, value) VALUES ('schema_version', '4');
      CREATE TABLE user_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        display_name TEXT NOT NULL,
        theme TEXT NOT NULL,
        theme_palette TEXT NOT NULL,
        active_track_id TEXT NOT NULL,
        daily_goal_minutes INTEGER NOT NULL,
        study_seconds_total INTEGER NOT NULL,
        onboarding_completed INTEGER NOT NULL,
        profile_setup_completed INTEGER NOT NULL,
        reduced_motion INTEGER NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE lesson_progress (
        lesson_id TEXT PRIMARY KEY, track_id TEXT NOT NULL, completed INTEGER NOT NULL,
        objectives_json TEXT NOT NULL, attempts INTEGER NOT NULL, last_attempt_at TEXT, completed_at TEXT, xp_awarded INTEGER NOT NULL
      );
      CREATE TABLE code_drafts (draft_key TEXT PRIMARY KEY, code TEXT NOT NULL, stdin TEXT NOT NULL, updated_at TEXT NOT NULL);
      INSERT INTO user_settings VALUES (1, 'Marina', 'light', 'light-ocean', 'web', 60, 420, 1, 1, 1, '2026-06-01T12:00:00Z');
      INSERT INTO lesson_progress VALUES ('js-01', 'js', 1, '["js01-const"]', 1, '2026-06-01T12:00:00Z', '2026-06-01T12:00:00Z', 40);
      INSERT INTO code_drafts VALUES ('lesson:web-01', '{"__ceWebProject":1,"html":"<h1>Oi</h1>","css":"","js":""}', '', '2026-06-01T12:00:00Z');
    `);
    const legacyBytes = legacyMem.export();
    legacyMem.close();

    const kv = createMemoryKv();
    await kv.put(LEGACY_STORAGE_KEYS[0], legacyBytes); // "progress-v4"
    const localMem = createMemoryStorage({
      "ce.themeMode": "light",
      "ce.themePalette": "light-ocean",
      "ce.lastPalette.light": "light-ocean",
      "ce.sidebarCollapsed": "1",
      "otherApp.token": "keep-token-123",
      "githubPages.theme": "unrelated-site",
    });
    const sessionMem = createMemoryStorage({
      "ce.tempFlag": "remove-me",
      "otherApp.session": "keep-session-456",
    });

    const controller1 = createLocalStoreController(kv, sqlJsRuntime, {
      local: localMem,
      session: sessionMem,
    });
    const bootMeta = await controller1.bootstrapWithMeta();
    assert.equal(bootMeta.migratedFromKey, "progress-v4");
    assert.equal(bootMeta.migratedFromVersion, 4);
    assert.equal(bootMeta.payload.settings.displayName, "Marina");
    assert.equal(bootMeta.payload.settings.themePalette, "light-ocean");
    assert.equal(bootMeta.payload.settings.dailyGoalMinutes, 60);
    assert.equal(bootMeta.payload.lessonProgress["js-01"].completed, true);
    assert.ok(bootMeta.payload.drafts["lesson:web-01"].code.includes("<h1>Oi</h1>"));
    assert.ok(kv.map.has(STORAGE_PRIMARY_KEY));
    assert.ok(kv.map.has(PRE_MIGRATION_BACKUP_KEY));
    assert.ok(!kv.map.has(LEGACY_STORAGE_KEYS[0]));

    // Simula migração anteriormente interrompida (chaves progress E progress-v4 presentes) + falha de gravação
    await kv.put(LEGACY_STORAGE_KEYS[0], legacyBytes);
    const controller2 = createLocalStoreController(kv, sqlJsRuntime, {
      local: localMem,
      session: sessionMem,
    });
    const boot2 = await controller2.bootstrapWithMeta();
    assert.equal(boot2.payload.settings.displayName, "Marina");
    assert.ok(!kv.map.has(LEGACY_STORAGE_KEYS[0]));

    kv.setFailWrites(true);
    await assert.rejects(
      () => controller2.updateSettings({ displayName: "FalhouEscrita" }),
      err => err instanceof LocalStorageError && err.code === "WRITE_FAILED"
    );
    kv.setFailWrites(false);
    // Rollback manteve nome original intacto na memória e no armazenamento
    const afterFailedWrite = await controller2.bootstrap();
    assert.equal(afterFailedWrite.settings.displayName, "Marina");

    // Reset local completo remove apenas dados do Code Entry em ambos os mecanismos
    const resetBoot = await controller2.resetAllLocalData();
    assert.equal(resetBoot.settings.displayName, "Estudante");
    assert.equal(resetBoot.settings.dailyGoalMinutes, 30);
    assert.equal(resetBoot.settings.themePalette, "dark-violet");
    assert.equal(resetBoot.settings.profileSetupCompleted, false);
    assert.equal(resetBoot.settings.onboardingCompleted, false);
    assert.deepEqual(resetBoot.lessonProgress, {});
    assert.deepEqual(resetBoot.drafts, {});
    assert.equal(kv.map.size, 0);
    assert.deepEqual(localMem.snapshot(), {
      "otherApp.token": "keep-token-123",
      "githubPages.theme": "unrelated-site",
    });
    assert.deepEqual(sessionMem.snapshot(), {
      "otherApp.session": "keep-session-456",
    });
  }

  // C. Dados corrompidos no armazenamento NÃO sofrem reset silencioso e preservam cópia recuperável
  {
    const kv = createMemoryKv();
    const corruptBytes = new Uint8Array([0, 1, 2, 3, 255, 128, 42]);
    await kv.put(STORAGE_PRIMARY_KEY, corruptBytes);
    const controller = createLocalStoreController(kv, sqlJsRuntime, {
      local: createMemoryStorage(),
      session: createMemoryStorage(),
    });
    await assert.rejects(
      () => controller.bootstrapWithMeta(),
      err =>
        err instanceof LocalStorageError &&
        err.code === "CORRUPTED_STORAGE" &&
        err.canDownloadRawBackup === true &&
        err.canResetLocal === true
    );
    // Bytes originais continuam intactos E cópia bruta recuperável foi salva
    assert.deepEqual(Array.from(kv.map.get(STORAGE_PRIMARY_KEY)), Array.from(corruptBytes));
    assert.deepEqual(Array.from(kv.map.get(CORRUPT_BACKUP_KEY)), Array.from(corruptBytes));

    // Mesmo diante de erro por corrupção, é possível restaurar um backup JSON válido sem reset destrutivo
    const restored = await controller.restoreBackup({
      version: CURRENT_SCHEMA_VERSION,
      data: {
        settings: { displayName: "Recuperado", profileSetupCompleted: true, onboardingCompleted: true },
        lessonProgress: {
          "web-02": {
            lessonId: "web-02",
            trackId: "web",
            completed: true,
            objectivesDone: ["w02-a11y"],
            attempts: 1,
            xpAwarded: 50,
          },
        },
      },
    });
    assert.equal(restored.settings.displayName, "Recuperado");
    assert.equal(restored.lessonProgress["web-02"].completed, true);
    assert.ok(!kv.map.has(CORRUPT_BACKUP_KEY));
    assert.equal(isCodeEntryStorageKey("ce.themePalette"), true);
    assert.equal(isCodeEntryStorageKey("otherApp.token"), false);
  }

  pass("Integridade, versão futura, recuperação parcial, rollback, migração progress-v4 -> progress e reset local escopado");
}

// 3. Verifica SQL Sandbox
{
  setSqlDatabaseFactory(() => new DatabaseSync(":memory:"));
  const datasets = listDatasets();
  assert.equal(datasets.length, 2);
  assert.equal(getDatasetSchema("ecommerce").tables.length, 4);
  assert.equal(getDatasetSchema("empresa").tables.length, 3);

  const blocked = executeSql({ datasetId: "ecommerce", query: "ATTACH DATABASE '/tmp/x.db' AS x;" });
  assert.equal(blocked.success, false);
  assert.match(blocked.error, /bloqueada/i);

  const ok = executeSql({ datasetId: "ecommerce", query: "SELECT COUNT(*) AS total FROM clientes;" });
  assert.equal(ok.success, true);
  assert.equal(ok.rows[0].total, 8);
  pass("SQLite Sandbox isolado (datasets, consultas e bloqueio de ATTACH)");
}

// 4. Verifica proteção de loop infinito e segurança nos motores (incluindo Portugol/Lógica)
{
  const lgBlocks = executeLogicCode(`
var total = 0
para i de 1 ate 4 faca
  se (i % 2 == 0) entao
    total = total + i
  fimse
fimpara
escreva("Par:", total)
`);
  assert.equal(lgBlocks.success, true, lgBlocks.error);
  assert.equal(lgBlocks.scope.total, 6);
  assert.match(lgBlocks.outputText, /Par: 6/);

  const lgFunc = executeLogicCode(`
funcao dobro(x)
  retorne x * 2
fimfuncao
var r = dobro(7)
escreva(r)
`);
  assert.equal(lgFunc.success, true, lgFunc.error);
  assert.equal(lgFunc.scope.r, 14);

  const lgInf = executeLogicCode("enquanto (verdadeiro) {\n}");
  assert.equal(lgInf.success, false);
  assert.match(lgInf.error, /50\.000/);

  const lgSec = executeLogicCode("var f = typeof fetch; escreva(f);");
  assert.equal(lgSec.success, true);
  assert.equal(lgSec.scope.f, "undefined");

  const jsInf = executeJavaScriptCode("while (true) {}");
  assert.equal(jsInf.success, false);
  assert.match(jsInf.error, /50\.000/);

  const jsSec = executeJavaScriptCode("const f = typeof fetch; console.log(f);");
  assert.equal(jsSec.success, true);
  assert.equal(jsSec.scope.f, "undefined");

  const pyInf = executePythonCode("while True:\n    pass");
  assert.equal(pyInf.success, false);
  assert.match(pyInf.error, /50\.000/);

  const cppInf = executeCppCode("#include <iostream>\nusing namespace std;\nint main(){ while(true){} return 0; }");
  assert.equal(cppInf.success, false);
  assert.match(cppInf.error, /50\.000/);

  const sub26 = calculateSubnet("10.0.20.75/26");
  assert.equal(sub26.networkAddress, "10.0.20.64");
  assert.equal(sub26.broadcastAddress, "10.0.20.127");
  assert.equal(sub26.usableHosts, 62);

  const vlsm = calculateVlsm("192.168.0.0/24", [
    { name: "LAN", hosts: 50 },
    { name: "WAN", hosts: 2 },
  ]);
  assert.equal(vlsm[0].prefix, 26);
  assert.equal(vlsm[1].prefix, 30);

  pass("Segurança dos motores (Lógica/Portugol, JS, Python, C++), loop infinito e IPv4/VLSM");
}

// 4b. Verifica isolamento, sanitização, loop guard e multiarquivo Web
{
  assert.ok(WEB_SANDBOX_ATTR.includes("allow-scripts"));
  assert.ok(WEB_SANDBOX_ATTR.includes("allow-forms"));
  assert.ok(!WEB_SANDBOX_ATTR.includes("allow-same-origin"));
  assert.ok(!WEB_SANDBOX_ATTR.includes("allow-top-navigation"));
  assert.ok(!WEB_SANDBOX_ATTR.includes("allow-popups"));

  assert.ok(WEB_SANDBOX_CSP.includes("default-src 'none'"));
  assert.ok(WEB_SANDBOX_CSP.includes("connect-src 'none'"));

  const sanHtml = sanitizeHtmlForSandbox(
    `<html lang="pt-BR"><head><link rel="stylesheet" href="https://evil.test/x.css"><script src="https://evil.test/x.js"></script></head><body><h1 onclick="alert(1)">Oi</h1><a href="javascript:alert(2)">Link</a><iframe src="https://evil.test"></iframe><img src="x" onerror="alert(3)" /></body></html>`
  );
  assert.equal(sanHtml.lang, "pt-BR");
  assert.ok(!sanHtml.bodyHtml.includes("<script"));
  assert.ok(!sanHtml.bodyHtml.includes("<iframe"));
  assert.ok(!sanHtml.bodyHtml.includes("onerror="));
  assert.ok(!sanHtml.bodyHtml.includes("onclick="));
  assert.ok(!/javascript:/i.test(sanHtml.bodyHtml));
  assert.ok(sanHtml.warnings.length >= 1);

  const sanCss = sanitizeCssForStyleTag(
    `@import url("https://evil.test/a.css"); body { color: red; } </style><script>alert(1)</script>`
  );
  assert.ok(!sanCss.toLowerCase().includes("</style>"));
  assert.ok(!sanCss.includes("https://evil.test"));

  const instJs = instrumentStudentJs(`for (let i = 0; i < 3; i++) { console.log("</script>"); }`);
  assert.ok(instJs.includes("__ceTick()"));
  assert.ok(!instJs.includes("</script>"));

  const roundTripInput = {
    html: `<main><h1>Web</h1></main>`,
    css: `h1 { color: #f97316; }`,
    js: `console.log("ok");`,
  };
  const serialized = serializeWebFiles(roundTripInput);
  const parsed = parseWebFiles(serialized);
  assert.deepEqual(parsed, roundTripInput);

  const fallback = parseWebFiles("not-json", roundTripInput);
  assert.deepEqual(fallback, roundTripInput);

  const oversized = validateWebFilesSize({
    html: "a".repeat(MAX_WEB_FILE_CHARS + 1),
    css: "",
    js: "",
  });
  assert.equal(oversized.ok, false);

  const infWeb = evaluateWebProjectHeadless({
    html: `<p id="p">oi</p>`,
    css: "",
    js: `while (true) {}`,
  });
  assert.equal(infWeb.timedOut, true);
  assert.ok(infWeb.runtimeErrors.some(e => /50\.000|loop/i.test(e)));

  const blockedGlobalsWeb = evaluateWebProjectHeadless({
    html: `<p id="out"></p>`,
    css: "",
    js: `console.log(typeof fetch, typeof localStorage);`,
  });
  assert.equal(blockedGlobalsWeb.consoleEntries[0]?.text, "undefined undefined");

  const srcDoc = buildSandboxedSrcDoc({
    files: roundTripInput,
    runId: 7,
    token: "tok-1",
  });
  assert.ok(srcDoc.includes("default-src 'none'"));
  assert.ok(srcDoc.includes("code-entry-web-sandbox"));
  assert.ok(srcDoc.includes("h1 { color: #f97316; }"));

  pass("Motor Web isolado (sandbox, CSP, sanitização, loop guard, multiarquivo e limites)");
}

// Helper unificado para executar qualquer aula ou desafio
function evaluateItem(item, codeToRun, isReference) {
  const stdin = item.defaultStdin || "";
  const testCases = item.testCases || [];

  if (item.workbench === "code") {
    const lang = item.trackId;
    const res =
      lang === "logic"
        ? executeLogicCode(codeToRun, testCases)
        : lang === "js"
        ? executeJavaScriptCode(codeToRun, testCases)
        : lang === "python"
        ? executePythonCode(codeToRun, stdin, testCases)
        : executeCppCode(codeToRun, stdin, testCases);

    const ctx = {
      trackId: item.trackId,
      code: codeToRun,
      stdin,
      success: res.success,
      output: res.output,
      outputText: res.outputText,
      error: res.error,
      variables: res.variables,
      scope: res.scope,
      varTypes: res.varTypes,
      testResults: res.testResults,
    };
    const objDone = item.objectives.every(o => o.test(ctx));
    const testsDone = !res.testResults.length || res.testResults.every(t => t.passed);
    return { passed: objDone && testsDone, res, ctx };
  }

  if (item.workbench === "sql") {
    if (!codeToRun.trim() || !/select|create|insert/i.test(codeToRun)) {
      return { passed: false };
    }
    const res = executeSql({ datasetId: item.sqlDatasetId || "ecommerce", query: codeToRun });
    const ctx = {
      trackId: "database",
      code: codeToRun,
      stdin: "",
      success: res.success,
      output: res.messages || [],
      outputText: (res.messages || []).join("\n"),
      error: res.error,
      variables: [],
      scope: {},
      varTypes: {},
      testResults: [],
      sql: res,
    };
    return { passed: item.objectives.every(o => o.test(ctx)), res, ctx };
  }

  if (item.workbench === "linux") {
    if (!codeToRun.trim()) return { passed: false };
    const engine = new LinuxShellEngine();
    const parts = codeToRun.split("&&").map(s => s.trim()).filter(Boolean);
    const doneSet = new Set();
    let lastRes = null;
    for (const part of parts) {
      lastRes = engine.execute(part);
      const ctx = {
        trackId: "linux",
        code: part,
        stdin: "",
        success: lastRes.success,
        output: lastRes.lines.map(l => l.text),
        outputText: lastRes.outputText,
        variables: [],
        scope: { ...engine.env },
        varTypes: {},
        testResults: [],
        linux: lastRes.snapshot,
      };
      item.objectives.forEach(o => {
        if (o.test(ctx)) doneSet.add(o.id);
      });
    }
    return { passed: item.objectives.every(o => doneSet.has(o.id)) };
  }

  if (item.workbench === "networks") {
    if (!isReference) return { passed: false };
    const mode = item.networkMode || "osi";
    if (mode === "osi") {
      const ctx = {
        trackId: "networks",
        code: codeToRun,
        stdin: "",
        success: true,
        output: [],
        outputText: "",
        variables: [],
        scope: {},
        varTypes: {},
        testResults: [],
        network: { mode: "osi", osiScore: 100, osiCompleted: true },
      };
      return { passed: item.objectives.every(o => o.test(ctx)) };
    }
    if (mode === "subnet") {
      const info = calculateSubnet(codeToRun);
      const ctx = {
        trackId: "networks",
        code: codeToRun,
        stdin: "",
        success: true,
        output: [],
        outputText: "",
        variables: [],
        scope: {},
        varTypes: {},
        testResults: [],
        network: {
          mode: "subnet",
          subnetValidation: {
            ipCidr: codeToRun,
            networkAddress: info.networkAddress,
            broadcastAddress: info.broadcastAddress,
            firstHost: info.firstHost,
            lastHost: info.lastHost,
            usableHosts: info.usableHosts,
            subnetMask: info.subnetMask,
            isValidUserAttempt: true,
            checkedCount: 1,
          },
        },
      };
      return { passed: item.objectives.every(o => o.test(ctx)) };
    }
    if (mode === "topology") {
      const state = createDefaultTopologyState(item.networkPreset?.topologyPreset || "healthy");
      const cmds = [];
      const doneSet = new Set();
      for (const step of codeToRun.split("&&").map(s => s.trim())) {
        if (step.startsWith("enable-route:")) {
          const dest = step.slice("enable-route:".length);
          state.routes = state.routes.map(r => (r.destination === dest ? { ...r, enabled: true } : r));
          continue;
        }
        if (step.startsWith("allow-acl:")) {
          const id = step.slice("allow-acl:".length);
          state.aclRules = state.aclRules.map(a => (a.id === id ? { ...a, action: "ALLOW" } : a));
          continue;
        }
        cmds.push(step);
        const res = executeNetworkCommand(state, step);
        const ctx = {
          trackId: "networks",
          code: step,
          stdin: "",
          success: res.success,
          output: res.outputLines,
          outputText: res.outputLines.join("\n"),
          variables: [],
          scope: {},
          varTypes: {},
          testResults: [],
          network: {
            mode: "topology",
            topologyCommands: [...cmds],
            lastPingSuccess: res.delivered,
            lastPingTarget: res.targetIp,
            lastAclBlocked: Boolean(res.aclBlocked),
          },
        };
        item.objectives.forEach(o => {
          if (o.test(ctx)) doneSet.add(o.id);
        });
      }
      return { passed: item.objectives.every(o => doneSet.has(o.id)) };
    }
  }

  if (item.workbench === "web") {
    const files = parseWebFiles(codeToRun);
    const res = evaluateWebProjectHeadless(files, item.webInspection);
    const output = res.consoleEntries.map(entry =>
      entry.level === "error"
        ? `[erro] ${entry.text}`
        : entry.level === "warn"
        ? `[aviso] ${entry.text}`
        : entry.text
    );
    const ctx = {
      trackId: "web",
      code: codeToRun,
      stdin: "",
      success: !res.timedOut && res.runtimeErrors.length === 0,
      output,
      outputText: output.join("\n"),
      error: res.runtimeErrors[0],
      variables: [],
      scope: {},
      varTypes: {},
      testResults: [],
      web: res,
    };
    return {
      passed: !res.timedOut && item.objectives.every(o => o.test(ctx)),
      res: { ...res, error: res.runtimeErrors[0] },
      ctx,
    };
  }

  return { passed: false };
}

// 5. Valida todas as 66 Aulas em 8 Trilhas
assert.equal(TRACKS.length, 8, "Devem existir 8 trilhas");
assert.equal(ALL_LESSONS.length, 66, "Devem existir exatamente 66 aulas");
for (const lesson of ALL_LESSONS) {
  assert.equal(lesson.hints.length, 3, `Aula ${lesson.id} deve ter 3 níveis de dicas`);
  assert.ok(lesson.theoryBlocks.length >= 1, `Aula ${lesson.id} deve ter blocos de teoria`);
  assert.ok(lesson.examples.length >= 1, `Aula ${lesson.id} deve ter exemplos`);

  const starterCheck = evaluateItem(lesson, lesson.starterCode, false);
  assert.equal(
    starterCheck.passed,
    false,
    `FALHA PEDAGÓGICA: starterCode da aula ${lesson.id} (${lesson.title}) já passa os critérios sem edição!`
  );

  const solCheck = evaluateItem(lesson, lesson.referenceSolution, true);
  assert.equal(
    solCheck.passed,
    true,
    `Aula ${lesson.id} (${lesson.title}) falhou com referenceSolution: ${solCheck.res?.error || ""}`
  );
  pass(`Aula ${lesson.id} · ${lesson.title}`);
}

// 6. Valida todos os 24 Desafios
assert.equal(CHALLENGES.length, 24, "Devem existir exatamente 24 desafios");
for (const ch of CHALLENGES) {
  assert.equal(ch.hints.length, 3, `Desafio ${ch.id} deve ter 3 níveis de dicas`);
  const starterCheck = evaluateItem(ch, ch.starterCode, false);
  assert.equal(
    starterCheck.passed,
    false,
    `FALHA PEDAGÓGICA: starterCode do desafio ${ch.id} já passa sem resolução!`
  );

  const solCheck = evaluateItem(ch, ch.referenceSolution, true);
  assert.equal(
    solCheck.passed,
    true,
    `Desafio ${ch.id} (${ch.title}) falhou com referenceSolution: ${solCheck.res?.error || ""}`
  );
  pass(`Desafio ${ch.id} · ${ch.title}`);
}

// 7. Verifica estrutura das conquistas
assert.equal(ACHIEVEMENTS.length, 20, "Devem existir 20 conquistas");
pass("Conquistas (20 definições validadas)");

// 8. Verifica ícones oficiais salvos em public/icons/tech
for (const iconFile of ["cplusplus.svg", "javascript.svg", "python.svg", "web.svg", "linux.svg", "sqlite.svg", "postgresql.svg"]) {
  assert.ok(
    fs.existsSync(path.join(ROOT_DIR, "public", "icons", "tech", iconFile)),
    `Ícone oficial ausente: ${iconFile}`
  );
}
pass("Ícones oficiais Devicon presentes");

// 9. Valida Módulo Preparação (SAEP Redes + Colaboração + Revisão de erros + Cobertura técnica + SQLite v8)
{
  assert.equal(CURRENT_SCHEMA_VERSION, 8, "Schema SQLite deve estar na versão 8");
  assert.ok(PREPARATION_EXAMS.some(ex => ex.id === "saep"), "Exame SAEP deve estar registrado");
  assert.equal(SAEP_REDES_COURSE.parts.length, 5, "SAEP Redes deve ter 5 partes");
  assert.equal(SAEP_REDES_COURSE.blocks.length, 26, "SAEP Redes deve ter exatamente 26 blocos");

  let subjectCount = 0;
  let subtopicCount = 0;
  for (let i = 0; i < SAEP_REDES_COURSE.blocks.length; i++) {
    const blk = SAEP_REDES_COURSE.blocks[i];
    assert.equal(blk.number, i + 1, `Bloco na posição ${i} deve ter número ${i + 1}`);
    assert.ok(blk.subjects.length >= 1, `Bloco ${blk.code} deve ter assuntos`);
    subjectCount += blk.subjects.length;
    for (const subj of blk.subjects) {
      subtopicCount += subj.subtopics.length;
    }
  }
  assert.equal(subjectCount, 127, "SAEP Redes deve preservar os 127 assuntos");
  assert.equal(subtopicCount, 1059, "SAEP Redes deve preservar todos os 1059 subtópicos");

  const block09 = SAEP_REDES_COURSE.blocks.find(b => b.number === 9);
  const subj93 = block09?.subjects.find(s => s.code === "9.3");
  assert.equal(subj93?.portTable?.length, 21, "Bloco 9 (9.3) deve preservar tabela de 21 portas");

  const block22 = SAEP_REDES_COURSE.blocks.find(b => b.number === 22);
  assert.ok(
    block22 && !block22.title.toLowerCase().includes("eletricidade"),
    "Bloco 22 deve permanecer restrito a Hardware e manutenção"
  );

  const fullMatrixText = JSON.stringify(SAEP_REDES_COURSE).toLowerCase();
  assert.equal(
    /lei de ohm|eletricidade b[áa]sica|circuitos el[ée]tricos/i.test(fullMatrixText),
    false,
    "Matriz SAEP não pode incluir Lei de Ohm, eletricidade básica ou circuitos elétricos"
  );

  assert.equal(SAEP_REDES_COURSE.siacCompetencies.length, 11, "Devem existir 11 competências SIAC mapeadas");
  assert.equal(SAEP_REDES_COURSE.studyDimensions.length, 8, "Devem existir 8 dimensões de estudo");
  assert.equal(SAEP_REDES_COURSE.references.length, 6, "Devem existir 6 referências técnicas");

  // TSV & JSON round-trip helpers
  const tsvSample = "Porta SSH?\t22/TCP\tAcesso remoto seguro\nVLAN Trunk;\t802.1Q\tTagging";
  const parsedTsv = parseFlashcardsFromTsv(tsvSample);
  assert.equal(parsedTsv.length, 2, "Parser TSV/ponto-e-vírgula deve importar 2 cartões");
  const exportedTsv = exportFlashcardsToTsv(parsedTsv);
  assert.ok(exportedTsv.includes("Porta SSH?\t22/TCP"), "Exportação TSV deve manter Frente e Verso");

  assert.equal(validateQuestionItems([]), "Adicione ao menos 1 questão ao banco.");
  assert.equal(
    validateQuestionItems([
      {
        id: "q-ok",
        stem: "Qual protocolo opera na porta 53?",
        options: ["DNS", "HTTP"],
        correctIndex: 0,
        explanation: "DNS usa TCP/UDP 53.",
        difficulty: "Básico",
      },
    ]),
    null
  );

  // SQLite v7 CRUD, versionamento, sinalização, backup/restore e cálculo de cobertura
  const prepDb = new CodeEntryDatabase(new DatabaseSync(":memory:"));
  const blk1 = SAEP_REDES_COURSE.blocks[0];
  const blk1Entries = blk1.subjects.flatMap(s =>
    s.subtopics.map(st => ({ subtopicId: st.id, subjectId: s.id }))
  );
  prepDb.setPrepBlockBulkStatus({
    examId: "saep",
    courseId: "redes",
    blockId: blk1.id,
    entries: blk1Entries,
    status: "studied",
  });
  let boot = prepDb.getBootstrap();
  const blk1Prog = computeBlockProgress(blk1, boot.prepSubtopicProgress);
  assert.equal(blk1Prog.percent, 100, "Bloco 1 marcado em lote deve atingir 100%");
  const courseProg = computeCourseProgress(SAEP_REDES_COURSE, boot.prepSubtopicProgress);
  assert.equal(courseProg.completedBlocks, 1);
  assert.equal(courseProg.studiedSubtopics, getBlockSubtopicIds(blk1).length);
  const siacProg = computeSiacProgress(SAEP_REDES_COURSE, boot.prepSubtopicProgress);
  assert.ok(siacProg.length === 11);

  const savedRes = prepDb.upsertPrepMaterial({
    id: "deck-teste-1",
    kind: "flashcard-deck",
    title: "Portas Essenciais",
    description: "Revisão rápida Bloco 09",
    examId: "saep",
    courseId: "redes",
    blockId: block09.id,
    category: "Bloco 09",
    difficulty: "Básico",
    tags: ["tcp", "udp"],
    author: { id: "u1", name: "Carlo", role: "student" },
    origin: "user-authorial",
    visibility: "shared",
    license: "CC-BY-4.0",
    provenanceNote: "Autoral",
    rightsConfirmed: true,
    version: 1,
    versionHistory: [],
    moderationStatus: "clean",
    reports: [],
    verifiedByCurator: false,
    createdAt: "2026-11-24T00:00:00.000Z",
    updatedAt: "2026-11-24T00:00:00.000Z",
    payload: { kind: "flashcard-deck", cards: parsedTsv },
  });
  assert.equal(savedRes.material.version, 1);

  const bumpedRes = prepDb.upsertPrepMaterial({
    ...savedRes.material,
    title: "Portas Essenciais Revisado",
    _versionSummary: "Corrigida dica de SSH",
  });
  assert.equal(bumpedRes.material.version, 2, "Segunda gravação deve incrementar versão para v2");
  assert.equal(bumpedRes.material.versionHistory.length, 2);

  const bundleJson = exportMaterialBundle(bumpedRes.material);
  const reimported = parseImportedMaterialBundle(bundleJson, "Aluno");
  assert.equal(reimported.title, "Portas Essenciais Revisado");
  assert.equal(reimported.origin, "community-shared");

  const flaggedRes = prepDb.flagPrepMaterial("deck-teste-1", {
    reason: "incorrect-content",
    details: "Conferir UDP 67/68",
  });
  assert.equal(flaggedRes.material.moderationStatus, "reported");
  assert.equal(flaggedRes.material.reports.length, 1);

  prepDb.recordPrepAttempt({
    examId: "saep",
    courseId: "redes",
    blockId: block09.id,
    materialId: "deck-teste-1",
    kind: "flashcard",
    title: "Portas Essenciais Revisado",
    totalItems: 2,
    correctItems: 2,
    scorePercent: 100,
    durationSec: 25,
  });

  const backup = prepDb.exportBackup();
  assert.equal(backup.data.prepMaterials.length, 1);
  assert.equal(backup.data.prepAttempts.length, 1);

  prepDb.resetAll();
  boot = prepDb.getBootstrap();
  assert.equal(boot.prepMaterials.length, 0);
  assert.equal(Object.keys(boot.prepSubtopicProgress).length, 0);

  prepDb.restoreBackup(backup);
  boot = prepDb.getBootstrap();
  assert.equal(boot.prepMaterials.length, 1);
  assert.equal(boot.prepAttempts.length, 1);

  prepDb.deletePrepMaterial("deck-teste-1");
  assert.equal(prepDb.getBootstrap().prepMaterials.length, 0);

  // SQLite v7 -> v8 migração idempotente preservando materiais e tentativas
  const v7Raw = new DatabaseSync(":memory:");
  v7Raw.exec(`
    CREATE TABLE schema_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    INSERT INTO schema_meta (key, value) VALUES ('schema_version', '7');
    CREATE TABLE prep_materials (
      material_id TEXT PRIMARY KEY,
      exam_id TEXT NOT NULL,
      course_id TEXT NOT NULL,
      block_id TEXT,
      kind TEXT NOT NULL,
      visibility TEXT NOT NULL DEFAULT 'private',
      origin TEXT NOT NULL DEFAULT 'user-authorial',
      license TEXT NOT NULL DEFAULT 'CC-BY-4.0',
      version INTEGER NOT NULL DEFAULT 1,
      moderation_status TEXT NOT NULL DEFAULT 'clean',
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE prep_attempts (
      attempt_id TEXT PRIMARY KEY,
      exam_id TEXT NOT NULL,
      course_id TEXT NOT NULL,
      block_id TEXT,
      material_id TEXT,
      kind TEXT NOT NULL,
      title TEXT NOT NULL,
      total_items INTEGER NOT NULL DEFAULT 0,
      correct_items INTEGER NOT NULL DEFAULT 0,
      score_percent INTEGER NOT NULL DEFAULT 0,
      duration_sec INTEGER NOT NULL DEFAULT 0,
      breakdown_json TEXT,
      created_at TEXT NOT NULL
    );
    INSERT INTO prep_materials (material_id, exam_id, course_id, block_id, kind, visibility, origin, license, version, moderation_status, data_json, created_at, updated_at)
    VALUES ('v7-bank', 'saep', 'redes', '${block09.id}', 'question-bank', 'private', 'user-authorial', 'CC-BY-4.0', 1, 'clean', '{"id":"v7-bank","kind":"question-bank","title":"Banco v7"}', '2026-11-24T00:00:00Z', '2026-11-24T00:00:00Z');
    INSERT INTO prep_attempts (attempt_id, exam_id, course_id, block_id, material_id, kind, title, total_items, correct_items, score_percent, duration_sec, breakdown_json, created_at)
    VALUES ('att-v7-1', 'saep', 'redes', '${block09.id}', 'v7-bank', 'question', 'Prática v7', 4, 3, 75, 45, '{}', '2026-11-24T00:00:00Z');
  `);
  const migratedV8Db = new CodeEntryDatabase(v7Raw);
  assert.equal(migratedV8Db.getSchemaInfo().schemaVersion, 8, "Migração v7 -> v8 deve atualizar para v8");
  assert.equal(migratedV8Db.getSchemaInfo().previousVersion, 7);
  assert.equal(migratedV8Db.getSchemaInfo().migrated, true);
  assert.equal(migratedV8Db.getPrepMaterialsList().length, 1, "Migração v7 -> v8 deve preservar materiais");
  assert.equal(migratedV8Db.getPrepAttemptsList().length, 1, "Migração v7 -> v8 deve preservar tentativas");
  assert.equal(migratedV8Db.getPrepMistakesList().length, 0, "Migração v7 -> v8 deve criar prep_mistake_review vazia");
  migratedV8Db.close();

  // Revisão persistente de erros: ignora brancas, deduplica erros, não apaga no 1º acerto e só remove explicitamente
  prepDb.upsertPrepMaterial({
    id: "bank-mistake-src",
    kind: "question-bank",
    title: "Banco Fonte Revisão",
    description: "Teste de persistência",
    examId: "saep",
    courseId: "redes",
    blockId: block09.id,
    category: "Redes",
    difficulty: "Básico",
    tags: [],
    author: { id: "u1", name: "Carlo", role: "student" },
    origin: "user-authorial",
    visibility: "private",
    license: "CC-BY-4.0",
    provenanceNote: "Teste",
    rightsConfirmed: true,
    version: 1,
    versionHistory: [],
    moderationStatus: "clean",
    reports: [],
    verifiedByCurator: false,
    createdAt: "2026-11-24T00:00:00.000Z",
    updatedAt: "2026-11-24T00:00:00.000Z",
    payload: {
      kind: "question-bank",
      questions: [
        {
          id: "q-err-1",
          stem: "Qual porta padrão o SSH utiliza?",
          options: ["21", "22", "23", "25"],
          correctIndex: 1,
          explanation: "SSH utiliza TCP 22.",
          difficulty: "Básico",
        },
      ],
    },
  });

  const batchRes = prepDb.recordPrepMistakesBatch([
    {
      examId: "saep",
      courseId: "redes",
      materialId: "bank-mistake-src",
      materialTitle: "Banco Fonte Revisão",
      materialOrigin: "user-authorial",
      materialAuthorName: "Carlo",
      questionId: "q-err-1",
      stem: "Qual porta padrão o SSH utiliza?",
      options: ["21", "22", "23", "25"],
      correctIndex: 1,
      lastChosenIndex: 0,
      explanation: "SSH utiliza TCP 22.",
      difficulty: "Básico",
      blockId: block09.id,
      topicLabel: block09.title,
    },
    {
      examId: "saep",
      courseId: "redes",
      materialId: "bank-mistake-src",
      materialTitle: "Banco Fonte Revisão",
      materialOrigin: "user-authorial",
      materialAuthorName: "Carlo",
      questionId: "q-blank-ignore",
      stem: "Questão deixada em branco",
      options: ["A", "B"],
      correctIndex: 0,
      lastChosenIndex: -1,
      explanation: "Explicação",
      difficulty: "Básico",
      blockId: block09.id,
      topicLabel: block09.title,
    },
    {
      examId: "saep",
      courseId: "redes",
      materialId: "bank-mistake-src",
      materialTitle: "Banco Fonte Revisão",
      materialOrigin: "user-authorial",
      materialAuthorName: "Carlo",
      questionId: "q-right-ignore",
      stem: "Questão respondida corretamente",
      options: ["A", "B"],
      correctIndex: 0,
      lastChosenIndex: 0,
      explanation: "Explicação",
      difficulty: "Básico",
      blockId: block09.id,
      topicLabel: block09.title,
    },
  ]);
  assert.equal(batchRes.prepMistakes.length, 1, "Somente questões respondidas erradas entram na Revisão de erros");

  // Reincidência no mesmo erro deve incrementar wrongCount sem duplicar
  const repeatRes = prepDb.recordPrepMistakesBatch([
    {
      examId: "saep",
      courseId: "redes",
      materialId: "bank-mistake-src",
      materialTitle: "Banco Fonte Revisão",
      materialOrigin: "user-authorial",
      materialAuthorName: "Carlo",
      questionId: "q-err-1",
      stem: "Qual porta padrão o SSH utiliza?",
      options: ["21", "22", "23", "25"],
      correctIndex: 1,
      lastChosenIndex: 2,
      explanation: "SSH utiliza TCP 22.",
      difficulty: "Básico",
      blockId: block09.id,
      topicLabel: block09.title,
    },
  ]);
  assert.equal(repeatRes.prepMistakes.length, 1);
  assert.equal(repeatRes.prepMistakes[0].wrongCount, 2, "Erro repetido deve incrementar wrongCount");

  // Acerto na revisão incrementa reviewCorrectCount e NÃO remove o item automaticamente
  const reviewRight = prepDb.recordPrepMistakeReviewResult({
    mistakeId: repeatRes.prepMistakes[0].id,
    chosenIndex: 1,
    isCorrect: true,
  });
  assert.equal(reviewRight.mistake?.reviewCorrectCount, 1);
  assert.equal(reviewRight.mistake?.lastOutcome, "correct");
  assert.equal(reviewRight.prepMistakes.length, 1, "1º acerto na revisão NÃO deve excluir o item");

  // Novo erro na revisão volta a incrementar wrongCount
  const reviewWrongAgain = prepDb.recordPrepMistakeReviewResult({
    mistakeId: repeatRes.prepMistakes[0].id,
    chosenIndex: 3,
    isCorrect: false,
  });
  assert.equal(reviewWrongAgain.mistake?.wrongCount, 3);
  assert.equal(reviewWrongAgain.mistake?.lastOutcome, "wrong");

  // Backup/restore e remoção explícita preservando o banco original
  const backupWithMistakes = prepDb.exportBackup();
  assert.equal(backupWithMistakes.data.prepMistakes.length, 1);
  const removedRes = prepDb.removePrepMistake(repeatRes.prepMistakes[0].id);
  assert.equal(removedRes.removed, true);
  assert.equal(prepDb.getPrepMistakesList().length, 0);
  assert.equal(
    prepDb.getPrepMaterialsList().some(m => m.id === "bank-mistake-src"),
    true,
    "Remover da revisão deve preservar o banco original na biblioteca"
  );
  prepDb.restoreBackup(backupWithMistakes);
  assert.equal(prepDb.getPrepMistakesList().length, 1, "Restore deve restaurar prepMistakes");
  prepDb.resetAll();
  assert.equal(prepDb.getPrepMistakesList().length, 0, "Reset total deve limpar prepMistakes");

  // Cobertura técnica / Desempenho: nunca 0% antes de questões; separação de sem-vínculo; review separado
  const emptyCoverage = computeTechnicalCoverage(SAEP_REDES_COURSE, [], {}, []);
  assert.equal(emptyCoverage.overallAccuracyPercent, null, "Sem questões respondidas deve retornar null");
  assert.equal(emptyCoverage.practiceSessionsCount, 0);

  const ctx09 = resolveCurriculumContext(SAEP_REDES_COURSE, { blockId: block09.id });
  assert.equal(ctx09.topicLabel.includes("Bloco 09"), false, "Rótulo visível não deve exibir código de bloco");
  assert.ok(ctx09.competencyIds.length >= 1, "Bloco 09 deve mapear competências SIAC");

  const covDb = new CodeEntryDatabase(new DatabaseSync(":memory:"));
  covDb.recordPrepAttempt({
    examId: "saep",
    courseId: "redes",
    blockId: block09.id,
    materialId: "bank-1",
    kind: "simulado",
    title: "Simulado Misturado",
    totalItems: 5,
    correctItems: 3,
    answeredItems: 4,
    blankItems: 1,
    unclassifiedTotal: 2,
    unclassifiedCorrect: 1,
    scorePercent: 60,
    durationSec: 120,
    breakdownByBlock: {
      [block09.id]: { total: 2, correct: 2 },
    },
  });
  covDb.recordPrepAttempt({
    examId: "saep",
    courseId: "redes",
    kind: "review",
    title: "Sessão de Revisão",
    totalItems: 1,
    correctItems: 1,
    answeredItems: 1,
    blankItems: 0,
    unclassifiedTotal: 1,
    unclassifiedCorrect: 1,
    scorePercent: 100,
    durationSec: 20,
  });
  covDb.recordPrepAttempt({
    examId: "saep",
    courseId: "redes",
    blockId: block09.id,
    kind: "flashcard",
    title: "Baralho",
    totalItems: 4,
    correctItems: 4,
    scorePercent: 100,
    durationSec: 30,
  });
  const covSummary = computeTechnicalCoverage(SAEP_REDES_COURSE, covDb.getPrepAttemptsList(), {}, []);
  assert.equal(covSummary.practiceSessionsCount, 1, "Flashcards e review não contam como simulado/prática principal");
  assert.equal(covSummary.reviewSessionsCount, 1);
  assert.equal(covSummary.flashcardSessionsCount, 1);
  assert.equal(covSummary.totalAnswered, 4, "Brancas e review não devem inflar denominador principal");
  assert.equal(covSummary.totalCorrect, 3);
  assert.equal(covSummary.overallAccuracyPercent, 75, "Aproveitamento deve considerar respondidas (3/4 = 75%)");
  assert.equal(covSummary.unclassifiedAnswered, 2, "Questões sem bloco válido ficam como sem classificação");
  assert.equal(covSummary.unclassifiedCorrect, 1);
  assert.notEqual(
    covSummary.focusCompetency?.accuracyPercent,
    100,
    "Cobertura não deve recomendar reforço em competência com 100% quando existem áreas sem questões"
  );
  covDb.close();

  // Contagem regressiva local da data da prova (dias de calendário, sem contagem negativa)
  const refNow = new Date(2026, 10, 27, 23, 30, 0); // 27/11/2026 23:30 local
  assert.equal(computeExamCountdown("", refNow).status, "unset");
  assert.equal(computeExamCountdown("2026-02-30", refNow).status, "unset");
  const cToday = computeExamCountdown("2026-11-27", refNow);
  assert.equal(cToday.status, "today");
  const cOne = computeExamCountdown("2026-11-28", refNow);
  assert.equal(cOne.status, "upcoming");
  if (cOne.status === "upcoming") {
    assert.equal(cOne.daysRemaining, 1);
    assert.equal(cOne.label, "Falta 1 dia");
  }
  const cFuture = computeExamCountdown("2027-01-08", refNow);
  assert.equal(cFuture.status, "upcoming");
  if (cFuture.status === "upcoming") {
    assert.equal(cFuture.daysRemaining, 42);
    assert.equal(cFuture.label, "Faltam 42 dias");
  }
  const cPast = computeExamCountdown("2026-11-20", refNow);
  assert.equal(cPast.status, "past");
  assert.equal(cPast.label.includes("-"), false, "Data passada não pode exibir contagem negativa");
  assert.equal(getExamDateWorkspaceKey("saep", "redes"), "prep-exam-date:saep:redes");

  // Valida restauração completa do perfil estático de teste no SQLite v8
  const demoBackup = buildTestProfileBackup();
  const demoDb = new CodeEntryDatabase(new DatabaseSync(":memory:"));
  const demoBoot = demoDb.restoreBackup(demoBackup);
  assert.equal(demoBoot.settings.displayName, "Marina (Teste)");
  assert.ok(Object.keys(demoBoot.lessonProgress).length >= 10, "Perfil de teste deve popular aulas");
  assert.ok(demoBoot.prepMaterials.length >= 3, "Perfil de teste deve popular materiais");
  assert.ok(demoBoot.prepAttempts.length >= 3, "Perfil de teste deve popular tentativas");
  assert.equal(demoBoot.prepMistakes.length, 3, "Perfil de teste deve popular 3 itens no Caderno de erros");
  assert.equal(
    computeExamCountdown(demoBoot.workspaces[getExamDateWorkspaceKey("saep", "redes")]?.examDate).status,
    "upcoming",
    "Perfil de teste deve conter data futura ativa da prova"
  );
  demoDb.close();

  pass("Módulo Preparação (SAEP 26 blocos, 1059 subtópicos, 21 portas, Revisão de erros, Cobertura técnica e SQLite v8)");

  // 10. Valida Pacotes Portáteis Offline (.ceprep.json v2 + v1 legado) e Pacote Exemplo SAEP
  const samplePackPath = path.join(ROOT_DIR, "tests", "fixtures", SAMPLE_SAEP_PACK_FILENAME);
  assert.ok(fs.existsSync(samplePackPath), "Pacote exemplo SAEP deve existir em tests/fixtures/");
  const sampleRaw = fs.readFileSync(samplePackPath, "utf8");
  assert.equal(
    /lei de ohm|eletricidade b[áa]sica|circuitos el[ée]tricos/i.test(sampleRaw),
    false,
    "Pacote exemplo SAEP não pode incluir eletricidade básica, Lei de Ohm ou circuitos"
  );

  const parsedSample = parsePrepPackJson(sampleRaw, "Estudante Teste");
  assert.equal(parsedSample.materials.length, 5, "Pacote exemplo SAEP deve conter 5 materiais");
  assert.equal(parsedSample.isOfficialMaterial, false);

  // Verifica vínculo exato com blocos/assuntos/subtópicos reais da matriz SAEP
  for (const mat of parsedSample.materials) {
    assert.equal(mat.visibility, "private");
    assert.equal(mat.verifiedByCurator, false);
    assert.notEqual(mat.origin, "code-entry");
    if (mat.blockId) {
      const blk = SAEP_REDES_COURSE.blocks.find(b => b.id === mat.blockId);
      assert.ok(blk, `Bloco referenciado no pacote exemplo deve existir: ${mat.blockId}`);
      if (mat.subjectId) {
        const subj = blk.subjects.find(s => s.id === mat.subjectId);
        assert.ok(subj, `Assunto referenciado deve existir: ${mat.subjectId}`);
      }
    }
  }

  // Rejeição de arquivos inválidos
  assert.throws(() => parsePrepPackJson("{json_quebrado", "Aluno"), /sintaxe inválida/i);
  assert.throws(() => parsePrepPackJson(JSON.stringify({ format: "desconhecido" }), "Aluno"), /não reconhecido/i);
  assert.throws(
    () =>
      parsePrepPackJson(
        JSON.stringify({ format: "code-entry-prep-pack", schemaVersion: 99, title: "Futuro", materials: [{}] }),
        "Aluno"
      ),
    /Versão de pacote incompatível/i
  );
  assert.throws(
    () =>
      parsePrepPackJson(
        JSON.stringify({
          format: "code-entry-prep-pack",
          schemaVersion: 2,
          title: "Bloco inválido",
          author: { id: "a1", name: "Autor", role: "student" },
          license: "CC-BY-4.0",
          provenanceNote: "Teste",
          materials: [
            {
              id: "bad-blk",
              kind: "summary",
              title: "Resumo inválido",
              examId: "saep",
              courseId: "redes",
              blockId: "saep-redes-b99",
              payload: { kind: "summary", summary: { markdown: "Texto", keyTakeaways: [] } },
            },
          ],
        }),
        "Aluno"
      ),
    /Bloco curricular desconhecido/i
  );

  // Compatibilidade com pacote legado v1
  const legacyV1Json = JSON.stringify({
    format: "code-entry-prep-material",
    schemaVersion: 1,
    material: {
      id: "v1-sum",
      kind: "summary",
      title: "Resumo Legado v1",
      examId: "saep",
      courseId: "redes",
      blockId: "saep-redes-b01",
      origin: "code-entry",
      visibility: "public",
      verifiedByCurator: true,
      payload: { kind: "summary", summary: { markdown: "Conteúdo legado", keyTakeaways: ["Item"] } },
    },
  });
  const parsedV1 = parsePrepPackJson(legacyV1Json, "Aluno");
  assert.equal(parsedV1.sourceFormatVersion, 1);
  assert.equal(parsedV1.materials[0].visibility, "private");
  assert.equal(parsedV1.materials[0].verifiedByCurator, false);
  assert.equal(parsedV1.materials[0].origin, "community-shared", "Não deve forjar origin code-entry");

  // Ciclo completo offline: análise -> 1ª importação -> repetida (skip) -> duplicar -> atualizar -> rollback
  const packDb = new CodeEntryDatabase(new DatabaseSync(":memory:"));
  let existingMats = packDb.getPrepMaterialsList();
  let analysis = analyzePrepPackImport(parsedSample, existingMats);
  assert.equal(analysis.counts.newCount, 5);
  assert.equal(analysis.counts.identicalCount, 0);

  let plan = buildPrepPackImportPlan(analysis, existingMats, "skip");
  assert.equal(plan.toUpsert.length, 5);
  packDb.importPrepMaterialsBatch(plan.toUpsert);
  existingMats = packDb.getPrepMaterialsList();
  assert.equal(existingMats.length, 5);

  // Importação repetida idêntica com estratégia skip
  const parsedAgain = parsePrepPackJson(sampleRaw, "Estudante Teste");
  analysis = analyzePrepPackImport(parsedAgain, existingMats);
  assert.equal(analysis.counts.identicalCount, 5);
  assert.equal(analysis.counts.newCount, 0);
  plan = buildPrepPackImportPlan(analysis, existingMats, "skip");
  assert.equal(plan.toUpsert.length, 0);
  assert.equal(plan.result.skippedCount, 5);

  // Estratégia duplicate: cria cópias com IDs remapeados inclusive na coleção e simulado
  plan = buildPrepPackImportPlan(analysis, existingMats, "duplicate");
  assert.equal(plan.result.createdCount, 5);
  packDb.importPrepMaterialsBatch(plan.toUpsert);
  existingMats = packDb.getPrepMaterialsList();
  assert.equal(existingMats.length, 10);
  const dupCol = existingMats.find(m => m.id.includes("pack-saep-col-01-copia"));
  assert.ok(dupCol && dupCol.payload.kind === "collection");
  assert.ok(
    dupCol.payload.collection.itemIds.every(refId => refId.includes("-copia")),
    "Referências internas da coleção duplicada devem apontar para os IDs duplicados"
  );

  // Rollback transacional em falha no meio do lote
  assert.throws(() => {
    packDb.importPrepMaterialsBatch([
      {
        ...existingMats[0],
        id: "should-rollback-on-error",
        title: "Não deve persistir",
      },
      { id: "" },
    ]);
  }, /Material inválido/);
  assert.equal(
    packDb.getPrepMaterialsList().length,
    10,
    "Erro em um item do lote deve reverter toda a transação SQLite"
  );

  // Exportação v2 e reimportação (atualização com mudança de conteúdo)
  const modifiedSampleObj = JSON.parse(sampleRaw);
  modifiedSampleObj.materials[0].payload.cards.push({
    id: "saep-fc-extra",
    front: "Porta HTTPS?",
    back: "443/TCP",
  });
  const parsedModified = parsePrepPackJson(JSON.stringify(modifiedSampleObj), "Estudante Teste");
  const modAnalysis = analyzePrepPackImport(parsedModified, existingMats);
  assert.equal(modAnalysis.counts.updatedCount, 1);
  assert.equal(modAnalysis.counts.identicalCount, 4);
  const updatePlan = buildPrepPackImportPlan(modAnalysis, existingMats, "update");
  assert.equal(updatePlan.result.updatedCount, 1);
  packDb.importPrepMaterialsBatch(updatePlan.toUpsert);
  const updatedDeck = packDb.getPrepMaterialsList().find(m => m.id === "pack-saep-fc-01");
  assert.equal(updatedDeck?.version, 2, "Update via arquivo deve incrementar versão local para v2");

  const reExportedPack = exportPrepPack(existingMats.slice(0, 5), {
    title: "Reexportação Teste",
  });
  const reparsedExport = parsePrepPackJson(reExportedPack, "Estudante");
  assert.equal(reparsedExport.materials.length, 5);
  assert.ok(
    computeMaterialFingerprint(reparsedExport.materials[0]).length >= 8,
    "Fingerprint determinístico deve ser gerado"
  );

  pass("Pacotes portáteis offline (.ceprep.json v2/v1, exemplo SAEP, duplicatas, rollback e round-trip)");
}

console.log(`\nResumo Code Entry: ${passed} verificações executadas com sucesso (8 trilhas, 66 aulas, 24 desafios, 20 conquistas, Módulo Preparação SAEP e infraestrutura).`);
