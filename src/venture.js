// Company time resets on incorporation. Personal age, debt and relationships do not.
function ventureMonths(s) {
  return s.months - (s.company?.foundedAt ?? phase2StartMonth(s));
}

function lostAccount(history) {
  return history.findLast(e => e.eventId === 'RK001' ||
    (e.eventOutcome === 'loss' && ['HT011-C01', 'PS009-C03'].includes(e.choiceId)));
}

function recurringContractWork(history) {
  return history.filter(e => ['CO001-C02', 'CO002-C01', 'GR002-C03'].includes(e.choiceId)).length >= 2;
}

function ventureFacts(s) {
  const history = phase2CompanyHistory(s.phase2.history);
  const has = (...ids) => history.some(e => ids.includes(e.choiceId));
  const customer = latestCustomerStrategy(history);
  const largeOrder = customer && RECOVERY_DATA.triggers.concentrate.includes(customer.choiceId) &&
    customer.customerRenewed && !history.slice(history.indexOf(customer) + 1).some(e =>
      ['RK001', 'HT010', 'HT001'].includes(e.eventId) || e.choiceId === 'PS009-C03' && e.eventOutcome === 'loss');
  return { history, has, largeOrder, lost: lostAccount(history) };
}

// Eligibility is evaluated before weighting. A past company cannot supply a contract.
function pressurePrerequisite(s, id) {
  if (id === 'PS005') return Boolean(s.flags.mentor_customer || s.flags.mentor_investor ||
    s.flags.event_network || s.flags.internship || s.phase2.history.some(e => e.personal?.salary > 0));
  if (!['PS001','PS002','PS003','PS004','PS006','PS007','PS009','PS010','PS011'].includes(id)) return true;
  const { history, has, largeOrder } = ventureFacts(s);
  const hire = history.findLast(e => e.company?.employees > e.company?.employeesBefore);
  switch (id) {
    case 'PS001': return has('GR001-C02', 'GR004-C01', 'OR002-C02');
    case 'PS002': return !!largeOrder;
    case 'PS003': case 'PS004': return has('GR001-C02', 'GR002-C01', 'OR002-C02');
    case 'PS006': return has('GR001-C01') && s.company.retentionConfirmed;
    case 'PS007': return has('GR001-C03', 'GR004-C01') || !!s.company.maintenance;
    case 'PS009': return ventureMonths(s) >= 12 && hasEarlyStaff(s, history, 2);
    case 'PS011': return hasEarlyStaff(s, history) && Boolean(hire?.company.employeesBefore);
    case 'PS010': return !!hire && s.months - hire.month <= 6;
  }
}

function hasEarlyStaff(s, history, minimum = 1) {
  // Stop referring to the original team after departures when identity is uncertain.
  const first = history.findIndex(e => e.company?.employees >= minimum);
  return first >= 0 && phase2Employees(s.company) > 0 &&
    !history.slice(first + 1).some(e => e.company?.employees < e.company?.employeesBefore);
}

// Orders determine billable work, staff determine delivery capacity and payroll.
// The first hire is part-time. Only a new commercial decision resets the order book.
function organicWages(n) {
  return n ? 18 + (n - 1) * CAREER_LIFE_DATA.settings.staffCost : 0;
}

function organicAccounts(s, choice, employees, currentLedger) {
  const old = phase2Employees(s.company);
  const wages = organicWages;
  const wageChange = wages(employees) - (currentLedger ? wages(old) : 0);
  const contracts = s.company?.orders ?? 0;
  const deals = {
    'GR002-C01': 60, 'GR004-C01': 110, 'OR002-C01': 115,
    'OR001-C02': 85, 'LP001-C02': 80, 'LP002-C02': 95,
  };
  const offer = deals[choice.id];
  const cuts = ['GR003-C03', 'OR001-C03', 'LP002-C01', 'CO002-C01', 'RK001-C01'];
  let orders = contracts + (choice.acquiredOrders ?? 0);
  if (choice.id === 'GR001-C02' && choice.outcome !== 'modest') orders += 30;
  if (choice.id === 'GB005-C01') orders += choice.outcome === 'win' ? 95 : 35;
  if (offer) {
    const demand = recoveryRoll(s, s.months, 'orders-' + choice.id);
    const volume = { breakthrough:1.4, win:.8, loss:.2, crisis:0 }[choice.grade];
    orders += Math.round(offer * (volume ?? (demand < 25 ? 0.2 : demand < 75 ? 0.8 : 1.4)));
  }
  if (cuts.includes(choice.id)) orders = Math.floor(orders * 0.65);
  if (choice.action === 'pivot') orders = 0;
  const served = (volume, n) => Math.min(volume, n ? 32 + (n - 1) * 65 : 0);
  const delivery = served(orders, employees) - (currentLedger ? served(contracts, old) : 0);
  return { orders, delivery, wageChange, payroll: wages(employees) };
}

