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
  const runway = phase2Runway(company);
  const status = runway === null ? 'balanced' : runway < 3 ? 'critical' : runway < 6 ? 'warning' : 'deficit';
  const label = runway === null ? (phase2OperatingBalance(company) > 0 ? '黒字経営' : '収支均衡')
    : runway === 0 ? '残り資金なし' : runway < 1 ? 'あと1カ月未満'
      : `あと約${Math.floor(runway * 10) / 10}カ月`;
  return `<span class="cash-runway" data-status="${status}">${label}</span>`;
}

function phase2Accounts(s) {
  const { company } = s;
  const accounts = company
    ? [['会社の現金', phase2Balance(company.cash) + phase2RunwayView(company)],
       ['従業員数', `${phase2Employees(company)}人`],
       ['個人の純資産', phase2Balance(phase2Round(s.stats.cash - (s.stats.debt ?? 0)))]]
    : [['個人の純資産', phase2Balance(phase2Round(s.stats.cash - (s.stats.debt ?? 0)))]];
  return `<dl class="phase2-accounts${company ? ' company-accounts' : ''}">
    ${phase2Rows(accounts)}${happinessCell(s)}
  </dl>`;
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
    return s.studentStatus === '休学' ? '休学・会社経営' : '会社経営';
  }
  return `${s.employer || '会社員'}${s.phase2.leadsDepartment ? '・部門責任者' : ''}`;
}

