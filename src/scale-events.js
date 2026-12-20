const SCALE_ROUNDS = {
  series_b: { name: 'シリーズB', amount: 150000, preMoney: 600000, scale: 'series-b' },
  series_c: { name: 'シリーズC', amount: 500000, preMoney: 2000000, scale: 'series-c' },
};

function investmentPlan(id, label, result, action, staffTarget, companyRevenue, companyExpense) {
  return {
    id, label, result, action, staffTarget, companyRevenue, companyExpense,
    personIncome: 0, personExpense: 0, capital: 0, customerBonus: 0, delta: 2,
  };
}

const SCALE_EVENTS = {
  GX001: {
    title: '全国展開で何人雇う？',
    text: 'シリーズBの条件が届いた。事業計画では全国進出が来期。貸しオフィスの内覧は今週。どこまで先に人を入れる？',
    art: 'assets/events/GX001.png',
    choices: [
      investmentPlan('GX001-C01', '15億円で全国に一斉展開', '先に拠点を押さえた。売上は各地で別々に立つが、人件費は同じ日に引き落とされる。', 'series_b', 180, 405, 560),
      investmentPlan('GX001-C02', '15億円で有望な拠点から募集', '責任者から先に迎えた。次の拠点を決める会議には、各拠点の月次収支を持っていく。', 'series_b', 110, 365, 380),
      investmentPlan('GX001-C03', '調達せず既存市場に絞る', '新拠点を見送った。今いる拠点には、追加の問い合わせを誰が引き取るか連絡した。', 'keep', 0, 440, 310),
    ],
  },
  GX002: {
    title: 'シリーズCの条件は海外売上',
    text: 'シリーズCの条件に海外の売上目標が入った。現在あるのは現地の商談と、翻訳済みの事業計画。採用の速度をどう決める？',
    art: 'assets/events/GX002.png',
    choices: [
      investmentPlan('GX002-C01', '50億円で複数国に同時進出', '現地チームの採用が始まった。時差で会議は分散した。給与日だけは重なった。', 'series_c', 360, 440, 610),
      investmentPlan('GX002-C02', '50億円で実績のある国に絞る', '最初の顧客を取った市場に責任者を置いた。二国目は契約が決まってからにする。', 'series_c', 240, 425, 370),
      investmentPlan('GX002-C03', '追加調達せず、今の組織を整える', '海外進出の計画を一段縮めた。次回の取締役会には、契約を取った国だけ載せる。', 'keep', 0, 445, 310),
    ],
  },
};

function nextScaleRound(s, history) {
  const { company } = s;
  if (!company?.seriesAFunded || !company.retentionConfirmed || company.stage !== 'GROWTH' ||
    company.hasSuccessor || company.listed) return null;
  const round = history.findLast(entry => ['series_a', 'series_b'].includes(entry.company?.round));
  if (!round) return null;
  const next = company.growthScale === 'series-b' ? 'GX002' : company.growthScale === 'series-a' ? 'GX001' : null;
  if (phase2AgeMonths(s) >= LIFE_END_AGE * 12) return null;
  if (!next || history.some(entry => entry.eventId === next)) return null;
  const delay = next === 'GX001' ? 12 : 18;
  return s.months - round.month >= delay && company.monthlyRevenue >= (next === 'GX001' ? 2500 : 6500)
    ? next : null;
}

function pressureContext(s) {
  const history = s.phase2.history;
  const companyHistory = phase2CompanyHistory(history);
  const company = s.company;
  const lastHiring = companyHistory.findLast(entry =>
    (entry.company?.employees ?? 0) - (entry.company?.employeesBefore ?? 0) >= 10);
  const neglected = history.filter(entry => ['workFirst', 'boundaryLoss'].includes(entry.lifeSignal) ||
    ['LF002-C01', 'LC104-C02'].includes(entry.choiceId)).length;
  return {
    staff: phase2Employees(company), neglected,
    speed: Boolean(lastHiring && s.months - lastHiring.month <= 36),
    lean: companyHistory.slice(-6).filter(entry =>
      ['GR003-C02', 'CO003-C02', 'GX001-C03', 'GX002-C03'].includes(entry.choiceId)).length >= 2,
    board: Boolean(company?.seedFunded && (company.investorBoardSeat || company.ownershipPct <= 55) && !company.hasSuccessor),
    valuation: (company?.valuation ?? 0) >= 750000 && phase2Burn(company) > 0,
    audit: Boolean(company?.ipoPrepared),
  };
}

function eligiblePressureEvent(s, event, context) {
  const { staff } = context;
  if (event.prerequisite === 'private') return s.phase2.route !== 'employee' && phase2ElapsedMonths(s) >= 18;
  if (!s.company || staff < event.min || (event.max !== null && staff > event.max)) return false;
  if (['board', 'valuation', 'audit', 'speed', 'lean'].includes(event.prerequisite)) return context[event.prerequisite];
  return true;
}

