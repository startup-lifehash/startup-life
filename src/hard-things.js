function hardThingContext(s, event, history = phase2CompanyHistory(s.phase2.history)) {
  const helpful = history.some(entry => event.helps.includes(entry.choiceId));
  const harmful = history.some(entry => event.hurts.includes(entry.choiceId));
  return Number(helpful) - Number(harmful);
}

function hardThingEventId(s, fallback, needsCash) {
  const { events, settings } = HARD_THINGS_DATA;
  const all = s.phase2.history;
  const incidents = all.filter(entry => events[entry.eventId]);
  if (incidents.length >= settings.maxPerRun || s.company.hasSuccessor || s.company.listed) return null;

  const history = phase2CompanyHistory(all);
  const last = history.at(-1);
  const has = (...ids) => history.some(entry => ids.includes(entry.choiceId));
  const staff = phase2Employees(s.company);
  const cofounder = s.company.cofounder !== undefined ? s.company.cofounder
    : history.some(entry => entry.eventId === 'HT001' ||
      entry.choiceId === 'HT003-C02' && entry.eventOutcome === 'loss') ? 'departed'
    : s.flags.cofounder_agreed ? 'active' : null;
  const outsideShareholders = s.company.seedFunded || s.company.liquidationPreference > 0;
  const requiredStaff = { HT007: 7, HT009: 15, HT010: 1, HT012: 5, HT015: 5, HT016: 5, HT017: 2 };
  const requirements = {
    HT001: cofounder === 'active',
    HT002: Boolean(cofounder),
    HT003: cofounder === 'active',
    HT004: outsideShareholders,
    HT008: Boolean(s.company.ipoPrepared),
    // A tender is a property of this venture. Repeated scheduling cannot reroll it.
    HT011: recoveryRoll(s, s.company.foundedAt ?? 0, 'open-tender') < 46,
    HT013: outsideShareholders,
    HT018: outsideShareholders,
  };
  const available = (id, continuingIncident = false) => !incidents.some(entry => entry.eventId === id) &&
    requirements[id] !== false && (continuingIncident || staff >= (requiredStaff[id] ?? 0));
  const draw = key => recoveryRoll(s, s.months, key);
  const anchor = id => available(id) && draw(id) < settings.anchorChance ? id : null;
  const previousLoss = last?.eventOutcome === 'loss';
  const chains = { HT009: 'HT007', HT007: 'HT012', HT015: 'HT007' };
  const followup = previousLoss && chains[last?.eventId];
  if (!needsCash && followup && available(followup, followup === 'HT012') &&
    draw(followup + '-followup') < settings.anchorChance) return followup;

  if (needsCash) {
    return anchor('HT004') ?? (!s.company.debt ? anchor('HT014') : null);
  }
  if (fallback === 'EX001') {
    if (s.company.liquidationPreference && available('HT006')) return 'HT006';
    if (s.company.liquidationPreference) return null;
    if (has('HT001-C01', 'HT001-C02') && available('HT002')) return 'HT002';
    if (last?.eventId === 'HT002' || last?.eventId === 'HT003') return null;
    const diligence = ['HT002', 'HT003'].filter(id => available(id));
    if (!diligence.length) return null;
    return anchor(diligence[Math.floor(draw('sale-diligence') * diligence.length / 100)]);
  }
  if (fallback === 'IP002' && anchor('HT008')) return 'HT008';

  const elapsed = ventureMonths(s);
  const lastIncident = incidents.at(-1);
  if (lastIncident && s.months - lastIncident.month < settings.cooldownMonths) return null;
  // The first renewal may now be several years after the sale. Follow up
  // on a real contract even if the company has passed its tenth year.
  const priorCustomer = latestCustomerStrategy(history);
  if (['GR002','GR003','GR004'].includes(fallback) && s.company.retentionConfirmed &&
      priorCustomer?.customerRenewed && s.months - priorCustomer.month >= 12 &&
      s.months - priorCustomer.month <= 48 && ventureFacts(s).largeOrder && anchor('HT010')) return 'HT010';
  if (elapsed >= LISTING_DATA.settings.horizonMonths) return null;
  if (fallback === 'GR003' && s.company.seedFunded && !s.company.seriesAFunded &&
    has('GR002-C01', 'CO003-C01') && anchor('HT005')) return 'HT005';
  if (elapsed < settings.earliestRoutineMonth || !s.company.retentionConfirmed ||
    !['GR002', 'GR003', 'GR004', 'RK001'].includes(fallback)) return null;

  if (fallback === 'RK001') {
    // A failed bid cannot lead to a major client taking the contract in-house.
    if (priorCustomer?.grade) return null;
    const concentrated = RECOVERY_DATA.triggers.concentrate.includes(priorCustomer?.choiceId);
    return concentrated ? anchor('HT010') : null;
  }

  if (draw('hard-things') >= settings.routineChance) return null;
  const expansion = has('CO003-C01', 'GR002-C01', 'GR003-C01', 'OR001-C01', 'OR001-C02');
  const eligible = {
    routine: true, expansion, claim: expansion && has('CO003-C01', 'GR002-C01'),
    investor: outsideShareholders, options: expansion,
  };
  const candidates = Object.entries(events).filter(([id, event]) => available(id) && eligible[event.gate]);
  if (!candidates.length) return null;
  const weighted = candidates.flatMap(([id, event]) => Array(hardThingContext(s, event, history) < 0 ? 2 : 1).fill(id));
  return weighted[Math.floor(draw('hard-things-pick') * weighted.length / 100)];
}

