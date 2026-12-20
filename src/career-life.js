// A successful project can earn a lead role. Tenure alone doesn't guarantee one.
function employmentEventId(s, elapsed) {
  const history = s.phase2.history;
  const { partner, backer, spinout } = startupPromises(s);
  const offeredExit = history.some(e => ['WK003','WK004'].includes(e.eventId) || VARIETY_DATA.events[e.eventId]?.fallback === 'WK003');
  const exitMonth = partner || backer || spinout ? 9 : 9 * (1 + Math.floor(recoveryRoll(s,0,'quit-month') * 3 / 100));
  if (offeredExit || elapsed < exitMonth) {
    const id = careerLifeEventId(s,'WK003');
    if (id !== 'WK003') return id;
  }
  if (elapsed >= GROWTH_DATA.settings.teamLeadMonths && !history.some(e => e.eventId === 'WK004') &&
      history.some(e => e.lifeSignal === 'lead' && e.eventOutcome === 'win')) return 'WK004';
  if (s.employer !== '大手・外資系企業') return 'WK003';
  // The three department/section manager stories belong to the large employer only.
  const pool = ['WK003','WV001','WV002','WV003'].filter(id => !history.some(e => e.eventId === id));
  return pool[Math.floor(recoveryRoll(s,s.months,'office') * pool.length / 100)] ?? 'WK003';
}

function jobExitPrompt(s) {
  const {partner,backer,spinout} = startupPromises(s);
  const offer = partner
    ? ['相棒「退職日、いつにする？」','一緒に起業する同僚から、退職届の下書きが届いた。日付以外はもう埋まっている。',
      '二人で退職日を決めた。上司が引き継ぎ先に指定したのは、お互いだった。']
    : backer
      ? ['投資家「もう会社作った？」','独立を応援してくれた投資家から面談の誘い。申込欄の「会社名」が必須だ。',
        '登記して面談を申し込んだ。次の必須項目は「直近の売上」。']
      : spinout
        ? ['保守の仕事で独立する？','会社が撤退する製品の保守を頼まれた。自分の会社で引き受けるなら、退職日を決める必要がある。',
          '退職して保守を引き継いだ。昨日までの上司が、今日から発注担当だ。']
        : null;
  if (!offer) return null;
  const event = phase2EventById('WK003');
  return {...event,id:'WK003',title:offer[0],text:offer[1],contextualChoices:true,
    choices:event.choices.map(c=>c.action==='independent' ? {...c,result:offer[2]} :
      {...c,label:'もう少し会社に残る',result:'独立を先に延ばした。来期の担当表に、また自分の名前が載った。'})};
}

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
      (id !== 'SU001' || !s.phase2.history.length) &&
      (id !== 'SU004' || age < 24) &&
      (id !== 'SU008' || careerLifeHasOptions(s)) &&
      (id !== 'SU012' || pastSignal('trial') || phase2HasCustomer(s) || workingYear >= 1) &&
      (id !== 'SU009' || !s.flags.cofounder_agreed) &&
      (!event.condition || pastSignal(event.condition)));
    if (!eligible.length) return fallback;
    const pool = group === 'private' ? eligible.flatMap(item => {
      const [id] = item;
      if (id==='PL002' && !seen.length) return Array(3).fill(item);
      const strain = ['PL007', 'PL008', 'PL009', 'PL010'].includes(id);
      const room = ['PL002', 'PL003', 'PL012'].includes(id);
      return Array(s.stats.happiness < 30 && strain || s.stats.happiness >= 70 && room ? 3 : 1).fill(item);
    }) : group !== 'startup' ? eligible : eligible.flatMap(item => {
      const weight = { SU004: 3, SU005: 3, SU008: 12, SU009: 4, SU010: 4, SU011: 2, SU012: 3 };
      return Array(weight[item[0]] ?? 1).fill(item);
    });
    return pool[Math.floor(draw('career-life-' + group) * pool.length / 100)][0];
  };
  const workingYear = employee ? Math.floor(phase2EmploymentPeriod(s).elapsed / 12) : -1;
  // History stores the end month. Consecutive nine-month assignments are not simultaneous.
  const lastWork = workHistory.at(-1);
  if (employee && workplace && fallback === 'WK003' &&
    workHistory.length < settings.workLimit &&
    (!lastWork || s.months - lastWork.month + lastWork.elapsedMonths >= settings.workGap)) {
    return pickEvent(workplace, workHistory);
  }
  const routine = ['WK003', 'GR002', 'GR003', 'GR004', 'LF001', 'LF002', 'LC102', 'LC103', 'LC104', 'LC106'];
  if (!(routine.includes(fallback) || LATER_LIFE_PLANS[fallback]) || phase2ElapsedMonths(s) < 12 ||
    privateHistory.length >= settings.privateLimit ||
    !personalEventGap(s, pastSignal('partner') || pastSignal('child'))) return fallback;
  // Revisit a shared household before offering an unrelated encounter.
  if (privateHistory.length===1 && pastSignal('partner') && age>=events.PL006.age) {
    const decision=draw('household');
    return decision<57 ? 'PL006' : decision<78 ? 'PL004' : age>=events.PL010.age ? 'PL010' : 'PL004';
  }
  // Space family choices across the founder's life. The third slot is only
  // for a child whose arrival the player actually experienced.
  if (privateHistory.length === 2) {
    return pastSignal('child') && age >= events.PL009.age &&
      s.months - privateHistory.find(e=>e.lifeSignal==='child').month >= 48 &&
      !privateHistory.some(e => e.eventId === 'PL009') ? 'PL009' : fallback;
  }
  if (privateHistory.length && !pastSignal('child')) {
    const revisitAge = pastSignal('partner') ? 30 : 31 + Math.floor(recoveryRoll(s, 0, 'family-age') / 16);
    if (age < revisitAge) return fallback;
  }
  return draw('private-event') < settings.privateChance ? pickEvent('private', privateHistory) : fallback;
}

