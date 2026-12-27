import test from 'node:test';
import assert from 'node:assert/strict';
import { THEMATIC_CATEGORIES } from '../data/categories';
import { createInitialDatabase } from '../storage/migrations';
import {
  buildCategoryLearningPath,
  buildDailyRefreshSection,
  buildFullCoursePath,
  buildHomeLearningPath,
  chunkItemsIntoSteps,
  filterActivePathSections,
  generateListeningLessonQuestions,
  generateNodeMiniLessonQuestions,
  getNextNodeInCourse,
  getVerticalPathStepLayout,
  getWindingOffset,
  groupUnitNodesIntoOrbitRows,
} from './learningPath';

test('chunkItemsIntoSteps creates bite-sized steps with no tiny orphans', () => {
  const arr = Array.from({ length: 14 }, (_, i) => i + 1);
  const chunks = chunkItemsIntoSteps(arr, 6);
  assert.deepEqual(
    chunks.map((c) => c.length),
    [6, 8]
  );
  assert.deepEqual(chunks.flat(), arr);
});

test('getWindingOffset stays bounded in [-1.5, 1.5] and cycles smoothly', () => {
  for (let i = 0; i < 24; i += 1) {
    const offset = getWindingOffset(i);
    assert.ok(offset >= -1.5 && offset <= 1.5);
  }
  assert.equal(getWindingOffset(0), 0);
  assert.ok(getWindingOffset(2) > 0);
  assert.ok(getWindingOffset(6) < 0);
});

test('buildCategoryLearningPath partitions Cocina words without duplicates across vocab nodes', () => {
  const db = createInitialDatabase();
  const cocina = THEMATIC_CATEGORIES.find((c) => c.id === 'cocina')!;
  const unit = buildCategoryLearningPath(cocina, db, 6);

  assert.ok(unit.nodes.length >= 6);
  const vocabNodes = unit.nodes.filter((n) => n.kind === 'vocab' || n.kind === 'practice');
  const seen = new Set<string>();
  for (const node of vocabNodes) {
    assert.ok(node.previewWords && node.previewWords.length > 0);
    for (const id of node.itemIds) {
      assert.equal(seen.has(id), false, `Duplicate word id across nodes: ${id}`);
      seen.add(id);
    }
  }
  const totalWords = cocina.subsections.reduce((acc, s) => acc + s.items.length, 0);
  assert.equal(seen.size, totalWords);

  const activeNodes = unit.nodes.filter((n) => n.status === 'active');
  assert.equal(activeNodes.length, 1);
  assert.equal(activeNodes[0].id, unit.nodes[0].id);
});

test('buildCategoryLearningPath marks completed step and advances active pointer', () => {
  const db = createInitialDatabase();
  const cocina = THEMATIC_CATEGORIES.find((c) => c.id === 'cocina')!;
  const firstUnit = buildCategoryLearningPath(cocina, db, 6);
  const firstNode = firstUnit.nodes[0];

  for (const wordId of firstNode.itemIds) {
    db.wordProgress[wordId] = {
      wordId,
      categoryId: 'cocina',
      subsection: 'A',
      seen: true,
      studied: true,
      correctCount: 3,
      incorrectCount: 0,
      partialCount: 0,
      correctStreak: 3,
      mastered: true,
      lastReviewedAt: new Date().toISOString(),
      nextReviewAt: new Date().toISOString(),
    };
  }

  const nextUnit = buildCategoryLearningPath(cocina, db, 6);
  assert.equal(nextUnit.nodes[0].status, 'completed');
  assert.equal(nextUnit.nodes[1].status, 'active');
  assert.equal(nextUnit.completedNodes, 1);
});

test('buildFullCoursePath covers every category across 5 CEFR sections with exactly one active node', () => {
  const db = createInitialDatabase();
  const sections = buildFullCoursePath(db);
  assert.equal(sections.length, 5);

  const allUnits = sections.flatMap((s) => s.units);
  assert.equal(allUnits.length, THEMATIC_CATEGORIES.length + 2);

  const unitIds = new Set(allUnits.map((u) => u.id));
  for (const cat of THEMATIC_CATEGORIES) {
    assert.ok(unitIds.has(cat.id), `Missing category in full course: ${cat.id}`);
  }

  const allNodes = allUnits.flatMap((u) => u.nodes);
  assert.ok(allNodes.length >= 100, `Expected extensive course path, got ${allNodes.length} nodes`);
  const activeNodes = allNodes.filter((n) => n.status === 'active');
  assert.equal(activeNodes.length, 1);
  assert.equal(activeNodes[0].id, allNodes[0].id);

  const kinds = new Set(allNodes.map((n) => n.kind));
  assert.ok(kinds.has('vocab'));
  assert.ok(kinds.has('rules'));
  assert.ok(kinds.has('verbs'));
  assert.ok(kinds.has('sentences'));
  assert.ok(kinds.has('checkpoint'));
});

