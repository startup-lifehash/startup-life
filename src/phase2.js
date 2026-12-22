function startPhase2(s) {
  if (!['ending', 'result'].includes(s.screen) || s.phase2 || !['EMPLOYEE', 'FOUNDER'].includes(s.career)) return;
  s.phase2 = {
    firstEmployer:s.employer,
    route: s.career === 'EMPLOYEE' ? 'employee' : 'founder',
    history: [],
  };
  if (s.studentStatus !== '休学') {
    s.months = Math.max(s.months, PHASE2_DATA.settings.graduationMonth);
  }
  // Phase 1 stores pre-incorporation ideas as a company stage placeholder.
  s.company = null;
  if (s.phase2.route === 'founder') incorporate(s);
  s.screen = 'phase2-event';
}

function incorporate(s, launch = {}) {
  const promises = startupPromises(s);
  const partnered = !!(s.flags.cofounder_agreed || promises.partner || launch.id==='RE001-C02');
  const hasCustomer = phase2HasCustomer(s) || promises.partner || promises.spinout;
  const first = !s.phase2.history.some(e => e.company?.closing || e.company?.sale || e.company?.departure);
  delete s.phase2.investorMeeting;
  const family = s.history.find(entry => entry.event === 'ST006');
  const canStayWithFamily = first && family?.offer === 'housing';
  const capital = Math.max(0, Math.min(30, Math.floor(s.stats.cash / 3)));
  const initialOrders = promises.spinout ? 35 : 0;
  s.stats.cash = phase2Round(s.stats.cash - capital);
  s.phase2.hasCustomer = hasCustomer;
  s.company = {
    stage: 'EARLY', cash: capital + initialOrders, debt: 0,
    monthlyRevenue: 0, monthlyExpense: 0,
    maintenance: promises.spinout,
    familyIntroduction: first && family?.offer === 'intro',
    ...(launch.id === 'WK006-C02' ? { leanLaunch: true } : {}),
    ownershipPct: partnered ? 50 : 100, employees: 0, foundedAt: s.months,
    ...(canStayWithFamily ? { familyHousingOffered: true } : {}),
    cofounder: partnered ? 'active' : null,
  };
  return { capital, initialOrders, cash: s.company.cash, partner: partnered };
}

function employmentLaunchEvent(s) {
  const event = phase2EventById('WK006');
  const promises = startupPromises(s);
  const proposal = s.employer === '大手・外資系企業' && s.phase2.history.findLast(entry =>
    entry.choiceId === 'LG007-C01' || (entry.choiceId === 'LG001-C01' && entry.eventOutcome === 'win'));
  const [title, text] = promises.spinout
    ? ['前職から最初の発注書', '撤退した製品の保守を引き継ぐ契約が届いた。発注元は、今日まで給与を振り込んでくれた会社だ。']
    : promises.partner
      ? ['退職日に同僚と会社を作る', '最終出社日。共同創業を約束した同僚から、備品返却リストより先に登記の必要書類が届いた。']
      : proposal?.choiceId === 'LG001-C01'
        ? ['退職日にアプリの相談が来た', '注文アプリはまだ本社の決裁待ち。退職の挨拶をした得意先から「独立するなら直接頼めますか？」とFAXが届いた。']
        : proposal
          ? ['ボツ企画に取引先が興味', '社内の提案は通らなかった。翌朝、取引先から「御社がやらないなら、誰に頼めばいいですか」と来た。']
          : ['退職、いよいよ起業へ', '最後の給料が入った。会社を作ったら、最初に客を取りに行く？　まず出費を抑える？'];
  const firstPitch = !proposal && !promises.spinout && !promises.partner;
  return { ...event, id: 'WK006', title, text, choices: event.choices.map((choice, i) => ({
    ...choice, personIncome: 0, personExpense: 0,
    label: firstPitch ? (i ? '固定費を先に削る' : '試験導入の営業に走る')
      : i ? '固定費を抑えて起業する'
      : proposal ? '起業し取引先に試験導入を提案' : '起業し試験導入を提案する',
    result: i ? '固定費を削った。最初の会議室は、退職の挨拶で使った喫茶店になった。'
      : firstPitch ? '試験導入の提案書を持って商談へ。名刺の肩書きは社長、やっていることは飛び込み営業だ。'
      : '試験導入の条件を持って、最初の商談に向かった。',
  })) };
}

function wellbeingBonus(s) {
  const value = s.stats.happiness;
  return value >= 70 ? 8 : value < 20 ? -16 : value < 40 ? -8 : 0;
}

function phase2OperatingBalance(company) {
  // A rescue can cap the amount actually paid. Next month's payroll is still due.
  const payroll = company.growthScale ? phase2Employees(company) * 60 : company.orders !== undefined ? organicWages(phase2Employees(company)) : 0;
  return phase2Round(company.monthlyRevenue - Math.max(company.monthlyExpense, payroll));
}

function phase2Burn(company) {
  return Math.max(0, -phase2OperatingBalance(company));
}

function phase2Runway(company) {
  const burn = phase2Burn(company);
  return burn > 0 ? Math.max(0, company.cash) / burn : null;
}

function phase2HasCustomer(s) {
  return s.phase2.hasCustomer ?? Boolean(
    s.flags.paid_pilot || s.phase2.history.some(entry =>
      ['FD001-C02', 'FD002-C02'].includes(entry.choiceId)
    )
  );
}

function phase2EventById(id) {
  if (id==='RE001') return SECOND_START;
  if (CAPITAL_EVENTS[id]) return CAPITAL_EVENTS[id];
  if (BUSINESS_PATHS[id]) return BUSINESS_PATHS[id];
  if (LIFE_STORIES[id]) return LIFE_STORIES[id];
  if (REUNIONS[id]) return REUNIONS[id];
  if (FOUNDER_STORIES[id]) return FOUNDER_STORIES[id];
  if (ORIGIN_EVENTS[id]) return ORIGIN_EVENTS[id];
  if (FUND_EXIT[id]) return FUND_EXIT[id];
  if (OPERATING_DECISIONS[id]) return OPERATING_DECISIONS[id];
  if (PLAN_FOLLOWUPS[id]) return PLAN_FOLLOWUPS[id];
  if (CALLBACKS[id]) return CALLBACKS[id];
  if (LATER_LIFE_PLANS[id]) return LATER_LIFE_PLANS[id];
  if (BREAKS[id]) return BREAKS[id];
  if (SATIRE_EVENTS[id]) return SATIRE_EVENTS[id];
  if (SCALE_EVENTS[id]) return SCALE_EVENTS[id];
  if (PRESSURE_EVENTS[id]) return PRESSURE_EVENTS[id];
  if (CAREER_LIFE_DATA.events[id]) return CAREER_LIFE_DATA.events[id];
  if (HARD_THINGS_DATA.events[id]) return HARD_THINGS_DATA.events[id];
  const varied = VARIETY_DATA.events[id];
  if (varied?.fallback === 'WK003') {
    const independent = PHASE2_DATA.events.WK003.choices.find(choice => choice.action === 'independent');
    return { ...varied, choices: [...varied.choices, { ...independent, id: `${id}-C03` }] };
  }
  if (varied) return varied;
  return RECOVERY_DATA.events[id] ?? RETIREMENT_DATA.events[id] ?? LISTING_DATA.events[id] ?? OUTCOME_DATA.events[id] ??
    GROWTH_DATA.events[id] ?? PHASE2_DATA.events[id];
}

function phase2StartMonth(s) {
  const first = s.phase2.history[0];
  return first ? first.month - (first.elapsedMonths ?? 1) : s.months;
}

function phase2ElapsedMonths(s) {
  return s.months - phase2StartMonth(s);
}

function phase2AgeMonths(s) {
  return GROWTH_DATA.settings.graduationAge * 12 + s.months - PHASE2_DATA.settings.graduationMonth;
}

function laterLifeEventId(s) {
  if (phase2ElapsedMonths(s) < LISTING_DATA.settings.horizonMonths) return null;
  const { firstLifeAge, secondLifeAge } = RETIREMENT_DATA.settings;
  const age = phase2AgeMonths(s) / 12;
  if (age >= firstLifeAge && age < secondLifeAge &&
    !s.phase2.history.some(entry => entry.eventId === 'LC104' || entry.storySlot==='LC104')) return 'LC104';
  const later = age >= secondLifeAge;
  if (s.company) {
    if (!s.company.retentionConfirmed || ventureMonths(s) < 72) return null;
    if (s.company.listed) return later ? 'LP004' : 'LP003';
    const id = later ? 'LP002' : 'LP001';
    const history = phase2CompanyHistory(s.phase2.history);
    if (history.some(e => e.storySlot === id)) return null;
    const prior = history.find(entry => entry.eventId === id);
    if (!prior) return id;
    // A price negotiation is complete once the player has set the terms.
    if (!later || age >= LIFE_END_AGE - 3 || history.some(e => e.eventId === 'PF102')) return null;
    return s.months - prior.month >= 6 ? 'PF102' : null;
  }
  const routes = { advisor: ['LP005', 'LP006'], ceo: ['LP007', 'LP008'],
    founder: ['LP009', 'LP010'], between: ['LP011', 'LP012'] };
  return routes[s.phase2.route]?.[Number(later)] ?? (later ? 'LP012' : 'LP011');
}

function phase2CareerChange(choice) {
  return ['independent', 'reemploy', 'restart', 'close', 'sell', 'switch_job', 'advise', 'hire_ceo'].includes(choice.action);
}

function phase2CareerStartMonth(s) {
  const lastChange = s.phase2.history.findLast(entry => phase2CareerChange(recordedPhase2Choice(entry)));
  return lastChange?.month ?? phase2StartMonth(s);
}

function phase2EmploymentPeriod(s) {
  // Switching employers keeps the original deadline. A new period begins after a business closes.
  const reemployment = s.phase2.history.findLast(entry => recordedPhase2Choice(entry).action === 'reemploy');
  const start = reemployment ? reemployment.month - (reemployment.elapsedMonths ?? 1) : phase2StartMonth(s);
  const { initialEmploymentMonths, recoveryEmploymentMonths } = PHASE2_DATA.settings;
  const elapsed = s.months - start;
  return { elapsed, remaining: (reemployment ? recoveryEmploymentMonths : initialEmploymentMonths) - elapsed };
}

function phase2CompanyHistory(history) {
  const start = history.findLastIndex(entry => entry.company?.closing || entry.company?.sale || entry.company?.departure) + 1;
  return history.slice(start);
}

function recoveryRoll(s, month, key) {
  let rng = (s.seed ^ Math.imul(month + 1, 0x9e3779b9)) >>> 0;
  for (const character of key) rng = Math.imul(rng ^ character.charCodeAt(0), 0x01000193);
  return random({ rng }) * 100;
}

function varietyExperience(s, event) {
  return event?.priorChoices.some(id => phase2CompanyHistory(s.phase2.history).some(entry => entry.choiceId === id));
}

// Apply one shared limit to different IDs that ask essentially the same question.
// Mere mentions of a price or a board in another story don't spend this slot.
const PRICE_AND_APPROVAL = new Set([
  'LP001','PF101','OR001','CB003','OP001','BV001','BV003','GB004',
  'PS019','PS024','SA024','SA026','LC101','AD002',
]);
function pricingUsed(s) {
  return s.phase2.history.some(entry => PRICE_AND_APPROVAL.has(entry.eventId));
}

