// Display completed decisions only. Rendering must never draw a new result.
const STUDENT_HEADLINES = {
  ST009: ['初めての社員番号','入社初日から即戦力','卒業と同時に社長へ','卒業式は来年以降'],
  ST002: ['名刺の裏に事業計画', '懇親会から選考へ', '成長機会のお値段'],
  ST003: ['共同創業の約束', '肩書きだけ先に決定', 'まずは一人で検証'],
  ST004: ['賞金より大きな小切手', '最初に動いたのは経理', '日当だけは確定'],
  ST008: ['共同創業者から相談役へ', 'それぞれの進路へ', '事業をいったん休止'],
  ST010: ['入社を決断', '会社設立へ', '返事は保留'],
  ST007: ['初めての売上', '試作品に改善要望', '次の商談先が見つかった'],
  ST011: ['先輩から試験導入先の紹介', '投資家への紹介状', '相談料はゼロ'],
};

function studentResult(entry) {
  const alternate = {'ST004-C01-O02':'賞金ゼロ、口約束三件', 'ST004-C02-O02':'商談ゼロ、採用担当多数'};
  const title = entry.headline ?? alternate[entry.outcome] ??
    STUDENT_HEADLINES[entry.event]?.[Number(entry.outcome.slice(7,9))-1] ?? eventMap.get(entry.event).title;
  const delta = entry.changes.find(c => c.name === labels.happiness)?.value;
  const detail = cashChanges(entry.changes) + resultFacts([moodFact(delta)]);
  const grade = entry.grade ?? (entry.outcome.endsWith('O02') ? 'loss' : entry.event === 'ST004' ? 'win' : '');
  return turnResult({ title, text:entry.text, detail, grade, milestone:recruitingMilestone(entry),
    period:entry.elapsed ? entry.elapsed + 'カ月経過' : '同じ月', action:'次へ' });
}

function moodFact(delta) {
  return delta ? '幸福度 ' + (delta > 0 ? '↑' : '↓') : '';
}

function resultFacts(items) {
  const facts = items.filter(Boolean);
  if (!facts.length) return '';
  return '<div class="result-facts">' + facts.map(f => '<span>' + esc(f) + '</span>').join('') + '</div>';
}

function turnResult({ title, text, detail = '', grade, period, milestone, action = '先へ進む' }) {
  const tone = {breakthrough:'great', win:'win', loss:'loss', crisis:'bad'}[grade] ?? 'normal';
  const badge = {great:'大成功', bad:'大波乱', win:'成功', loss:'不調'}[tone] ?? (milestone ? '人生の節目' : '選択の結果');
  return `<div class="turn-result" data-tone="${tone}">
    <div class="turn-meta"><b>${badge}</b><span>${esc(period)}</span></div>
    <h2 tabindex="-1" aria-describedby="turn-text">${esc(title)}</h2>
    <p id="turn-text">${esc(text)}</p>${detail}
    <button type="button" data-continue aria-label="${esc(action)}"><span aria-hidden="true">▶</span> タップで${esc(action)}</button>
  </div>`;
}

function bindContinue(proceed) {
  app.querySelector('[data-continue]').onclick = () => showScreen(() => advance(proceed));
}

// No audio files, autoplay or stored preference. Sound is opt-in for this tab.
let resultAudio;
function playResultSound(tone) {
  if (soundToggle.getAttribute('aria-pressed') !== 'true' || !window.AudioContext) return;
  try {
    const context = resultAudio ??= new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
    const notes = {great:[523,659,784,1047],win:[523,784],loss:[392,294],bad:[330,247,165,123]}[tone] ?? [494,587];
    notes.forEach((frequency,i) => {
      const osc = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + .075*i;
      osc.type = 'square';
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(.025, start);
      gain.gain.exponentialRampToValueAtTime(.0001, start + .13);
      osc.connect(gain).connect(context.destination);
      osc.start(start);
      osc.stop(start + .14);
    });
  } catch { /* Sound is optional on devices that disallow audio. */ }
}