const CALLBACKS = Object.fromEntries([
  ['CB001','共同創業者と営業の主導権争い','共同創業者が新しい商談を持ち込んだ。窓口をどちらにするか、二人とも自分の名前を書いた。','ST003',
    ['共同創業者に窓口を任せる','追加の発注が決まった。先方の社長が、こちらの社長の名前だけ覚えていない。','値引きも約束済みだった。議事録には「営業は一任」とある。'],
    ['二人で見積もりを出す','二人で守った単価が次の契約の基準になった。','二人の合意を待つ間に、先方の予算が消えた。']],
  ['CB002','取締役が取引先の役員も兼任','取締役が取引先を紹介してくれた。相手の会社のホームページでも、その人が取締役として笑っている。','CO001',
    ['共同で販売する','販売先が増えた。両社の取締役会で同じ成功事例が発表された。','販売手数料の交渉で、先方の取締役だけが熱心だった。'],
    ['一社限定の試験契約にする','試験契約が定価で更新された。次の紹介にも同じ条件を使える。','試験期間で終了。二社の定例だけが契約を自動更新した。']],
  ['CB003','社員が無料修正に値段をつけた','最初に雇った社員が、見積書に「修正費」を追加した。「社長、毎晩タダで直してたんですか？」','GR003',
    ['手当を出して交渉を任せる','先方はあっさり払った。「今まで請求書が来ないのを不思議に思ってました」','修正の仕事は他社に移った。毎月の手当だけは、予定どおり支給開始。'],
    ['初回だけ無料にして提案する','先方の五人から別々に来ていた修正依頼が、一通にまとまった。','先方は月額の値下げを要求。折れた翌日、「初回分です」と修正が八十件届いた。']],
  ['CB004','大口客が全支店への導入を希望','専用版を納めた大口客から、今度は支店への導入依頼。窓口は十倍、予算は「前回を参考に」とある。','GR004',
    ['全支店分をまとめて受ける','本社が一括で発注した。支店ごとに請求書を出さずに済んだ。','十支店から別々の修正依頼。請求書だけは一枚だった。'],
    ['共通仕様に戻す条件で受ける','共通版が先方の標準になった。次の支店は設定だけで済む。','先方が共通仕様に合わせてくれた。競合の。']],
  ['CB005','親が地元の社長に私を売り込む','「進路は自分で決める」と言った。初めての入金を親に報告した。翌朝、地元の社長から「小さいころから知ってます」と電話が来た。','ST006',
    ['地元の会社に直接売りに行く','定価で契約できた。親の紹介料は次の帰省だった。','地元価格を求められた。帰りの交通費も地元価格にしてほしい。'],
    ['紹介先に実演会を開いてもらう','同業者も来て注文が入った。親は受付に座っていた。','満席だった。半分は親戚、残りは親の同級生だった。']],
].map(([id,title,text,art,...options]) => [id, {
  title, text, art: 'assets/events/' + art + '.png',
  choices: options.map(([label,win,loss],i) => ({ id: id + '-C0' + (i+1), label, win, loss, cautious: i === 1 })),
}]));

function callbackEligible(s, id, facts = ventureFacts(s)) {
  const c = s.company;
  if (!c || !phase2HasCustomer(s) || !c.monthlyRevenue || c.exclusiveUntil > s.months ||
      facts.history.some(e => e.eventId === id)) return false;
  switch (id) {
    case 'CB001': return c.cofounder === 'active' && ventureMonths(s) <= 36;
    case 'CB002': return !!c.investorBoardSeat && c.seedFunded && !c.listed;
    case 'CB003': return !pricingUsed(s) && hasEarlyStaff(s, facts.history) && c.employees <= 14 && c.retentionConfirmed;
    case 'CB004': return !!facts.largeOrder;
    case 'CB005': return !!c.familyIntroduction && ventureMonths(s) <= 24;
    default: return false;
  }
}