function variedPhase2EventId(s, fallback) {
  if (fallback !== 'GR004') return fallback;
  const settings = VARIETY_DATA.settings;
  if (phase2ElapsedMonths(s) < settings.businessMinMonths) return fallback;
  const history = phase2CompanyHistory(s.phase2.history);
  if (!history.some(entry => entry.eventId === fallback || entry.eventId === 'OR002')) return fallback;
  if (history.some(e => VARIETY_DATA.events[e.eventId]?.fallback === fallback)) return fallback;
  const revenue = s.company?.seedFunded ? 'fundedRevenue' : 'companyRevenue';
  const expense = s.company?.seedFunded ? 'fundedExpense' : 'companyExpense';
  const candidates = [[fallback, settings.fallbackWeight]];
  for (const [id, event] of Object.entries(VARIETY_DATA.events)) {
    if (PRICE_AND_APPROVAL.has(id) && pricingUsed(s)) continue;
    if (event.fallback !== fallback) continue;
    if (event.choices.some(choice => choice.outcomes.some(outcome =>
      phase2Statement(s, { ...choice, ...outcome, ...(outcome.effect === 'pivot' ? {action:'pivot'} : {}),
        companyRevenue: outcome[revenue],
        companyExpense: outcome[expense] }).reason
    ))) continue;
    candidates.push([id, event.weight]);
  }
  const recent = history.filter(entry => entry.eventId === fallback || VARIETY_DATA.events[entry.eventId]?.fallback === fallback)
    .slice(-settings.recentEvents).map(entry => entry.eventId);
  const fresh = candidates.filter(([id]) => !recent.includes(id));
  const pool = fresh.length ? fresh : candidates.filter(([id]) => id !== recent.at(-1));
  if (!pool.length) return fallback;
  let draw = recoveryRoll(s, s.months, `variety-${fallback}`) * pool.reduce((sum, [, weight]) => sum + weight, 0) / 100;
  for (const [id, weight] of pool) {
    draw -= weight;
    if (draw < 0) return id;
  }
  return fallback;
}

function resolvedVarietyChoice(s, event, choice) {
  const bonus = varietyExperience(s, event) ? VARIETY_DATA.settings.experienceBonus : 0;
  let draw = recoveryRoll(s, s.months, choice.id);
  const outcome = choice.outcomes.find(option => {
    draw -= option.weight + (option.outcome === 'win' ? bonus : option.outcome === 'loss' ? -bonus : 0);
    return draw < 0;
  }) ?? choice.outcomes.at(-1);
  return {
    ...choice,
    ...outcome,
    ...(outcome.effect === 'pivot' ? { action: 'pivot' } : {}),
    ...(s.company?.seedFunded ? { companyRevenue: outcome.fundedRevenue, companyExpense: outcome.fundedExpense } : {}),
  };
}

// A second company starts without the first one's contracts, but don't ask the same question twice.
function customerDecisionSeen(s) {
  return s.phase2.history.some(e=>['GR004','OR002'].includes(e.eventId)) ||
    !!latestCustomerStrategy(phase2CompanyHistory(s.phase2.history));
}

function latestCustomerStrategy(history) {
  const { concentrate, diversify } = RECOVERY_DATA.triggers;
  return history.findLast(entry => concentrate.includes(entry.choiceId) || diversify.includes(entry.choiceId));
}

function customerContractEnds(s, entry) {
  if (typeof entry.customerRenewed === 'boolean') return !entry.customerRenewed;
  const { concentratedLossChance, diversifiedLossChance } = RECOVERY_DATA.settings;
  const chance = RECOVERY_DATA.triggers.concentrate.includes(entry.choiceId) ? concentratedLossChance : diversifiedLossChance;
  return recoveryRoll(s, entry.month, 'customer-renewal') < chance;
}

function recoveryEventId(s) {
  if (s.company.fundingRejected) return 'RK002';
  const history = phase2CompanyHistory(s.phase2.history);
  const { workload } = RECOVERY_DATA.triggers;
  const { customerLookbackMonths, workloadLookbackMonths, workloadMinimum, workloadHealthThreshold,
    workloadIncidentChance } = RECOVERY_DATA.settings;
  const customerStrategy = latestCustomerStrategy(history);
  if (customerStrategy && s.months - customerStrategy.month <= customerLookbackMonths &&
    !history.some(entry => ['RK001', 'HT010'].includes(entry.eventId)) && customerContractEnds(s, customerStrategy)) return 'RK001';
  if (!s.company.hasSuccessor && s.stats.happiness <= workloadHealthThreshold && !history.some(entry => entry.eventId === 'RK003')) {
    const demandingChoices = history.filter(entry => s.months - entry.month <= workloadLookbackMonths && workload.includes(entry.choiceId));
    const incidentChance = Math.min(95, workloadIncidentChance + Math.floor((workloadHealthThreshold - s.stats.happiness) / 2));
    if (demandingChoices.length >= workloadMinimum &&
      recoveryRoll(s, demandingChoices.at(-1).month, 'workload') < incidentChance) return 'RK003';
  }
  return null;
}

function riskySeedApplication(s, choice) {
  const company = s.company;
  if (choice?.action !== 'fund' || !company || company.seedFunded || company.retentionConfirmed || !phase2Burn(company)) return false;
  const history = phase2CompanyHistory(s.phase2.history);
  return RECOVERY_DATA.triggers.spendBeforeProof.includes(history.at(-1)?.choiceId);
}

function seedDeclineChance(s, choice) {
  if (choice.action !== 'fund') return 0;
  const { seedDefaultDeclineChance, seedRiskDeclineChance, seedProvenDeclineChance } = RECOVERY_DATA.settings;
  const chance = riskySeedApplication(s, choice) ? seedRiskDeclineChance
    : s.company?.retentionConfirmed ? seedProvenDeclineChance : seedDefaultDeclineChance;
  return startupPromises(s).backer ? Math.max(4, chance - 12) : chance;
}

function resolvedPhase2Choice(s, event, choice) {
  if (choice.retryAd) {
    const win = recoveryRoll(s,s.months,'advertising') < 52;
    return {...choice,grade:win?'win':'loss',outcome:win?'win':'loss',companyRevenue:win?18:2,
      delta:win?6:-3, headline:win?'初めて広告費を回収':'訪問者の正体',
      result:win?'広告経由で注文が入った。購入後も同じ人に広告を出し続けていた。'
        :'何度も見に来る人が一人いた。広告の表示を確認していた私だった。'};
  }
  if (BUSINESS_PATHS[event.id]) return pathChoice(s,choice);
  if (LIFE_STORIES[event.id]) return lifeStoryOutcome(s,event,choice);
  if (FOUNDER_STORIES[event.id] || REUNIONS[event.id]) return founderStoryOutcome(s, event, choice);
  if (ORIGIN_EVENTS[event.id]) return originOutcome(s,choice);
  if (event.id==='LF002' && !choice.weekend) {
    const take = choice.id==='LF002-C01';
    choice = {...choice,weekend:take ? {
      win:'電話で解決した。先方の担当が「今度こそ休んで」と、うちの製品の使い方を動画にしてくれた。',
      loss:choice.result, cost:1, take:true,
    } : {win:choice.result,loss:'日曜の朝から「緊急」の着信が三件。月曜の会議の出欠確認だった。',cost:1}};
  }
  if (choice.weekend) {
    const {win,loss,cost,take} = choice.weekend;
    const won = recoveryRoll(s,s.months,choice.id) < (take ? 42 : 72);
    return {...choice, usesCurrentAccounts:true, personIncome:0,
      outcome:won?'win':'loss', grade:won?'win':'loss', result:won?win:loss, delta:take ? (won?5:-7) : (won?12:-5),
      headline:take ? (won?'お客さんが作った説明動画':'休日も平日と同じ') : (won?'日曜の朝が戻ってきた':'休日対応、継続中'),
      companyRevenue:s.company.monthlyRevenue,
      companyExpense:Math.max(0,s.company.monthlyExpense-(s.company.lastFounderPay??0))*(won?cost:Math.max(1,cost))};
  }
  if (s.company && ['IP001','IP002','LF002'].includes(event.id)) {
    return { ...choice, usesCurrentAccounts:true, personIncome:0,
      companyRevenue:s.company.monthlyRevenue,
      companyExpense:Math.max(0, s.company.monthlyExpense - (s.company.lastFounderPay ?? 0)) };
  }
  if (LATER_LIFE_PLANS[event.id] || event.followup || event.id === 'GR005') return {
    ...choice,
    companyRevenue: (s.company?.monthlyRevenue ?? 0) * choice.revenueFactor,
    companyExpense: Math.max(0, (s.company?.monthlyExpense ?? 0) - (s.company?.lastFounderPay ?? 0)) * choice.costFactor,
  };
  if (event.id === 'PF001') return {
    ...choice, usesCurrentAccounts: true,
    companyRevenue: s.company.monthlyRevenue * (choice.id === 'PF001-C02' ? 0.90 : 1),
    companyExpense: Math.max(0, s.company.monthlyExpense - (s.company.lastFounderPay ?? 0)),
  };
  if (event.id === 'LC104' && s.company) return {
    ...choice, usesCurrentAccounts: true,
    companyRevenue: s.company.monthlyRevenue,
    companyExpense: Math.max(0, s.company.monthlyExpense - (s.company.lastFounderPay ?? 0)),
  };
  if (choice.id === 'FD003-C03' && s.company.monthlyRevenue > 0) {
    return { ...choice, companyRevenue: s.company.monthlyRevenue };
  }
  if (s.company && ['CO001-C02', 'CO002-C01', 'GR002-C03'].includes(choice.id)) {
    return { ...choice, personIncome: 0, companyRevenue: choice.companyRevenue + (s.company.seedFunded ? 30 : 12) };
  }
  if (TEAM_RESULTS[choice.id]) return teamDecision(s, choice);
  if (CALLBACKS[event.id]) return callbackChoice(s, choice);
  if (BREAKS[event.id]) return breakOutcome(s, choice);
  if (SATIRE_EVENTS[event.id]) return satireOutcome(s, event, choice);
  if (PRESSURE_EVENTS[event.id]) return pressureOutcome(s, event, choice);
  if (CAREER_LIFE_DATA.events[event.id]) return careerLifeChoice(s, event, choice);
  if (HARD_THINGS_DATA.events[event.id]) return incidentDecision(s, event, choice, hardThingChoice(s, event, choice));
  if (['GR004','OR002'].includes(event.id)) return accountDecision(s, choice);
  if (choice.outcomes) return resolvedVarietyChoice(s, event, choice);
  const alternative = RECOVERY_DATA.alternatives[choice.id];
  if (!alternative || recoveryRoll(s, s.months, choice.id) >= alternative.chance) return choice;
  const { id: recoveryOutcome, chance, ...effects } = alternative;
  return {
    ...choice, ...effects, recoveryOutcome,
    companyRevenue: s.company?.seedFunded ? effects.fundedRevenue : effects.companyRevenue,
    companyExpense: s.company?.seedFunded ? effects.fundedExpense : effects.companyExpense,
  };
}

function phase2IpoReady(company) {
  const stableLateStage = company?.stage === 'STABLE' && ['series-b','series-c'].includes(company.growthScale);
  return (company?.stage === 'GROWTH' || stableLateStage) && company.retentionConfirmed && company.seriesAFunded &&
    !company.listed && phase2OperatingBalance(company) > 0 &&
    company.cash >= LISTING_DATA.settings.ipoCashFloor;
}

function fundDeadline(s) {
  if (!['series-b','series-c'].includes(s.company?.growthScale) || s.company.listed) return Infinity;
  const round = phase2CompanyHistory(s.phase2.history).find(e => e.company?.round === 'series_b');
  const maturity = (round?.month ?? s.company.foundedAt ?? s.months) + LISTING_DATA.settings.fundTermMonths;
  // Reserve the last year for diligence, a cancelled audit or a second offer.
  return Math.min(maturity, s.months + (EXIT_LIMIT_AGE - 1) * 12 - phase2AgeMonths(s));
}

// Price the operating business first. Cash and debt belong to shareholders
// at face value, even when a buyer offers less to keep the product alive.
function saleTerms(c, discount = 1, preferenceRatio = 100) {
  const multiple = (phase2Runway(c) ?? Infinity) <= 1 ? 0.25 : phase2OperatingBalance(c) > 0 ? 4 : 1;
  const cap = c.valuation > 0 ? c.valuation * 1.5 : Infinity;
  const business = Math.min(cap, c.monthlyRevenue * 12 * multiple) * discount;
  const equityValue = phase2Round(Math.max(0, c.cash + business - (c.debt ?? 0)));
  const preferredPayment = Math.min(equityValue, phase2Round((c.liquidationPreference ?? 0) * preferenceRatio / 100));
  const proceeds = phase2Round((equityValue - preferredPayment) * (c.ownershipPct ?? 100) / 100);
  return { equityValue, proceeds, ...(preferredPayment ? {preferredPayment} : {}) };
}

