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
  if (age >= LIFE_END_AGE && lifeEndAge(s) > LIFE_END_AGE && !phase2Finished(s)) {
    return age + '歳・最長' + EXIT_LIMIT_AGE + '歳まで';
  }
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

function phase2Scene(artwork, founder=null) {
  if (artwork.startsWith('assets/events/work/')) return scene('event', artwork, { fallback: pointOfViewFallback });
  const retirementArtwork = ['assets/events/LC105.png', 'assets/events/RT001.png'].includes(artwork);
  const comic = artwork.includes('/comic/') || artwork.includes('/stories/');
  const version = comic ? 'cast64' : retirementArtwork ? 'retirement-results' : 'visual-satire';
  return scene('event', `${artwork}?v=${version}`, { fallback: pointOfViewFallback, founder:comic ? null : founder });
}

// These backgrounds leave a seat for the selected founder on both sides of a tap.
const seatedReunions = new Set(['RP003','RP004','RP005','RP009','RP010','RP012']);

function illustratedPhase2Event(event, options, { notes = '', founder = null, avatar } = {}) {
  return `<section class="panel phase2-panel illustrated-event">
    ${phase2Scene(eventArtwork(event.id, event.art, avatar, event.title), founder)}
    <div class="phase2-event-content">
      <h2 tabindex="-1">${esc(event.title)}</h2>
      <p>${esc(event.text)}</p>
      ${notes}
      <div class="options">${options}</div>
    </div>
  </section>`;
}