function callbackWithHistory(s, id) {
  const event = { id, ...CALLBACKS[id] };
  if (id === 'CB005') {
    const family = s.history.find(e => e.event === 'ST006');
    const contact = family?.outcome === 'ST006-C02-O01' ? '就職の相談で名前が出た取引先' :
      family?.outcome === 'ST006-C01-O01' ? '親が事業計画を転送した地元の社長' : '親が話をつけていた地元の社長';
    event.text = '法人での売上を親に報告した。' + contact + 'から電話。「資料を見たよ」。送られていたのは七五三の写真だった。';
  }
  return event;
}

function nextCallback(s, fallback) {
  if (!['CO001','GR001','GR002','GR003','GR004','LP001','LP002'].includes(fallback) ||
      (phase2Runway(s.company) ?? Infinity) < 4) return null;
  const facts = ventureFacts(s);
  const prior = facts.history.filter(e => CALLBACKS[e.eventId]);
  if (prior.length >= 3 || s.months - (prior.at(-1)?.month ?? -Infinity) < 12) return null;
  const pool = Object.keys(CALLBACKS).filter(id => callbackEligible(s,id,facts));
  if (pool.includes('CB005') && s.history.some(e => e.offer === 'intro')) return 'CB005';
  if (!pool.length || recoveryRoll(s,s.months,'callback') >= 58) return null;
  return pool[Math.floor(recoveryRoll(s,s.months,'callback-pick') * pool.length / 100)];
}

function callbackChoice(s, choice) {
  const c = s.company;
  const careful = choice.cautious;
  const family = choice.id.startsWith('CB005') && s.history.find(e => e.event === 'ST006');
  const warmIntro = family?.grade === 'breakthrough';
  const win = recoveryRoll(s,s.months,choice.id) < (careful ? 72 : 52) + (warmIntro ? 14 : 0);
  const change = win ? (careful ? 1.1 : 1.3) : (careful ? 0.96 : 0.87);
  return { ...choice, action:'keep', usesCurrentAccounts:true, outcome:win ? 'win' : 'loss',
    result:win ? choice.win : choice.loss, delta:win ? (careful ? 6 : 3) : (careful ? -3 : -7),
    companyRevenue:c.monthlyRevenue * change,
    companyExpense:Math.max(0,c.monthlyExpense - (c.lastFounderPay ?? 0)) + (choice.id === 'CB003-C01' ? 2 : 0),
    personIncome:0, personExpense:0, capital:0, customerBonus:0 };
}

// At an age boundary, revisit the last decision instead of asking it twice.
const PLAN_FOLLOWUPS = Object.fromEntries([
  ['PF101','顧客「今回だけ値引きを」','値段を決めた後も、見積書に「今回だけ」の欄が残った。先方の経理はそこだけを読んでいる。','GR004',
    '例外料金を廃止する','値引き交渉は減った。値引き前提の客も減った。','条件付きで例外を認める','注文が増えた。例外の一覧が料金表より長い。'],
  ['PF102','最後の一社から追加注文','古くからの顧客が、来期の枠も押さえたいと言ってきた。希望納期は毎年、年末の最終日だ。','GR001',
    '年内に終わる件数だけ受ける','今年の最終営業日は予定どおり終わった。','年末料金で引き受ける','特急料金が通った。来年分の年末も予約された。'],
  ['PF103','株主「新機能はいつ売れる？」','決算説明会で、開発中の機能がいつ売上になるか聞かれた。質問者は前回と同じ株主だった。','IP003',
    '開発の経過を定期公開する','質問は減った。進捗表を読む株主が増えた。','先行販売で需要を示す','予約分は完売。質問が納期の話に変わった。'],
  ['PF104','株主「あと十年も今の社長？」','株主から「次の十年も同じ体制ですか」と質問された。議事録の担当者の手が止まった。','IP003',
    '次の経営陣の育成方針を話す','初めて後任の名前が議事録に載った。','次の成長目標を約束する','拍手の直後に、来期の予算会議が招集された。'],
].map(([id,title,text,art,...answers]) => [id, {
  id, title, text, art:'assets/events/' + art + '.png', followup:true,
  choices: [0,1].map(i => ({
    id:id + '-C0' + (i+1), label:answers[i*2], result:answers[i*2+1],
    action:'keep', usesCurrentAccounts:true, revenueFactor:i ? 1.12 : 1, costFactor:i ? 1.09 : 0.98,
    delta:i ? -5 : 6, personIncome:0, personExpense:0, capital:0, customerBonus:0,
  })),
}]));