function fundExitEvent(s) {
  const c = s.company;
  const cashShort = (phase2Runway(c) ?? Infinity) <= 1;
  const history = phase2CompanyHistory(s.phase2.history);
  const attempted = history.some(e => e.choiceId === 'EX003-C03');
  const cancelled = history.findLast(e => e.cancelIpo);
  const ready = phase2IpoReady(c) && ventureMonths(s) >= 72;
  const canPrepare = ready && !attempted && (!cancelled || s.months - cancelled.month >= 12) &&
    c.cash >= auditFee(c) + LISTING_DATA.settings.ipoCashFloor;
  const id = ready && c.ipoPrepared ? 'EX004' : 'EX003';
  if (id === 'EX004') {
    const risk = hardThingEventId(s, 'IP002', false) ?? nextPressureEvent(s, 'IP002');
    if (risk === 'HT008' || risk === 'PS028') return {id:risk, ...phase2EventById(risk)};
  }
  const event = FUND_EXIT[id];
  const choices = event.choices.filter(choice => {
    if (choice.action === 'prepare_ipo') return canPrepare;
    if (choice.action === 'close') return cashShort;
    return choice.id !== 'EX003-C02' || (!cashShort && !canPrepare);
  }).map(choice => ({
    ...choice, capital:0, personExpense:0, personIncome:0, customerBonus:0, usesCurrentAccounts:true,
    companyRevenue:choice.action === 'list_ipo' || choice.action === 'prepare_ipo' ? c.monthlyRevenue : 0,
    companyExpense:choice.action === 'list_ipo' || choice.action === 'prepare_ipo' ? Math.max(0, c.monthlyExpense - (c.lastFounderPay ?? 0)) : 0,
    ...(choice.action === 'sell' ? {businessDiscount:choice.id === 'EX003-C02' ? .8 : 1} : {}),
  }));
  if (id === 'EX004') return { id, ...event, choices };
  const revised = attempted || (cancelled && s.months - cancelled.month < 12);
  const title = cashShort ? '支払日の前に、買収の返事を' : revised ? '上場の代わりに届いた契約書' : event.title;
  const text = cashShort ? '今の現金では、あとひと月もつかどうか。競合が提示したのは、今月中に契約する場合の値段だ。'
    : revised ? '上場の話が止まった。投資家が探してきた買い手は、監査の指摘事項に一つずつ値引き額を書いてきた。'
      : event.text;
  return { id, ...event, choices, title, text };
}

function listingEventId(s) {
  const elapsed = phase2ElapsedMonths(s);
  if (elapsed < OUTCOME_DATA.settings.horizonMonths) return null;
  const history = s.phase2.history;
  if (s.company) {
    const companyEvents = phase2CompanyHistory(history);
    if (s.company.listed && !companyEvents.some(entry => entry.eventId === 'IP003')) return 'IP003';
    if (ventureMonths(s) >= 72 && phase2IpoReady(s.company)) {
      if (s.company.ipoPrepared) return 'IP002';
      if (!companyEvents.slice(companyEvents.findLastIndex(entry => entry.cancelIpo) + 1)
          .some(entry => entry.eventId === 'IP001')) return 'IP001';
    }
  }
  const lifeEvent = { employee: 'LF001', founder: 'LF002' }[s.phase2.route];
  return lifeEvent && !history.some(entry => entry.eventId === lifeEvent || entry.storySlot===lifeEvent) ? lifeEvent : null;
}

// Draw once per venture. Extra event screens cannot reroll a buyer's timetable.
function buyerMonth(s) {
  const founded = s.company.foundedAt ?? phase2StartMonth(s);
  const draw = recoveryRoll(s, founded, 'buyer-window');
  return founded + (draw < 8 ? 48 : 96 + Math.floor((draw - 8) / 18.4) * 12);
}

function outcomeEventId(s) {
  const history = s.phase2.history;
  if (s.phase2.route === 'between' && history.at(-1)?.company?.sale) return 'EX002';
  if (ventureMonths(s) < GROWTH_DATA.settings.horizonMonths) return null;
  if (!s.company?.retentionConfirmed) return null;
  const companyEvents = phase2CompanyHistory(history);
  const { stage, seriesAFunded, monthlyRevenue, monthlyExpense } = s.company;
  const decision = { GROWTH: 'OR001', STABLE: 'OR002' }[stage];
  if (decision && !(decision === 'OR001' && pricingUsed(s)) && !companyEvents.some(entry => entry.eventId === decision) &&
      !(decision === 'OR002' && (customerDecisionSeen(s) || s.company.exclusiveUntil > s.months))) return decision;
  // A profitable founder-owned business can attract a buyer without raising a round.
  const organicBid = !s.company.seedFunded && monthlyRevenue > monthlyExpense &&
    recoveryRoll(s, s.company.foundedAt, 'organic-bid') < 48;
  const hasOffer = stage === 'STABLE' && monthlyRevenue > monthlyExpense ||
    stage === 'GROWTH' && (seriesAFunded || organicBid);
  const lastDeferral = companyEvents.findLast(entry => entry.deferredSale);
  const saleAvailable = !lastDeferral || s.months - lastDeferral.month >= 12;
  return hasOffer && s.months >= buyerMonth(s) && saleAvailable && !s.company.listed && !companyEvents.some(entry => entry.eventId === 'EX001') ? 'EX001' : null;
}

function growthEventId(s) {
  const elapsed = ventureMonths(s);
  const previous = s.phase2.history.at(-1)?.eventId;
  if (!s.company.retentionConfirmed) {
    return elapsed >= GROWTH_DATA.settings.growthUnlockMonths &&
      s.company.monthlyRevenue > 0 && previous !== 'GR001' ? 'GR001' : null;
  }
  if (s.company.stage === 'GROWTH' && previous !== 'GR003') return 'GR003';
  if (s.company.stage === 'STABLE' && previous !== 'GR004' && previous !== 'GR005') return 'GR004';
  return 'GR002';
}

// A second cut needs to address the payroll left after the first one.
function cashFollowup(s,event,prior) {
  const n=phase2Employees(s.company);
  const cut=prior.some(e=>e.choiceId==='CO002-C01');
  const relapsed=prior.filter(e=>e.choiceId==='CO002-C01').length>=2;
  const title=relapsed ? '再建後、また資金難' : cut ? (n ? '受託だけでは給料が払えない' : '受託だけでも赤字') : '追加資金も底をつく';
  return {id:'CO002',...event,title,contextualChoices:true,
    text:relapsed ? '以前の再建計画を開いた。最終ページの「再発防止策」を書いたのは私だ。' :
      cut ? '支払いの予定表を開いた。受託の入金日より、引き落としのほうが早い。' :
      '前回はお金を入れた。毎月出ていく金額は変わらなかった。今月も支払いが迫る。',
    choices:event.choices.map(c=>{
      if (c.id==='CO002-C02') return {...c,label:'もう一度自腹で補う',
        result:'会社の引き落としに間に合った。今度は自分の通帳とにらめっこだ。'};
      if (c.id!=='CO002-C01' || !cut) return c;
      if (relapsed && n) return {...c,label:'採算の合う案件だけ残す',payrollReset:true,
        result:'受託に絞って人員を整理した。再建計画のファイル名に、また「最終版」が増えた。'};
      return {...c,label:n?'受託で養える人数に絞る':'固定費を最低限まで削る',
        payrollReset:true,result:n?'仕事を残せる人数まで減らした。最後まで使ったのは、解約予定の勤怠ソフトだった。':
          '毎月の契約を片っ端から解約した。解約理由の一番下に「廃業予定」があった。'};
    })};
}

function budgetReview() {
  return { ...phase2EventById('CO002'), id: 'CO002',
    title: '今の予算では次の計画が組めない',
    text: '今の残高では、新しい計画の初月の支出を賄えない。計画を縮めるか、資金の出どころを変えるか。' };
}

// Stop inserting unrelated interludes after enough have appeared in this life.
// A previous choice can still return, and financing, crises and exits stay eligible.
function roomForInterlude(s, forPromise = false) {
  if (!s.company) return true;
  // Keep the last slot for the promised shares if this venture is raising capital.
  const history = s.phase2.history;
  const reserve = !forPromise && s.company.seedFunded && s.background === 'work-contact' &&
    phase2CompanyHistory(history).some(e => e.origin === 'work-contact' && e.choiceId === 'FD003-C01') &&
    !history.some(e => e.eventId === 'NW003');
  return history.filter(({eventId:id,storySlot}) => LIFE_STORIES[id] || storySlot === 'early' || SATIRE_EVENTS[id] || BREAKS[id] ||
    PRESSURE_EVENTS[id] || ORIGIN_EVENTS[id]).length < (reserve ? 2 : 3);
}

