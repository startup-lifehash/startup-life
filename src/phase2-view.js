function phase2Money(amount) {
  return amount.toLocaleString('ja-JP', { maximumFractionDigits: 2 }) + '万円';
}

function phase2Balance(amount) {
  if (Math.abs(amount) < 1000) return phase2Money(amount);
  const rounded = Math.round(amount / 100) * 100;
  return (rounded === amount ? '' : '約') + phase2LargeMoney(rounded);
}

function phase2Delta(amount) {
  return (amount > 0 ? '+' : '') + phase2LargeMoney(amount);
}

function phase2Rows(rows) {
  return rows.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${value}</dd></div>`).join('');
}

function phase2RunwayView(company) {
  const balance = phase2OperatingBalance(company);
  const runway = phase2Runway(company);
  if (runway === null) {
    return `<p class="cash-runway" data-status="balanced"><strong>
      ${balance > 0 ? `月間黒字 ${phase2LargeMoney(balance)}` : '月次収支は均衡'}
    </strong><span>資金減少なし</span></p>`;
  }
  const status = runway < 3 ? 'critical' : runway < 6 ? 'warning' : 'deficit';
  let duration = '資金が尽きています';
  if (runway >= 1) duration = `残り約${Math.floor(runway * 10) / 10}カ月`;
  else if (runway > 0) duration = '残り1カ月未満';
  return `<p class="cash-runway" data-status="${status}">
    <strong>月間バーン ${phase2LargeMoney(-balance)}</strong><span>${duration}</span>
  </p>`;
}

function phase2Accounts(s) {
  const { company } = s;
  const accounts = company
    ? [['会社の現金', phase2Balance(company.cash)], ['従業員数', `${phase2Employees(company)}人`]]
    : [['個人の現預金', phase2Balance(s.stats.cash)]];
  if (s.phase2.route === 'employee') {
    const monthly = phase2Salary(s, 'keep');
    const recovering = s.phase2.history.some(entry => entry.choiceId === 'RC001-C01');
    const takeHome = recovering ? Math.max(monthly, phase2LivingCost(s, 1) + 2) : monthly;
    accounts.push(['年換算の手取り', phase2Balance(takeHome * 12)]);
  }
  accounts.push(['幸福度', `${esc(s.stats.happiness)} / 100`]);
  const debt = s.stats.debt ?? 0;
  const detailRows = [
    ...(company ? [['個人の現預金', phase2LargeMoney(s.stats.cash)]] : []),
    ...(debt ? [['個人の債務', phase2LargeMoney(debt)]] : []),
    ['個人の純資産', phase2LargeMoney(phase2Round(s.stats.cash - debt))],
    ...(company ? [['創業者持分', `${esc(company.ownershipPct)}%`]] : []),
  ];
  return `<dl class="phase2-accounts${company ? ' company-accounts' : ''}">${phase2Rows(accounts)}</dl>
    ${company ? phase2RunwayView(company) : ''}
    ${company || debt ? `<details class="account-details">
      <summary>${company ? '個人資産・持分' : '個人資産の内訳'}</summary>
      <dl class="phase2-summary">${phase2Rows(detailRows)}</dl>
    </details>` : ''}`;
}

function phase2Route(s) {
  if (s.phase2.route === 'advisor') return 'パートタイム顧問';
  if (s.phase2.route === 'ceo') return '招かれた会社・CEO';
  if (s.phase2.route === 'between') return '次の働き方を検討中';
  if (s.phase2.route === 'founder') {
    if (s.company) {
      const stages = { PMF_SEARCH: '創業・継続利用を確認', GROWTH: '創業・拡大中', STABLE: '創業・安定運営' };
      if (s.company.hasSuccessor) return s.company.listed ? '上場企業・経営に助言' : '事業を承継・経営に助言';
      if (s.company.stage === 'PMF_SEARCH' && !s.company.retentionConfirmed) return s.company.listed ? '上場企業・事業を再検証' : '創業・事業を再検証';
      if (s.company.listed) return s.company.stage === 'STABLE' ? '上場企業・安定運営' : '上場企業・経営中';
      return stages[s.company.stage] ?? '創業・設立済み';
    }
    return s.studentStatus === '休学' ? '休学・事業検証' : '創業・事業検証';
  }
  return `${s.employer || '会社員'}${s.phase2.leadsDepartment ? '・部門責任者' : ''}${s.flags.side_business ? '・副業あり' : ''}`;
}

function phase2CareerTime(s) {
  const age = Math.floor(phase2AgeMonths(s) / 12);
  const year = Math.floor((s.months - phase2CareerStartMonth(s)) / 12) + 1;
  const label = { employee: '勤務', founder: '創業', advisor: '顧問', ceo: 'CEO就任' }[s.phase2.route];
  return label && s.screen !== 'phase2-complete' && !phase2Finished(s) ? `${age}歳・${label}${year}年目` : `${age}歳`;
}

function phase2Duration(months) {
  const years = Math.floor(months / 12);
  return `${years ? years + '年' : ''}${months % 12 || !years ? (months % 12) + 'カ月' : ''}`;
}

function phase2LargeMoney(amount) {
  const absolute = Math.abs(amount);
  if (absolute < 10000) return phase2Money(amount);
  const units = Math.floor(absolute / 10000);
  const remainder = phase2Round(absolute % 10000);
  return `${amount < 0 ? '-' : ''}${units}億${remainder ? phase2Money(remainder) : '円'}`;
}

function phase2Scene(artwork) {
  const retirementArtwork = ['assets/events/LC105.png', 'assets/events/RT001.png'].includes(artwork);
  const version = retirementArtwork ? 'retirement-results' : 'visual-satire';
  return scene('event', `${artwork}?v=${version}`, { fallback: pointOfViewFallback });
}

function illustratedPhase2Event(event, options, { hasRecap = false, notes = '' } = {}) {
  return `<section class="panel phase2-panel illustrated-event">
    ${phase2Scene(event.art ?? `assets/events/${event.id}.png`)}
    <div class="phase2-event-content">
      <h2 tabindex="-1"${hasRecap ? ' aria-describedby="brief-result"' : ''}>${esc(event.title)}</h2>
      <p>${esc(event.text)}</p>
      ${notes}
      <div class="options">${options}</div>
    </div>
  </section>`;
}

function phase2EventView(s, hasRecap) {
  const event = phase2Event(s);
  const customerStrategy = event.id === 'RK001' && latestCustomerStrategy(phase2CompanyHistory(s.phase2.history));
  const negotiation = investorChoiceById(s.phase2.investorMeeting?.choiceId);
  const redirected = negotiation?.decision === 'redirect';
  let deal = null;
  let offer = null;
  let pendingOffer = false;
  let needsPersonalFunds = s.company && event.choices.some(choice => choice.capital > 0);
  const hardThing = HARD_THINGS_DATA.events[event.id];
  const options = event.choices.map(choice => {
    if (hardThing) return `<button type="button" class="phase2-choice" data-phase2-choice="${esc(choice.id)}"><span>${esc(choice.label)}</span></button>`;
    const { company, reason, elapsedMonths } = phase2Statement(s, choice.outcomes && !CAREER_LIFE_DATA.events[event.id] ? choice : resolvedPhase2Choice(s, event, choice));
    if (s.company && reason === '個人資金が足りません') needsPersonalFunds = true;
    const riskyFunding = !reason && riskySeedApplication(s, choice);
    if (riskyFunding) pendingOffer = true;
    if (company?.raised && !reason) deal = company;
    if (company?.sale && !reason) offer = company;
    let label = choice.label;
    if (choice.action === 'fund' && !reason) {
      if (startsInvestorMeeting(s, choice)) label = '投資家と面談する';
      else if (redirected) label = '別の投資家にシード出資を打診する';
      else label = '投資家に出資を打診する';
    }
    return `<button type="button" class="phase2-choice" data-phase2-choice="${esc(choice.id)}"${reason ? ' disabled' : ''}>
      <span>${esc(label)}</span>${!reason && LATER_LIFE_PLANS[event.id] ? `<small>約${phase2Duration(elapsedMonths)}</small>` : ''}${!reason && choice.staffTarget && company?.growthScale
        ? `<small>採用後 ${esc(company.employees)}人</small>` : ''}${reason ? `<small>${esc(reason)}</small>` : ''}
    </button>`;
  }).join('');
  const monthsToLaunch = s.phase2.route === 'employee' && event.id !== 'WK006'
    ? phase2EmploymentPeriod(s).remaining : 0;
  const satireHistory = SATIRE_EVENTS[event.id] ? satireSource(s, event.id) : null;
  const affected = hardThing || CAREER_LIFE_DATA.events[event.id] || PRESSURE_EVENTS[event.id] || SATIRE_EVENTS[event.id];
  const bonus = wellbeingBonus(s);
  const mood = affected && bonus ? `<p class="milestone-context">幸福度 ${esc(s.stats.happiness)}｜${bonus > 0 ? '余裕あり' : '消耗中'}・成功率補正 ${bonus > 0 ? '+' : ''}${bonus}ポイント</p>` : '';
  const promises = startupPromises(s);
  const benefits = [
    promises.partner && !s.company && '共同創業の約束あり・設立時に有料導入',
    promises.backer && !s.company?.seedFunded && '投資家の推薦あり・シード審査で有利',
    promises.spinout && !s.company && '独立後の保守案件あり',
  ].filter(Boolean);
  const support = benefits.length ? `<p class="milestone-context">${benefits.join(' ／ ')}</p>` : '';
  const notes = `${support}${mood}${monthsToLaunch > 0 ? `<p class="milestone-context">独立まであと${phase2Duration(monthsToLaunch)}。準備ができれば早めに独立できます。</p>` : ''}
    ${needsPersonalFunds ? `<p class="milestone-context">個人の手元資金 ${phase2LargeMoney(s.stats.cash)}</p>` : ''}
    ${pendingOffer ? '<p class="milestone-context">広告で問い合わせは増えました。継続利用を裏づける材料は、これから集めるところです。</p>' : ''}
    ${varietyExperience(s, VARIETY_DATA.events[event.id]) ? `<p class="milestone-context">${esc(event.experienceNote)}</p>` : ''}
    ${hardThing && hardThingContext(s, hardThing) ? `<p class="milestone-context">${esc(hardThing.note)}</p>` : ''}
    ${event.id === 'HT006' ? `<p class="milestone-context">現条件での創業者の受取見込み ${phase2LargeMoney(
      phase2Statement(s, hardThingChoice(s, event, event.choices[0], event.choices[0].outcomes[0])).company.sale.proceeds)}（税引前）</p>` : ''}
    ${satireHistory ? `<p class="milestone-context">以前の判断「${esc(recordedPhase2Choice(satireHistory).label)}」</p>` : ''}
    ${customerStrategy ? `<p class="milestone-context">以前の判断「${esc(recordedPhase2Choice(customerStrategy).label)}」</p>` : ''}
    ${!deal && !pendingOffer && ['WK003', 'FD004', 'CO001', 'CO002', 'CO003'].includes(event.id) && phase2HasCustomer(s)
      ? '<p class="milestone-context">これまでの取引実績が、次の商談につながっています。</p>' : ''}
    ${deal?.round === 'ipo' ? `<p class="milestone-context">上場時に新株発行で法人へ${phase2LargeMoney(deal.raised)}<br>
      創業者持分 ${esc(deal.ownershipBefore)}% → ${esc(deal.ownershipAfter)}%</p>` : ''}
    ${deal && deal.round !== 'ipo' && !SCALE_ROUNDS[deal.round] ? `<p class="milestone-context">${deal.round === 'series_a' ? '継続利用の実績をもとに、シリーズAの条件を提示されました。' : redirected ? esc(negotiation.result)
      : s.flags.mentor_investor ? '先輩が紹介してくれた投資家と、調達条件を確認できます。' : '販売実績ができたので、シード出資を打診できます。'}<br>${deal.round === 'series_a' ? 'シリーズAの条件' : 'シード出資が決まった場合'}　
      ${phase2LargeMoney(deal.raised)}を調達、創業者持分は${esc(deal.ownershipBefore)}% → ${esc(deal.ownershipAfter)}%</p>` : ''}
    ${SCALE_ROUNDS[deal?.round] ? `<p class="milestone-context">創業者持分 ${esc(deal.ownershipBefore)}% → ${esc(deal.ownershipAfter)}%</p>` : ''}
    ${offer ? `<p class="milestone-context">全株式の買取額 ${phase2LargeMoney(offer.sale.equityValue)}<br>
      ${offer.sale.preferredPayment ? `優先株主への先払い ${phase2LargeMoney(offer.sale.preferredPayment)}<br>` : ''}創業者の受取額 ${phase2LargeMoney(offer.sale.proceeds)}（税引前）</p>` : ''}`;
  return illustratedPhase2Event(event, options, { hasRecap, notes });
}

function investorMeetingView() {
  const event = CHARACTER_EVENTS.investor;
  const options = event.choices.map(choice => `<button type="button" class="phase2-choice" data-investor-choice="${esc(choice.id)}">${esc(choice.label)}</button>`).join('');
  return illustratedPhase2Event(event, options);
}

function phase2Ledger(entry) {
  const { personal, company } = entry;
  const rows = [
    ['期間のはじめの現預金', phase2Money(personal.before)],
    ...(personal.salary ? [['給与', phase2Delta(personal.salary)]] : []),
    ...(personal.advisorPay ? [['顧問料', phase2Delta(personal.advisorPay)]] : []),
    ...(personal.ceoPay ? [['招かれた会社からのCEO報酬', phase2Delta(personal.ceoPay)]] : []),
    ...(personal.founderPay ? [['法人からの役員報酬', phase2Delta(personal.founderPay)]] : []),
    ...(personal.income ? [['個人で得た売上・報酬', phase2Delta(personal.income)]] : []),
    ...(personal.distribution ? [['清算時の創業者への分配', phase2Delta(personal.distribution)]] : []),
    ...(personal.saleProceeds ? [['買い手からの株式売却代金', phase2Delta(personal.saleProceeds)]] : []),
    ['生活費', phase2Delta(-personal.livingCost)],
    ...(personal.expense ? [['個人で負担した検証費', phase2Delta(-personal.expense)]] : []),
    ...(company?.personalGuarantee ? [['会社から引き継いだ個人債務', phase2Money(company.personalGuarantee)]] : []),
    ...(personal.loanPayment ? [['奨学金の返済', phase2Delta(-personal.loanPayment)]] : []),
    ...(personal.capital ? [['法人への出資', phase2Delta(-personal.capital)]] : []),
    ['期間の終わりの現預金', phase2Money(personal.after)],
  ];
  const companyRows = company ? [
    ['期間のはじめの現預金', phase2Money(company.before)],
    ...(company.capital ? [['個人からの出資', phase2Delta(company.capital)]] : []),
    ...(company.loan ? [['法人での借入', phase2Delta(company.loan)]] : []),
    ...(company.raised ? [['外部の出資', phase2Delta(company.raised)]] : []),
    ['売上', phase2Money(company.revenue)],
    ['事業費', phase2Delta(-company.expense)],
    ...(company.founderPay ? [['創業者への役員報酬', phase2Delta(-company.founderPay)]] : []),
    ...(company.debtPaid ? [['法人の債務の返済', phase2Delta(-company.debtPaid)]] : []),
    ...(company.payout ? [['株主への分配', phase2Delta(-company.payout)]] : []),
    ['期間の終わりの現預金', phase2Money(company.after)],
  ] : [];
  const hiring = company?.growthScale && company.employees > (company.employeesBefore ?? company.employees);
  return `${hiring ? `<p class="milestone-context">従業員 ${esc(company.employeesBefore)}人 → ${esc(company.employees)}人</p>` : ''}
  ${company?.raised ? `<p class="milestone-context">${phase2LargeMoney(company.raised)}を法人で調達　
    創業者持分 ${esc(company.ownershipBefore)}% → ${esc(company.ownershipAfter)}%</p>` : ''}
  ${company?.sale ? `<p class="milestone-context">株式売却で ${phase2LargeMoney(company.sale.proceeds)}を受け取った（税引前）</p>` : ''}
  ${company && (entry.compensationChanged || personal.capital || company.sale || company.closing)
    ? `<p class="meta">${entry.compensationChanged ? `今回の月あたり役員報酬 ${phase2LargeMoney(
      phase2Round(personal.founderPay / entry.elapsedMonths))}　` : ''}個人の手元資金 ${phase2LargeMoney(personal.after)}</p>` : ''}
  <details class="phase2-detail">
    <summary>収支の内訳</summary>
    <p class="meta">${phase2Duration(entry.elapsedMonths ?? 1)}分の収支</p>
    <div class="phase2-ledgers">
      <div><h3>個人の収支</h3><dl>${phase2Rows(rows)}</dl></div>
      ${company ? `<div><h3>法人の収支</h3><dl>${phase2Rows(companyRows)}</dl></div>` : ''}
    </div>
  </details>`;
}

function phase2ResultView(s) {
  const entry = s.phase2.history.at(-1);
  const choice = recordedPhase2Choice(entry);
  const milestone = phase2Milestone(entry);
  const elapsedMonths = entry.elapsedMonths ?? 1;
  const offer = lifeEndingOffer(s);
  const continueLabel = {
    ipo: '経営を続ける', sale: '売却後の進路を選ぶ', closure: '再起の道を探す',
    oust: '次の道を探す', fire: '挑戦を続ける', strain: 'もう少し続ける',
  }[offer?.reason] ?? '先へ進む';
  const finishLabel = { fire: '早期引退する', strain: '一線を退く' }[offer?.reason] ?? '人生を振り返る';
  return `<section class="panel phase2-panel${milestone ? ' phase2-milestone' : ''}">
    ${milestone ? milestoneBanner(milestone, entry.company?.closing || ['RK001', 'RK002'].includes(entry.eventId) || entry.hardThingEffect && entry.eventOutcome === 'loss') : '<h2 tabindex="-1">選択の結果</h2>'}
    <p class="meta">${elapsedMonths ? phase2Duration(elapsedMonths) + '経過・' : ''}${esc(choice.label)}</p>
    <p>${esc(choice.result)}</p>
    ${elapsedMonths ? phase2Ledger(entry) : ''}
    <div class="actions">${btn(phase2Finished(s) ? '引退の結果を見る' : continueLabel, 'primary')}
      ${offer ? `<button type="button" data-finish-life>${finishLabel}</button>` : ''}
    </div>
  </section>`;
}

function phase2CompleteView(s, hasRecap) {
  if (phase2Finished(s)) return retirementView(s);
  const first = s.phase2.history[0];
  const completed = phase2ElapsedMonths(s);
  const closures = s.phase2.history.filter(entry => entry.company?.closing).length;
  const sales = s.phase2.history.filter(entry => entry.company?.sale).length;
  const listings = s.phase2.history.filter(entry => entry.company?.round === 'ipo').length;
  const lifeChoices = s.phase2.history.filter(entry => ['LF001', 'LF002'].includes(entry.eventId));
  const rows = [
    ['仕事・事業を始めてから', phase2Duration(completed)],
    ['現在の進路', esc(phase2Route(s))],
    ['その間の手元資金の変化', phase2Delta(phase2Round(s.stats.cash - first.personal.before))],
    ...(s.company ? [['法人の現預金', phase2Balance(s.company.cash)], ['創業者持分', `${esc(s.company.ownershipPct)}%`]] : []),
    ...(closures ? [['撤退した事業', `${closures}社`]] : []),
    ...(sales ? [['売却した事業', `${sales}社`]] : []),
    ...(listings ? [['上場した事業', `${listings}社`]] : []),
    ...(lifeChoices.length ? [['生活で選んだこと', lifeChoices.map(entry => esc(recordedPhase2Choice(entry).label)).join('<br>')]] : []),
  ];
  return `<section class="panel phase2-panel">
    <h2 tabindex="-1"${hasRecap ? ' aria-describedby="brief-result"' : ''}>ここまでの記録</h2>
    <dl class="phase2-summary">${phase2Rows(rows)}</dl>
    <div class="actions">
      ${btn('続きを遊ぶ', 'primary')}
      ${btn('もう一度プレイ', '')}
    </div>
  </section>`;
}

function retirementCompany(s) {
  const departure = s.phase2.history.at(-1)?.company?.departure;
  if (s.phase2.ending?.reason === 'oust' && departure) {
    return { outcome: '代表を退任した', timing: '退任時の会社', ...departure };
  }
  if (s.company) {
    return {
      outcome: s.company.hasSuccessor ? '後継者に会社を託した' : '会社を残して引退した',
      timing: '終了時の会社',
      cash: s.company.cash,
      employees: phase2Employees(s.company),
    };
  }
  const history = s.phase2.history;
  const exitIndex = history.findLastIndex(entry => entry.company?.closing || entry.company?.sale || entry.company?.departure);
  const exit = history[exitIndex]?.company;
  if (exit?.departure) return { outcome: '代表を退任した', timing: '最後の会社の退任時', ...exit.departure };
  if (exit?.sale) {
    const lastOperatingPeriod = history.slice(0, exitIndex).findLast(entry => entry.company);
    const hasPreviousCompany = lastOperatingPeriod && !lastOperatingPeriod.company.closing && !lastOperatingPeriod.company.sale;
    const previousExpenses = hasPreviousCompany
      ? lastOperatingPeriod.company.expense / Math.max(1, lastOperatingPeriod.elapsedMonths ?? 1) : null;
    return {
      outcome: '会社を売却した',
      timing: '最後の会社の売却時',
      cash: exit.after,
      employees: exit.sale.employees ?? (previousExpenses === null ? null : estimatedEmployees(previousExpenses)),
    };
  }
  if (exit?.closing) return { outcome: '事業をたたんだ', timing: '最後の会社の清算後', cash: 0, employees: 0 };
  const outcome = {
    employee: '会社員として引退した',
    advisor: '顧問として引退した',
    ceo: '招かれた会社のCEOとして引退した',
    founder: '法人化せずに事業を続けた',
  }[s.phase2.route] ?? '仕事を終えて引退した';
  return { outcome, timing: '経営した法人なし', cash: null, employees: null };
}

function retirementView(s) {
  const company = retirementCompany(s);
  const history = s.phase2.history;
  const incorporated = history.filter(entry => ['FD002-C01', 'FD004-C03'].includes(entry.choiceId)).length;
  const listings = history.filter(entry => entry.company?.round === 'ipo').length;
  const sales = history.filter(entry => entry.company?.sale).length;
  const closures = history.filter(entry => entry.company?.closing).length;
  const successor = history.some(entry => !entry.company?.departure && recordedPhase2Choice(entry).action === 'delegate');
  const setbacks = history.filter(entry => RECOVERY_DATA.events[entry.eventId] || HARD_THINGS_DATA.events[entry.eventId] || PRESSURE_EVENTS[entry.eventId] || SATIRE_EVENTS[entry.eventId]);
  const lifeChoices = history.filter(entry => ['LF001', 'LF002', 'LC104', 'LC106'].includes(entry.eventId));
  const careerRows = [
    ['最後の仕事', esc(phase2Route(s))],
    ['仕事・事業を始めてから', phase2Duration(phase2ElapsedMonths(s))],
    ...(incorporated ? [['設立した法人', `${incorporated}社`]] : []),
    ...(listings ? [['上場した事業', `${listings}社`]] : []),
    ...(sales ? [['売却した事業', `${sales}社`]] : []),
    ...(closures ? [['撤退した事業', `${closures}社`]] : []),
    ...(successor ? [['会社の引き継ぎ', '後継者に経営を任せた']] : []),
    ...(s.company ? [['終了時の創業者持分', `${esc(s.company.ownershipPct)}%`]] : []),
  ];
  const lifeRows = [
    ['人間関係', `${esc(s.stats.relationships)} / 100`],
    ['自由な時間', `${esc(s.stats.free_time)} / 100`],
  ];
  const personalAssets = phase2Round(s.stats.cash - (s.stats.debt ?? 0));
  const facts = endingFacts(s, company);
  const [title, line] = LIFE_TITLES.find(([, , matches]) => matches(facts));
  const reason = facts.reason;
  const label = {
    ipo: '株式を上場した', sale: '会社を売却した', closure: '事業をたたんだ',
    oust: '代表を退任した', fire: '早期引退を選んだ', strain: '一線を退いた', age: '人生の振り返り',
  }[reason];
  const artwork = `assets/endings/${reason === 'strain' ? 'fire' : reason}.png`;
  const shareText = `${title}｜${facts.age}歳・${label}｜個人の純資産 ${phase2Balance(personalAssets)}｜幸福度 ${facts.happiness}/100`;
  const careerFact = endingCareerFact(facts);
  const companyRows = [
    ['会社の現金', company.cash === null ? '—' : phase2Balance(company.cash)],
    ['従業員数', company.employees === null ? '—' : String(company.employees) + '人'],
  ];
  const shareCard = { title, line, age: facts.age, label, artwork, careerFact,
    timing: company.timing,
    values: [...companyRows, ['個人の純資産', phase2Balance(personalAssets)], ['幸福度', facts.happiness + ' / 100']],
  };
  const score = facts.happiness;
  const privateEnding = score >= 70 ? '予定表の「終日休み」を、予定どおり休めた。'
    : score >= 40 ? '最後の会食を断った。何をするかは、これから決める。'
    : score >= 20 ? '仕事用の携帯を返した。まだ振動した気がする。'
    : 'お疲れさまでした。返信を書いたまま、朝になった。';
  return `<section class="panel phase2-panel illustrated-event retirement-panel">
    ${scene('ending', artwork, { fallback: 'assets/events/RT001.png' })}
    <div class="phase2-event-content">
      <h2 tabindex="-1">${esc(title)}</h2>
      <p class="retirement-outcome">${esc(facts.age)}歳・${esc(label)}</p>
      <p class="ending-line">${esc(line)}</p>
      ${careerFact ? `<p class="meta">${esc(careerFact)}</p>` : ''}
      <h3 class="retirement-metric-heading">${esc(company.timing)}</h3>
      <dl class="retirement-metrics retirement-company" aria-label="会社の結果">
        ${phase2Rows(companyRows.map(([label, value]) => [label, esc(value)]))}
      </dl>
      <dl class="retirement-metrics retirement-personal">
        ${phase2Rows([
          ['個人の純資産', phase2Balance(personalAssets)],
          ['幸福度', `${esc(score)}<small> / 100</small>`],
        ])}
      </dl>
      <p class="meta">幸福度 ${score}｜${esc(privateEnding)}</p>
      <div class="actions">${btn('もう一度プレイ', 'primary')}
        <button type="button" data-share-result="${esc(shareText)}">結果をシェア</button>
        <button type="button" data-share-image="${esc(JSON.stringify(shareCard))}">結果画像を共有</button>
      </div>
      <p class="meta" role="status" data-share-status></p>
      <details class="retirement-record">
        <summary>仕事と暮らしの記録</summary>
        <dl class="phase2-summary">${phase2Rows([...careerRows, ...lifeRows])}</dl>
        ${setbacks.length ? `<h3>事業で直面した出来事</h3>
          <ul>${setbacks.map(entry => `<li>${esc(entry.eventTitle ?? phase2EventById(entry.eventId).title)}。 ${esc(recordedPhase2Choice(entry).label)}</li>`).join('')}</ul>` : ''}
        ${lifeChoices.length ? `<h3>生活に関する選択</h3>
          <ul>${lifeChoices.map(entry => `<li>${esc(recordedPhase2Choice(entry).label)}</li>`).join('')}</ul>` : ''}
      </details>
    </div>
  </section>`;
}

function renderPhase2(s) {
  const eventScreen = s.screen === 'phase2-event';
  const resultScreen = s.screen === 'phase2-result';
  const investorMeeting = eventScreen && pendingInvestorMeeting(s);
  const previous = s.phase2.history.at(-1);
  const showRecap = !resultScreen && !investorMeeting && previous && !phase2Milestone(previous);
  const finalScreen = s.screen === 'phase2-complete' && phase2Finished(s);
  const status = finalScreen ? '' : `<div class="career-header"><span>${phase2Finished(s) ? '引退' : esc(phase2Route(s))}</span>
    <span>${phase2CareerTime(s)}</span></div>
    ${phase2Accounts(s)}`;
  app.innerHTML = `${status}
    ${showRecap && !finalScreen ? briefResult(eventScreen ? `${phase2Duration(previous.elapsedMonths ?? 1)}後` : '最後の選択の結果',
      date(previous.month), recordedPhase2Choice(previous).result, phase2Ledger(previous)) : ''}
    ${investorMeeting ? investorMeetingView()
      : eventScreen ? phase2EventView(s, showRecap) : resultScreen ? phase2ResultView(s) : phase2CompleteView(s, showRecap)}
    ${finalScreen ? '' : experiencePanel(experiences(s))}${history(s)}`;
  if (investorMeeting) {
    for (const button of app.querySelectorAll('[data-investor-choice]')) {
      button.onclick = () => showScreen(() => advance(() => finishInvestorMeeting(s, button.dataset.investorChoice)), true);
    }
  } else if (eventScreen) {
    for (const button of app.querySelectorAll('[data-phase2-choice]')) {
      button.onclick = () => showScreen(() => advance(() => resolvePhase2Choice(s, button.dataset.phase2Choice)), true);
    }
  } else if (resultScreen) {
    app.querySelector('.phase2-panel button').onclick = () => showScreen(() => advance(() => nextPhase2(s)));
    const finish = app.querySelector('[data-finish-life]');
    if (finish) finish.onclick = () => showScreen(() => advance(() => finishLife(s, lifeEndingOffer(s).reason)), true);
  } else {
    for (const button of app.querySelectorAll('.phase2-panel button')) {
      if (button.hasAttribute('data-share-image')) {
        bindShareCard(button, app.querySelector('[data-share-status]'));
        continue;
      }
      if (button.hasAttribute('data-share-result')) {
        button.onclick = async () => {
          const text = `${button.dataset.shareResult}
${location.origin}${location.pathname}`;
          const status = app.querySelector('[data-share-status]');
          try {
            if (navigator.share) await navigator.share({ title: '起業家人生', text });
            else {
              await navigator.clipboard.writeText(text);
              status.textContent = '結果をコピーしました。';
            }
          } catch (error) {
            if (error.name !== 'AbortError') status.textContent = '共有できませんでした。結果を選択してコピーしてください。';
          }
        };
        continue;
      }
      button.onclick = button.textContent === '続きを遊ぶ'
        ? () => showScreen(() => advance(() => nextPhase2(s)))
        : () => showScreen(() => advance(() => state = profile(newSeed())));
    }
  }
}

function drawShareCard(card, image) {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 990;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#252038';
  ctx.fillRect(0, 0, 900, 990);
  const text = (value, x, y, size, color, weight = 700) => {
    ctx.font = weight + ' ' + size + 'px sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  };
  const wrap = (value, x, y, size, color, weight) => {
    ctx.font = weight + ' ' + size + 'px sans-serif';
    let line = '';
    for (const char of value) {
      if (line && ctx.measureText(line + char).width > 760) {
        text(line, x, y, size, color, weight);
        y += size + 8;
        line = '';
      }
      line += char;
    }
    if (line) text(line, x, y, size, color, weight);
    return y + size + 8;
  };
  text('起業家人生', 52, 64, 38, '#ffcb69');
  text(card.age + '歳・' + card.label, 52, 111, 26, '#f4d5b9');
  if (image?.naturalWidth) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, 52, 139, 796, 372);
  } else {
    ctx.fillStyle = '#494264';
    ctx.fillRect(52, 139, 796, 372);
  }
  const afterTitle = wrap(card.title, 52, 580, 42, '#ffcb69', 800);
  wrap(card.line, 52, afterTitle + 10, 24, '#fff0dc', 500);
  if (card.careerFact) wrap(card.careerFact, 52, 717, 19, '#f4d5b9', 700);
  text(card.timing, 52, 758, 20, '#f4d5b9', 500);
  card.values.forEach(([label, value], i) => {
    const x = 52 + (i % 2) * 404;
    const y = 780 + Math.floor(i / 2) * 88;
    ctx.fillStyle = '#f3dfc9';
    ctx.fillRect(x, y, 386, 76);
    text(label, x + 16, y + 26, 19, '#524462', 700);
    ctx.font = '800 29px sans-serif';
    text(value, x + 16, y + 60, Math.min(29, Math.floor(29 * 353 / Math.max(353, ctx.measureText(value).width))), '#252038', 800);
  });
  text('startup-lifehash.github.io/startup-life/', 52, 960, 19, '#f4d5b9', 500);
  return canvas;
}

function bindShareCard(button, status) {
  const card = JSON.parse(button.dataset.shareImage);
  const image = new Image();
  let file;
  const prepare = () => {
    drawShareCard(card, image).toBlob(blob => {
      if (blob) file = new File([blob], 'startup-life.png', { type: 'image/png' });
    }, 'image/png');
  };
  image.onload = prepare;
  image.onerror = prepare;
  image.src = card.artwork;
  button.onclick = async () => {
    try {
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ title: '起業家人生', files: [file] });
        return;
      }
      const anchor = document.createElement('a');
      anchor.download = 'startup-life.png';
      anchor.href = drawShareCard(card, image).toDataURL('image/png');
      anchor.click();
      status.textContent = '結果画像をダウンロードしました。';
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = '画像を共有できませんでした。テキストの共有も使えます。';
    }
  };
}