function phase2EventView(s) {
  const event = phase2Event(s);
  const customerStrategy = event.id === 'RK001' && latestCustomerStrategy(phase2CompanyHistory(s.phase2.history));
  const negotiation = investorChoiceById(s.phase2.investorMeeting?.choiceId);
  const redirected = negotiation?.decision === 'redirect';
  let deal = null;
  const terms = [];
  const unavailable = new Set();
  let pendingOffer = false;
  let needsPersonalFunds = s.company && (event.id === 'HT014' || event.choices.some(choice => choice.capital > 0));
  const hardThing = HARD_THINGS_DATA.events[event.id];
  if (s.company?.debt > 0 && (event.id==='HT006' || event.choices.some(c=>c.action==='sell'))) {
    terms.push('会社の借入 ' + phase2LargeMoney(s.company.debt) + ' を差し引いた提示額');
  }
  if (event.id === 'HT006') {
    const quote = saleTerms(s.company);
    terms.push('全株式 ' + phase2LargeMoney(quote.equityValue),
      '優先分配 ' + phase2LargeMoney(quote.preferredPayment ?? 0),
      '本人受取見込 ' + phase2LargeMoney(quote.proceeds));
  }
  const options = event.choices.map(choice => {
    if (hardThing) return `<button type="button" class="phase2-choice" data-phase2-choice="${esc(choice.id)}"><span>${esc(choice.label)}</span></button>`;
    const { company, reason } = phase2Statement(s, choice.outcomes && !CAREER_LIFE_DATA.events[event.id] ? choice : resolvedPhase2Choice(s, event, choice));
    if (s.company && reason === '個人資金が足りません') needsPersonalFunds = true;
    const riskyFunding = !reason && riskySeedApplication(s, choice);
    if (riskyFunding) pendingOffer = true;
    if (company?.raised && company.round !== 'family' && !reason) deal = company;
    const label = phase2ChoiceLabel(s, choice);
    if (reason) unavailable.add(reason);
    if (choice.action === 'prepare_ipo') terms.push('上場審査の監査費 ' + phase2LargeMoney(auditFee(s.company)));
    if (company?.sale && !reason) {
      const subject = { 'EX003-C01': '統合案', 'EX003-C02': '存続案' }[choice.id] ?? '全株式の買取額';
      terms.push(subject + ' ' + phase2LargeMoney(company.sale.equityValue) +
        '（本人 ' + phase2LargeMoney(company.sale.proceeds) + '）');
    }
    return `<button type="button" class="phase2-choice" data-phase2-choice="${esc(choice.id)}"${reason ? ' disabled title="' + esc(reason) + '"' : ''}>
      <span>${esc(label)}</span>
    </button>`;
  }).join('');
  if (deal) {
    const round = { ipo: '公募予定額', series_a: 'シリーズAの提示額' }[deal.round]
      ?? SCALE_ROUNDS[deal.round]?.name ?? (redirected ? '別の投資家の提示額' : 'シード出資の提示額');
    terms.unshift(round + ' ' + phase2LargeMoney(deal.raised));
  }
  const monthsToLaunch = s.phase2.route === 'employee' && event.id !== 'WK006'
    ? phase2EmploymentPeriod(s).remaining : 0;
  const satireHistory = SATIRE_EVENTS[event.id] ? satireSource(s, event.id) : null;
  const promises = startupPromises(s);
  const benefits = [
    promises.partner && !s.company && '共同創業の約束あり',
    promises.backer && !s.company?.seedFunded && '投資家の推薦あり',
    promises.spinout && !s.company && '独立後の保守案件あり',
  ].filter(Boolean);
  const support = benefits.length ? `<p class="milestone-context">${benefits.join(' ／ ')}</p>` : '';
  const familySupport = s.company?.familyHousingOffered && s.company.foundedAt === s.months && event.id === 'FD003'
    ? '<p class="milestone-context">親に見せた収支表が効いた。半年だけ住居費を頼める。</p>' : '';
  const board = s.company?.investorBoardSeat && event.id === 'SA008'
    ? '<p class="milestone-context">シードの契約で指名権を渡した取締役が、今回の議案を持ち込んだ。</p>' : '';
  const founding = event.id === 'FD003' && s.company.foundedAt === s.months;
  const links = [];
  if (deal && deal.round !== 'ipo') {
    const reminder = shareholderReminder(s.phase2.history);
    if (reminder) links.push(reminder);
  }
  if (founding && promises.partner) links.push('前職の同僚が最初の試験導入先を見つけた。');
  if (founding && s.company.maintenance) links.push('前職からの保守料は初回分だけ。次の発注はまだだ。');
  if (founding && s.phase2.history.at(-1)?.eventId === 'SU011') links.push('前職の最終給与と、会社の入金は別の話だ。');
  const context = links.map(line => `<p class="milestone-context">${esc(line)}</p>`).join('');
  const notes = `${context}${support}${familySupport}${board}${monthsToLaunch > 0 ? `<p class="milestone-context">独立まであと${phase2Duration(monthsToLaunch)}。</p>` : ''}
    ${s.phase2.livingAdvance ? `<p class="milestone-context">生活費の翌月払い ${phase2Money(s.phase2.livingAdvance)}（純資産に反映済み）</p>` : ''}
    ${needsPersonalFunds ? `<p class="milestone-context">個人の手元資金 ${phase2LargeMoney(s.stats.cash)}</p>` : ''}
    ${pendingOffer ? '<p class="milestone-context">広告で問い合わせは増えました。継続利用を裏づける材料は、これから集めるところです。</p>' : ''}
    ${varietyExperience(s, VARIETY_DATA.events[event.id]) ? `<p class="milestone-context">${esc(event.experienceNote)}</p>` : ''}
    ${hardThing && hardThingContext(s, hardThing) ? `<p class="milestone-context">${esc(hardThing.note)}</p>` : ''}
    ${satireHistory ? `<p class="milestone-context">以前の判断「${esc(recordedPhase2Choice(satireHistory).label)}」</p>` : ''}
    ${customerStrategy ? `<p class="milestone-context">以前の判断「${esc(recordedPhase2Choice(customerStrategy).label)}」</p>` : ''}
    ${!deal && !pendingOffer && ['WK003', 'FD004', 'CO001', 'CO002', 'CO003'].includes(event.id) && phase2HasCustomer(s)
      ? '<p class="milestone-context">これまでの取引実績が、次の商談につながっています。</p>' : ''}
    ${terms.length ? `<p class="milestone-context">${esc(terms.join(' ／ '))}</p>` : ''}
    ${[...unavailable].map(reason => `<p class="milestone-context">${esc(reason)}</p>`).join('')}`;
  return illustratedPhase2Event(event, options, { notes, avatar:avatarId(s), founder:seatedReunions.has(event.id) ? founderLook(s) : null });
}

function investorMeetingView(s) {
  const event = investorEventById(s.phase2.investorMeeting.eventId);
  const options = investorMeetingChoices(s).map(choice => `<button type="button" class="phase2-choice" data-investor-choice="${esc(choice.id)}">${esc(choice.label)}</button>`).join('');
  return illustratedPhase2Event(event, options, {avatar:avatarId(s)});
}

