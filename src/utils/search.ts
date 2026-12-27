import { ALL_VOCAB_ITEMS, THEMATIC_CATEGORIES } from '../data/categories';
import { EVERYDAY_EXPRESSIONS } from '../data/expressions';
import { GRAMMAR_TOPICS } from '../data/grammar';
import { COMPARISON_RULES } from '../data/rules';
import { VERBS_DATA } from '../data/verbs';
import { GlobalSearchResult } from '../types/learning';

export function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function searchPlatformContent(query: string, limit = 24): GlobalSearchResult[] {
  const clean = normalizeSearchText(query);
  if (!clean) return [];

  const categoryNameById = new Map(THEMATIC_CATEGORIES.map((c) => [c.id, c.name]));
  const results: { score: number; item: GlobalSearchResult }[] = [];

  // 1. Vocabulary items (ES & PT)
  for (const word of ALL_VOCAB_ITEMS) {
    const ptNorm = normalizeSearchText(word.pt);
    const esNorm = normalizeSearchText(word.es);
    const exampleNorm = normalizeSearchText(`${word.examplePt} ${word.exampleEs}`);
    const catName = categoryNameById.get(word.categoryId) ?? word.categoryId;

    let score = 0;
    if (ptNorm === clean || esNorm === clean) score = 100;
    else if (ptNorm.startsWith(clean) || esNorm.startsWith(clean)) score = 85;
    else if (ptNorm.includes(clean) || esNorm.includes(clean)) score = 70;
    else if (exampleNorm.includes(clean)) score = 40;

    if (score > 0) {
      const genderMeta = word.gender !== 'N/A' ? ` · ${word.gender}` : '';
      const articleMeta = word.article ? ` · art. "${word.article}"` : '';
      const pluralMeta = word.plural ? ` · pl. ${word.plural}` : '';
      results.push({
        score,
        item: {
          id: `vocab_${word.id}`,
          type: 'vocabulario',
          title: word.pt,
          subtitle: word.es,
          meta: `${catName} · ${word.partOfSpeech}${genderMeta}${articleMeta}${pluralMeta}`,
          section: 'categorias',
          categoryId: word.categoryId,
          vocabItem: word,
        },
      });
    }
  }

  // 2. Verbs & conjugated forms
  for (const verb of VERBS_DATA) {
    const infNorm = normalizeSearchText(verb.infinitive);
    const esNorm = normalizeSearchText(verb.es);
    const allForms = [
      ...verb.conjugations.presente,
      ...verb.conjugations.preteritoPerfeito,
      ...verb.conjugations.preteritoImperfeito,
      ...verb.conjugations.futuro,
    ]
      .map((r) => normalizeSearchText(r.form))
      .join(' ');

    let score = 0;
    if (infNorm === clean || esNorm === clean) score = 98;
    else if (infNorm.startsWith(clean) || esNorm.startsWith(clean)) score = 82;
    else if (infNorm.includes(clean) || esNorm.includes(clean)) score = 68;
    else if (allForms.includes(clean)) score = 55;

    if (score > 0) {
      results.push({
        score,
        item: {
          id: `verb_${verb.id}`,
          type: 'verbo',
          title: verb.infinitive,
          subtitle: verb.es,
          meta: `Verbo ${verb.group} · ${verb.regularity}`,
          section: 'verbos',
          verbId: verb.id,
        },
      });
    }
  }

  // 3. Comparison rules & contractions
  for (const rule of COMPARISON_RULES) {
    const haystack = normalizeSearchText(
      `${rule.title} ${rule.groupTitle} ${rule.pattern} ${rule.explanation} ${rule.examples
        .map((e) => `${e.es} ${e.pt}`)
        .join(' ')}`
    );
    const titleNorm = normalizeSearchText(rule.title);
    let score = 0;
    if (titleNorm.includes(clean)) score = 78;
    else if (haystack.includes(clean)) score = 52;

    if (score > 0) {
      results.push({
        score,
        item: {
          id: `rule_${rule.id}`,
          type: 'regla',
          title: rule.title,
          subtitle: rule.pattern,
          meta: `${rule.groupTitle} · ${rule.reliabilityLabel}`,
          section: 'reglas',
          ruleId: rule.id,
        },
      });
    }
  }

  // 4. Grammar topics
  for (const topic of GRAMMAR_TOPICS) {
    const titleNorm = normalizeSearchText(`${topic.title} ${topic.ptTitle}`);
    const bodyNorm = normalizeSearchText(`${topic.summary} ${topic.explanation}`);
    let score = 0;
    if (titleNorm.includes(clean)) score = 76;
    else if (bodyNorm.includes(clean)) score = 48;

    if (score > 0) {
      results.push({
        score,
        item: {
          id: `grammar_${topic.id}`,
          type: 'gramática',
          title: topic.title,
          subtitle: topic.summary,
          meta: `Gramática · Tema ${topic.order}`,
          section: 'gramatica',
          grammarId: topic.id,
        },
      });
    }
  }

  // 5. Everyday expressions
  for (const exp of EVERYDAY_EXPRESSIONS) {
    const ptNorm = normalizeSearchText(exp.pt);
    const esNorm = normalizeSearchText(exp.es);
    const sitNorm = normalizeSearchText(exp.situation);
    let score = 0;
    if (ptNorm.includes(clean) || esNorm.includes(clean)) score = 72;
    else if (sitNorm.includes(clean)) score = 50;

    if (score > 0) {
      results.push({
        score,
        item: {
          id: `exp_${exp.id}`,
          type: 'expresión',
          title: exp.pt,
          subtitle: exp.es,
          meta: `Expresión · ${exp.situation} · ${exp.register}`,
          section: 'expresiones',
          expressionId: exp.id,
        },
      });
    }
  }

  // 6. Thematic categories
  for (const cat of THEMATIC_CATEGORIES) {
    const nameNorm = normalizeSearchText(`${cat.name} ${cat.ptName} ${cat.summary}`);
    if (nameNorm.includes(clean)) {
      results.push({
        score: normalizeSearchText(cat.name).startsWith(clean) ? 90 : 65,
        item: {
          id: `cat_${cat.id}`,
          type: 'categoría',
          title: `${cat.name} (${cat.ptName})`,
          subtitle: cat.summary,
          meta: 'Categoría temática',
          section: 'categorias',
          categoryId: cat.id,
        },
      });
    }
  }

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.item);
}