function planFollowup(s, prior) {
  const event = PLAN_FOLLOWUPS['PF1' + prior.eventId.slice(-2)];
  const decision = recordedPhase2Choice(prior).label;
  let context = event;
  if (prior.choiceId === 'LP001-C01' && !prior.teamChoice && phase2Employees(s.company) >= 2) {
    context = {
      ...event, title: '顧客「来年もこの値段で」',
      text: '決裁を渡した営業が、その場で更新を取った。先方からあなただけに「来年もこの値段で」と連絡が来た。',
      choices: [
        { ...event.choices[0], label: '現場に価格の下限だけ伝える', result: '値引きの確認は来なくなった。月末に、更新を断った案件も知った。' },
        { ...event.choices[1], label: 'この案件だけ自分で条件を詰める', result: '更新は通った。後日、別の顧客まで社長決裁を指定してきた。' },
      ],
    };
  } else if (prior.choiceId === 'LP001-C02' || prior.choiceId === 'LP001-C01' && !prior.teamChoice) {
    context = {
      ...event, title: '顧客「次から社長の携帯に」',
      text: '契約更新の依頼が来た。備考欄に「次回から社長の携帯に直接お電話します」。',
      choices: [
        { ...event.choices[0], label: '窓口をメールに統一する', result: '契約の更新までメールで済んだ。携帯に残った着信は、営業電話だけだった。' },
        { ...event.choices[1], label: '直接対応を別料金で引き受ける', result: '別料金に同意が来た。来月の予定表に、先方の社名が増えた。' },
      ],
    };
  } else if (prior.choiceId === 'LP002-C02') {
    context = { ...event, title: '増やした販路から年末の注文',
      text: '開拓した販路から追加注文。希望納期は、旧来の顧客からも指定された年末の最終日だ。' };
  }
  return context.choices.some(c => !phase2Statement(s, resolvedPhase2Choice(s, context, c)).reason)
    ? { ...context, text: '前回は「' + decision + '」。' + context.text } : budgetReview();
}

// Revisit what the founder paid for, without restarting the initial spending menu.
function earlyCompanyFollowup(s, id) {
  const history = phase2CompanyHistory(s.phase2.history);
  const prior = history.filter(e => e.eventId === id);
  if (!prior.length) return null;
  if (id === 'CO001' && prior.length === 1 && prior[0].choiceId === 'CO001-C01') {
    const event = phase2EventById(id);
    return {...event, id, contextualChoices:true, title:'広告を止めたら客も止まった',
      text:'先月の広告で来た人に、どこで知ったか聞いた。「毎日出てくるから、根負けして」。',
      choices:event.choices.map(c => {
        if (c.id === 'CO001-C01') return {...c,label:'一度来た人に絞って出す', retryAd:true};
        if (c.id === 'CO001-C02') return {...c,label:'広告を止めて受託で稼ぐ',
          result:'広告費を止め、受託の入金でつないだ。一番早く連絡をくれたのは広告の営業だった。'};
        return c;
      })};
  }
  // A quiet quarter is still subject to payroll, cash and household checks.
  if (s.company.monthlyRevenue > 0 && ventureMonths(s) < GROWTH_DATA.settings.growthUnlockMonths) {
    const op = {id:'GR005', ...GROWTH_DATA.events.GR005};
    if (!phase2Statement(s,resolvedPhase2Choice(s,op,op.choices[0])).reason) return op;
  }
  return null;
}