// A result belongs to the choice that was tapped. Preserve its actual art,
// including a small-team variant or an investor, before the ledger changes.
const visibleDecisions = new WeakMap();

function playCompanyChoice(s, id, investor) {
  const event = investor ? investorEventById(s.phase2.investorMeeting.eventId) : phase2Event(s);
  const art = eventArtwork(event.id, event.art, avatarId(s), event.title);
  const before = s.phase2.history.length;
  if (investor) finishInvestorMeeting(s, id);
  else resolvePhase2Choice(s, id);
  // Opening a negotiation is a sub-menu, not a completed decision.
  if (pendingInvestorMeeting(s)) return;
  const entry = s.phase2.history[before];
  const reply = investor && investorChoiceById(id);
  if (entry) visibleDecisions.set(s, {art, entry});
  else if (reply?.decision === 'redirect') visibleDecisions.set(s, {art,
    title:'交渉を切り上げた', text:reply.result});
  else if (s.company?.fundingRejected) visibleDecisions.set(s, {art,
    title:'今回の出資は見送り', text:'「引き続き応援しています」。入金予定日の欄を消した。', grade:'loss'});
}

// Only show the celebration once the transaction has actually closed.
function decisionArtwork({entry, art}, avatar) {
  const c = entry?.company;
  if (entry?.choiceId === 'PL002-C01') return workArtwork('PL002');
  if (entry?.formation) return workArtwork('incorporated', avatar);
  if (c?.round === 'family' && c.raised > 0) return workArtwork('seedfamily');
  if (c?.round === 'ipo') {
    return outcomeArtwork('ipo', avatar);
  }
  if (c?.sale) return outcomeArtwork('sale', avatar, c.sale);
  if (c?.closing || c?.departure) return outcomeArtwork(companyEndingReason(entry), avatar);
  if (c?.raised > 0) {
    if (c.round === 'series_b') return workArtwork('holders', avatar);
    if (['seed','series_a','series_c','down'].includes(c.round)) return workArtwork(c.round, avatar);
  }
  if (entry?.choiceId === 'CO003-C01' && c?.employees >= 10 && c.employees > c.employeesBefore) {
    return workArtwork('copier-desk', avatar);
  }
  return art;
}

function renderCompanyResult(s, decision) {
  const showFounder = phase2Milestone(decision.entry) || seatedReunions.has(decision.entry?.eventId);
  const content = decision.entry ? companyResult(s, decision.entry)
    : turnResult({...decision, period:date(s.months)});
  app.innerHTML = `<div class="career-header"><span>${portrait(founderLook(s))}${date(s.months)}</span><span>${phase2CareerTime(s)}</span></div>
    ${phase2Accounts(s)}
    <section class="panel illustrated-event">${phase2Scene(decisionArtwork(decision, avatarId(s)), showFounder ? founderLook(s) : null)}${content}</section>`;
  bindContinue(() => {
    visibleDecisions.delete(s);
    if (s.screen === 'phase2-result') nextPhase2(s);
  });
}

function endingRows(rows) {
  return rows.map(([name, value, note]) => `<div${value.length > 10 ? ' class="long-value"' : ''}>
    <dt>${esc(name)}</dt><dd>${esc(value)}${note ? `<small>${esc(note[0])} <span>${esc(note[1])}</span></small>` : ''}</dd></div>`).join('');
}