function nextPressureEvent(s, fallback) {
  const history = s.phase2.history;
  const previous = history.filter(entry => PRESSURE_EVENTS[entry.eventId] &&
    PRESSURE_EVENTS[entry.eventId].prerequisite !== 'private');
  if (previous.length >= 3 || s.months - (previous.at(-1)?.month ?? -Infinity) < 12) return null;
  const latest = phase2CompanyHistory(history).filter(entry => previous.includes(entry)).at(-1);
  const auditChance = latest?.eventId === 'PS026' && latest.eventOutcome === 'loss' &&
    s.months - latest.month <= 30 ? 48 : 28;
  const audit = fallback === 'IP002' && recoveryRoll(s, s.months, 'pressure-audit') < auditChance;
  const regular = ['CO001', 'CO003', 'FD004', 'GR002', 'GR003', 'GR004', 'LF002', 'AD001', 'AD002',
    'LC101', 'LC103', 'LC104', 'LC106'].includes(fallback);
  if (!audit && !regular) return null;
  const context = pressureContext(s);
  const companyDraw = audit || recoveryRoll(s, s.months, 'pressure') < (context.speed ? 58 : 42);
  const candidates = companyDraw ? Object.entries(PRESSURE_EVENTS).filter(([id, event]) =>
    (!PRICE_AND_APPROVAL.has(id) || !pricingUsed(s)) &&
    !previous.some(entry => entry.eventId === id) && event.prerequisite !== 'private' &&
    (audit ? id === 'PS028' : event.prerequisite !== 'audit') &&
    eligiblePressureEvent(s, event, context) && pressurePrerequisite(s, id)) : [];
  const followups = {
    PS002: 'PS001', PS007: 'PS012', PS009: 'PS011', PS014: 'PS016',
    PS017: 'PS018', PS020: 'PS023', PS021: 'PS024', PS026: 'PS028',
  };
  const followup = latest?.eventOutcome === 'loss' && s.months - latest.month <= 30
    ? followups[latest.eventId] : null;
  const weighted = candidates.flatMap(([id, event]) => {
    const priority = Number(Boolean(context[event.prerequisite])) * 2;
    return Array(1 + priority + (id === followup ? 4 : 0)).fill(id);
  });
  if (weighted.length) return weighted[Math.floor(recoveryRoll(s, s.months, 'pressure-pick') * weighted.length / 100)];
  if (!regular || !personalEventGap(s) || history.some(entry => PRESSURE_EVENTS[entry.eventId]?.prerequisite === 'private') ||
    recoveryRoll(s, s.months, 'private-pressure') >= 8 + Math.min(12, context.neglected * 3)) return null;
  const privateEvents = Object.entries(PRESSURE_EVENTS).filter(([, event]) =>
    event.prerequisite === 'private' && eligiblePressureEvent(s, event, context)
  );
  return privateEvents[Math.floor(recoveryRoll(s, s.months, 'private-pressure-pick') * privateEvents.length / 100)]?.[0] ?? null;
}

function pressureEventWithContext(s, id, event) {
  if (id === 'PS005') {
    const contact = s.flags.mentor_customer ? '学生のときに紹介をくれた先輩' :
      s.flags.event_network ? '就活イベントで名刺を交換した人' : '業界の交流会で名刺を交換した相手';
    return { id, ...event, text: contact + 'が見込み客を紹介してくれた。宛先には同業が三社並んでいた。' };
  }
  if (id === 'PS025' && !s.company.investorBoardSeat) {
    return { id, ...event, text: '取締役会の招集通知に、代表交代が追加された。主要株主が別の候補者を連れてくる。配られた座席表では、もうあなたの席にその名前がある。' };
  }
  return { id, ...event };
}

function pressureStaffLoss(eventId, choiceId, win) {
  if (eventId === 'PS010') return win && choiceId === 'PS010-C03' ? 0 : 1;
  if (eventId === 'PS009') return win && choiceId === 'PS009-C02' ? 1 : 2;
  if (eventId === 'PS021') return win ? 2 : 4;
  return 0;
}

function pressureOutcome(s, event, choice) {
  const context = pressureContext(s);
  const company = s.company;
  const privateEvent = event.prerequisite === 'private';
  const risk = privateEvent ? Math.min(20, context.neglected * 5) :
    context[event.prerequisite] ? 10 : 0;
  const preparation = privateEvent && s.phase2.history.some(entry =>
    ['delegated', 'boundary'].includes(entry.lifeSignal)) ? 8 : 0;
  const chance = Math.max(20, Math.min(85, choice.chance + preparation - risk));
  const win = recoveryRoll(s, s.months, choice.id) < chance;
  const staffLoss = pressureStaffLoss(event.id, choice.id, win);
  const downRound = event.id === 'PS027' && choice.approach === 1 && win;
  const dismissed = event.id === 'PS025' && !win;
  const auditCancelled = event.id === 'PS028' && (choice.id === 'PS028-C01' || !win);
  const operatingCost = Math.max(0, (company?.monthlyExpense ?? 0) - (company?.lastFounderPay ?? 0));
  const adjustedCost = privateEvent ? operatingCost : operatingCost * (win ? [1.04, 1.02, 0.96][choice.approach] : 1.12);
  return {
    ...choice, action: dismissed ? 'delegate' : 'keep', effect: dismissed ? 'oust' : 'pressure',
    outcome: win ? 'win' : 'loss', result: win ? choice.win : choice.loss,
    delta: win ? 4 : -([8, 11, 15][choice.approach]),
    personIncome: 0, personExpense: 0, capital: 0, customerBonus: 0,
    companyRevenue: (company?.monthlyRevenue ?? 0) * (privateEvent ? 1 : win ? 1.04 : 0.84),
    companyExpense: phase2Round(adjustedCost), cancelIpo: auditCancelled,
    ...(staffLoss ? { staffLoss } : {}),
    ...(privateEvent ? {
      lifeSignal: win ? ['boundary', 'delegated', 'workFirst'][choice.approach] : 'boundaryLoss',
    } : {}),
    ...(downRound ? { raise: Math.round(company.valuation / 10), preMoney: Math.round(company.valuation / 2) } : {}),
  };
}