function phase2Event(s) {
  if (s.phase2.retry) return SECOND_START;
  const decisions = s.phase2.history.length;
  const last = s.phase2.history.at(-1);
  const route = s.phase2.route;
  const employment = route === 'employee' ? phase2EmploymentPeriod(s) : null;
  if (employment && employment.remaining <= 0) return employmentLaunchEvent(s);
  let id;
  if (s.company) {
    if (s.company.foundedAt === s.months) {
      const event = phase2EventById('FD003');
      if (!s.phase2.history.some(e => e.eventId === 'FD003')) return launchContext(s, originLaunch(s, event));
      const proof = phase2HasCustomer(s) && (!s.company.maintenance || s.flags.paid_pilot || startupPromises(s).partner);
      const text = s.company.maintenance
        ? '前職の保守代が入金された。今回の発注書の契約期間は一回分。次に請求する仕事を決めたい。'
        : proof
          ? '小さな試験導入があった。次の請求書からは法人名義だ。先方の注文書には、まだ「試験」の二文字がある。'
          : '法人口座はできた。入金欄は空白。先に試験導入の商談に行くか、受託の請求書を一本作るか？';
      return { ...event, id: 'FD003', title: '二社目の最初の売上', text:(s.company.cofounder==='active'?'新しい相棒が最初の取引先を探している。':'今度は一人で決められる。')+text,
        choices: event.choices.filter(choice => choice.id !== 'FD003-C03' || s.company.familyHousingOffered).map(choice => s.company.leanLaunch ? { ...choice, companyExpense: Math.max(0, choice.companyExpense - 1) } : choice).map(choice => choice.id === 'FD003-C01' && !proof ? {
          ...choice, label: '法人で試験導入先を開拓する',
        } : choice.id === 'FD003-C02' && !proof ? {
          ...choice, label: '法人で受託から始める',
          result: '小さな集計業務を請け負った。最初の入金は自社製品とは別の仕事からだった。', delta: -3,
        } : choice),
      };
    }
    if (s.months >= fundDeadline(s)) return fundExitEvent(s);
    const runway = phase2Runway(s.company);
    const needsCash = runway !== null && runway <= 1;
    const recovery = recoveryEventId(s);
    if (recovery === 'RK002') id = recovery;
    else if (needsCash) id = 'CO002';
    else if (s.phase2.livingAdvance > 0 && !s.phase2.coverPlan && !pendingInvestorMeeting(s)) {
      return contractAftermath(s, { id: 'PF001', ...phase2EventById('PF001') });
    }
    else if (phase2CompanyHistory(s.phase2.history).findLast(entry => entry.company?.round || entry.eventId === 'CO003')?.company?.round === 'seed') {
      return companyOffer(s,{ id:'CO003', ...phase2EventById('CO003') });
    } else if (recovery) id = recovery;
    else id = nextScaleRound(s, phase2CompanyHistory(s.phase2.history)) ?? listingEventId(s) ?? outcomeEventId(s) ?? laterLifeEventId(s) ?? growthEventId(s) ??
      (s.company.seedFunded ? 'CO003' : 'CO001');
    const proposal = capitalProposal(s,id);
    if (proposal) return proposal;
    const tender = tenderFollowup(s, id);
    if (tender) return tender;
    const callback = nextCallback(s, id);
    if (callback) {
      const event = callbackWithHistory(s, callback);
      if (event.choices.every(c => !phase2Statement(s, callbackChoice(s, c)).reason)) return event;
    }
    const memory = nextLifeStory(s,id);
    if (memory) return memory;
    const opportunity = nextBreak(s, id);
    if (opportunity && (opportunity === 'GB002' || roomForInterlude(s))) {
      const incident = opportunity !== 'GB002' && nextOriginEvent(s, id);
      if (incident) return incident;
      const event = { id: opportunity, ...BREAKS[opportunity] };
      if (opportunity === 'GB003' && s.flags.demo_sponsor && phase2AgeMonths(s) < 30 * 12) event.text = '学生ビジコンで実演料をくれた協賛企業が、業界団体の会報にうちを載せてくれた。学生時代の写真付きで。';
      else if (opportunity === 'GB003' && s.flags.founder_adviser && phase2AgeMonths(s) < 30 * 12) event.text = '相談役を引き受けた友人が、勤務先の勉強会でうちを紹介した。資料は業界団体の会報に転載された。最後のページにあなたの携帯番号がある。';
      if (opportunity === 'GB002') event.text = lostAccount(phase2CompanyHistory(s.phase2.history)).eventId === 'HT011'
        ? '仕様書だけ持っていった購買部から電話。「落札した会社が仕様を読めないので、お願いできますか」'
        : '契約を切った取引先が戻ってきた。「前の条件でお願いできますか」。前の見積書には有効期限がある。';
      if (event.choices.every(c => !phase2Statement(s, breakOutcome(s, c)).reason)) return event;
    }
    if (id !== 'RK002' && id !== 'RT001') id = hardThingEventId(s, id, needsCash) ?? id;
  } else if (route === 'founder' && ['restart', 'independent'].includes(last && recordedPhase2Choice(last).action)) {
    id = 'FD004';
  } else if (route === 'between' || (route === 'founder' && s.stats.cash < 0)) {
    id = outcomeEventId(s) ?? (route === 'between' ? laterLifeEventId(s) : null) ?? 'RC001';
  } else if (route === 'advisor' || route === 'ceo') {
    id = laterLifeEventId(s) ?? (route === 'advisor' ? 'AD001' : 'AD002');
  } else if (route === 'employee') {
    id = employmentEventId(s, employment.elapsed);
    if (id === 'WK003') {
      const offer = jobExitPrompt(s);
      if (offer) return offer;
    }
  } else {
    id = laterLifeEventId(s) ?? listingEventId(s) ?? (decisions === 0 ? 'FD001' : decisions < 3 ? 'FD002' : 'FD004');
  }
  // Let a family decision return before routine work fills the remaining years.
  if (s.company && ['GR002','GR003','GR004','LF002','LC104','LP001','LP002'].includes(id)
    && s.phase2.history.some(e=>['partner','child'].includes(e.lifeSignal))) {
    const family = careerLifeEventId(s,id);
    if (['PL006','PL009'].includes(family)) id=family;
  }
  if (id === 'WK003' && last?.eventId === 'WK003' && !last.eventTitle) {
    const event = phase2EventById('WK003');
    return { ...event, id, title:'退職届の提出期限', text:'前回は残ると決めた。次の担当表が回ってきた。ここに名前を書くと、また引き継ぎが増える。',
      contextualChoices:true, choices:event.choices.map(c => c.action === 'independent'
        ? {...c, label:'次の担当を引き受けず、独立する', result:'担当表から自分の名前を外し、登記書類に書いた。'}
        : {...c, label:'引き継ぎの準備をしながら働く',result:'引き継ぎ資料を作った。後任の名前だけはまだ空欄だ。'}) };
  }
  if (id === 'FD004' && startupPromises(s).spinout) {
    const event = phase2EventById(id);
    return { ...event, id, title: '前職から最初の発注書',
      text: '独立後に引き継ぐ約束だった保守の依頼が届いた。返答期限は今日。他の仕事や法人設立を優先すれば、この発注は流れる。',
      choices: event.choices.map(c => c.id === 'FD004-C01' ? { ...c, label: '個人で初回の保守を受ける' } : c) };
  }
  if (id === 'FD004' && last?.eventId === 'FD004') id = 'FD005';
  const interlude = roomForInterlude(s);
  const pressure = interlude || id === 'IP002' ? nextPressureEvent(s, id) : null;
  // Personal promises can replace an ordinary incident. Never delay a crisis or a deal.
  const replaceable = pressure && PRESSURE_EVENTS[pressure].prerequisite !== 'private';
  if (replaceable || s.company?.growthScale === 'series-b') {
    const incident = nextOriginEvent(s, id);
    if (incident && (replaceable || incident.id === 'NW003')) return incident;
  }
  // Reuse the introduction slot. A new team and a scaled company each
  // get a fresh chance even if unrelated incidents used the early allowance.
  if (pressure === 'PS005' && recoveryRoll(s,s.months,'intro') < 78) {
    const story = nextFounderStory(s,'early');
    if (story) return story;
  }
  if (s.company && !pressure && ['GR002','GR003','GR004','OR001','OR002'].includes(id)) {
    const band = founderStoryBand(phase2Employees(s.company));
    if (band !== 'early' && recoveryRoll(s,s.months,'team-story') < (band === 'scale' ? 90 : 54)) {
      const story = nextFounderStory(s,band);
      if (story) return story;
    }
  }
  id = pressure ?? (route === 'employee' ? id : careerLifeEventId(s, id));
  if (!(id === 'GR004' && s.company?.exclusiveUntil > s.months)) id = variedPhase2EventId(s, id);
  const shareholder = shareholderAgenda(s,id);
  const satire = shareholder ?? (interlude ? nextSatireEvent(s, id) : null);
  if (satire) {
    const incident = !shareholder && nextOriginEvent(s, id);
    if (incident) return incident;
    const event = { id: satire, ...SATIRE_EVENTS[satire] };
    if (event.choices.some(choice => !phase2Statement(s, resolvedPhase2Choice(s, event, choice)).reason)) {
      return event;
    }
  }
  if (id === 'LP002') {
    const reward = lateReward(s,id);
    if (reward) return reward;
  }
  if (id === 'LP001' || id === 'LP002') {
    const blocked = id === 'LP001' ? pricingUsed(s) :
      s.phase2.history.some(e=>['GR001','BV003','RK001','OP002'].includes(e.eventId));
    if (blocked || recoveryRoll(s, s.months, 'life-' + id) < (id === 'LP001' ? 80 : 55)) {
      const story = nextFounderStory(s, id);
      if (story) return story;
    }
    if (blocked) id = 'GR002';
  }
  if (id === 'PF102') {
    const source = phase2CompanyHistory(s.phase2.history).find(entry => entry.eventId === 'LP002');
    return planFollowup(s, source);
  }
  let event = phase2CompanyEvent(phase2EventById(id), s.company, s.phase2.history);
  if (LATER_LIFE_PLANS[id]) {
    const plan = { id, ...event };
    return event.choices.some(choice => !phase2Statement(s, resolvedPhase2Choice(s, plan, choice)).reason)
      ? plan : budgetReview();
  }
  if (PRESSURE_EVENTS[id]) return pressureEventWithContext(s, id, event);
  if (id==='PL009' && !phase2Employees(s.company) && s.company?.cofounder!=='active') {
    return {...event,id,choices:event.choices.map((c,i)=>i?c:{...c,label:'商談をずらして応援する',
      win:'朝一番に商談を済ませた。ゴール前で応援できた。',loss:'面談は延期に。応援のあと、校門の前で次の日程を調整した。'})};
  }
  if (id==='PL006' && !phase2Employees(s.company) && s.company?.cofounder!=='active') {
    return {...event,id,choices:event.choices.map((c,i)=>i?c:{...c,label:'受注を絞って子どもを迎える',
      win:'仕事を減らし、家族が増えた。初めて休業日をサイトに載せた。',loss:'家族が増えた。寝かしつけの後が、もう一度始業時間になった。'})};
  }
  if (HARD_THINGS_DATA.events[id] || SCALE_EVENTS[id]) return { id, ...event };
  if (id === 'CO001' || id === 'CO003') {
    const followup = earlyCompanyFollowup(s,id);
    if (followup) return followup;
  }
  if (id==='CO003' || id==='OR002') event=companyOffer(s,{id,...event});
  if (id==='LF002' || id==='LC104') {
    const reunion=nextReunion(s,id);
    if (reunion) return reunion;
  }
  if (id === 'CO001' && !phase2HasCustomer(s)) return { id, ...event,
    choices: event.choices.map(c => c.id === 'CO001-C02' ? { ...c, label:'知人の紹介で受託案件を探す' } : c) };
  if (id==='CO002' || id==='RK002') {
    const prior=phase2CompanyHistory(s.phase2.history).filter(e=>e.eventId===id);
    if (prior.length && id==='CO002') return cashFollowup(s,event,prior);
    if (prior.length && id==='RK002') event = {...event,contextualChoices:true,
      title:'投資委員会、また来月',text:'投資家から「前回よりずっと良いです」。次の面談の招待状だけが届いた。',
      choices:event.choices.map((c,i)=>i===0 ? {...c,label:'出資を待たず受託を取る',
        result:'受託の入金が先に来た。投資家から「資金繰りに余裕があるなら、もう少し様子を」。'} :
        i===1 ? {...c,label:'使われない機能を切る',result:'機能を削り、利用記録を送った。投資家のアカウントは一度も使われていなかった。'} : c)};
  }
  if (id === 'EX002') return { id, ...event, choices: event.choices.filter(choice => choice.id !== 'EX002-C01') };
  if (!s.company || PHASE2_DATA.events[id]) return { id, ...event };
  const seeded = Boolean(s.company.seedFunded);
  const recentProposal = phase2CompanyHistory(s.phase2.history).some(e =>
    CAPITAL_EVENTS[e.eventId] && s.months - e.month < 18);
  const choices = event.choices.filter(choice =>
    (choice.action !== 'series_a' || (seeded && !s.company.seriesAFunded)) &&
    (choice.action !== 'fund' || (!seeded && !recentProposal))
  );
  const availableChoices = seeded ? choices.map(choice => ({
    ...choice, companyRevenue: choice.fundedRevenue, companyExpense: choice.fundedExpense,
  })) : choices;
  const decided = id === 'GR004' && customerDecisionSeen(s);
  if (!decided && availableChoices.every(choice =>
    phase2Statement(s, choice.outcomes ? choice : resolvedPhase2Choice(s, { ...event, id }, choice)).reason)) {
    return budgetReview();
  }
  if (id === 'GR004' && !decided && s.company.exclusiveUntil > s.months) {
    return { ...event, id, text: '新しい大口客から直販を頼まれた。シードで結んだ独占契約が満了するまでは、直販の契約を結べない。',
      choices: availableChoices.filter(choice => choice.id !== 'GR004-C01') };
  }
  const finalPeriod = phase2AgeMonths(s) >= (lifeEndAge(s) - 3) * 12;
  const routine = ['GR002', 'GR003', 'GR004'].includes(id);
  const lastContract = routine && s.phase2.history.findLast(e => OPERATING_DECISIONS[e.eventId]);
  const contractDue = !lastContract || s.months - lastContract.month >= 12;
  const finalMonth = phase2AgeMonths(s) >= lifeEndAge(s) * 12 - 1;
  if (routine && finalPeriod && (contractDue || finalMonth)) return operatingDecision(s, true);
  const seriesA = id === 'GR003' && seeded && !s.company.seriesAFunded && phase2Employees(s.company) >= 2;
  const context = seriesA ? {title:'3億円で採用を増やす？'} : growthDecisionContext(s, id, event, availableChoices);
  const seenPrompt = routine && phase2CompanyHistory(s.phase2.history).some(e =>
    e.eventId === id && (e.eventTitle ?? phase2EventById(id).title) === (context.title ?? event.title));
  if (routine && (finalPeriod || decided || seenPrompt || repeatedGrowthDecision(s, id))) {
    if (recentOperatingMonths(s) >= operatingWindow(s)) return operatingDecision(s, finalPeriod);
    const operation = { id: 'GR005', ...GROWTH_DATA.events.GR005 };
    return phase2Statement(s, resolvedPhase2Choice(s, operation, operation.choices[0])).reason
      ? budgetReview() : operation;
  }
  if (seriesA) {
    return { id, ...event, ...context,
      text:'投資家から増資の提案。採用計画に書いた人数を見て、先にオフィスの解約条件を調べた。',
      contextualChoices:true, choices:availableChoices.map(c => {
        if (c.id === 'GR003-C02') return {...c,label:'増資せず今の客を優先する',
          result:'移転を見送った。投資家より先に、大家さんが喜んだ。'};
        if (c.id === 'GR003-C03') return {...c,label:'事業と人員を絞る',
          result:'拡大を見送り、人員を減らした。空いた会議室で、採用サイトを閉じた。'};
        return c;
      }) };
  }
  if (id === 'GR001') {
    const path = firstBusinessPath(s);
    if (path) return path;
  }
  const prompt = contractAftermath(s, { id, ...event, choices: availableChoices, ...context });
  return id==='LF002' ? weekendCall(s,prompt) : prompt;
}