test('groupUnitNodesIntoOrbitRows wraps middle nodes around a centered companion mascot', () => {
  const db = createInitialDatabase();
  const cocina = THEMATIC_CATEGORIES.find((c) => c.id === 'cocina')!;
  const unit = buildCategoryLearningPath(cocina, db, 6);
  const rows = groupUnitNodesIntoOrbitRows(unit.nodes.slice(0, 6), 'reading');

  assert.equal(rows[0].type, 'center');
  assert.equal(rows[1].type, 'pair');
  assert.equal(rows[2].type, 'companion');
  assert.equal(rows[3].type, 'pair');
  assert.equal(rows[4].type, 'center');

  // Every original node appears exactly once in the orbit rows
  const renderedIds: string[] = [];
  for (const row of rows) {
    if (row.type === 'center') renderedIds.push(row.node.id);
    if (row.type === 'pair') {
      renderedIds.push(row.left.id);
      if (row.right) renderedIds.push(row.right.id);
    }
  }
  assert.deepEqual(
    renderedIds,
    unit.nodes.slice(0, 6).map((n) => n.id)
  );
});

test('getNextNodeInCourse returns the immediate next node across unit boundaries', () => {
  const db = createInitialDatabase();
  const sections = buildFullCoursePath(db);
  const unit1 = sections[0].units[0];
  const unit2 = sections[0].units[1];

  const afterFirst = getNextNodeInCourse(sections, unit1.nodes[0].id);
  assert.equal(afterFirst?.id, unit1.nodes[1].id);

  const afterUnit1Last = getNextNodeInCourse(sections, unit1.nodes[unit1.nodes.length - 1].id);
  assert.equal(afterUnit1Last?.id, unit2.nodes[0].id);
});

test('buildHomeLearningPath interleaves vocab, rules, sentences, verbs and checkpoint', () => {
  const db = createInitialDatabase();
  const home = buildHomeLearningPath(db);
  const kinds = new Set(home.nodes.map((n) => n.kind));

  assert.ok(kinds.has('vocab'));
  assert.ok(kinds.has('rules'));
  assert.ok(kinds.has('sentences'));
  assert.ok(kinds.has('verbs'));
  assert.ok(kinds.has('checkpoint'));
  assert.equal(home.nodes.filter((n) => n.status === 'active').length, 1);
});

test('generateNodeMiniLessonQuestions builds deeper 12-18 item spiral lesson with speaking', () => {
  const db = createInitialDatabase();
  const cocina = THEMATIC_CATEGORIES.find((c) => c.id === 'cocina')!;
  const unit = buildCategoryLearningPath(cocina, db, 6);
  const firstNode = unit.nodes[0];

  const mini = generateNodeMiniLessonQuestions({ node: firstNode, db, seed: 42 });
  assert.ok(
    mini.questions.length >= 12 && mini.questions.length <= 18,
    `Expected deeper lesson (12-18 items), got ${mini.questions.length}`
  );
  assert.ok(
    mini.questions.some((q) => q.modality === 'K_speaking'),
    'Expected at least one inline K_speaking pronunciation exercise in normal lessons'
  );
  for (const q of mini.questions) {
    if (q.options) {
      assert.equal(new Set(q.options).size, q.options.length, 'Options must be unique');
    }
  }
});

test('buildFullCoursePath interleaves story, listening, and match_madness activities', () => {
  const db = createInitialDatabase();
  const sections = buildFullCoursePath(db);
  const allNodes = sections.flatMap((s) => s.units.flatMap((u) => u.nodes));
  const kinds = new Set(allNodes.map((n) => n.kind));

  assert.ok(kinds.has('story'), 'Expected story nodes in full course path');
  assert.ok(kinds.has('listening'), 'Expected listening nodes in full course path');
  assert.ok(kinds.has('match_madness'), 'Expected match_madness nodes in full course path');
});

test('buildDailyRefreshSection builds 6 rotating nodes and shifts content across dates', () => {
  const db = createInitialDatabase();
  const day1 = buildDailyRefreshSection(db, { dateKey: '2026-12-22' });
  const day2 = buildDailyRefreshSection(db, { dateKey: '2026-12-25' });

  assert.equal(day1.isDailyRefresh, true);
  assert.equal(day1.units.length, 1);
  assert.equal(day1.units[0].nodes.length, 6);
  const kinds = new Set(day1.units[0].nodes.map((n) => n.kind));
  assert.ok(kinds.has('listening'));
  assert.ok(kinds.has('story'));
  assert.ok(kinds.has('match_madness'));
  assert.ok(kinds.has('checkpoint'));
  assert.notEqual(
    day1.units[0].nodes.map((n) => n.launch.title).join('|'),
    day2.units[0].nodes.map((n) => n.launch.title).join('|'),
    'Expected Daily Refresh picks to rotate on different calendar dates'
  );
});