function retirementView(s) {
  const ending = s.phase2.ending ?? { reason: 'age', age: Math.floor(phase2AgeMonths(s) / 12), company: s.company };
  const { reason, age, company } = ending;
  const major = majorExit(s, ending);
  const [title, line] = endingCopy(s, ending, major);
  const { label: endingLabel } = LIFE_ENDINGS[reason] ?? LIFE_ENDINGS.age;
  const label = reason === 'age' ? age + '歳の決算' : endingLabel;
  const entry = s.phase2.history.at(-1);
  const sale = reason === 'sale' ? entry?.company?.sale : null;
  const personalAssets = phase2Round(s.stats.cash - (s.stats.debt ?? 0));
  const artwork = endingArtwork(title, reason, avatarId(s), sale);
  const hero = artwork.endsWith('.webp') || artwork.includes('/comic/') || artwork.includes('/stories/') ? null : founderLook(s);
  // One company outcome and the team size. Personal net worth already includes the sale.
  const companyRows = [];
  if (sale) companyRows.push(['株式売却額', phase2LargeMoney(sale.equityValue)]);
  else if (reason === 'ipo' && Number.isFinite(company?.valuation) && Number.isFinite(company.share)) {
    companyRows.push(['保有株の評価額', phase2LargeMoney(company.valuation * company.share / 100)]);
  } else if (entry?.company?.closing) {
    companyRows.push(['清算時の受取', phase2LargeMoney(entry.company.founderPayout ?? 0)]);
  } else if (Number.isFinite(company?.cash)) {
    companyRows.push(['会社の現金', phase2LargeMoney(company.cash)]);
  }
  if (Number.isFinite(company?.employees)) companyRows.push(['従業員数', company.employees + '人']);
  const assetLabel = reason === 'ipo' ? '個人純資産（株除く）' : '個人の純資産';
  const guarantee = phase2GuaranteeBalance(s);
  const detail = sale ? [personalAssets >= sale.proceeds ? 'うち売却分（税引前）' : '売却受取（税引前）', phase2LargeMoney(sale.proceeds)]
    : guarantee > 0 ? ['個人保証の残債', phase2LargeMoney(guarantee)] : null;
  const personalRows = [[assetLabel, phase2LargeMoney(personalAssets), detail], ['幸福度', s.stats.happiness + ' / 100']];
  const ageLabel = age + '歳' + (company?.ageMonths == null ? '' : '・創業' + phase2Duration(company.ageMonths));
  const highlight = major ? major.label + ' ' + major.value : '';
  const timeline = endingTimeline(s);
  const turningPoint=timeline.filter(e=>!e.student && !e.founding && !e.terminal)
    .sort((a,b)=>Math.max(b.trouble,b.gain)-Math.max(a.trouble,a.gain))[0];
  const memory=turningPoint ? turningPoint.age+'歳　'+turningPoint.title : '';
  const hook=reason==='ipo' ? age+'歳で上場。幸福度は'+s.stats.happiness+'でした。'
    : sale ? age+'歳、'+phase2LargeMoney(sale.equityValue)+'で会社を売りました。'
    : (reason==='age' ? label : age+'歳で'+label)+'。幸福度は'+s.stats.happiness+'でした。';
  const shareText=[hook,'「'+title+'」',line,highlight,'#起業家人生'].filter(Boolean).join('\n');
  const shareCard = { hero, title, line, age, label, artwork, timing:ageLabel, highlight, memory,
    values: [...companyRows, ...personalRows].map(([key,value]) => [key,value]) };
  return `<section class="panel phase2-panel illustrated-event retirement-panel${major ? ' major-exit' : ''}">
    <header class="milestone-banner">
      <span>${esc(ageLabel)}</span>
      <h2 tabindex="-1">${esc(label)}</h2>
      ${major ? `<div class="exit-value">${esc(major.label)} <b>${esc(major.value)}</b></div>
        <i class="exit-stars" aria-hidden="true"></i>` : ''}
    </header>
    ${scene('ending', artwork, { founder:hero, fallback: 'assets/events/RT001.png' })}
    <div class="phase2-event-content">
      <h3 class="ending-title">${esc(title)}</h3>
      <p class="ending-line">${esc(line)}</p>
      ${companyRows.length ? `<dl class="retirement-metrics retirement-company" aria-label="会社の結果">
        ${endingRows(companyRows)}
      </dl>` : ''}
      <dl class="retirement-metrics retirement-personal" aria-label="個人の結果">
        ${endingRows(personalRows)}
      </dl>
      ${timeline.length ? `<h3 class="retirement-metric-heading">人生の記録</h3>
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
  const decision = visibleDecisions.get(s);
  if (decision) return renderCompanyResult(s, decision);
  if (s.screen === 'phase2-result') {
    const entry = s.phase2.history.at(-1);
    const source = entry.investorChoiceId ? investorEventById(entry.investorChoiceId.slice(0,5)) : phase2EventById(entry.eventId);
    const art = eventArtwork(source.id ?? entry.eventId, source.art, avatarId(s), entry.eventTitle ?? source.title);
    return renderCompanyResult(s, {entry, art});
  }
  const investorMeeting = eventScreen && pendingInvestorMeeting(s);
  const finalScreen = s.screen === 'phase2-complete' && phase2Finished(s);
  const status = finalScreen ? '' : `<div class="career-header"><span>${portrait(founderLook(s))}${phase2Finished(s) ? '引退' : esc(phase2Route(s))}</span>
    <span>${phase2CareerTime(s)}</span></div>
    ${phase2Accounts(s)}`;
  app.innerHTML = `${status}
    ${investorMeeting ? investorMeetingView(s)
      : eventScreen ? phase2EventView(s) : retirementView(s)}`;
  if (investorMeeting) {
    for (const button of app.querySelectorAll('[data-investor-choice]')) {
      button.onclick = () => showScreen(() => advance(() => playCompanyChoice(s, button.dataset.investorChoice, true)), true);
    }
  } else if (eventScreen) {
    for (const button of app.querySelectorAll('[data-phase2-choice]')) {
      button.onclick = () => showScreen(() => advance(() => playCompanyChoice(s, button.dataset.phase2Choice, false)), true);
    }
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
      button.onclick = () => showScreen(() => advance(() => state = profile(newSeed())));
    }
  }
}