function phase2CompanyEvent(event, company, history = []) {
  const small = event.smallTeam;
  if (!company || !small || phase2Employees(company) >= small.below) return event;
  const repeatClient = small.repeatClient && recurringContractWork(phase2CompanyHistory(history));
  const variant = repeatClient ? small.repeatClient : phase2Employees(company) === 0 ? small.solo : null;
  const { title, art, text, choices } = variant ? { ...small, ...variant } : small;
  return {
    ...event, art: art ?? event.art, teamCopy: true, title: title ?? event.title, text,
    choices: event.choices.filter(choice => choices[choice.id] !== null).map(choice => ({
      ...choice, ...choices[choice.id],
    })),
  };
}

function phase2ChoiceLabel(s, choice) {
  if (choice.action !== 'fund') return choice.label;
  if (choice.id === 'VC001-C01' && !s.phase2.investorMeeting?.eventId) return choice.label;
  if (startsInvestorMeeting(s, choice)) return '投資家と面談する';
  return investorChoiceById(s.phase2.investorMeeting?.choiceId)?.decision === 'redirect'
    ? '別の投資家に出資を打診する' : '投資家に出資を打診する';
}

function recordedPhase2Choice(entry) {
  const original = phase2EventById(entry.eventId).choices.find(item => item.id === entry.choiceId);
  const choice = { ...original, ...entry.teamChoice, ...(entry.selectedLabel ? { label: entry.selectedLabel } : {}) };
  if (entry.company?.sale?.proceeds===0 && entry.eventId==='EX001') {
    const reason = entry.company.sale.equityValue===0 ? '借入を差し引くと株式の値段はゼロ。' : '優先分配で売却代金は残らなかった。';
    return {...choice,result:reason+'買い手に会社を引き渡し、自分の管理者権限を外した。'};
  }
  if (entry.company?.closing && entry.company.insolvent !== undefined && !entry.hardThingEffect) {
    const result = entry.company.insolvent
      ? '営業を止め、未払い分の精算に残金を充てた。株主への分配はゼロだった。'
      : entry.company.founderPayout > 0
        ? '取引を終え、最後の支払いを済ませた。残った現金から持分に応じた分配を受けた。'
        : '取引を終え、最後の支払いを済ませた。自分への分配は残らなかった。';
    return { ...choice, result };
  }
  if (entry.lifeResult) return { ...choice, result: entry.lifeResult, action: entry.resolvedAction ?? choice.action };
  const outcome = choice.outcomes?.find(item => item.outcome === entry.eventOutcome);
  if (outcome) return { ...choice, result: outcome.result, action: entry.resolvedAction ?? choice.action };
  if (entry.recoveryOutcome) {
    const alternative = RECOVERY_DATA.alternatives[choice.id];
    if (alternative?.id === entry.recoveryOutcome) return { ...choice, result: alternative.result };
  }
  if (entry.customerRenewed) return { ...choice, result: `${choice.result} 主な取引先との契約は更新された。` };
  if (entry.choiceId === 'FD001-C03' && entry.personal.income < entry.personal.livingCost) {
    return { ...choice, result: STARTING_PROFILES.partialLivingResult };
  }
  const investorChoice = investorChoiceById(entry.investorChoiceId);
  return investorChoice ? { ...choice, label: investorChoice.label, result: investorChoice.result } : choice;
}

function investorChoiceById(id) {
  return investorEventById(id?.slice(0, 5))?.choices.find(choice => choice.id === id);
}

function investorEventById(id) {
  return id === 'CO004' || !id ? CHARACTER_EVENTS.investor : SEED_MEETINGS.find(event => event.id === id);
}

function phase2Milestone(entry) {
  if (!entry) return '';
  if (entry.eventId==='RE001') return '二社目を設立した';
  if (entry.company?.round === 'ipo') return '株式を上場した';
  if (entry.company?.sale) return '会社の株式を売却した';
  if (entry.company?.closing) return '事業をたたむ';
  const hardMilestone = hardThingMilestone(entry);
  if (hardMilestone) return hardMilestone;

  if (SCALE_ROUNDS[entry.company?.round]) return SCALE_ROUNDS[entry.company.round].name + '調達が決まった';
  if (entry.company?.round === 'series_a') return 'シリーズA調達が決まった';
  if (entry.company?.round === 'family') return '父が株主になった';
  if (entry.company?.round === 'down') return '前回より低い評価額で調達した';
  if (entry.company?.raised) return '外部調達が決まった';
  if (entry.hardThingEffect === 'oust') return '創業者がCEOを退任した';
  if (entry.eventId === 'HT001') return '共同創業者が離脱した';
  if (entry.formation || ['FD002-C01', 'FD004-C03'].includes(entry.choiceId)) return '法人を設立した';
  const careerMilestones = {
    independent: '会社員から独立へ',
    reemploy: '再就職へ',
    restart: 'もう一度、起業する',
    promote: '部門を任された',
    switch_job: '次の職場へ',
    advise: '週数日の顧問になった',
    hire_ceo: '別の会社のCEOに就任した',
    delegate: '後継者に経営を任せた',
    retire: '仕事を引き継ぎ、引退した',
  };
  return careerMilestones[recordedPhase2Choice(entry).action] ?? '';
}

function phase2Salary(s, action) {
  const { largeSalary, startupSalary, defaultSalary } = PHASE2_DATA.settings;
  const { takeHomeRate, raisePerYear, optionPayCut } = CAREER_LIFE_DATA.settings;
  if (action === 'reemploy' || action === 'switch_job') return phase2Round(defaultSalary * takeHomeRate / 100);
  if (s.phase2.route !== 'employee' || action === 'independent') return 0;
  const salaries = { '大手・外資系企業': largeSalary, 'スタートアップ': startupSalary };
  const promotion = action === 'promote' || s.phase2.leadsDepartment ? OUTCOME_DATA.settings.promotionPay : 0;
  const raise = Math.min(5, Math.floor((s.months - phase2CareerStartMonth(s)) / 12)) * raisePerYear;
  const optionPay = careerLifeHasOptions(s) ? optionPayCut : 0;
  return phase2Round(((salaries[s.employer] ?? defaultSalary) + promotion + raise - optionPay) * takeHomeRate / 100);
}

function phase2Round(amount) {
  return Math.round(amount * 100) / 100;
}

function phase2CompanyStage(s, choice) {
  if (choice.id === 'CO003-C01' && s.company.retentionConfirmed) return 'GROWTH';
  const stages = { confirm_retention: 'PMF_SEARCH', pivot: 'PMF_SEARCH', expand: 'GROWTH', stabilize: 'STABLE' };
  return stages[choice.action] ?? s.company?.stage ?? 'EARLY';
}

// The founding owner is excluded. Infer the count only for saves made before staff were tracked.
function estimatedEmployees(monthlyOperatingExpense) {
  return Math.floor(Math.max(0, monthlyOperatingExpense) / CAREER_LIFE_DATA.settings.staffCost);
}

function phase2Employees(company) {
  if (!company) return 0;
  return company.employees ?? estimatedEmployees((company.monthlyExpense ?? 0) - (company.lastFounderPay ?? 0));
}

function phase2GrowthScale(company, choice) {
  if (SCALE_ROUNDS[choice.action]) return SCALE_ROUNDS[choice.action].scale;
  if (choice.action === 'series_a') return 'series-a';
  if (choice.action === 'fund') return 'seed';
  return company?.growthScale;
}

function scaleRevenueFactor(scale) {
  return ({ seed: 2.5, 'series-a': 10, 'series-b': 22, 'series-c': 45 }[scale] ?? 1);
}

function scaleCostFactor(scale) {
  return ({ 'series-a': 2, 'series-b': 4, 'series-c': 7 }[scale] ?? 1);
}

function phase2StaffAfter(s, event, choice) {
  const employees = phase2Employees(s.company);
  const scale = phase2GrowthScale(s.company, choice);

  if (choice.staffLoss) return Math.max(0, employees - choice.staffLoss);
  if (event.id === 'HT007' && choice.outcome === 'loss') return Math.floor(employees / 2);
  if (['shrink', 'rescueShrink', 'stepDownShrink', 'ipoCancel'].includes(choice.effect) ||
      ['GR003-C03', 'OR001-C03'].includes(choice.id)) {
    return Math.floor(employees * 0.7);
  }
  if (choice.id === 'CO002-C01') {
    const half = Math.floor(employees / 2);
    if (!choice.payrollReset) return half;
    const budget = choice.companyRevenue * scaleRevenueFactor(scale) - choice.companyExpense * scaleCostFactor(scale);
    const affordable = Math.floor(Math.max(0, budget - PHASE2_DATA.settings.founderSalary) / 60);
    return Math.min(half,affordable);
  }
  if (choice.id === 'RK001-C01') return Math.floor(employees * 0.75);
  if (!scale) {
    if (choice.id === 'LP002-C01') return Math.floor(employees * 0.75);
    const newWork = ['OR002-C01', 'GR001-C02'].includes(choice.id);
    const expanding = choice.action === 'expand';
    if (!expanding && !newWork && !choice.referrals) return employees;
    const hires = choice.referrals ?? (expanding && employees > 0 ? 2 : 1);
    return Math.max(employees, Math.min(15, employees + hires));
  }
  if (choice.referrals) return employees + choice.referrals;
  if (choice.staffTarget) {
    const partialSeedHiring = s.company?.partialSeed && event.id === 'CO003';
    return Math.max(employees, partialSeedHiring ? Math.ceil(choice.staffTarget / 2) : choice.staffTarget);
  }
  if (choice.action === 'expand') {
    const limit = { seed: 22, 'series-a': 55, 'series-b': 200, 'series-c': 400 }[scale];
    return Math.max(employees, Math.min(limit, employees + 4));
  }
  return employees;
}

function isHardThingChoice(choice) {
  return Boolean(choice.effect && (HARD_THINGS_DATA.effects[choice.effect] || ['pressure', 'oust'].includes(choice.effect)));
}

