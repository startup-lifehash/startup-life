function careerLifeEventId(s, fallback) {
  const { events, settings } = CAREER_LIFE_DATA;
  const history = s.phase2.history;
  const age = Math.floor(phase2AgeMonths(s) / 12);
  const used = history.filter(entry => events[entry.eventId]);
  const employee = s.phase2.route === 'employee';
  const workplace = { '大手・外資系企業': 'large', 'スタートアップ': 'startup' }[s.employer];
  const workHistory = used.filter(entry => events[entry.eventId].group !== 'private');
  const privateHistory = used.filter(entry => events[entry.eventId].group === 'private');
  const pastSignal = signal => used.some(entry => entry.lifeSignal === signal);
  const draw = key => recoveryRoll(s, s.months, key);
  const pickEvent = (group, seen) => {
    const eligible = Object.entries(events).filter(([id, event]) =>
      event.group === group && event.age <= age && !seen.some(entry => entry.eventId === id) &&
      (!event.condition || pastSignal(event.condition)));
    if (!eligible.length) return fallback;
    return eligible[Math.floor(draw('career-life-' + group) * eligible.length / 100)][0];
  };
  const workingYear = employee ? Math.floor(phase2EmploymentPeriod(s).elapsed / 12) : -1;
  if (employee && workplace && fallback === 'WK003' && workHistory.length <= workingYear &&
    workHistory.length < settings.workLimit &&
    s.months - (workHistory.at(-1)?.month ?? -Infinity) >= settings.workGap) {
    return pickEvent(workplace, workHistory);
  }
  const routine = ['WK003', 'GR002', 'GR003', 'GR004', 'LF001', 'LF002', 'LC102', 'LC103', 'LC104', 'LC106'];
  if (!(routine.includes(fallback) || LATER_LIFE_PLANS[fallback]) || phase2ElapsedMonths(s) < 12 ||
    privateHistory.length >= settings.privateLimit ||
    !personalEventGap(s)) return fallback;
  return draw('private-event') < settings.privateChance ? pickEvent('private', privateHistory) : fallback;
}

// The follow-up to a private event shares the same cooldown across all event pools.
function personalEventGap(s) {
  const last = s.phase2.history.findLast(({ eventId }) =>
    CAREER_LIFE_DATA.events[eventId]?.group === 'private' ||
    PRESSURE_EVENTS[eventId]?.prerequisite === 'private' ||
    ['child', 'personal', 'wealth'].includes(SATIRE_EVENTS[eventId]?.gate) ||
    ['LF001', 'LF002', 'LC104', 'LC106'].includes(eventId)
  );
  return !last || s.months - last.month >= CAREER_LIFE_DATA.settings.privateGap;
}

function careerLifeChoice(s, event, choice) {
  const { settings } = CAREER_LIFE_DATA;
  const history = s.phase2.history;
  const company = s.company;
  const careerStart = phase2CareerStartMonth(s);
  const supported = history.some(entry => ['delegated', 'boundary'].includes(entry.lifeSignal) &&
    (CAREER_LIFE_DATA.events[entry.eventId]?.group === 'private' ||
      s.phase2.route === 'employee' && entry.month >= careerStart)) ||
    phase2CompanyHistory(history).some(entry => ['OR001-C01', 'LC101-C01', 'LC105-C01'].includes(entry.choiceId));
  const pastWorkFirst = history.filter(entry => entry.lifeSignal === 'workFirst').length;
  const privateEvent = event.group === 'private';
  const peopleImpact = ['relationships', 'happiness'].includes(wellbeingStat(choice.stat));
  let chance = 55 + wellbeingBonus(s) + (s.stats.network >= 25 ? 6 : 0);
  if (privateEvent && choice.lifeSignal === 'privateFirst' && supported) chance += company?.employees >= 2 ? 20 : 10;
  if (privateEvent && choice.lifeSignal === 'workFirst') chance -= Math.min(18, pastWorkFirst * 6);
  const success = recoveryRoll(s, s.months, choice.id) < Math.min(90, Math.max(15, chance));
  const delta = success ? choice.winDelta : choice.lossDelta;
  const extraStrain = privateEvent && peopleImpact && choice.lifeSignal === 'workFirst' ? Math.min(6, pastWorkFirst * 2) : 0;
  const leaving = choice.lifeSignal === 'layoff';
  const payout = choice.lifeSignal === 'payout' && success && careerLifeHasOptions(s);
  const holding = choice.lifeSignal === 'payout'
    ? (payout ? '保有していたストックオプションの精算が確定した。' : '今回の現金受取はなかった。') : '';
  const operatingExpense = Math.max(0, (company?.monthlyExpense ?? 0) - (company?.lastFounderPay ?? 0));
  const revenueFactor = company && ['PL007', 'PL009'].includes(event.id) && !success ? 0.92 : 1;
  return {
    ...choice, result: holding || (success ? choice.win : choice.loss), action: leaving ? 'independent' : 'keep',
    personIncome: 0, personExpense: 0, capital: 0, customerBonus: 0,
    companyRevenue: (company?.monthlyRevenue ?? 0) * revenueFactor, companyExpense: operatingExpense,
    delta: delta - extraStrain,
    happinessDelta: wellbeingStat(choice.stat) === 'happiness' ? 0 : (success ? 3 : -3) - extraStrain,
    outcome: success ? 'win' : 'loss',
    personBonus: payout ? settings.optionPayout : leaving && success ? 30 : 0,
  };
}

function careerLifeHasOptions(s) {
  if (s.employer !== 'スタートアップ' || s.phase2.route !== 'employee') return false;
  const start = phase2CareerStartMonth(s);
  const latest = s.phase2.history.findLast(entry => entry.month >= start && ['options', 'payout'].includes(entry.lifeSignal));
  return latest?.lifeSignal === 'options';
}

function phase2LivingCost(s, months) {
  const { adultRentFloor, age30Cost, familyCost } = CAREER_LIFE_DATA.settings;
  const initial = startingBackground(s)?.livingCost ?? PHASE2_DATA.settings.livingCost;
  const elapsed = phase2ElapsedMonths(s);
  const age = phase2AgeMonths(s);
  const family = s.phase2.history.some(entry => entry.lifeSignal === 'child') ? familyCost : 0;
  let cost = 0;
  for (let month = 0; month < months; month++) {
    cost += (elapsed + month < 12 ? initial : Math.max(initial + 3, adultRentFloor) +
      age30Cost * (Number(age + month >= 360) + Number(age + month >= 480))) + family;
  }
  // Working adults pay for housing, commuting, meals and other recurring costs.
  if (s.phase2.route === 'employee') cost = Math.max(cost, (18 + family) * months);
  return cost;
}

function phase2GuaranteeBalance(s) {
  const debt = Math.max(0, s.stats.debt ?? 0);
  // Student repayments only reduce the non-guaranteed portion of the combined balance.
  const incurred = s.phase2.history.reduce((sum, entry) => sum + (entry.company?.personalGuarantee ?? 0), 0);
  return Math.min(debt, incurred);
}

function phase2LoanPayment(s, months, cashAfterCosts) {
  // Old saves contain the balance without a separate breakdown of personal guarantees.
  const studentDebt = Math.max(0, (s.stats.debt ?? 0) - phase2GuaranteeBalance(s));
  const paymentMonths = Math.max(0, Math.min(months, phase2ElapsedMonths(s) + months - 12));
  return phase2Round(Math.min(studentDebt, CAREER_LIFE_DATA.settings.studentLoanPayment * paymentMonths, Math.max(0, cashAfterCosts)));
}