function phase2CareerTime(s) {
  const age = Math.floor(phase2AgeMonths(s) / 12);
  const year = Math.floor((s.company ? ventureMonths(s) : s.months - phase2CareerStartMonth(s)) / 12) + 1;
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
  let needsPersonalFunds = s.company && (event.id === 'HT014' || event.choices.some(choice => choice.capital > 0));
  const hardThing = HARD_THINGS_DATA.events[event.id];
  const options = event.choices.map(choice => {
    if (hardThing) return `<button type="button" class="phase2-choice" data-phase2-choice="${esc(choice.id)}"><span>${esc(choice.label)}</span></button>`;
    const { company, reason, elapsedMonths } = phase2Statement(s, choice.outcomes && !CAREER_LIFE_DATA.events[event.id] ? choice : resolvedPhase2Choice(s, event, choice));
    if (s.company && reason === '個人資金が足りません') needsPersonalFunds = true;
    const riskyFunding = !reason && riskySeedApplication(s, choice);
    if (riskyFunding) pendingOffer = true;
    if (company?.raised && !reason) deal = company;
    if (company?.sale && !reason) offer = company;
    const label = phase2ChoiceLabel(s, choice);
    const staffing = company && !company.growthScale && !company.sale && !company.closing &&
      !choice.outcomes && !BREAKS[event.id] && company.employees !== company.employeesBefore;
    return `<button type="button" class="phase2-choice" data-phase2-choice="${esc(choice.id)}"${reason ? ' disabled' : ''}>
      <span>${esc(label)}</span>${!reason && staffing ? `<small>従業員 ${company.employeesBefore}人 → ${company.employees}人</small>` : ''}${!reason && (LATER_LIFE_PLANS[event.id] || event.followup) ? `<small>約${phase2Duration(elapsedMonths)}</small>` : ''}${!reason && choice.staffTarget && company?.growthScale
        ? `<small>採用後 ${esc(company.employees)}人</small>` : ''}${reason ? `<small>${esc(reason)}</small>` : ''}
    </button>`;
  }).join('');
  const monthsToLaunch = s.phase2.route === 'employee' && event.id !== 'WK006'
    ? phase2EmploymentPeriod(s).remaining : 0;
  const satireHistory = SATIRE_EVENTS[event.id] ? satireSource(s, event.id) : null;
  const promises = startupPromises(s);
  const benefits = [
    promises.partner && !s.company && '共同創業の約束あり・設立時に有料導入',
    promises.backer && !s.company?.seedFunded && '投資家の推薦あり・シード審査で有利',
    promises.spinout && !s.company && '独立後の保守案件あり',
  ].filter(Boolean);
  const support = benefits.length ? `<p class="milestone-context">${benefits.join(' ／ ')}</p>` : '';
  const familySupport = s.company?.familyHousingOffered && s.company.foundedAt === s.months && event.id === 'FD003'
    ? '<p class="milestone-context">親に見せた収支表が効いた。半年だけ住居費を頼める。</p>' : '';
  const board = s.company?.investorBoardSeat && event.id === 'SA008'
    ? '<p class="milestone-context">シードの契約で指名権を渡した取締役が、今回の議案を持ち込んだ。</p>' : '';
  const founding = event.id === 'FD003' && s.company.foundedAt === s.months;
  const firstVenture = founding && !s.phase2.history.some(e => e.company?.sale || e.company?.closing || e.company?.departure);
  const links = [];
  if (firstVenture && s.history.some(e => e.outcome === 'ST006-C02-O01')) {
    links.push(s.phase2.history.some(e => e.personal?.salary > 0)
      ? '親との約束どおり一度は就職した。退職日までは約束していない。'
      : '登記の報告をした。親からの返信は「就職するって話、いつの間に社長になったの？」。');
  }
  if (founding && s.company.cofounder === 'active') links.push(promises.partner
    ? '前職の同僚と共同創業した。最初の試験導入も決まった。'
    : '学生時代に役割を決めた友人も、共同創業者として加わった。');
  if (founding && s.company.maintenance) links.push('前職の保守契約は初回分が入金済み。次の発注はまだだ。');
  if (founding && s.phase2.history.at(-1)?.eventId === 'SU011') links.push('前職の最終給与と、会社の入金は別の話だ。');
  if (event.id === 'WK001' && s.history.some(e => e.offer === 'job')) links.push('親に入社を報告した。「これで安心ね」。独立までの予定表はまだ見せていない。');
  const context = links.map(line => `<p class="milestone-context">${esc(line)}</p>`).join('');
  const notes = `${context}${support}${familySupport}${board}${monthsToLaunch > 0 ? `<p class="milestone-context">独立まであと${phase2Duration(monthsToLaunch)}。退職を選ぶと、そのまま法人を設立します。</p>` : ''}
    ${s.phase2.livingAdvance ? `<p class="milestone-context">生活費の翌月払い ${phase2Money(s.phase2.livingAdvance)}（純資産に反映済み）</p>` : ''}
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
    ${offer ? `<p class="milestone-context">全株式の買取額 ${phase2LargeMoney(offer.sale.equityValue)}（持分 ${esc(offer.ownershipBefore)}%）<br>
      ${offer.sale.preferredPayment ? `優先株主への先払い ${phase2LargeMoney(offer.sale.preferredPayment)}<br>` : ''}創業者の受取額 ${phase2LargeMoney(offer.sale.proceeds)}（税引前）</p>` : ''}`;
  return illustratedPhase2Event(event, options, { hasRecap, notes });
}

function investorMeetingView(s) {
  const event = investorEventById(s.phase2.investorMeeting.eventId);
  const options = investorMeetingChoices(s).map(choice => `<button type="button" class="phase2-choice" data-investor-choice="${esc(choice.id)}">${esc(choice.label)}</button>`).join('');
  return illustratedPhase2Event(event, options);
}

