import type { ComparisonCriterion, DecisionOption, DecisionRecord } from '../types/decision';

export interface OptionTally {
  optionId: string;
  optionName: string;
  proWeightSum: number;
  conWeightSum: number;
  netProsCons: number;
  activeProsCount: number;
  activeConsCount: number;
  tableWeightedScore: number; // 0 to 5.0 scale
  tablePercent: number; // 0 to 100
}

export function computeOptionTallies(
  options: DecisionOption[],
  criteria: ComparisonCriterion[]
): OptionTally[] {
  const totalCriterionWeight = criteria.reduce((sum, c) => sum + c.weight, 0);

  return options.map((opt) => {
    const activePros = opt.pros.filter((p) => p.active);
    const activeCons = opt.cons.filter((c) => c.active);
    const proWeightSum = activePros.reduce((sum, p) => sum + p.weight, 0);
    const conWeightSum = activeCons.reduce((sum, c) => sum + c.weight, 0);

    let weightedSum = 0;
    for (const crit of criteria) {
      const ev = crit.evaluations.find((e) => e.optionId === opt.id);
      if (ev) {
        weightedSum += ev.rating * crit.weight;
      }
    }

    const tableWeightedScore =
      totalCriterionWeight > 0 ? weightedSum / totalCriterionWeight : 0;
    const tablePercent =
      totalCriterionWeight > 0 ? Math.round((weightedSum / (totalCriterionWeight * 5)) * 100) : 0;

    return {
      optionId: opt.id,
      optionName: opt.name,
      proWeightSum,
      conWeightSum,
      netProsCons: proWeightSum - conWeightSum,
      activeProsCount: activePros.length,
      activeConsCount: activeCons.length,
      tableWeightedScore,
      tablePercent,
    };
  });
}

export function getLeadingOption(
  tallies: OptionTally[],
  mode: 'pros-cons' | 'comparison'
): { leader: OptionTally | null; isTie: boolean; margin: number } {
  if (tallies.length === 0) {
    return { leader: null, isTie: false, margin: 0 };
  }

  const sorted = [...tallies].sort((a, b) =>
    mode === 'pros-cons'
      ? b.netProsCons - a.netProsCons
      : b.tableWeightedScore - a.tableWeightedScore
  );

  if (sorted.length === 1) {
    return { leader: sorted[0], isTie: false, margin: 0 };
  }

  const top = sorted[0];
  const runnerUp = sorted[1];
  const diff =
    mode === 'pros-cons'
      ? top.netProsCons - runnerUp.netProsCons
      : Number((top.tableWeightedScore - runnerUp.tableWeightedScore).toFixed(2));

  if (diff <= 0) {
    return { leader: null, isTie: true, margin: 0 };
  }

  return { leader: top, isTie: false, margin: diff };
}

export function formatDecisionAsMarkdown(decision: DecisionRecord): string {
  const tallies = computeOptionTallies(decision.options, decision.comparisonCriteria);
  const lines: string[] = [];

  lines.push(`# ${decision.title}`);
  lines.push('');
  lines.push(decision.summary);
  lines.push('');
  lines.push(`**Core Trade-off:** ${decision.keyTension}`);
  if (decision.chosenOptionId) {
    const chosen = decision.options.find((o) => o.id === decision.chosenOptionId);
    if (chosen) {
      lines.push(`**Chosen Outcome:** ${chosen.name}`);
    }
  }
  lines.push('');

  lines.push('## Pros & Cons');
  for (const opt of decision.options) {
    const tally = tallies.find((t) => t.optionId === opt.id);
    lines.push(
      `### ${opt.name} (Net weighted balance: ${tally ? (tally.netProsCons >= 0 ? `+${tally.netProsCons}` : tally.netProsCons) : 0})`
    );
    lines.push(`*${opt.tagline}*`);
    lines.push('');
    lines.push('**Pros:**');
    for (const pro of opt.pros.filter((p) => p.active)) {
      lines.push(`- **${pro.title}** (Weight ${pro.weight}/5): ${pro.detail}`);
    }
    lines.push('');
    lines.push('**Cons:**');
    for (const con of opt.cons.filter((c) => c.active)) {
      lines.push(`- **${con.title}** (Weight ${con.weight}/5): ${con.detail}`);
    }
    lines.push('');
  }

  lines.push('## Comparison Table');
  const headerCols = ['Criterion', 'Weight', ...decision.options.map((o) => o.name)];
  lines.push(`| ${headerCols.join(' | ')} |`);
  lines.push(`| ${headerCols.map(() => '---').join(' | ')} |`);
  for (const crit of decision.comparisonCriteria) {
    const cells = decision.options.map((opt) => {
      const ev = crit.evaluations.find((e) => e.optionId === opt.id);
      return ev ? `${ev.label} (${ev.rating}/5) — ${ev.assessment}` : '—';
    });
    lines.push(`| **${crit.name}** | ${crit.weight}/5 | ${cells.join(' | ')} |`);
  }
  const scoreCells = decision.options.map((opt) => {
    const tally = tallies.find((t) => t.optionId === opt.id);
    return tally ? `**${tally.tableWeightedScore.toFixed(2)} / 5.00**` : '—';
  });
  lines.push(`| **Weighted Average** | — | ${scoreCells.join(' | ')} |`);
  lines.push('');

  lines.push('## SWOT Analysis');
  for (const opt of decision.options) {
    lines.push(`### ${opt.name}`);
    const quads: Array<[string, typeof opt.swot.strengths]> = [
      ['Strengths', opt.swot.strengths],
      ['Weaknesses', opt.swot.weaknesses],
      ['Opportunities', opt.swot.opportunities],
      ['Threats', opt.swot.threats],
    ];
    for (const [label, items] of quads) {
      lines.push(`**${label}**`);
      for (const item of items) {
        lines.push(`- ${item.point} (${item.impact} impact): ${item.detail}`);
      }
    }
    lines.push('');
  }

  if (decision.guidance.length > 0) {
    lines.push('## Tiebreakr Guidance');
    for (const g of decision.guidance) {
      const opt = decision.options.find((o) => o.id === g.recommendedOptionId);
      lines.push(`- **${g.condition}** → ${opt?.name ?? 'Option'}: ${g.reasoning}`);
    }
  }

  return lines.join('\n');
}
