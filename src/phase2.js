// Phase 2 reuses the player's Phase 1 stats and adds a monthly ledger.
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

function phase2Event(s) {
  const firstMonth = s.phase2.history.length === 0;
  let id;
  if (s.phase2.route === 'employee') id = firstMonth ? 'WK001' : 'WK002';
  else if (s.company) id = 'FD003';
  else id = firstMonth ? 'FD001' : 'FD002';
  return { id, ...PHASE2_DATA.events[id] };
}

function phase2Salary(s) {
  if (s.phase2.route !== 'employee') return 0;
  const { largeSalary, startupSalary, defaultSalary } = PHASE2_DATA.settings;
  const salaries = { '大手・外資系企業': largeSalary, 'スタートアップ': startupSalary };
  return salaries[s.employer] ?? defaultSalary;
}

function phase2Statement(s, choice) {
  const salary = phase2Salary(s);
  const livingCost = PHASE2_DATA.settings.livingCost;
  const personal = {
    before: s.stats.cash,
    salary,
    livingCost,
    income: choice.personIncome,
    expense: choice.personExpense,
    capital: choice.capital,
    after: s.stats.cash + salary + choice.personIncome - livingCost - choice.personExpense - choice.capital,
  };
  let company = null;
  if (s.company || choice.capital > 0) {
    const before = s.company?.cash ?? 0;
    company = {
      before,
      capital: choice.capital,
      revenue: choice.companyRevenue,
      expense: choice.companyExpense,
      after: before + choice.capital + choice.companyRevenue - choice.companyExpense,
    };
  }

  const optionalSpending = personal.expense + personal.capital > 0;
  const available = (!optionalSpending || personal.after >= 0) && (!company || company.after >= 0);
  return { personal, company, available };
}

function choosePhase2(s, id) {
  if (s.screen !== 'phase2-event') return;
  const event = phase2Event(s);
  const choice = event.choices.find(item => item.id === id);
  if (!choice) return;
  const { personal, company, available } = phase2Statement(s, choice);
  if (!available) return;

  const previous = s.stats[choice.stat];
  const next = Math.max(0, Math.min(100, previous + choice.delta));
  s.stats[choice.stat] = next;
  s.stats.cash = personal.after;
  if (choice.sideBusiness) s.flags.side_business = true;
  if (company) {
    s.company = {
      ...(s.company ?? { stage: 'EARLY', debt: 0, ownershipPct: 100 }),
      cash: company.after,
      monthlyRevenue: company.revenue,
      monthlyExpense: company.expense,
    };
  }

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
  if (s.stats.cash < 0) return '個人の生活費をまかなえなくなったため、今月で試遊終了です。';
  if (s.company && s.company.cash < 0) return '法人の資金が不足したため、今月で試遊終了です。';
  const { trialMonths } = PHASE2_DATA.settings;
  if (s.phase2.history.length >= trialMonths) return `${trialMonths}カ月の試遊を終えました。`;
  return '';
}

function nextPhase2(s) {
  if (s.screen === 'phase2-result') s.screen = phase2StopReason(s) ? 'phase2-complete' : 'phase2-event';
}