function phase2CompanyStatement(s, choice, customerBonus, months) {
  if (!s.company && !choice.capital) return null;
  const { investment, preMoney, founderSalary } = PHASE2_DATA.settings;
  const { seriesAInvestment, seriesAPreMoney, stableFounderSalary } = GROWTH_DATA.settings;
  const { ipoRaise, ipoPreMoney } = LISTING_DATA.settings;
  const before = s.company?.cash ?? 0;
  const ownershipBefore = s.company?.ownershipPct ?? 100;
  const specialRound = choice.raise ? { amount: choice.raise, preMoney: choice.preMoney ?? (s.company.seedFunded ? seriesAPreMoney : preMoney) } : null;
  const bigRound = SCALE_ROUNDS[choice.action];
  const ipoAmount = ({ 'series-b': 150000, 'series-c': 500000 })[s.company?.growthScale] ?? ipoRaise;
  const profitableLateStage = s.company?.growthScale === 'series-c' &&
    s.company.monthlyRevenue >= 20000 && s.company.monthlyRevenue >= s.company.monthlyExpense * 1.1;
  const publicMarketValue = profitableLateStage ? s.company.monthlyRevenue * 12 * 40 : 0;
  const ipoValue = Math.max(ipoPreMoney, Math.round((s.company?.valuation ?? 0) * 1.25), Math.round(publicMarketValue));
  const round = bigRound ?? specialRound ?? {
    fund: { amount: investment, preMoney },
    series_a: { amount: seriesAInvestment, preMoney: seriesAPreMoney },
    list_ipo: { amount: ipoAmount, preMoney: ipoValue },
  }[choice.action];
  const raised = round?.amount ?? 0;
  const roundName = bigRound ? choice.action : { family_invest: 'family', fund: 'seed', series_a: 'series_a', list_ipo: 'ipo' }[choice.action];
  const closing = choice.action === 'close';
  const selling = choice.action === 'sell';
  const customerStrategy = choice.id.startsWith('RK001-') && !closing
    ? latestCustomerStrategy(phase2CompanyHistory(s.phase2.history)) : null;
  const diversified = RECOVERY_DATA.triggers.diversify.includes(customerStrategy?.choiceId);
  const { diversifiedRevenuePerMonth, diversifiedFundedRevenuePerMonth } = RECOVERY_DATA.settings;
  const retainedRevenue = diversified ? (s.company.seedFunded ? diversifiedFundedRevenuePerMonth : diversifiedRevenuePerMonth) : 0;
  const closingCostsOnly = closing || selling;
  const scale = phase2GrowthScale(s.company, choice);
  const employees = closingCostsOnly ? 0 : phase2StaffAfter(s, { id: choice.id.split('-')[0] }, choice);
  const payroll = scale ? employees * 60 : 0;
  const alreadyAtScale = choice.usesCurrentAccounts || isHardThingChoice(choice) || Boolean(CAREER_LIFE_DATA.events[choice.id.split('-')[0]]);
  const revenueFactor = alreadyAtScale || choice.action === 'fund' ? 1
    : scaleRevenueFactor(scale);
  const costFactor = alreadyAtScale ? 1
    : scaleCostFactor(scale);
  const previousStaff = phase2Employees(s.company);
  const organic = !scale && !closingCostsOnly ? organicAccounts(s, choice, employees, alreadyAtScale) : null;
  const revenue = Math.max(0, (choice.companyRevenue + customerBonus + retainedRevenue) * revenueFactor +
    (organic?.delivery ?? 0)) * (choice.revenueMultiplier ?? 1) * months + (choice.customerAdvance ?? 0);
  const runningCost = scale && alreadyAtScale ? Math.max(payroll, choice.companyExpense)
    : Math.max(organic?.payroll ?? 0, choice.companyExpense * costFactor + payroll + (organic?.wageChange ?? 0));
  const loan = choice.guaranteedLoan ?? 0;
  const available = before + choice.capital + raised + revenue + loan;
  // Settle outstanding payroll and the last month's commitments before any distribution.
  const failedRescue = closing && ['bankFail', 'close'].includes(choice.effect);
  const lastPayroll = scale ? previousStaff * 60 : organicWages(previousStaff);
  const windingDown = closing ? Math.max(lastPayroll,
    (s.company.monthlyExpense ?? 0) - (s.company.lastFounderPay ?? 0), failedRescue ? available : 0) : 0;
  const expensesDue = closing ? windingDown : runningCost * months;
  const expense = closing || isHardThingChoice(choice) ? Math.min(Math.max(0, available), expensesDue) : expensesDue;
  // A settlement or prize belongs to this decision, never to next month's run rate.
  const operatingCash = phase2Round(available - expense + (choice.storyCash ?? 0));
  // The base salary comes from current surplus. Top it up only with cash
  // in excess of debt and a reserve for three months of operations.
  const reserve = Math.max(120, 3 * runningCost) + (s.company?.debt ?? 0);
  const surplus = Math.max(0, revenue - expense);
  const payBudget = Math.max(Math.min(surplus, 12 * months), operatingCash - reserve);
  const stablePay = Math.min(stableFounderSalary * months, payBudget);
  const delegated = choice.action === 'delegate' || s.company?.hasSuccessor;
  const adviserPay = RETIREMENT_DATA.settings.adviserPay * months;
  let payLimit = raised || s.company?.seedFunded ? founderSalary * months : stablePay;
  if (choice.action === 'family_invest') payLimit = 0;
  if (delegated) payLimit = s.company.seedFunded ? adviserPay : Math.min(adviserPay, Math.max(0, revenue - expense));
  const founderPay = closing || selling ? 0 : Math.min(payLimit, Math.max(0, operatingCash));
  const cash = phase2Round(operatingCash - founderPay);
  const debt = (s.company?.debt ?? 0) + loan;
  const debtPaid = closing || selling ? Math.min(Math.max(0, cash), debt)
    : Math.min(debt, Math.max(0, revenue - expense - founderPay), 40 * months);
  const debtAfter = phase2Round(debt - debtPaid);
  const guaranteedDebt = Math.max(0, (s.company?.guaranteedDebt ?? 0) + loan - debtPaid);
  const insolvent = closing && (failedRescue || debtAfter > 0 || expensesDue > expense);
  const payout = closing && !insolvent ? phase2Round(Math.max(0, cash - debtPaid)) : 0;
  const priorityPayout = Math.min(payout, s.company?.liquidationPreference ?? 0);
  const founderPayout = phase2Round((payout - priorityPayout) * ownershipBefore / 100);
  const sale = selling ? saleTerms(s.company, choice.businessDiscount, choice.preferenceRatio) : null;
  if (sale && choice.effect === 'saleDeal') sale.originalProceeds = saleTerms(s.company).proceeds;
  const ownershipAfter = round ? phase2Round(ownershipBefore * round.preMoney / (round.preMoney + raised))
    : phase2Round(ownershipBefore * (1 - (choice.equityTransfer ?? 0) / 100));
  return {
    before, capital: choice.capital, raised, revenue, expense, founderPay, closing, payout, debtPaid, founderPayout,
    ...(closing ? { insolvent, priorityPayout, unpaidBills: phase2Round(expensesDue - expense) } : {}),
    ...(choice.storyCash ? {storyCash:choice.storyCash} : {}),
    ...(loan ? { loan } : {}),
    ...(debt ? { debtAfter, guaranteedDebt } : {}),
    ...(closing && guaranteedDebt ? { personalGuarantee: guaranteedDebt } : {}),
    ...(roundName || choice.preMoney ? { round: roundName ?? 'down', valuation: round.preMoney + raised } : {}),
    employees,
    ...(organic ? { orders: organic.orders } : {}),
    employeesBefore: previousStaff,
    ...(scale ? { growthScale: scale } : {}),
    ...(sale ? {sale} : {}),
    after: phase2Round(cash - debtPaid - payout), ownershipBefore,
    ownershipAfter: selling ? 0 : ownershipAfter,
  };
}

function phase2PeriodStatement(s, choice, months) {
  const customerBonus = phase2HasCustomer(s) ? choice.customerBonus : 0;
  const company = phase2CompanyStatement(s, choice, s.company ? customerBonus : 0, months);
  const recoveryEmployment = choice.action === 'reemploy' ||
    (s.phase2.route === 'employee' && choice.action !== 'independent' && choice.action !== 'switch_job' &&
      s.phase2.history.some(entry => entry.choiceId === 'RC001-C01'));
  const advising = choice.action === 'advise' ||
    s.phase2.route === 'advisor' && !['hire_ceo', 'restart'].includes(choice.action);
  const advisorPay = (advising ? OUTCOME_DATA.settings.advisorMonthlyPay : 0) * months;
  const ceo = choice.action === 'hire_ceo' || s.phase2.route === 'ceo' && !['advise', 'restart'].includes(choice.action);
  const ceoPay = (ceo ? OUTCOME_DATA.settings.hiredCeoSalary : 0) * months;
  const livingCost = phase2LivingCost(s, months) - (choice.id === 'FD003-C03' ? 4 * months : 0);
  const regularSalary = phase2Salary(s, choice.action) * months;
  const salary = recoveryEmployment ? Math.max(regularSalary, livingCost + 2 * months) : regularSalary;
  // The team lead event offers a one-off bonus.
  const incomeMonths = choice.id.startsWith('WK004-') ? 1 : months;
  const lateLifeChoice = RETIREMENT_DATA.events[choice.id.split('-')[0]];
  const personIncome = lateLifeChoice && s.phase2.route !== 'founder' ? 0 : choice.personIncome;
  const regularIncome = (personIncome + (company ? 0 : customerBonus)) * incomeMonths;
  // Emergency contracting covers basic living costs and leaves a small reserve.
  const recovering = ['RC001-C02', 'FD004-C02'].includes(choice.id);
  const selfEmployed = s.phase2.route === 'founder' && !company &&
    ['LC103', 'LC104', 'LC106', 'RT001'].includes(choice.id.split('-')[0]);
  const reserve = choice.reservePerMonth ?? (recovering ? 4 : null);
  const incomeFloor = reserve !== null ? livingCost + reserve * months : selfEmployed ? livingCost : 0;
  const income = Math.max(regularIncome, incomeFloor) + (choice.personBonus ?? 0);
  const expense = choice.personExpense * incomeMonths + (choice.oneOffCost ?? 0);
  const founderPay = company?.founderPay ?? 0;
  const distribution = company?.founderPayout ?? 0;
  const saleProceeds = company?.sale?.proceeds ?? 0;
  const cashAfterCosts = phase2Round(s.stats.cash + salary + advisorPay + ceoPay + income + founderPay +
    distribution + saleProceeds - livingCost - expense - choice.capital);
  // Only ordinary living costs can be bridged. Investment and optional expenses
  // must remain affordable. Outstanding bills are included in personal debt.
  const balanceDue = s.phase2.livingAdvance ?? 0;
  const gap = Math.max(0, phase2Round(-cashAfterCosts - expense - choice.capital));
  const covered = s.phase2.coverPlan || choice.id.startsWith('PF001-');
  const maintenanceIncome = covered ? phase2Round(gap + balanceDue) : 0;
  const advance = covered ? 0 : gap;
  const available = phase2Round(cashAfterCosts + maintenanceIncome + advance);
  const repaid = Math.min(balanceDue, Math.max(0, available));
  const loanPayment = phase2LoanPayment(s, months, available - repaid);
  const after = phase2Round(available - repaid - loanPayment);
  const personal = {
    before: s.stats.cash, salary, livingCost, income, founderPay, distribution,
    ...(maintenanceIncome ? { maintenanceIncome } : {}),
    ...(advance ? { advance } : {}),
    ...(repaid ? { repaid } : {}),
    ...(advisorPay ? { advisorPay } : {}),
    ...(ceoPay ? { ceoPay } : {}),
    ...(company?.sale ? { saleProceeds } : {}),
    expense, capital: choice.capital, after,
    ...(loanPayment ? { loanPayment } : {}),
  };
  return { personal, company, elapsedMonths: months };
}

function auditFee(company) {
  const fees = LISTING_DATA.settings.auditFees;
  return fees[company.growthScale] ?? fees['series-a'];
}