function drawShareCard(card, image, sprite) {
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
  text(card.label===card.age+'歳の決算' ? card.label : card.age+'歳・'+card.label, 52, 111, 26, '#f4d5b9');
  if (image?.naturalWidth) {
    ctx.imageSmoothingEnabled = card.artwork.endsWith('.webp');
    ctx.drawImage(image, 52, 139, 796, 372);
  } else {
    ctx.fillStyle = '#494264';
    ctx.fillRect(52, 139, 796, 372);
  }
  if (card.hero) paintSceneFounder(ctx,card.hero,sprite,64,259,252);
  ctx.font='800 42px sans-serif';
  const size=Math.min(42,Math.floor(42*780/Math.max(780,ctx.measureText(card.title).width)));
  text(card.title,52,573,size,'#ffcb69',800);
  wrap(card.line,52,620,card.line.length>115 ? 21 : 24,'#fff0dc',500);
  if (card.highlight) {
    ctx.textAlign = 'right';
    text(card.highlight, 848, 64, 26, '#ffdc80', 800);
    ctx.textAlign = 'left';
  }
  const moment=card.memory || card.timing;
  ctx.font='700 23px sans-serif';
  text(moment,52,755,Math.min(23,Math.floor(23*790/Math.max(790,ctx.measureText(moment).width))),'#ffcb69');
  card.values.forEach(([label, value], i) => {
    const x = 52 + (i % 2) * 404;
    const y = 780 + Math.floor(i / 2) * 88;
    ctx.fillStyle = '#f3dfc9';
    ctx.fillRect(x, y, 386, 76);
    text(label, x + 16, y + 26, 19, '#524462', 700);
    ctx.font = '800 29px sans-serif';
    text(value, x + 16, y + 60, Math.min(29, Math.floor(29 * 353 / Math.max(353, ctx.measureText(value).width))), '#252038', 800);
  });
  text('startup-lifehash.github.io/startup-life/', 52, 973, 19, '#f4d5b9', 500);
  return canvas;
}

function bindShareCard(button, status) {
  const card = JSON.parse(button.dataset.shareImage);
  const image = new Image();
  let file;
  image.src = card.artwork;
  const ready = Promise.all([image.decode().then(() => image, () => null), card.hero ? founderSprite(card.hero.avatar) : null])
    .then(([scene, sprite]) => drawShareCard(card, scene, sprite));
  ready.then(canvas => canvas.toBlob(blob => {
    if (blob) file = new File([blob], 'startup-life.png', { type: 'image/png' });
  }, 'image/png'));
  button.onclick = async () => {
    try {
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ title: '起業家人生', files: [file] });
        return;
      }
      const anchor = document.createElement('a');
      anchor.download = 'startup-life.png';
      anchor.href = (await ready).toDataURL('image/png');
      anchor.click();
      status.textContent = '結果画像をダウンロードしました。';
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = '画像を共有できませんでした。テキストの共有も使えます。';
    }
  };
}