// The follow-up to a private event shares the same cooldown across all event pools.
function personalEventGap(s, household=false) {
  // A weekend support policy isn't a family milestone. Keep the full gap
  // between actual personal events, even when a policy changed in between.
  if (household) {
    const lastPrivate=s.phase2.history.findLast(e=>CAREER_LIFE_DATA.events[e.eventId]?.group==='private');
    if (lastPrivate && s.months-lastPrivate.month < CAREER_LIFE_DATA.settings.privateGap) return false;
  }
  const last = s.phase2.history.findLast(({ eventId }) =>
    CAREER_LIFE_DATA.events[eventId]?.group === 'private' ||
    PRESSURE_EVENTS[eventId]?.prerequisite === 'private' ||
    ['child', 'personal', 'wealth'].includes(SATIRE_EVENTS[eventId]?.gate) ||
    ['LF001', 'LF002', 'LC104', 'LC106'].includes(eventId)
  );
  const policy=household && ['LF002','LC104'].includes(last?.eventId);
  return !last || s.months - last.month >= (policy ? 12 : CAREER_LIFE_DATA.settings.privateGap);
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
  const contacts = s.flags.event_network || s.flags.internship || s.flags.mentor_customer || s.flags.mentor_investor;
  let chance = 55 + wellbeingBonus(s) + (!privateEvent && contacts ? 6 : 0);
  if (privateEvent && choice.lifeSignal === 'privateFirst' && (supported || s.stats.happiness < 30)) chance += company?.employees >= 2 ? 20 : 10;
  if (privateEvent && choice.lifeSignal === 'workFirst') chance -= Math.min(18, pastWorkFirst * 6);
  const success = recoveryRoll(s, s.months, choice.id) < Math.min(90, Math.max(15, chance));
  const delta = (success ? choice.winDelta : choice.lossDelta) + (privateEvent &&
    ['privateFirst','partner','child'].includes(choice.lifeSignal) ? (success ? 6 : 2) : 0);
  const extraStrain = privateEvent && choice.lifeSignal === 'workFirst' ? Math.min(6, pastWorkFirst * 2) : 0;
  const leaving = choice.lifeSignal === 'layoff';
  const missingPay = event.id === 'SU011';
  const payout = choice.lifeSignal === 'payout' && success && careerLifeHasOptions(s);
  const holding = event.id === 'SU008' && choice.lifeSignal !== 'payout'
    ? (success ? choice.win : choice.loss) + ' 株式報酬は現金化しなかった。'
    : choice.lifeSignal === 'payout'
    ? (payout ? `ストックオプションが換金され、個人の口座に${settings.optionPayout}万円が入った。` : choice.loss) : '';
  const operatingExpense = Math.max(0, (company?.monthlyExpense ?? 0) - (company?.lastFounderPay ?? 0));
  const revenueFactor = company && ['PL007', 'PL009'].includes(event.id) && !success ? 0.92 : 1;
  return {
    ...choice, result: holding || (success ? choice.win : choice.loss), action: leaving ? 'independent' : 'keep',
    personIncome: 0, personExpense: 0, capital: 0, customerBonus: 0,
    companyRevenue: (company?.monthlyRevenue ?? 0) * revenueFactor, companyExpense: operatingExpense,
    delta: delta - extraStrain,
    outcome: success ? 'win' : 'loss',
    ...(event.id === 'SU012' && choice.id === 'SU012-C01' && !success ? { oneOffCost: 8 } : {}),
    personBonus: missingPay ? (success && choice.id === 'SU011-C01' ? 12 : 0) : payout ? settings.optionPayout : leaving && success ? 30 : 0,
  };
}