// Book the invoice on its own date. No new month of sales, payroll, living
// expenses or loan instalments passes while the books are being corrected.
function auditStatement(s, choice) {
  const c = s.company;
  const preparation = choice.action === 'prepare_ipo';
  const internalReview = /^(PS024|PS026)-/.test(choice.id);
  const fee = internalReview ? Math.min(auditFee(c) / 4, Math.ceil(c.monthlyExpense * .05))
    : auditFee(c) * (preparation ? 1 : 0.5);
  const cost = Math.min(fee, c.cash);
  const statement = phase2PeriodStatement(s, choice, 0);
  const employees = statement.company.employees;
  const payroll = c.growthScale ? employees * 60 : organicWages(employees);
  const company = {
    ...statement.company, expense:cost, auditCost:cost, after:phase2Round(c.cash - cost),
    // Revisions affect the next month only. No sale is created by a successful audit.
    nextRevenue:preparation ? c.monthlyRevenue : Math.min(c.monthlyRevenue, choice.companyRevenue * (choice.revenueMultiplier ?? 1)),
    nextExpense:preparation ? c.monthlyExpense : Math.max(payroll, choice.companyExpense) + (c.lastFounderPay ?? 0),
  };
  const reason = preparation && company.after < LISTING_DATA.settings.ipoCashFloor
    ? '監査費を払うと上場に必要な現金が残りません' : '';
  return { ...statement, company, reason };
}

function phase2Statement(s, choice) {
  if (choice.action==='finish') return {reason:''};
  if (choice.action === 'prepare_ipo' || /^(HT008|PS024|PS026|PS028)-/.test(choice.id)) return auditStatement(s, choice);
  if (choice.action === 'retire') return { ...phase2PeriodStatement(s, choice, 0), reason: '' };
  const { horizonMonths, firstYearStepMonths, laterStepMonths } = GROWTH_DATA.settings;
  const elapsed = phase2ElapsedMonths(s);
  const established = elapsed >= horizonMonths;
  const { horizonMonths: matureStart, outcomesStepMonths } = OUTCOME_DATA.settings;
  const mature = elapsed >= matureStart;
  const until = mature ? LISTING_DATA.settings.horizonMonths : established ? matureStart : horizonMonths;
  let step = s.phase2.route === 'employee' ? 9 : established ? outcomesStepMonths : elapsed < 12 ? firstYearStepMonths : laterStepMonths;
  if (s.company) {
    const age = ventureMonths(s);
    step = age < 12 ? 6 : age < 36 ? 12 : 24;
  }
  if (choice.id.startsWith('LF001-')) step = LISTING_DATA.settings.employeeLifeMonths;
  if (choice.id.startsWith('AD')) step = OUTCOME_DATA.settings.advisorStepMonths;
  if (elapsed >= LISTING_DATA.settings.horizonMonths) {
    const ageMonths = phase2AgeMonths(s);
    const { firstLifeAge, secondLifeAge } = RETIREMENT_DATA.settings;
    const nextAge = [firstLifeAge, secondLifeAge, LIFE_END_AGE, lifeEndAge(s)].find(age => age * 12 > ageMonths) ?? lifeEndAge(s);
    const boundary = nextAge * 12 - ageMonths;
    step = s.company && !LATER_LIFE_PLANS[choice.id.split('-')[0]] ? Math.min(step, boundary) : boundary;
    if (!LATER_LIFE_PLANS[choice.id.split('-')[0]] && !PLAN_FOLLOWUPS[choice.id.split('-')[0]]) {
      const daily = /^(LC104|LF00[12])-/.test(choice.id) || ['LC104','LF002'].includes(choice.storySlot);
      step = Math.min(step, daily ? 6 : 12);
    }
  }
  if (s.phase2.route !== 'employee' && CAREER_LIFE_DATA.events[choice.id.split('-')[0]]) step = Math.min(step, s.company?.retentionConfirmed ? 12 : 6);
  if (HARD_THINGS_DATA.events[choice.id.split('-')[0]]) step = Math.min(step, HARD_THINGS_DATA.settings.decisionMonths);
  const eventId = choice.id.split('-')[0];
  if (s.company && LATER_LIFE_PLANS[eventId]) step = Math.min(36, step);
  if (s.company && ventureMonths(s) >= 72 && s.company.retentionConfirmed) {
    if (PLAN_FOLLOWUPS[eventId] || LATER_LIFE_PLANS[eventId]) step = 36;
    else if (['GR002','GR003','OR001','OR002','LF002','LC104'].includes(eventId) || ['LC104','LF002'].includes(choice.storySlot)) step = 36;
  }
  if (OPERATING_DECISIONS[eventId] || ['operating','LP001','LP002'].includes(choice.storySlot)) step = 36;
  else if (FOUNDER_STORIES[eventId]) step = Math.min(step, choice.storySlot === 'early' ? 9 : 3);
  const toFinalPeriod = (lifeEndAge(s) - 3) * 12 - phase2AgeMonths(s);
  if (s.company && toFinalPeriod > 0) step = Math.min(step, toFinalPeriod);
  if (ORIGIN_EVENTS[eventId] || CALLBACKS[eventId] || BREAKS[eventId] || SATIRE_EVENTS[eventId] || PRESSURE_EVENTS[eventId]) step = Math.min(step, s.company ? (ventureMonths(s) >= 72 ? 18 : 12) : 3);
  if (s.company && !s.company.listed && s.months < buyerMonth(s) && s.company.retentionConfirmed) step = Math.min(step, buyerMonth(s) - s.months);
  if (s.company && !s.company.retentionConfirmed && ventureMonths(s) < 8) {
    step = Math.min(step, 8 - ventureMonths(s));
  }
  if (LIFE_STORIES[eventId] && !LATE_REWARDS[eventId]) step = Math.min(step, s.company?.retentionConfirmed ? 18 : 9);
  if (CAPITAL_EVENTS[eventId]) step = 1;
  if (eventId === 'GR005') {
    // Leave the final month for a real choice, even after a truncated contract.
    const remaining = lifeEndAge(s) * 12 - phase2AgeMonths(s) - 1;
    step = Math.max(1, Math.min(step, 3, remaining, operatingWindow(s) - recentOperatingMonths(s)));
  }
  if (choice.id.startsWith('PF001-') || /^IP00[12]-/.test(choice.id)) step = 1;
  if (choice.id.startsWith('RK')) step = Math.min(step, RECOVERY_DATA.settings.recoveryMonths);
  const immediate = choice.action === 'family_invest' || (!elapsed && s.phase2.route !== 'employee') || choice.capital || phase2CareerChange(choice) ||
    choice.action === 'list_ipo' || choice.action === 'series_a' || SCALE_ROUNDS[choice.action] ||
    choice.id.startsWith('CO003-') ||
    choice.id.startsWith('CO002-') && established;
  const maxMonths = immediate ? 1 : elapsed >= LISTING_DATA.settings.horizonMonths
    ? step : Math.min(step, Math.max(1, until - elapsed));
  // Stop even a quiet quarter at the investor deadline. The settlement itself gets one month.
  const untilEnding = Math.max(1, Math.min(lifeEndAge(s) * 12 - phase2AgeMonths(s), fundDeadline(s) - s.months));
  const workingMonths = Math.min(untilEnding, maxMonths, s.phase2.route === 'employee'
    ? Math.max(1, phase2EmploymentPeriod(s).remaining) : Infinity);
  let statement = phase2PeriodStatement(s, choice, workingMonths);
  // Keep decisions close together during a cash burn. Use the proposed plan,
  // including new payroll, so accelerating time never spends a whole round at once.
  if (s.company && workingMonths > 1 && statement.company && !statement.company.raised) {
    const burn = (statement.company.before - statement.company.after) / workingMonths;
    if (burn > 0) {
      const review = Math.max(1, Math.floor(statement.company.before / burn / 4));
      if (review < workingMonths) statement = phase2PeriodStatement(s, choice, review);
    }
  }
  // Surface the next cash decision before a time jump would exhaust either account.
  while (statement.elapsedMonths > 1 && (statement.personal.advance || statement.personal.after < 0 || statement.company?.after < 0)) {
    statement = phase2PeriodStatement(s, choice, statement.elapsedMonths - 1);
  }
  const { personal, company } = statement;
  let reason = '';
  if (choice.action === 'fund' && s.company?.seedFunded) {
    reason = 'この法人ではシード調達済みです';
  } else if (choice.action === 'fund' && !phase2HasCustomer(s) && !(s.company?.monthlyRevenue > 0)) {
    reason = '有料の試験導入か、法人での販売実績が必要です';
  } else if (choice.action === 'series_a' && (!s.company?.seedFunded || !s.company.retentionConfirmed ||
    s.company.stage !== 'GROWTH' || s.company.seriesAFunded)) {
    reason = 'シード調達を済ませ、顧客の継続利用を確認して拡大に進むと選べます';
  } else if (personal.after < 0) {
    reason = '個人資金が足りません';
  } else if (company && company.after < 0) {
    reason = '法人資金が足りません';
  }
  return { ...statement, reason };
}

function phase2ApplyCareer(s, choice) {
  if (choice.action === 'retire') s.career = 'RETIRED';
  if (choice.action === 'independent' && (startupPromises(s).partner ||
    choice.id === 'SU011-C02' && choice.outcome === 'win')) s.flags.cofounder_agreed = true;
  if (choice.action === 'pilot') s.phase2.hasCustomer = true;
  if (phase2CareerChange(choice)) delete s.phase2.leadsDepartment;
  if (choice.action === 'promote') s.phase2.leadsDepartment = true;
  if (choice.action === 'close' || choice.action === 'sell') {
    s.career = 'BETWEEN_JOBS';
    s.phase2.route = 'between';
    delete s.phase2.investorMeeting;
    s.phase2.hasCustomer = false;
    delete s.flags.cofounder_agreed;
    delete s.flags.cofounder_unaligned;
    delete s.flags.part_time_cofounder;
  }
  if (choice.action === 'independent' || choice.action === 'restart') {
    s.career = 'FOUNDER';
    s.phase2.route = 'founder';
    s.employer = '';
  }
  if (choice.action === 'reemploy' || choice.action === 'switch_job') {
    s.career = 'EMPLOYEE';
    s.phase2.route = 'employee';
    s.employer = 'その他企業';
  }
  if (choice.action === 'advise' || choice.action === 'hire_ceo') {
    s.career = choice.action === 'advise' ? 'ADVISOR' : 'CEO';
    s.phase2.route = choice.action === 'advise' ? 'advisor' : 'ceo';
    s.employer = choice.id === 'EX002-C03' ? '買い手の会社' : '招かれた会社';
  }
}

function seedNegotiatedChoice(s, choice, negotiation) {
  if (negotiation?.partial || negotiation?.lowerValuation) {
    const { investment, preMoney } = PHASE2_DATA.settings;
    return { ...choice, raise: negotiation.partial ? investment / 2 : investment,
      preMoney: negotiation.lowerValuation ? preMoney * 0.8 : preMoney };
  }
  if (negotiation?.decision === 'advance') {
    return { ...choice, action: 'keep', usesCurrentAccounts: true, customerAdvance: 30,
      companyRevenue: s.company.monthlyRevenue, customerBonus: 0,
      companyExpense: Math.max(0, s.company.monthlyExpense - (s.company.lastFounderPay ?? 0)) };
  }
  return choice;
}

function investorMeetingChoices(s) {
  const meeting = s.phase2.investorMeeting;
  const event = phase2Event(s);
  const baseChoice = event.choices.find(choice => choice.id === meeting.fundingChoiceId);
  return investorEventById(meeting.eventId).choices.filter(choice =>
    choice.decision !== 'advance' || baseChoice && !phase2Statement(s, seedNegotiatedChoice(s, baseChoice, choice)).reason);
}