const COMPANY_HEADLINES = {
  'EX003-C03':'上場審査へ', 'IP001-C01':'監査契約を締結', 'IP001-C02':'上場準備を延期',
  'PF001-C01':'週末が消えた', 'PF001-C02':'平日の一部を切り売り',
  'FD003-C01':'法人名義で初受注', 'FD003-C03':'家賃に半年の猶予',
  'GR001-C01':'一年分の注文書', 'GR001-C03':'電話番号も契約に入った',
  'CO003-C01':'採用が売上に先行', 'CO003-C02':'少数精鋭で始動',
  'EX001-C02':'買い手にお断りの連絡', 'GR002-C03':'受託で時間を買った',
  'OP009-C02':'社長直通、即決', 'OP009-C01':'土曜は留守電',
};

function decisionHeadline(e, choice) {
  if (e.headline) return e.headline;
  if (e.eventId === 'PL002') return e.choiceId === 'PL002-C01' ? '鍵は二本' :
    e.eventOutcome === 'win' ? '二人の予定を先に予約' : '次に会えるのは来月';
  if (e.eventId === 'LG004') return e.choiceId === 'LG004-C02'
    ? (e.eventOutcome === 'win' ? '二人分の残業届' : '終電も二人で逃した')
    : (e.eventOutcome === 'win' ? '役員会には数字だけ' : '退勤は深夜');
  if (e.eventId === 'GR002' && e.eventTitle === '最初の一人、何を任せる？') {
    return {'GR002-C01':'集計担当、初出勤','GR002-C02':'集計は一種類だけ','GR002-C03':'採用より先に受託'}[e.choiceId];
  }
  if (e.eventId === 'GR003' && e.eventTitle === '新入社員が全員「一人目」')
    return e.choiceId === 'GR003-C02' ? '営業一号、三人とも続投' : '営業一号が三人、口コミも三件';
  if (e.choiceId === 'FD003-C02') return choice.label.includes('受託') ? '最初の売上は受託から' : '既存の契約に集中';
  if (e.choiceId === 'GR001-C02') return e.eventOutcome === 'modest' ? '系列の決裁は別々' : '系列各社に導入決定';
  if (e.eventId === 'RK001') return e.resolvedAction === 'pivot' || choice.action === 'pivot' ? '失注から仕切り直し' : '契約を整理して再出発';
  if (e.eventId === 'RK002') return '出資見送り、その後';
  if (e.eventId === 'CB001') return e.choiceId.endsWith('C01')
    ? e.eventOutcome === 'win' ? '追加発注、窓口は相方' : '値引きまで一任'
    : e.eventOutcome === 'win' ? '二人で守った単価' : '合意より早い予算切れ';
  if (e.eventId === 'CB002') return e.eventOutcome === 'win' ? '取締役の紹介で受注' : '残ったのは取締役の顔だけ';
  if (e.eventId === 'CB003') return e.choiceId === 'CB003-C01'
    ? e.eventOutcome === 'win' ? '修正費、満額で入金' : '修正の仕事を失った'
    : e.eventOutcome === 'win' ? '二回目から有料で合意' : '無料の一回に八十件';
  if (e.eventId === 'CB005') return e.eventOutcome === 'win' ? '親の紹介で受注' : '地元の商談は空振り';
  if (e.eventId === 'CB004') return e.eventOutcome === 'win' ? '支店展開が決定' : '支店ごとの落とし穴';
  if (e.eventId === 'GR002' && e.company?.employees > e.company?.employeesBefore) return '販路に先回りして採用';
  if (e.eventId === 'GR002' && e.choiceId === 'GR002-C02') return '今の人数で回す';
  if (e.eventId === 'GR003' && e.choiceId === 'GR003-C02') return '既存客との更新を優先';
  if (e.eventId === 'GR003' && e.choiceId === 'GR003-C03') return '受注にブレーキ';
  return COMPANY_HEADLINES[e.choiceId];
}

function companyCashFact(before, after) {
  const change = phase2Round(after - before);
  if (Math.abs(change) < 1) return change ? '期間収支 ' + (change > 0 ? '↑' : '↓') : '';
  const rounded = Math.round(change);
  return '期間収支 ' + (rounded === change ? '' : '約') + phase2Delta(rounded);
}