const SCALE_FOLLOWUPS = {
  'series-a':['新入社員が全員「一人目」','新入社員の自己紹介が三人続けて「一人目の営業です」。採用面接の録画が残っている。',
    '担当を分けて全員残す','三人で得意先を分けた。一人目の営業部長の席だけが、まだ一つ空いている。',
    '営業組織を縮小する','採用計画を縮めた。転職サイトの口コミに、三人分の面接の議事録が載った。'],
  'series-b':['支店同士で値下げ合戦','大口の客が相見積もりを送ってきた。最安値はうちの別の支店だった。',
    '窓口を一本にまとめる','全支店の価格を統一した。客から「あと一社だけ」と言われた。うちの本社だった。',
    '重複する拠点を統合する','拠点と人員を絞った。一番近い競合が地図から消えた。'],
  'series-c':['海外拠点の朝礼は深夜2時','海外の責任者から「時差は気にしなくていいです」。私だけが時差を気にする会議が毎日入った。',
    '現地の判断に任せる','現地で商談がまとまった。寝ている間に私の承認欄がなくなっていた。',
    '海外の体制を縮小する','拠点を減らした。最後の引き継ぎ会議だけは、全員が起きている時間にできた。'],
};

function scaleFollowup(s,choices) {
  const c=s.company;
  const scene=SCALE_FOLLOWUPS[c.growthScale];
  if (!scene || phase2Employees(c)<15 || !choices.every(ch=>['GR003-C02','GR003-C03'].includes(ch.id))) return null;
  const [title,text,keep,kept,cut,reduced]=scene;
  return {title,text,contextualChoices:true,choices:choices.map(ch=>ch.id==='GR003-C02'
    ? {...ch,label:keep,result:kept} : {...ch,label:cut,result:reduced})};
}

function growthDecisionContext(s, id, event, choices) {
  if (!s.company) return {};
  const history = phase2CompanyHistory(s.phase2.history);
  const previous = history.findLast(e => e.eventId === id);
  if (id==='GR003') {
    const scaled = scaleFollowup(s,choices);
    if (scaled) return scaled;
  }
  if (id==='GR002' && !previous) {
    const followup = pathFollowup(history,choices);
    if (followup) return followup;
  }
  const latestGrowth = history.findLast(e => ['GR002', 'GR003', 'GR004'].includes(e.eventId));
  if (id === 'GR004' && latestGrowth?.choiceId === 'GR002-C02' &&
      latestGrowth.teamChoice && phase2Employees(s.company) === 0) {
    return {
      title: '「軽微な変更」がシート14枚',
      text: '引き受ける仕事を絞った。新しい客も「標準版で結構です」と言う。添付の「軽微な変更.xlsx」にはシートが14枚ある。',
      contextualChoices: true,
      choices: choices.map(choice => choice.id === 'GR004-C01'
        ? { ...choice, label: '特注料金で引き受ける', result: '特注分も契約に入った。次の見積もりから「軽微」は単価表に載せる。' }
        : { ...choice, label: '標準の範囲だけ提案する', result: '先方は標準版を選んだ。残りのシートは、先方の経理に返した。' }),
    };
  }
  if (previous && ['GR002', 'GR003'].includes(id)) {
    const choice = recordedPhase2Choice(previous);
    const n = phase2Employees(s.company);
    const lead = '前回は「' + choice.label + '」。';
    if (id === 'GR002') {
      const branch = previous.choiceId === 'GR002-C03' ? '受託の更新期限' : n ? '新人研修は誰の仕事？' : '一人でどこまで受注する？';
      return { title:branch, text:lead + (n ? '研修を引き受けると今月の納品枠が減る。来期の商談までにどう備える？'
        : '今の納品枠は自分一人分。新しく来た相談を、どこまで予定に入れる？'),
        contextualChoices:true, choices:choices.map(c => c.id === 'GR002-C03'
          ? {...c,label:'受託案件を探す',result:'受託の枠が埋まった。自社製品の開発日はカレンダーの隅に移った。'}
          : c.id === 'GR002-C01' ? {...c,label:n ? '研修と販路開拓を並行する' : '集計担当を募り新規客を受ける'}
          : {...c,label:'定型の仕事だけで枠を埋める',result:'定型の仕事に予定を絞った。見積書から自由記入欄が消えた。'}) };
    }
    return { title: s.company.seriesAFunded ? '月末の問い合わせに人手不足' : '月末に問い合わせが殺到',
      text:lead + '問い合わせが月末に集中する。次の繁忙期までに何を変える？', contextualChoices:true,
      choices:choices.map(c => c.id === 'GR003-C02'
        ? {...c,label:'新規の枠を既存客の更新に回す',result:'既存客との契約は残った。新規の問い合わせ先には競合の社名が載った。'}
        : c.id === 'GR003-C03' ? {...c,label:'採算の低い契約から整理する'} : c) };
  }
  return {};
}