function phase2Highlights(entry) {
  const { personal, company } = entry;
  const staffingChanged = company && !company.sale && !company.closing && company.employeesBefore !== undefined && company.employees !== company.employeesBefore;
  return `${entry.formation ? `<p class="milestone-context">設立時の会社の現金 ${phase2LargeMoney(entry.formation.cash)}
    ${entry.formation.initialOrders ? '・前職の保守契約が入金済み' : entry.formation.partner ? '・共同創業者と試験導入を開始' : ''}</p>` : ''}
  ${personal?.advance ? '<p class="meta">生活費の不足分を翌月払いにした。</p>' : ''}
  ${personal?.maintenanceIncome && entry.eventId !== 'PF001' ? '<p class="meta">保守の仕事で生活費の不足分を補った。</p>' : ''}
  ${staffingChanged ? `<p class="milestone-context">従業員 ${esc(company.employeesBefore)}人 → ${esc(company.employees)}人</p>` : ''}
  ${company?.raised ? `<p class="milestone-context">${phase2LargeMoney(company.raised)}を法人で調達　
    創業者持分 ${esc(company.ownershipBefore)}% → ${esc(company.ownershipAfter)}%</p>` : ''}
  ${company?.sale ? `<p class="milestone-context">株式売却で ${phase2LargeMoney(company.sale.proceeds)}を受け取った（税引前）</p>` : ''}
  ${company && (personal.capital || company.sale || company.personalGuarantee)
    ? `<p class="meta">個人の手元資金 ${phase2LargeMoney(personal.after)}</p>` : ''}`;
}

