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
  const { minimumTeam, managerTeam } = CAREER_LIFE_DATA.settings;
  const requiredStaff = { HT007: minimumTeam, HT009: managerTeam, HT015: minimumTeam };
  const used = id => staff < (requiredStaff[id] ?? 0) || incidents.some(entry => entry.eventId === id);
  const draw = key => recoveryRoll(s, s.months, key);
  const anchor = id => !used(id) && draw(id) < settings.anchorChance ? id : null;
  const previousLoss = last?.eventOutcome === 'loss';
  const chains = { HT009: 'HT007', HT007: 'HT012', HT012: 'HT004', HT015: 'HT007' };
  const followup = previousLoss && chains[last?.eventId];
  if (followup && !used(followup) && (followup !== 'HT004' || s.company.seedFunded) &&
    draw(followup + '-followup') < settings.anchorChance) return followup;

  if (needsCash) {
    if (!s.company.seedFunded) return !s.company.debt ? anchor('HT014') : null;
    return anchor('HT004') ?? (!s.company.debt ? anchor('HT014') : null);
  }
  if (fallback === 'EX001') {
    if (s.company.liquidationPreference && !used('HT006')) return 'HT006';
    if (s.company.liquidationPreference) return null;
    if (has('HT001-C01', 'HT001-C02') && !used('HT002')) return 'HT002';
    if (last?.eventId === 'HT002' || last?.eventId === 'HT003') return null;
    if (!used('HT002') && !used('HT003')) return anchor(draw('sale-diligence') < 50 ? 'HT002' : 'HT003');
    return null;
  }
  if (fallback === 'IP002' && anchor('HT008')) return 'HT008';

  const elapsed = phase2ElapsedMonths(s);
  if (elapsed >= LISTING_DATA.settings.horizonMonths) return null;
  const lastIncident = incidents.at(-1);
  if (lastIncident && s.months - lastIncident.month < settings.cooldownMonths) return null;
  if (fallback === 'GR003' && s.company.seedFunded && !s.company.seriesAFunded &&
    has('GR002-C01', 'CO003-C01') && anchor('HT005')) return 'HT005';
  if (elapsed < settings.earliestRoutineMonth || !s.company.retentionConfirmed ||
    !['GR002', 'GR003', 'GR004', 'RK001'].includes(fallback)) return null;

  const priorCustomer = latestCustomerStrategy(history);
  if (fallback === 'RK001') {
    const concentrated = RECOVERY_DATA.triggers.concentrate.includes(priorCustomer?.choiceId);
    return concentrated ? anchor('HT010') : null;
  }

  if (draw('hard-things') >= settings.routineChance) return null;
  const expansion = has('CO003-C01', 'GR002-C01', 'GR003-C01', 'OR001-C01', 'OR001-C02');
  const eligible = {
    routine: true, expansion, claim: expansion && has('CO003-C01', 'GR002-C01'),
    investor: s.company.seedFunded, options: expansion,
  };
  const candidates = Object.entries(events).filter(([id, event]) => !used(id) && eligible[event.gate]);
  if (!candidates.length) return null;
  const weighted = candidates.flatMap(([id, event]) => Array(hardThingContext(s, event, history) < 0 ? 2 : 1).fill(id));
  return weighted[Math.floor(draw('hard-things-pick') * weighted.length / 100)];
}

function hardThingChoice(s, event, choice, selectedOutcome) {
  const { settings, effects } = HARD_THINGS_DATA;
  const { company } = s;
  const chance = settings.baseOutcomeChance + settings.historyBonus * hardThingContext(s, event);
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
    ...choice, ...outcome, action, companyRevenue, companyExpense, stat: 'happiness', delta: profile.delta,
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