function hardThingChoice(s, event, choice, selectedOutcome) {
  const { settings, effects } = HARD_THINGS_DATA;
  const { company } = s;
  const tender = choice.id.startsWith('HT011-');
  const experience = hardThingContext(s, event);
  const chance = tender
    ? choice.id.endsWith('C01') ? 48 + (phase2Employees(company) > 0 ? 12 : 0) - experience * 6
      : 59 + experience * 16
    : settings.baseOutcomeChance + settings.historyBonus * experience;
  const outcome = selectedOutcome ?? choice.outcomes[recoveryRoll(s, s.months, choice.id) < chance ? 0 : 1];
  const { effect } = outcome;
  const profile = effects[effect];
  const guaranteedLoan = ['bank', 'bankFail'].includes(effect) ? settings.bankLoan : 0;
  const raise = effect.startsWith('bridge') ? settings.bridgeAmount : effect.startsWith('rescue') ? settings.rescueAmount : 0;
  const bridgePreference = effect.startsWith('bridge')
    ? raise * (effect === 'bridgeHard' ? settings.strictPreferenceMultiple : settings.standardPreferenceMultiple) : 0;
  const action = {
    close: 'close', bankFail: 'close', sale: 'sell', saleDeal: 'sell', saleBreakup: 'sell',
    rescue: 'delegate', rescueShrink: 'delegate', stepDown: 'delegate', stepDownShrink: 'delegate',
    shrink: 'stabilize', ipoCancel: 'stabilize',
  }[effect] ?? 'keep';
  const companyRevenue = phase2Round(company.monthlyRevenue * profile.revenue);
  const priorOperatingExpense = Math.max(0, company.monthlyExpense - (company.lastFounderPay ?? 0));
  const companyExpense = phase2Round(priorOperatingExpense * profile.expense + profile.oneOff);
  return {
    ...choice, ...outcome, action, companyRevenue, companyExpense, delta: profile.delta,
    personIncome: 0, personExpense: 0, capital: 0, customerBonus: 0,
    guaranteedLoan, raise, bridgePreference,
    ...(event.id === 'HT006' && action === 'sell' ? {
      distressedOffer: (company.liquidationPreference ?? 0) + settings.distressedSalePremium,
      preferenceRatio: effect === 'saleDeal' ? settings.renegotiatedPreferenceRatio : 100,
    } : {}),
    ...(effect === 'option' ? { equityTransfer: settings.optionDilution } : {}),
    ...(effect === 'loseOffer' ? { deferredSale: true } : {}),
    ...(effect === 'ipoCancel' || event.id === 'HT008' && action === 'stabilize' ? { cancelIpo: true } : {}),
  };
}

function hardThingMilestone(entry) {
  const effect = entry.hardThingEffect;
  if (['rescue', 'rescueShrink', 'stepDown', 'stepDownShrink'].includes(effect)) return '創業者がCEOを退任した';
  if (effect?.startsWith('bridge')) return 'つなぎ出資が決まった';
  if (effect === 'ipoCancel') return '上場準備が止まった';
  if (entry.eventId === 'HT007' && entry.eventOutcome === 'loss') return '主力チームが一斉に退職した';
  return '';
}