// Only the first venture after this job benefits from the promises made at work.
function startupPromises(s) {
  const history = phase2CompanyHistory(s.phase2.history);
  const won = id => history.some(entry => entry.choiceId === id && entry.eventOutcome === 'win');
  return {
    partner: won('SU009-C01') || won('SU011-C02'),
    backer: won('SU010-C01'),
    spinout: won('SU005-C01') && !history.some(entry => entry.eventId === 'FD004' || entry.company),
  };
}

function careerLifeHasOptions(s) {
  if (s.employer !== 'スタートアップ' || s.phase2.route !== 'employee') return false;
  const start = phase2CareerStartMonth(s);
  const latest = s.phase2.history.findLast(entry => entry.month >= start && ['options', 'payout'].includes(entry.lifeSignal));
  return latest?.lifeSignal === 'options' && !s.phase2.history.some(entry => entry.month >= start && entry.eventId === 'SU008');
}

function phase2LivingCost(s, months) {
  const { adultRentFloor, age30Cost, familyCost } = CAREER_LIFE_DATA.settings;
  const initial = startingBackground(s)?.livingCost ?? PHASE2_DATA.settings.livingCost;
  const elapsed = phase2ElapsedMonths(s);
  const age = phase2AgeMonths(s);
  const family = s.phase2.history.some(entry => entry.lifeSignal === 'child') ? familyCost : 0;
  let cost = 0;
  for (let month = 0; month < months; month++) {
    const housingSupport = s.company?.familyHousingUntil > s.months + month ? 4 : 0;
    cost += (elapsed + month < 12 ? initial : Math.max(initial + 3, adultRentFloor) +
      age30Cost * (Number(age + month >= 360) + Number(age + month >= 480))) + family - housingSupport;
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
  const studentDebt = Math.max(0, (s.stats.debt ?? 0) - phase2GuaranteeBalance(s) - (s.phase2.livingAdvance ?? 0));
  const paymentMonths = Math.max(0, Math.min(months, phase2ElapsedMonths(s) + months - 12));
  return phase2Round(Math.min(studentDebt, CAREER_LIFE_DATA.settings.studentLoanPayment * paymentMonths, Math.max(0, cashAfterCosts)));
}