// Revisit growth after a meaningful change in payroll scale. Otherwise keep operating
// and let the scheduler check financing, cash, and customer events each quarter.
function repeatedGrowthDecision(s, id) {
  if (!['GR002', 'GR003', 'GR004'].includes(id)) return false;
  const staffBand = n => n < 1 ? 0 : n < 5 ? 1 : n < 15 ? 2 : n < 50 ? 3 : n < 150 ? 4 : 5;
  const currentScale = s.company.growthScale;
  const band = staffBand(phase2Employees(s.company));
  return phase2CompanyHistory(s.phase2.history).filter(entry =>
    entry.eventId === id && entry.company?.growthScale === currentScale &&
    staffBand(entry.company?.employeesBefore ?? 0) === band
  ).length >= 1;
}

// When the same growth question would recur, put an actual contract decision
// between periods of routine operations. Keep its wording with the decision.
const OPERATING_DECISIONS = Object.fromEntries([
  ['OP001', '今年も「今回限り」の値引き？', '先方の購買から去年の見積書が届いた。「今回限り」の部分に黄色い線が引いてある。', 'PS001',
    ['標準料金に戻し、件数を絞る', '更新は一部だけ通った。今度の見積書には来年の料金も書いた。', .98, .97, 5],
    ['最低発注量と引き換えに据え置く', '発注量は確保した。「今回限り」のファイルは今年も上書きされた。', 1.09, 1.06, -4]],
  ['OP002', '契約書に勝手に24時間対応', '夜中に届いた質問に一度だけ返信した。更新案に「従来どおり24時間対応」とある。', 'PS012',
    ['翌営業日の対応を明記する', '深夜の電話は止まった。追加発注の相談も一件止まった。', .97, .94, 8],
    ['夜間対応を別料金で売る', '追加料金は通った。午前二時の着信にも単価がついた。', 1.13, 1.09, -8]],
  ['OP003', '無料の移行作業', '顧客が発注システムを替えた。過去のデータは「御社で直せる範囲で」。添付は八年分ある。', 'PS016',
    ['変換ツールだけ渡す', '古い明細は先方が直すことになった。次の発注は少し減った。', .98, .96, 4],
    ['過去分の整備も有償で受ける', '見積もりが通った。最初の一年分だけ、紙で届いた。', 1.1, 1.06, -5]],
  ['OP004', '代理店が販売先を隠す', '代理店から再販売の打診。売り先は教えられないが、問い合わせは直接届くという。', 'PS010',
    ['紹介料を払い、直接契約に限る', '紹介は減った。請求先と問い合わせ元の名前は一致した。', 1.02, 1.03, 4],
    ['窓口ごと引き受けて販路を買う', '注文は増えた。見覚えのない会社から「いつもお世話になっています」。', 1.14, 1.11, -5]],
  ['OP005', '請求書の締め日が三つ', '同じ取引先の三部門から別々の締め日を指定された。請求先の担当者は同じ人だ。', 'PS026',
    ['一本にまとめる条件で値引く', '請求は月一回にまとまった。先方は三部門とも値引き実績を計上した。', .97, .95, 5],
    ['部門ごとに管理料をもらう', '請求が三本に増えた。管理料の請求書は別にくれと言われた。', 1.07, 1.03, -4]],
  ['OP006', '新機能の要望は「元に戻して」', '新しい仕様を案内した。最初の要望は「前の仕様に戻せる機能がほしい」。', 'PS006',
    ['期限を切って移行してもらう', '契約数は少し減った。仕様書の最新版はようやく一つになった。', .97, .93, 6],
    ['旧仕様の保守を追加で売る', '保守料が入った。古い仕様にも新機能の要望が来た。', 1.12, 1.08, -6]],
  ['OP007', '納品前に無料で使いたい', 'お試し利用の申込書が届いた。利用人数は全社員。期間は一年。', 'PS019',
    ['お試しは一週間に限る', '一社が辞退した。担当者から個人名で一週間のお試しが届いた。', .98, .95, 5],
    ['有料のお試しを提案する', '一年分の代金が振り込まれた。請求書の品名だけ「お試し版」にした。', 1.07, 1.04, -4]],
  ['OP008', '導入事例の社名は非公開', '取材依頼に先方が快諾。社名、業種、効果の数字は伏せてほしいそうだ。', 'SA004',
    ['掲載を見送り、既存客に集中する', '原稿はお蔵入り。空いた時間で更新作業が片付いた。', 1, .98, 5],
    ['匿名相談会に見込み客を招く', '商談が増えた。参加者全員、社名を隠してほしいそうだ。', 1.09, 1.05, -4]],
  ['OP009', '長期契約の条件は社長直通', '長期契約の打診が来た。相手が押さえたいのは製品の利用枠と、あなたの携帯番号だ。', 'PS012',
    ['平日の契約だけ残す', '契約額は少し下がった。土曜の着信は留守電に任せた。', .96, .95, 10],
    ['社長直通の料金を提示する', '即決だった。値付けが安すぎたと気づいたのは、最初の日曜だ。', 1.15, 1.07, -10]],
].map(([id, title, text, art, ...options]) => [id, {
  id, title, text, art: 'assets/events/' + art + '.png', followup: true,
  choices: options.map(([label, result, revenueFactor, costFactor, delta], i) => ({
    id: id + '-C0' + (i + 1), label, result, revenueFactor, costFactor, delta,
    action: 'keep', usesCurrentAccounts: true, personIncome: 0, personExpense: 0, capital: 0, customerBonus: 0,
  })),
}]));

