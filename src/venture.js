// Company time resets on incorporation. Personal age, debt and relationships do not.
function ventureMonths(s) {
  return s.months - (s.company?.foundedAt ?? phase2StartMonth(s));
}

function lostAccount(history) {
  return history.findLast(e => e.eventId === 'RK001' ||
    (e.eventOutcome === 'loss' && ['HT011-C01', 'PS009-C03'].includes(e.choiceId)));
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
  if (!['PS001','PS002','PS003','PS004','PS006','PS007','PS009','PS010'].includes(id)) return true;
  const { history, has, largeOrder } = ventureFacts(s);
  const hire = history.findLast(e => e.company?.employees > e.company?.employeesBefore);
  switch (id) {
    case 'PS001': return has('GR001-C02', 'GR004-C01', 'OR002-C02');
    case 'PS002': return !!largeOrder;
    case 'PS003': case 'PS004': return has('GR001-C02', 'GR002-C01', 'OR002-C02');
    case 'PS006': return has('GR001-C01') && s.company.retentionConfirmed;
    case 'PS007': return has('GR001-C03', 'GR004-C01') || !!s.company.maintenance;
    case 'PS009': return ventureMonths(s) >= 12 && hasEarlyStaff(s, history);
    case 'PS010': return !!hire && s.months - hire.month <= 6;
  }
}

function hasEarlyStaff(s, history) {
  // Stop referring to the original team after departures when identity is uncertain.
  const first = history.findIndex(e => e.company?.employees > 0);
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
  let orders = contracts;
  if (choice.id === 'GR001-C02' && choice.outcome !== 'modest') orders += 30;
  if (choice.id === 'GB005-C01') orders += choice.outcome === 'win' ? 95 : 35;
  if (offer) {
    const demand = recoveryRoll(s, s.months, 'orders-' + choice.id);
    orders += Math.round(offer * (demand < 25 ? 0.2 : demand < 75 ? 0.8 : 1.4));
  }
  if (cuts.includes(choice.id)) orders = Math.floor(orders * 0.65);
  if (choice.action === 'pivot') orders = 0;
  const served = (volume, n) => Math.min(volume, n ? 32 + (n - 1) * 65 : 0);
  const delivery = served(orders, employees) - (currentLedger ? served(contracts, old) : 0);
  return { orders, delivery, wageChange, payroll: wages(employees) };
}

