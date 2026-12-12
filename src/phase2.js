function startPhase2(s) {
  if (s.screen !== 'ending' || s.phase2 || !['EMPLOYEE', 'FOUNDER'].includes(s.career)) return;
  s.phase2 = {
    route: s.career === 'EMPLOYEE' ? 'employee' : 'founder',
    history: [],
  };
  if (s.studentStatus !== '休学') {
    s.months = Math.max(s.months, PHASE2_DATA.settings.graduationMonth);
  }
  // Phase 1 stores pre-incorporation ideas as a company stage placeholder.
  s.company = null;
  s.screen = 'phase2-event';
}

function phase2Burn(company) {
  return Math.max(0, company.monthlyExpense - company.monthlyRevenue);
}

function phase2Runway(company) {
  const burn = phase2Burn(company);
  return burn > 0 ? company.cash / burn : null;
}

function phase2HasCustomer(s) {
  return s.phase2.hasCustomer ?? Boolean(
    s.flags.paid_pilot || s.phase2.history.some(entry =>
      ['FD001-C02', 'FD002-C02'].includes(entry.choiceId)
    )
  );
}

function phase2Event(s) {
  const months = s.phase2.history.length;
  const route = s.phase2.route;
  let id;
  if (s.company) {
    const needsCash = s.stats.cash < 0 || s.company.cash <= phase2Burn(s.company);
    if (needsCash) id = 'CO002';
    else if (s.company.seedFunded) id = 'CO003';
    else id = months < 3 ? 'FD003' : 'CO001';
  } else if (route === 'between' || (route === 'founder' && s.stats.cash < 0)) {
    id = 'RC001';
  } else if (route === 'employee') {
    id = months === 0 ? 'WK001' : months < 3 ? 'WK002' : 'WK003';
  } else {
    id = months === 0 ? 'FD001' : months < 3 ? 'FD002' : 'FD004';
  }
  return { id, ...PHASE2_DATA.events[id] };
}

function recordedPhase2Choice(entry) {
  return PHASE2_DATA.events[entry.eventId].choices.find(choice => choice.id === entry.choiceId);
}

function phase2Milestone(entry) {
  if (!entry) return '';
  if (entry.company?.closing) return '事業をたたむ';
  if (entry.company?.raised) return '外部調達が決まった';
  if (['FD002-C01', 'FD004-C03'].includes(entry.choiceId)) return '法人を設立した';
  const careerMilestones = {
    independent: '会社員から独立へ',
    reemploy: '再就職へ',
    restart: 'もう一度、起業する',
  };
  return careerMilestones[recordedPhase2Choice(entry).action] ?? '';
}

function phase2Salary(s, action) {
  const { largeSalary, startupSalary, defaultSalary } = PHASE2_DATA.settings;
  if (action === 'reemploy') return defaultSalary;
  if (s.phase2.route !== 'employee' || action === 'independent') return 0;
  const salaries = { '大手・外資系企業': largeSalary, 'スタートアップ': startupSalary };
  return salaries[s.employer] ?? defaultSalary;
}

function phase2Round(amount) {
  return Math.round(amount * 100) / 100;
}

function phase2CompanyStatement(s, choice, customerBonus) {
  if (!s.company && !choice.capital) return null;
  const { investment, preMoney, founderSalary } = PHASE2_DATA.settings;
  const before = s.company?.cash ?? 0;
  const ownershipBefore = s.company?.ownershipPct ?? 100;
  const raised = choice.action === 'fund' ? investment : 0;
  const closing = choice.action === 'close';
  const revenue = choice.companyRevenue + customerBonus;
  const expense = choice.companyExpense;
  const operatingCash = phase2Round(before + choice.capital + raised + revenue - expense);
  const founderPay = !closing && (raised || s.company?.seedFunded)
    ? Math.min(founderSalary, Math.max(0, operatingCash))
    : 0;
  const cash = phase2Round(operatingCash - founderPay);
  const debtPaid = closing ? Math.min(Math.max(0, cash), s.company.debt ?? 0) : 0;
  const payout = closing ? phase2Round(Math.max(0, cash - debtPaid)) : 0;
  const founderPayout = phase2Round(payout * ownershipBefore / 100);
  return {
    before, capital: choice.capital, raised, revenue, expense, founderPay, closing, payout, debtPaid, founderPayout,
    after: phase2Round(cash - debtPaid - payout), ownershipBefore,
    ownershipAfter: raised ? phase2Round(ownershipBefore * preMoney / (preMoney + raised)) : ownershipBefore,
  };
}