function choosePhase2(s, id, investorChoiceId) {
  if (s.screen !== 'phase2-event' || phase2Finished(s) || finishAtAgeLimit(s)) return;
  const event = phase2Event(s);
  const selected = event.choices.find(item => item.id === id);
  if (!selected) return;
  if (event.id==='RE001' && selected.action==='finish') {
    const { reason, company } = s.phase2.retry;
    delete s.phase2.retry;
    finishLife(s,reason,company);
    return;
  }
  const negotiation = investorChoiceById(investorChoiceId);
  const choice = seedNegotiatedChoice(s, resolvedPhase2Choice(s, event, selected), negotiation);
  const { personal, company, elapsedMonths, reason } = phase2Statement(s, choice);
  if (reason) return;
  if (choice.action === 'fund' && Math.min(95, seedDeclineChance(s, choice) + (negotiation?.declineAdjustment ?? 0)) >
    recoveryRoll(s, s.months, 'seed-funding')) {
    s.company.fundingRejected = true;
    return;
  }

  const selectedLabel = negotiation?.label ?? phase2ChoiceLabel(s, selected);
  if (event.id==='RE001') {
    delete s.phase2.retry;
    delete s.phase2.coverPlan;
    if (id==='RE001-C02') s.flags.cofounder_agreed=true;
  }
  const previous = s.stats.happiness;
  const weekends = personal.maintenanceIncome && s.phase2.coverPlan === 'PF001-C01';
  const strain = weekends ? Math.min(6, Math.ceil(elapsedMonths / 6)) : 0;
  const next = decisionHappiness(previous, choice, strain);
  s.stats.happiness = next;
  s.stats.cash = personal.after;
  if (event.id === 'PF001') s.phase2.coverPlan = id;
  if (personal.advance || personal.repaid) {
    const change = (personal.advance ?? 0) - (personal.repaid ?? 0);
    s.phase2.livingAdvance = phase2Round((s.phase2.livingAdvance ?? 0) + change);
    s.stats.debt = phase2Round((s.stats.debt ?? 0) + change);
  }
  if (personal.loanPayment) s.stats.debt = phase2Round(s.stats.debt - personal.loanPayment);
  if (company?.personalGuarantee) s.stats.debt = phase2Round((s.stats.debt ?? 0) + company.personalGuarantee);
  const companyBefore = s.company;
  if (company && (elapsedMonths > 0 || company.auditCost !== undefined)) {
    if (company.sale) company.sale.employees = phase2Employees(s.company);
    if (choice.action === 'delegate' && ['rescue', 'rescueShrink', 'stepDown', 'stepDownShrink', 'oust'].includes(choice.effect)) {
      company.departure = { cash: company.after, employees: company.employees };
    }
    if (company.closing || company.sale || company.departure) {
      s.company = null;
    } else {
      s.company = {
        ...(s.company ?? { debt: 0 }),
        stage: phase2CompanyStage(s, choice),
        cash: company.after,
        monthlyRevenue: company.nextRevenue ?? (company.revenue - (choice.customerAdvance ?? 0)) / elapsedMonths,
        monthlyExpense: company.nextExpense ?? phase2Round((company.expense + company.founderPay) / elapsedMonths),
        ownershipPct: company.ownershipAfter,
        ...(company.valuation ? { valuation: company.valuation } : {}),
        employees: company.employees, orders: company.orders ?? 0,
        ...(company.growthScale ? { growthScale: company.growthScale } : {}),
        ...(!s.company ? {
          cofounder: s.flags.cofounder_agreed ? 'active' : null,
        } : {}),
        ...(event.id === 'HT001' || choice.id === 'HT003-C02' && choice.outcome === 'loss'
          ? { cofounder: 'departed' } : {}),
        lastFounderPay: elapsedMonths ? company.founderPay / elapsedMonths : s.company.lastFounderPay,
        ...(company.debtAfter !== undefined ? { debt: company.debtAfter, guaranteedDebt: company.guaranteedDebt } : {}),
        ...(choice.bridgePreference ? {
          liquidationPreference: (s.company?.liquidationPreference ?? 0) + choice.bridgePreference,
        } : {}),
        ...(choice.id === 'FD003-C03' ? { familyHousingUntil: s.months + 6 } : {}),
        ...(negotiation?.partial ? { partialSeed: true } : {}),
        ...(negotiation?.exclusive ? { exclusiveUntil: s.months + elapsedMonths + 12 } : {}),
        ...(negotiation?.boardSeat ? { investorBoardSeat: true } : {}),
        seedFunded: Boolean(s.company?.seedFunded || choice.action === 'fund'),
        ...(choice.action === 'confirm_retention' ? { retentionConfirmed: true } : {}),
        ...(choice.action === 'pivot' ? { retentionConfirmed: false, ipoPrepared: false } : {}),
        ...(choice.action === 'series_a' ? { seriesAFunded: true } : {}),
        ...(choice.action === 'prepare_ipo' ? { ipoPrepared: true } : (event.id === 'IP002' || choice.cancelIpo) ? { ipoPrepared: false } : {}),
        ...(choice.action === 'list_ipo' ? { listed: true } : {}),
        ...(choice.action === 'delegate' ? { hasSuccessor: true } : {}),
      };
      if (event.id === 'RK002') delete s.company.fundingRejected;
      if (company.revenue > 0) s.phase2.hasCustomer = true;
    }
  }
  phase2ApplyCareer(s, company?.departure ? { ...choice, action: 'close' } : choice);

  s.months += elapsedMonths;
  const launching = !s.company && ['independent', 'restart'].includes(choice.action);
  const formation = launching ? incorporate(s, choice) : null;
  if (formation) {
    personal.capital += formation.capital;
    personal.after = s.stats.cash;
  }
  const entry = {
    eventId: event.id,
    ...(event.origin ? {origin:event.origin} : {}),
    ...(LATE_REWARDS[event.id] ? {storySlot:choice.storySlot} : {}),
    ...(choice.headline ? {headline:choice.headline} : {}),
    ...(event.title !== phase2EventById(event.id).title ? { eventTitle: event.title } : {}),
    choiceId: id,
    selectedLabel,
    ...(FOUNDER_STORIES[event.id] || REUNIONS[event.id] ? {storySlot:choice.storySlot, lifeResult:choice.result} : {}),
    ...(choice.grade ? { grade: choice.grade, lifeResult: choice.result,
      resolvedAction: choice.action } : {}),
    ...(formation ? { formation, lifeResult: choice.result, resolvedAction: choice.action } : {}),
    ...(event.id === 'FD003' && s.company?.foundedAt !== undefined && selected.result !== phase2EventById('FD003').choices.find(c => c.id === id).result
      ? { lifeResult: selected.result, resolvedAction: choice.action } : {}),
    ...(negotiation?.decision === 'advance' ? { lifeResult: negotiation.result, resolvedAction: choice.action } : {}),
    ...((event.followup || event.contextualChoices) ? { teamChoice: { label: selected.label, result: selected.result } } : {}),
    ...(event.teamCopy && event.smallTeam.choices[id]
      ? { teamChoice: { label: selected.label, result: selected.result } } : {}),
    ...(investorChoiceId ? { investorChoiceId } : {}),
    ...(choice.recoveryOutcome ? { recoveryOutcome: choice.recoveryOutcome } : {}),
    ...(choice.outcome ? { eventOutcome: choice.outcome } : {}),
    ...(LIFE_STORIES[event.id] || event.id === 'GR001' || CALLBACKS[event.id] || CAREER_LIFE_DATA.events[event.id] || BREAKS[event.id] || SATIRE_EVENTS[event.id] ? { lifeSignal: choice.lifeSignal, lifeResult: choice.result, resolvedAction: choice.action } : {}),
    ...(PRESSURE_EVENTS[event.id] ? {
      lifeResult: choice.result, lifeSignal: choice.lifeSignal, resolvedAction: choice.action,
      ...(choice.cancelIpo ? { cancelIpo: true } : {}),
      ...(choice.effect === 'oust' ? { hardThingEffect: 'oust' } : {}),
    } : {}),
    ...(HARD_THINGS_DATA.events[event.id] ? {
      resolvedAction: choice.action, hardThingEffect: choice.effect,
      ...(choice.cancelIpo ? { cancelIpo: true } : {}),
      ...(choice.deferredSale ? { deferredSale: true } : {}),
    } : {}),
    month: s.months,
    elapsedMonths,
    personal,
    company,
    ...(next !== previous ? { change: { field: 'happiness', delta: next - previous } } : {}),
  };
  const history = phase2CompanyHistory(s.phase2.history);
  if (s.company && !history.some(item => item.eventId === 'RK001') &&
    latestCustomerStrategy([entry])) entry.customerRenewed = choice.customerRenewed ?? !customerContractEnds(s, entry);
  s.phase2.history.push(entry);
  const ending = companyEndingReason(entry);
  if (ending && retryAvailable(s,ending,entry)) {
    s.phase2.retry={reason:ending,company:companyBefore};
    s.screen='phase2-result';
  } else if (ending || choice.action === 'retire') finishLife(s, ending ?? 'age', s.company ?? companyBefore);
  else if (!finishAtAgeLimit(s)) s.screen = 'phase2-result';
}

function phase2Finished(s) {
  return Boolean(s.phase2?.ending) || s.career === 'RETIRED';
}

function startsInvestorMeeting(s, choice) {
  if (choice?.action !== 'fund' || s.phase2.investorMeeting || !s.company) return null;
  const draw = recoveryRoll(s, s.months, 'seed-meeting');
  if (draw < 3) return s.phase2.harassmentSeen ? null : CHARACTER_EVENTS.investor;
  if (draw >= 30) return null;
  const event = SEED_MEETINGS[Math.floor((draw - 3) * SEED_MEETINGS.length / 27)];
  return event.id !== 'CO006' || phase2HasCustomer(s) ? event : null;
}

function pendingInvestorMeeting(s) {
  return s.phase2.investorMeeting && !s.phase2.investorMeeting.choiceId;
}

function resolvePhase2Choice(s, id) {
  if (s.screen !== 'phase2-event' || phase2Finished(s) || finishAtAgeLimit(s) || pendingInvestorMeeting(s)) return;
  const choice = phase2Event(s).choices.find(item => item.id === id);
  if (choice?.action === 'fund' && !s.phase2.investorMeeting && !phase2Statement(s, choice).reason) {
    const meeting = startsInvestorMeeting(s, choice);
    if (meeting?.id === 'CO004') s.phase2.harassmentSeen = true;
    s.phase2.investorMeeting = meeting
      ? { fundingChoiceId: id, eventId: meeting.id, month: s.months }
      : { choiceId: 'normal' };
    if (meeting) return;
  }
  choosePhase2(s, id);
  if (finishAtAgeLimit(s) || s.phase2.history.at(-1)?.company?.auditCost !== undefined) return;
  if (s.screen === 'phase2-result' && !phase2Milestone(s.phase2.history.at(-1))) nextPhase2(s);
}

function finishInvestorMeeting(s, id) {
  if (s.screen !== 'phase2-event' || phase2Finished(s) || finishAtAgeLimit(s) || !pendingInvestorMeeting(s)) return;
  const choice = investorChoiceById(id);
  const meeting = s.phase2.investorMeeting;
  if (!choice || !investorMeetingChoices(s).includes(choice)) return;
  meeting.choiceId = id;
  if (choice.decision === 'fund' || choice.decision === 'advance') {
    choosePhase2(s, meeting.fundingChoiceId, id);
    if (s.screen === 'phase2-result' && !phase2Milestone(s.phase2.history.at(-1))) nextPhase2(s);
  }
}

function nextPhase2(s) {
  if (phase2Finished(s) || finishAtAgeLimit(s)) return;
  if (s.screen === 'phase2-result') s.screen = 'phase2-event';
  else if (s.screen === 'phase2-complete') s.screen = 'phase2-event';
  while (s.screen === 'phase2-event' && !pendingInvestorMeeting(s)) {
    const event = phase2Event(s);
    if (event.id !== 'GR005') break;
    const before = s.months;
    choosePhase2(s, event.choices[0].id);
    if (s.months <= before || s.screen !== 'phase2-result') break;
    s.screen = 'phase2-event';
  }
}