function phase2ResultView(s) {
  const entry = s.phase2.history.at(-1);
  const choice = recordedPhase2Choice(entry);
  const milestone = phase2Milestone(entry);
  const elapsedMonths = entry.elapsedMonths ?? 1;
  return `<section class="panel phase2-panel${milestone ? ' phase2-milestone' : ''}">
    ${milestone ? milestoneBanner(milestone, entry.company?.closing || entry.eventId === 'HT001' || entry.hardThingEffect && entry.eventOutcome === 'loss') : '<h2 tabindex="-1">選択の結果</h2>'}
    <p class="meta">${elapsedMonths ? phase2Duration(elapsedMonths) + '経過・' : ''}${esc(choice.label)}</p>
    ${entry.headline ? `<strong>${esc(entry.headline)}</strong>` : ''}
    <p>${esc(choice.result)}</p>
    ${entry.grade ? resultFacts([companyCashFact(entry.company.before, entry.company.after), moodFact(entry.change?.delta)]) : ''}
    ${elapsedMonths ? phase2Highlights(entry) : ''}
    <div class="actions">${btn('先へ進む', 'primary')}</div>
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

function retirementView(s) {
  const ending = s.phase2.ending ?? { reason: 'age', age: Math.floor(phase2AgeMonths(s) / 12), company: s.company };
  const { reason, age, company } = ending;
  const [title, line] = endingCopy(s, ending);
  const { label, art } = LIFE_ENDINGS[reason] ?? LIFE_ENDINGS.age;
  const entry = s.phase2.history.at(-1);
  const sale = reason === 'sale' ? entry?.company?.sale : null;
  const personalAssets = phase2Round(s.stats.cash - (s.stats.debt ?? 0));
  const artwork = `assets/endings/${art}.png`;
  const cashLabel = sale ? '売却前の会社現金' : entry?.company?.closing ? '清算前の会社現金' : '会社の現金';
  const companyRows = [];
  if (entry?.company?.closing) {
    companyRows.push(['本人への分配', phase2LargeMoney(entry.company.founderPayout ?? 0)]);
    const paid = (entry.company.expense ?? 0) + (entry.company.debtPaid ?? 0);
    if (paid) companyRows.push(['経費・借入の支払い', phase2LargeMoney(paid)]);
    if (entry.company.priorityPayout) companyRows.push(['優先分配', phase2LargeMoney(entry.company.priorityPayout)]);
    if (entry.company.loan) companyRows.push(['清算前の追加借入', phase2LargeMoney(entry.company.loan)]);
  }
  if (sale) companyRows.push(['株式売却額', phase2LargeMoney(sale.equityValue)],
    ['本人の受取（税引前）', phase2LargeMoney(sale.proceeds)]);
  if (Number.isFinite(company?.share)) companyRows.push(['創業者持分', company.share + '%']);
  if (reason === 'ipo' && Number.isFinite(company?.valuation) && Number.isFinite(company.share)) {
    companyRows.push(['保有株の評価額', phase2LargeMoney(company.valuation * company.share / 100)]);
  }
  if (Number.isFinite(company?.cash)) companyRows.push([cashLabel, phase2LargeMoney(company.cash)]);
  if (Number.isFinite(company?.employees)) companyRows.push(['従業員数', company.employees + '人']);
  const personalRows = [['個人の純資産', phase2LargeMoney(personalAssets)], ['幸福度', s.stats.happiness + ' / 100']];
  const guarantee = phase2GuaranteeBalance(s);
  if (guarantee > 0) personalRows.push(['個人保証の残債', phase2LargeMoney(guarantee)]);
  const ageLabel = age + '歳' + (company?.ageMonths == null ? '' : '・創業' + phase2Duration(company.ageMonths));
  const shareText = `${title}｜${ageLabel}・${label}｜個人の純資産 ${phase2LargeMoney(personalAssets)}｜幸福度 ${s.stats.happiness}/100`;
  const shareCard = { title, line, age, label, artwork, timing: ageLabel, careerFact: '',
    values: [...companyRows.slice(0, 2), ...personalRows.slice(0, 2)] };
  const timeline = endingTimeline(s);
  const setback = ['oust', 'bankruptcy', 'closure'].includes(reason);
  return `<section class="panel phase2-panel illustrated-event retirement-panel">
    <header class="milestone-banner${setback ? ' milestone-banner--setback' : ''}">
      <span>${esc(ageLabel)}</span>
      <h2 tabindex="-1">${esc(label)}</h2>
    </header>
    ${scene('ending', artwork, { fallback: 'assets/events/RT001.png' })}
    <div class="phase2-event-content">
      <h3 class="ending-title">${esc(title)}</h3>
      <p class="ending-line">${esc(line)}</p>
      ${companyRows.length ? `<dl class="retirement-metrics retirement-company" aria-label="会社の結果">
        ${phase2Rows(companyRows.map(([name, value]) => [name, esc(value)]))}
      </dl>` : ''}
      <dl class="retirement-metrics retirement-personal" aria-label="個人の結果">
        ${phase2Rows(personalRows.map(([name, value]) => [name, esc(value)]))}
      </dl>
      ${timeline.length ? `<h3 class="retirement-metric-heading">起業の記録</h3>
      <ol class="ending-timeline">${timeline.map(item => `<li>
        <strong>${esc(item.age)}歳　${esc(item.title)}</strong>
        <p>${esc(item.choice)}。 ${esc(item.result)}</p></li>`).join('')}</ol>` : ''}
      <div class="actions">${btn('もう一度起業する', 'primary')}
        <button type="button" data-share-result="${esc(shareText)}">結果をシェア</button>
        <button type="button" data-share-image="${esc(JSON.stringify(shareCard))}">結果画像を共有</button>
      </div>
      <p class="meta" role="status" data-share-status></p>
    </div>
  </section>`;
}

function renderPhase2(s) {
  const eventScreen = s.screen === 'phase2-event';
  const resultScreen = s.screen === 'phase2-result';
  const investorMeeting = eventScreen && pendingInvestorMeeting(s);
  const previous = s.phase2.history.findLast(entry => entry.eventId !== 'GR005');
  const showRecap = !resultScreen && !investorMeeting && previous && (s.months > previous.month || !phase2Milestone(previous));
  const finalScreen = s.screen === 'phase2-complete' && phase2Finished(s);
  const status = finalScreen ? '' : `<div class="career-header"><span>${phase2Finished(s) ? '引退' : esc(phase2Route(s))}</span>
    <span>${phase2CareerTime(s)}</span></div>
    ${phase2Accounts(s)}`;
  app.innerHTML = `${status}
    ${showRecap && !finalScreen ? companyRecap(s, previous) : ''}
    ${investorMeeting ? investorMeetingView(s)
      : eventScreen ? phase2EventView(s, showRecap) : resultScreen ? phase2ResultView(s) : phase2CompleteView(s, showRecap)}
    ${finalScreen ? '' : experiencePanel(experiences(s))}`;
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