function phase2Statement(s, choice) {
  const customerBonus = phase2HasCustomer(s) ? choice.customerBonus : 0;
  const company = phase2CompanyStatement(s, choice, s.company ? customerBonus : 0);
  const salary = phase2Salary(s, choice.action);
  const livingCost = PHASE2_DATA.settings.livingCost;
  const income = choice.personIncome + (company ? 0 : customerBonus);
  const founderPay = company?.founderPay ?? 0;
  const distribution = company?.founderPayout ?? 0;
  const after = phase2Round(s.stats.cash + salary + income + founderPay + distribution
    - livingCost - choice.personExpense - choice.capital);
  const personal = {
    before: s.stats.cash, salary, livingCost, income, founderPay, distribution,
    expense: choice.personExpense, capital: choice.capital, after,
  };
  let reason = '';
  if (choice.action === 'independent' && !s.flags.side_business && !phase2HasCustomer(s)) {
    reason = '副業または試験導入を経験すると選べます';
  } else if (choice.action === 'fund' && s.company?.seedFunded) {
    reason = 'この法人ではシード調達済みです';
  } else if (choice.action === 'fund' && !phase2HasCustomer(s) && !(s.company?.monthlyRevenue > 0)) {
    reason = '有料の試験導入か、法人での販売実績が必要です';
  } else if ((choice.personExpense || choice.capital || choice.action === 'independent') && after < 0) {
    reason = '個人資金が足りません';
  } else if (company && company.after < 0) {
    reason = '法人資金が足りません';
  }
  return { personal, company, reason };
}

function phase2ApplyCareer(s, choice) {
  if (choice.sideBusiness) s.flags.side_business = true;
  if (choice.action === 'pilot') s.phase2.hasCustomer = true;
  if (choice.action === 'close') {
    s.career = 'BETWEEN_JOBS';
    s.phase2.route = 'between';
    s.phase2.hasCustomer = false;
    s.flags.side_business = false;
  }
  if (choice.action === 'independent' || choice.action === 'restart') {
    s.career = 'FOUNDER';
    s.phase2.route = 'founder';
    s.employer = '';
    s.flags.side_business = false;
  }
  if (choice.action === 'reemploy') {
    s.career = 'EMPLOYEE';
    s.phase2.route = 'employee';
    s.employer = 'その他企業';
  }
}

function choosePhase2(s, id) {
  if (s.screen !== 'phase2-event' || phase2StopReason(s)) return;
  const event = phase2Event(s);
  const choice = event.choices.find(item => item.id === id);
  if (!choice) return;
  const { personal, company, reason } = phase2Statement(s, choice);
  if (reason) return;

  const previous = s.stats[choice.stat];
  const next = Math.max(0, Math.min(100, previous + choice.delta));
  s.stats[choice.stat] = next;
  s.stats.cash = personal.after;
  if (company) {
    if (company.closing) {
      s.company = null;
    } else {
      s.company = {
        ...(s.company ?? { stage: 'EARLY', debt: 0 }),
        cash: company.after,
        monthlyRevenue: company.revenue,
        monthlyExpense: company.expense + company.founderPay,
        ownershipPct: company.ownershipAfter,
        seedFunded: Boolean(s.company?.seedFunded || company.raised),
      };
      if (company.revenue > 0) s.phase2.hasCustomer = true;
    }
  }
  phase2ApplyCareer(s, choice);

  s.months += 1;
  s.phase2.history.push({
    eventId: event.id,
    choiceId: id,
    month: s.months,
    personal,
    company,
    change: { field: choice.stat, delta: next - previous },
  });
  s.screen = 'phase2-result';
}

function phase2StopReason(s) {
  const { trialMonths } = PHASE2_DATA.settings;
  if (s.phase2.history.length < trialMonths || s.phase2.route === 'between') return '';
  return `${s.phase2.history.length}カ月の勤務・経営編を終えました。`;
}

function resolvePhase2Choice(s, id) {
  choosePhase2(s, id);
  if (s.screen === 'phase2-result' && !phase2Milestone(s.phase2.history.at(-1))) nextPhase2(s);
}

function nextPhase2(s) {
  if (s.screen === 'phase2-result') s.screen = phase2StopReason(s) ? 'phase2-complete' : 'phase2-event';
  else if (s.screen === 'phase2-complete' && !phase2StopReason(s)) s.screen = 'phase2-event';
}