function companyResult(s, entry) {
  const choice = recordedPhase2Choice(entry);
  const skipped = s.months - entry.month;
  const final = s.phase2.history.at(-1);
  const company = entry.company;
  const facts = [];
  if (['LY006','LY012','LY015'].includes(entry.eventId) && entry.personal.income>0) facts.push('本人の受取 '+phase2LargeMoney(entry.personal.income));
  if (entry.formation?.partner) facts.push('本人の持分 50%');
  if (entry.formation) facts.push('設立資金 ' + phase2LargeMoney(entry.formation.cash));
  if (company?.raised) facts.push('調達 ' + phase2LargeMoney(company.raised),
    '持分 ' + company.ownershipBefore + '% → ' + company.ownershipAfter + '%');
  if (company && !company.raised && company.ownershipAfter < company.ownershipBefore && !company.sale && !company.closing) {
    facts.push('持分 ' + company.ownershipBefore + '% → ' + company.ownershipAfter + '%');
  }
  if (company?.auditCost) {
    const label = ['PS024','PS026'].includes(entry.eventId) ? '調査費 ' : '監査関連費 ';
    facts.push(label + phase2Delta(-company.auditCost));
  }
  if (company?.storyCash) facts.push((entry.eventId === 'MA001' ? '事業の買収費 ' : '臨時収支 ') + phase2Delta(company.storyCash));
  if (entry.eventId === 'FS006' && entry.personal.expense) facts.push('個人の支払い ' + phase2Delta(-entry.personal.expense));
  if (company?.loan) facts.push('借入 ' + phase2Delta(company.loan));
  if (company?.sale) {
    const {originalProceeds, proceeds} = company.sale;
    const before = originalProceeds == null ? '' : phase2LargeMoney(originalProceeds) + ' → ';
    facts.push('本人の受取 ' + before + phase2LargeMoney(proceeds) + '（税引前）');
  }
  if (company?.closing) facts.push('本人への分配 ' + phase2LargeMoney(company.founderPayout ?? 0));
  if (!company && entry.personal?.salary) facts.push('手元資金 ' + phase2Delta(phase2Round(entry.personal.after - entry.personal.before)));
  if (entry.eventId === 'PF001') facts.push('生活費を精算');
  if (entry.personal?.advance) facts.push('生活費を翌月払い');
  if (entry.personal?.maintenanceIncome && entry.eventId !== 'PF001') facts.push('保守で生活費を補填');
  if (company && !company.closing && !company.sale && company.employeesBefore !== undefined && final.company?.employees !== undefined &&
      company.employeesBefore !== final.company.employees) {
    facts.push('従業員 ' + company.employeesBefore + '人 → ' + final.company.employees + '人');
  }
  // Show the observed movement for the whole displayed interval, not an
  // estimate of the marginal revenue of the decision.
  if (company && !company.storyCash && company.auditCost === undefined && !company.closing && !company.sale && !company.raised && final.company && (entry.grade || Math.abs(final.company.after - company.before) >= 100)) {
    facts.push(companyCashFact(company.before, final.company.after));
  }
  const delta = entry.change?.delta ?? 0;
  facts.push(moodFact(delta + (skipped ? s.phase2.history.slice(s.phase2.history.lastIndexOf(entry)+1)
    .reduce((total,e) => total + (e.change?.delta ?? 0), 0) : 0)));
  const period = entry.elapsedMonths === 0 && !skipped ? '同日' : phase2Duration((entry.elapsedMonths ?? 1) + skipped) + '経過' +
    (skipped ? '（通常営業' + phase2Duration(skipped) + 'を含む）' : '');
  const milestone = phase2Milestone(entry);
  const negotiation = {
    saleDeal: '売却成立、投資家が譲歩',
    saleBreakup: '売れたけど、サービスは吸収',
    sale: '売却成立、サービスは存続',
    loseOffer: '交渉決裂、売却は白紙',
  };
  const dealTitle = entry.eventId === 'HT006' && negotiation[entry.hardThingEffect];
  let title = entry.headline ?? (dealTitle || milestone || decisionHeadline(entry, choice));
  let text = choice.result;
  if (!title) {
    // Surface the outcome rather than repeating the previous question.
    const sentence = /^([^。「」！？]{4,18})。(.+)$/.exec(text);
    if (sentence) [, title, text] = sentence;
    else title = entry.eventTitle ?? phase2EventById(entry.eventId).title;
  }
  // End the story with the transaction and its consequences, without grading the life.
  const finished = phase2Finished(s);
  const grade = finished ? null : entry.grade ?? entry.eventOutcome;
  return turnResult({ title, text, detail:resultFacts(facts), period, grade, milestone:milestone || finished,
    action:finished ? '結末を見る' : '先へ進む' });
}