test('filterActivePathSections hides completed units by default and promotes Daily Refresh when all done', () => {
  const db = createInitialDatabase();
  const cocina = THEMATIC_CATEGORIES.find((c) => c.id === 'cocina')!;
  // Master every word in Cocina to mark Unit 1 completed
  for (const w of cocina.subsections.flatMap((s) => s.items)) {
    db.wordProgress[w.id] = {
      wordId: w.id,
      categoryId: cocina.id,
      subsection: w.subsection,
      seen: true,
      studied: true,
      correctCount: 3,
      incorrectCount: 0,
      partialCount: 0,
      correctStreak: 3,
      mastered: true,
      lastReviewedAt: new Date().toISOString(),
      nextReviewAt: new Date().toISOString(),
    };
  }

  const course = buildFullCoursePath(db);
  const refresh = buildDailyRefreshSection(db, { dateKey: '2026-12-22' });

  const hidden = filterActivePathSections(course, refresh, false);
  assert.equal(hidden.completedUnits.length, 1);
  assert.equal(hidden.completedUnits[0].id, 'cocina');
  assert.equal(hidden.allCourseUnitsCompleted, false);
  const visibleIds = hidden.visibleSections.flatMap((s) => s.units.map((u) => u.id));
  assert.equal(visibleIds.includes('cocina'), false);
  assert.equal(visibleIds[visibleIds.length - 1], 'daily-refresh');

  const activeNodes = hidden.visibleSections
    .filter((s) => !s.isDailyRefresh)
    .flatMap((s) => s.units.flatMap((u) => u.nodes))
    .filter((n) => n.status === 'active');
  assert.equal(activeNodes.length, 1);

  const shown = filterActivePathSections(course, refresh, true);
  const shownIds = shown.visibleSections.flatMap((s) => s.units.map((u) => u.id));
  assert.equal(shownIds.includes('cocina'), true);

  // Mark EVERY category 100% mastered -> Daily Refresh should be promoted to #1
  for (const cat of THEMATIC_CATEGORIES) {
    for (const w of cat.subsections.flatMap((s) => s.items)) {
      db.wordProgress[w.id] = {
        wordId: w.id,
        categoryId: cat.id,
        subsection: w.subsection,
        seen: true,
        studied: true,
        correctCount: 3,
        incorrectCount: 0,
        partialCount: 0,
        correctStreak: 3,
        mastered: true,
        lastReviewedAt: new Date().toISOString(),
        nextReviewAt: new Date().toISOString(),
      };
    }
  }
  // Mark C1 mastery grammar topics done too
  for (const gid of ['subjuntivo_futuro', 'infinitivo_pessoal', 'crase_uso', 'conectores_argumentativos', 'clivagem_enfase', 'registros_formal_coloquial']) {
    if (!db.completedGrammarIds.includes(gid)) db.completedGrammarIds.push(gid);
  }
  const doneCourse = buildFullCoursePath(db);
  const allDone = filterActivePathSections(doneCourse, refresh, false);
  assert.equal(allDone.completedUnits.length >= THEMATIC_CATEGORIES.length, true);
  assert.ok(allDone.visibleSections.some((s) => s.id === 'sec-refresh'));
});

test('generateListeningLessonQuestions produces audio-first G_audio items with unique options', () => {
  const db = createInitialDatabase();
  const res = generateListeningLessonQuestions({ categoryId: 'cocina', db, seed: 7 });
  assert.ok(res.questions.length >= 4);
  for (const q of res.questions) {
    assert.equal(q.modality, 'G_audio');
    if (q.options) {
      assert.equal(new Set(q.options).size, q.options.length);
    }
  }
});

test('getVerticalPathStepLayout keeps curve bounded and labels opposite curve', () => {
  for (let i = 0; i < 16; i += 1) {
    const layout = getVerticalPathStepLayout(i, 72);
    assert.ok(layout.normalizedX >= -1 && layout.normalizedX <= 1);
    assert.ok(layout.offsetX >= -72 && layout.offsetX <= 72);
    if (layout.normalizedX > 0.15) {
      assert.equal(layout.labelSide, 'left');
    } else {
      assert.equal(layout.labelSide, 'right');
    }
  }
  const db = createInitialDatabase();
  const sections = buildFullCoursePath(db);
  assert.match(sections[0].units[0].guideTip ?? '', /Sudeste/i);
  assert.match(sections[0].units[0].guideTip ?? '', /Sujeto \+ verbo/i);
});