const CALLBACKS = Object.fromEntries([
  ['CB001','創業時の議事録、出番です','共同創業者が新しい商談を持ち込んだ。窓口をどちらにするか、二人とも自分の名前を書いた。','ST003',
    ['共同創業者に窓口を任せる','追加の発注が決まった。先方の社長が、こちらの社長の名前だけ覚えていない。','値引きも約束済みだった。議事録には「営業は一任」とある。'],
    ['二人で見積もりを出す','二人で守った単価が次の契約の基準になった。','二人の合意を待つ間に、先方の予算が消えた。']],
  ['CB002','取締役の紹介先は、取締役の投資先','シードで株主が指名した取締役が商談を持ってきた。相手の取締役欄にも同じ名前がある。','CO001',
    ['共同で販売する','販売先が増えた。両社の取締役会で同じ成功事例が発表された。','販売手数料の交渉で、先方の取締役だけが熱心だった。'],
    ['一社限定の試験契約にする','試験契約が定価で更新された。次の紹介にも同じ条件を使える。','試験期間で終了。二社の定例だけが契約を自動更新した。']],
  ['CB003','一人目の社員の時給換算','採用第一号が顧客の見積もりを作った。あなたが無償でやっていた作業に、全部、単価が入っている。','GR003',
    ['手当を出して更新交渉を任せる','解約予定だった顧客が残った。次の更新は社員本人の給与だ。','交渉は決裂。手当の支給だけ予定どおり始まった。'],
    ['二人で担当し、仕事を分ける','打ち合わせが半分で済んだ。先方も二人分の説明を聞かずに済んだ。','こちらの返事が二通届いた。先方は安い方を採用した。']],
  ['CB004','その特注、全支店にも','専用仕様で契約を更新した大口客から追加の依頼。支店は十倍、予算は「前回を参考に」とある。','GR004',
    ['全支店分をまとめて受ける','本社が一括で発注した。支店ごとに請求書を出さずに済んだ。','十支店から別々の修正依頼。請求書だけは一枚だった。'],
    ['共通仕様に戻す条件で受ける','共通版が先方の標準になった。次の支店は設定だけで済む。','先方が共通仕様に合わせてくれた。競合の。']],
  ['CB005','親の営業資料は家族写真','「進路は自分で決める」と言った。初めての入金を親に報告した。翌朝、地元の社長から「小さいころから知ってます」と電話が来た。','ST006',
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
    case 'CB003': return hasEarlyStaff(s, facts.history) && c.employees <= 14 && c.retentionConfirmed;
    case 'CB004': return !!facts.largeOrder;
    case 'CB005': return !!c.familyIntroduction && ventureMonths(s) <= 24;
    default: return false;
  }
}

function nextCallback(s, fallback) {
  if (!['CO001','GR001','GR002','GR003','GR004','LP001','LP002'].includes(fallback) ||
      (phase2Runway(s.company) ?? Infinity) < 4) return null;
  const facts = ventureFacts(s);
  const prior = facts.history.filter(e => CALLBACKS[e.eventId]);
  if (prior.length >= 3 || s.months - (prior.at(-1)?.month ?? -Infinity) < 12) return null;
  const pool = Object.keys(CALLBACKS).filter(id => callbackEligible(s,id,facts));
  if (!pool.length || recoveryRoll(s,s.months,'callback') >= 46) return null;
  return pool[Math.floor(recoveryRoll(s,s.months,'callback-pick') * pool.length / 100)];
}

function callbackChoice(s, choice) {
  const c = s.company;
  const careful = choice.cautious;
  const win = recoveryRoll(s,s.months,choice.id) < (careful ? 72 : 52);
  const change = win ? (careful ? 1.1 : 1.3) : (careful ? 0.96 : 0.87);
  return { ...choice, action:'keep', usesCurrentAccounts:true, outcome:win ? 'win' : 'loss',
    result:win ? choice.win : choice.loss, delta:win ? (careful ? 6 : 3) : (careful ? -3 : -7),
    companyRevenue:c.monthlyRevenue * change,
    companyExpense:Math.max(0,c.monthlyExpense - (c.lastFounderPay ?? 0)) + (choice.id === 'CB003-C01' ? 2 : 0),
    personIncome:0, personExpense:0, capital:0, customerBonus:0 };
}

// At an age boundary, revisit the last decision instead of asking it twice.
const PLAN_FOLLOWUPS = Object.fromEntries([
  ['PF101','料金表の一番下','値段を決めた後も、見積書に「今回だけ」の欄が残った。先方の経理はそこだけを読んでいる。','GR004',
    '例外料金を廃止する','値引き交渉は減った。値引き前提の客も減った。','条件付きで例外を認める','注文が増えた。例外の一覧が料金表より長い。'],
  ['PF102','最後の一社から追加注文','古くからの顧客が、来期の枠も押さえたいと言ってきた。希望納期は毎年、年末の最終日だ。','GR001',
    '年内に終わる件数だけ受ける','今年の最終営業日は予定どおり終わった。','年末料金で引き受ける','特急料金が通った。来年分の年末も予約された。'],
  ['PF103','説明会の質問は一件','決算説明会で、開発中の機能がいつ売上になるか聞かれた。質問者は前回と同じ株主だった。','IP003',
    '開発の経過を定期公開する','質問は減った。進捗表を読む株主が増えた。','先行販売で需要を示す','予約分は完売。質問が納期の話に変わった。'],
  ['PF104','議事録に残す一言','株主から「次の十年も同じ体制ですか」と質問された。議事録の担当者の手が止まった。','IP003',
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
      ...event, title: '現場が決めた最初の値引き',
      text: '決裁を渡した営業が、その場で更新を取った。先方からあなただけに「来年もこの値段で」と連絡が来た。',
      choices: [
        { ...event.choices[0], label: '現場に価格の下限だけ伝える', result: '値引きの確認は来なくなった。月末に、更新を断った案件も知った。' },
        { ...event.choices[1], label: 'この案件だけ自分で条件を詰める', result: '更新は通った。後日、別の顧客まで社長決裁を指定してきた。' },
      ],
    };
  } else if (prior.choiceId === 'LP001-C02' || prior.choiceId === 'LP001-C01' && !prior.teamChoice) {
    context = {
      ...event, title: '更新窓口の名前が一つ',
      text: '見積もりに社長の名前が入っていた客から更新が来た。希望欄に「今年もご本人で」。',
      choices: [
        { ...event.choices[0], label: '連絡先を会社の窓口に戻す', result: '担当の指定は外れた。次の契約は窓口だけで決まった。' },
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

function growthDecisionContext(s, id, event, choices) {
  if (!s.company) return {};
  const history = phase2CompanyHistory(s.phase2.history);
  const previous = history.findLast(e => e.eventId === id);
  const latestGrowth = history.findLast(e => ['GR002', 'GR003', 'GR004'].includes(e.eventId));
  if (id === 'GR004' && latestGrowth?.choiceId === 'GR002-C02' &&
      latestGrowth.teamChoice && phase2Employees(s.company) === 0) {
    return {
      title: '軽微な変更.xlsx',
      text: '定型の集計だけに絞った。新しい客も「標準版で結構です」と言う。添付の「軽微な変更.xlsx」にはシートが14枚ある。',
      contextualChoices: true,
      choices: choices.map(choice => choice.id === 'GR004-C01'
        ? { ...choice, label: '追加費用を見積もり、担当を一人つける', result: '特注分も契約に入った。次の見積もりから「軽微」は単価表に載せる。' }
        : { ...choice, label: '標準の範囲だけ提案する', result: '先方は標準版を選んだ。残りのシートは、先方の経理に返した。' }),
    };
  }
  if (previous && ['GR002', 'GR003', 'GR004'].includes(id)) {
    const choice = recordedPhase2Choice(previous);
    const current = event.text;
    return { text: '前回は「' + choice.label + '」。いまの従業員は' +
      phase2Employees(s.company) + '人。' + current };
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
  ).length >= 2;
}
