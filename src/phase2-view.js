function phase2Money(amount) {
  return esc(amount) + '万円';
}

function phase2Delta(amount) {
  return (amount > 0 ? '+' : '') + phase2Money(amount);
}

function phase2Rows(rows) {
  return rows.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${value}</dd></div>`).join('');
}

function phase2Accounts(s) {
  const accounts = [['個人の現預金', phase2Money(s.stats.cash)]];
  if (s.company) accounts.push(['法人の現預金', phase2Money(s.company.cash)]);
  const runway = s.company ? phase2Runway(s.company) : null;
  return `<dl class="phase2-accounts">${phase2Rows(accounts)}</dl>
    ${s.company ? `<p class="cash-runway">
      <span>${runway === null ? '直近の月次収支で資金減少なし' : `法人資金はあと約${esc(runway.toFixed(1))}カ月（直近の赤字ベース）`}</span>
      <span>創業者持分 ${esc(s.company.ownershipPct)}%</span>
    </p>` : ''}`;
}

function phase2Route(s) {
  if (s.phase2.route === 'between') return '次の働き方を検討中';
  if (s.phase2.route === 'founder') {
    if (s.company) return '創業・設立済み';
    return s.studentStatus === '休学' ? '休学・事業検証' : '創業・事業検証';
  }
  return `${s.employer || '会社員'}${s.flags.side_business ? '・副業あり' : ''}`;
}

function phase2EventView(s) {
  const event = phase2Event(s);
  const options = event.choices.map(choice => {
    const { personal, company, reason } = phase2Statement(s, choice);
    const costs = [`月末の個人収支 ${phase2Delta(phase2Round(personal.after - personal.before))}`];
    if (company && !company.closing) costs.push(`法人残高 ${phase2Money(company.after)}`);
    if (company?.raised) costs.push(`持分 ${esc(company.ownershipBefore)}% → ${esc(company.ownershipAfter)}%`);
    return `<button type="button" class="phase2-choice" data-phase2-choice="${esc(choice.id)}"${reason ? ' disabled' : ''}>
      <span>${esc(choice.label)}</span><small>${reason ? esc(reason) : costs.join('・')}</small>
    </button>`;
  }).join('');
  return `<section class="panel phase2-panel">
    <h2 tabindex="-1">${esc(event.title)}</h2>
    <p>${esc(event.text)}</p>
    ${['WK003', 'FD004', 'CO001', 'CO002'].includes(event.id) && phase2HasCustomer(s)
      ? '<p class="milestone-context">以前の有料試験導入が、継続の発注や紹介につながっています。</p>' : ''}
    <div class="options">${options}</div>
  </section>`;
}

function phase2Ledger(entry) {
  const { personal, company, change } = entry;
  const rows = [
    ['月初の現預金', phase2Money(personal.before)],
    ...(personal.salary ? [['給与', phase2Delta(personal.salary)]] : []),
    ...(personal.income ? [['個人で得た売上・報酬', phase2Delta(personal.income)]] : []),
    ...(personal.distribution ? [['清算時の創業者への分配', phase2Delta(personal.distribution)]] : []),
    ['生活費', phase2Delta(-personal.livingCost)],
    ...(personal.expense ? [['個人で負担した検証費', phase2Delta(-personal.expense)]] : []),
    ...(personal.capital ? [['法人への出資', phase2Delta(-personal.capital)]] : []),
    ['月末の個人現預金', phase2Money(personal.after)],
  ];
  const companyRows = company ? [
    ['月初の現預金', phase2Money(company.before)],
    ...(company.capital ? [['個人からの出資', phase2Delta(company.capital)]] : []),
    ...(company.raised ? [['外部の出資', phase2Delta(company.raised)]] : []),
    ['月商', phase2Money(company.revenue)],
    ['事業費', phase2Delta(-company.expense)],
    ...(company.debtPaid ? [['法人の債務の返済', phase2Delta(-company.debtPaid)]] : []),
    ...(company.payout ? [['株主への分配', phase2Delta(-company.payout)]] : []),
    ['月末の法人現預金', phase2Money(company.after)],
  ] : [];
  return `<div class="phase2-ledgers">
    <div><h3>個人の収支</h3><dl>${phase2Rows(rows)}</dl></div>
    ${company ? `<div><h3>法人の収支</h3><dl>${phase2Rows(companyRows)}</dl></div>` : ''}
  </div>
  ${company?.raised ? `<p class="meta">創業者持分 ${esc(company.ownershipBefore)}% → ${esc(company.ownershipAfter)}%</p>` : ''}
  ${change.delta ? `<p class="meta">${esc(labels[change.field])} ${change.delta > 0 ? '+' : ''}${esc(change.delta)}</p>` : ''}`;
}

function phase2ResultView(s) {
  const entry = s.phase2.history.at(-1);
  const event = PHASE2_DATA.events[entry.eventId];
  const choice = event.choices.find(item => item.id === entry.choiceId);
  return `<section class="panel phase2-panel">
    <h2 tabindex="-1">月末の結果</h2>
    <p class="meta">${esc(choice.label)}</p>
    <p>${esc(choice.result)}</p>
    ${phase2Ledger(entry)}
    <div class="actions">${btn(phase2StopReason(s) ? '第2章の結果を見る' : '翌月へ', 'primary')}</div>
  </section>`;
}

function phase2CompleteView(s) {
  const first = s.phase2.history[0];
  const completed = s.phase2.history.length;
  const reason = phase2StopReason(s);
  const closures = s.phase2.history.filter(entry => entry.company?.closing).length;
  const rows = [
    ['経過', `${completed}カ月`],
    ['個人現預金の変化', phase2Delta(phase2Round(s.stats.cash - first.personal.before))],
    ...(s.company ? [['法人の現預金', phase2Money(s.company.cash)], ['創業者持分', `${esc(s.company.ownershipPct)}%`]] : []),
    ...(closures ? [['撤退した事業', `${closures}社`]] : []),
  ];
  return `<section class="panel phase2-panel">
    <h2 tabindex="-1">第2章のまとめ</h2>
    <p>${esc(reason || `ここまで${completed}カ月。続きから勤務・経営編を進められます。`)}</p>
    <dl class="phase2-summary">${phase2Rows(rows)}</dl>
    <div class="actions">
      ${reason ? '' : btn('第2章を続ける', 'primary')}
      ${btn('もう一度プレイ', reason ? 'primary' : '')}
    </div>
  </section>`;
}

function phase2History(s) {
  if (!s.phase2.history.length) return '';
  const entries = s.phase2.history.map(entry => {
    const event = PHASE2_DATA.events[entry.eventId];
    const choice = event.choices.find(item => item.id === entry.choiceId);
    return `<div class="log"><small>${date(entry.month)}｜${esc(event.title)}</small>
      <b>${esc(choice.label)}</b>${esc(choice.result)}</div>`;
  }).join('');
  return `<details class="panel details history"><summary>第2章の選択（${s.phase2.history.length}件）</summary>${entries}</details>`;
}

function renderPhase2(s) {
  const eventScreen = s.screen === 'phase2-event';
  const resultScreen = s.screen === 'phase2-result';
  const month = s.phase2.history.length + Number(eventScreen);
  app.innerHTML = `<div class="chapter"><span>第2章｜${esc(phase2Route(s))}</span>
    <span>${date(s.months + Number(eventScreen))}・${month}カ月目</span></div>
    ${phase2Accounts(s)}
    ${eventScreen ? phase2EventView(s) : resultScreen ? phase2ResultView(s) : phase2CompleteView(s)}
    <div class="layout">${stats(s)}</div>${phase2History(s)}${history(s)}`;
  if (eventScreen) {
    for (const button of app.querySelectorAll('[data-phase2-choice]')) {
      button.onclick = () => showScreen(() => advance(() => choosePhase2(s, button.dataset.phase2Choice)));
    }
  } else if (resultScreen) {
    app.querySelector('.phase2-panel button').onclick = () => showScreen(() => advance(() => nextPhase2(s)));
  } else {
    for (const button of app.querySelectorAll('.phase2-panel button')) {
      button.onclick = button.textContent === '第2章を続ける'
        ? () => showScreen(() => advance(() => nextPhase2(s)))
        : () => showScreen(() => advance(() => state = profile(newSeed())));
    }
  }
}