// Mature ventures check cash, buyers and exit conditions quarterly even in quiet years.
function operatingWindow(s) {
  return ventureMonths(s) >= 120 && s.company.retentionConfirmed ? 18 : 12;
}

function recentOperatingMonths(s) {
  const history = s.phase2.history;
  let months = 0;
  for (let i = history.length - 1; i >= 0 && history[i].eventId === 'GR005'; i--) {
    months += history[i].elapsedMonths;
  }
  return months;
}

function operatingDecision(s, finalPeriod = false) {
  const reward = lateReward(s,'operating');
  if (reward) return reward;
  if (finalPeriod || recoveryRoll(s, s.months, 'founder-over-contract') < 83) {
    const story = nextFounderStory(s,'operating');
    if (story) return story;
  }
  const history = phase2CompanyHistory(s.phase2.history);
  // Keep small billing and migration chores out of the playable pool. OP006
  // belongs to a specific sale, OP001 requires an actual large contract.
  const pool = ['OP002', 'OP004', 'OP008'];
  if (!pricingUsed(s) && ventureFacts(s).largeOrder) pool.push('OP001');
  if (finalPeriod || phase2AgeMonths(s) >= 40 * 12) pool.push('OP009');
  const recent = history.filter(e => pool.includes(e.eventId));
  const fresh = pool.filter(id => !recent.some(e => e.eventId === id));
  // Once every regular topic is spent, make a new multi-year offer the
  // reason to discuss the price. It need not imply a previous large customer.
  const pricing = !pricingUsed(s) && !fresh.length && !history.some(e => e.eventId === 'OP001');
  const available = pricing ? ['OP001'] : fresh.length ? fresh : pool.filter(id => !recent.slice(1 - pool.length).some(e => e.eventId === id));
  const id = available[Math.floor(recoveryRoll(s, s.months, 'contract') * available.length / 100)];
  const event = pricing ? { ...OPERATING_DECISIONS.OP001, title:'初回割引のまま三年契約？',
    text:'三年分の仕事をまとめてくれるという。発注額は初回の特別価格のまま。最低発注量の欄には鉛筆で「応相談」。' }
    : OPERATING_DECISIONS[id];
  const prompt = finalPeriod ? { ...event, text: '【' + lifeEndAge(s) + '歳までの方針】' + event.text } : event;
  return event.choices.some(c => !phase2Statement(s, resolvedPhase2Choice(s, event, c)).reason)
    ? prompt : budgetReview();
}
