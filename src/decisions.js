// Draw once from the seed and the decision date. Rendering, previews and
// outcomes must agree, without consuming the student event generator.
const RESULT_GRADES = ['breakthrough', 'win', 'loss', 'crisis'];

function decisionGrade(s, id, success, high = 12, low = 12) {
  const roll = recoveryRoll(s, s.months, 'result-' + id);
  return roll < high ? 0 : roll < success ? 1 : roll < 100 - low ? 2 : 3;
}

// Remember the actual offer, not just the player's side of the conversation.
const FAMILY_REPLIES = {
  'ST006-C01': [
    ['親が営業を始めた', '事業計画を見せたら、地元の社長に転送された。「会社ができたら見せに来て」と返信が来た。', 'intro'],
    ['家賃の審査、通過', '「起業したら半年だけ、住居費はこっちで」。売上計画より家賃の欄が効いた。', 'housing'],
    ['売上の根拠は？', '一番厳しい質問は、ピッチ会場より先に食卓で出た。援助の話は保留になった。'],
    ['親族会議、緊急招集', '収支表が親戚のグループに流れた。赤字のセルだけ、全員が読めた。'],
  ],
  'ST006-C02': [
    ['退職後の顧客候補', '親の取引先から「独立したらうちにも来て」。まだ一社も内定していない。', 'intro'],
    ['内定より先に内祝い', '「就職する」と伝えた。入社日を聞かれた。まだ選考中だ。', 'job'],
    ['社名は未定です', '親に安心してもらえたのは「どこの会社？」と聞かれるまでだった。'],
    ['親戚枠で最終面接', '翌朝、親戚から面接の候補日が届いた。応募していない会社が三社ある。'],
  ],
  'ST006-C03': [
    ['実家が代理店に', '「自分でやる」と伝えた。地元の社長に話が通った。親は聞くより動く方が早い。', 'intro'],
    ['最初の報告先', '「一件売れたら連絡して」。親の連絡先リストに、見込み客が一人いるらしい。', 'intro'],
    ['既読だけついた', '帰りの電車で「自分で決める」と送った。返事は実家の猫の写真だった。'],
    ['家族割、適用終了', '自分で全部やると言ったら、家族の連絡網に求人票が流れ始めた。送信者は全員、親戚だ。'],
  ],
};

function familyDecision(s, id, changes) {
  const proof = s.flags.paid_pilot || s.flags.demo_sponsor;
  const grade = decisionGrade(s, id, [proof ? 74 : 56, 70, 51][Number(id.at(-1)) - 1],
    id === 'ST006-C01' && proof ? 26 : 13, id === 'ST006-C02' ? 7 : 14);
  const [headline, text, offer] = FAMILY_REPLIES[id][grade];
  const before = s.stats.happiness;
  s.stats.happiness = happinessValue(before + [10, 5, -3, -12][grade]);
  if (before !== s.stats.happiness) changes.push({name: labels.happiness, value: s.stats.happiness - before});
  return { headline, text, offer, grade: RESULT_GRADES[grade] };
}

// One strategic decision per venture. Both the early and mature versions
// use the same outcomes. Revenue is applied to this period's actual work.
const ACCOUNT_RESULTS = [
  [
    ['本社から一括発注', '一部署の試験発注が本社全部門の契約に化けた。値引き欄には誰も気づかなかった。', 1.85, 11],
    ['専用版、検収完了', '発注書に社印がついた。先方の社内用語が、うちの製品名になった。', 1.24, 5],
    ['発注は一部署だけ', '全社導入の話が消えた。残ったのは試験契約と、全社分の仕様書だった。', .77, -5],
    ['稟議を通ったのは試作費だけ', '担当役員が異動した。本契約は白紙。先に確保した人件費だけが毎月落ちる。', .38, -13],
  ],
  [
    ['書式が業界標準に', '共通版を使った一社が取引先にも配った。営業資料より入力例が売れた。', 1.62, 12],
    ['小口の更新が重なった', '一社分の特注を断って、同じ機能を何社にも納めた。説明書は一冊で済んだ。', 1.15, 7],
    ['標準版は選考外', '大口客は競合に決めた。既存客の更新で、空いた枠は全部は埋まらなかった。', .89, -3],
    ['競合が特注を標準装備に', '断った機能が競合の無料版に載った。乗り換えの相談が既存客からも来た。', .60, -9],
  ],
];

function accountDecision(s, choice) {
  const custom = choice.id.endsWith('C01');
  const history = phase2CompanyHistory(s.phase2.history);
  const prepared = history.some(e => (custom
    ? ['GR001-C03','GR002-C01','CO003-C01']
    : ['GR001-C01','GR002-C02','CO003-C02']).includes(e.choiceId));
  const grade = decisionGrade(s, choice.id, (custom ? 49 : 62) + (prepared ? 11 : 0) + (choice.bonus ?? 0),
    (custom ? 19 : 9) + (prepared ? 6 : 0), custom ? 18 : 8);
  const standard = ACCOUNT_RESULTS[custom ? 0 : 1][grade];
  const [headline,result] = choice.replies?.[grade] ?? standard;
  const [,,revenueMultiplier,delta] = standard;
  return { ...choice, headline, result, revenueMultiplier, delta, grade: RESULT_GRADES[grade],
    outcome: grade < 2 ? 'win' : 'loss', customerRenewed: grade < 2 };
}

// Each incident keeps its domain effect (departure, financing, audit etc.).
// Extreme results also change orders and morale; ordinary results use the
// existing branch text. Entries are indexed by the operation the player chose.
const INCIDENT_RESULTS = {
  HT001: [
    ['契約を切り分けた','解約に歯止め','値下げが交渉材料に','顧客ごと新会社へ'],
    ['二社とも本契約','別の販路が開いた','発注は来期に','売上の穴が広がった']],
  HT002: [
    ['権利関係に買い手の了承','利用許諾を確保','独占権で決裂','買い手が交渉を打ち切った'],
    ['権利の棚卸し完了','作り直しが間に合った','再実装が間に合わない','作り直しで商談が消えた']],
  HT003: [
    ['条件開示で交渉再開','別契約を開示','開示が破談の条件に','買い手が席を立った'],
    ['顧客ごと引き継ぎ完了','引き継ぎに合意','共同創業者が退任','共同創業者と販路を失った']],
  HT005: [
    ['つなぎ資金で納品再開','つなぎ資金を確保','優先株の請求書','資金は入った。条件も増えた'],
    ['縮小した事業に注文殺到','黒字の範囲を確保','採用も案件も流れた','受注計画が白紙に']],
  HT007: [
    ['引き継ぎで顧客を守った','引き継ぎ期間を確保','人員が半減','納品先にも退職が伝わった'],
    ['残した案件で追加発注','主力案件は残った','法務がメールに加わった','納期と退職日が重なった']],
  HT008: [
    ['数字が揃い、監査再開','過年度分を訂正','上場準備が止まった','訂正範囲がさらに拡大'],
    ['過大計上の原因を特定','営業と計上を分離','不正の影響が残った','上場撤回後も解約が続いた']],
  HT010: [
    ['引っ越し作業が商品に','移行費を確保','移行支援が前倒し終了','移行完了と同時に失注'],
    ['小口の更新で挽回','標準版で更新','切り替えは来期に','専用版の穴が埋まらない']],
  HT011: [
    ['競合、実演で脱落','運用ごと落札','報酬はお礼メール','安値が既存客にも流出'],
    ['別業界でまとめて採用','試作前に契約成立','特注すぎて売れない','開発費だけが残った']],
  HT012: [
    ['補償範囲を限定、取引再開','補償範囲に合意','補償交渉が長期化','補償負担と失注が重なった'],
    ['契約を整理して再出発','損失を限定','紛争が営業先にも伝わった','商談が一斉に止まった']],
  HT013: [
    ['新しい出資候補と商談','報告範囲を見直した','次の出資は保留','情報管理が商談にも影響'],
    ['追加出資で開発加速','追加出資が決定','優先分配が増えた','出資と引き換えに制約が増加']],
  HT015: [
    ['約束を守って受注回復','付与枠を確保','株主が否決','約束の反故で現場が止まった'],
    ['自分の株で信用回復','創業者持分で補償','補償範囲で決裂','補償交渉が長期化']],
  HT016: [
    ['初動が更新の決め手に','顧客へ経過を共有','主要顧客が利用停止','利用停止が連鎖した'],
    ['影響を限定、受注再開','対象機能を特定','追加連絡が続いた','再調査中に契約が流れた']],
  HT017: [
    ['手作業にも値段がついた','人件費込みで契約','処理上限で失注','自動化の看板が外れた'],
    ['限定導入から一括発注','処理が追いついた','返金対応へ','返金が営業を上回った']],
  HT018: [
    ['独自機能に乗り換え殺到','独自機能で契約更新','移行が間に合わない','無料版へ一斉移行'],
    ['導入支援が主力に','支援に値段がついた','顧客が自力で導入','支援まで無料になった']],
};

function incidentDecision(s, event, choice, resolved) {
  const titles = INCIDENT_RESULTS[event.id];
  if (!titles) return resolved;
  const first = choice.id.endsWith('C01');
  const won = resolved.outcome === 'win';
  const extreme = recoveryRoll(s, s.months, 'impact-' + choice.id) < (first ? 30 : 19);
  const grade = won ? (extreme ? 0 : 1) : (extreme ? 3 : 2);
  let result = resolved.result;
  let revenueMultiplier = extreme ? (won ? 1.32 : .68) : 1;
  if (event.id === 'HT008') revenueMultiplier = Math.min(1, revenueMultiplier);
  if (event.id === 'HT011') {
    revenueMultiplier = first ? [1.85, 1.28, .83, .42][grade] : [1.55, 1.12, .94, .65][grade];
    if (extreme) result = first
      ? won ? '競合が自分で書いていない仕様書を説明できず失格。運用まで一括で受注した。'
        : '落札価格が業界に出回った。既存客が同じ金額を求め、更新を見送った。'
      : won ? '別業界の組合が試作品を採用。誤字を直した一枚が、加盟各社の注文書になった。'
        : '転用のために作り直したが発注はゼロ。改修中に既存の納品も遅れた。';
  }
  return { ...resolved, headline: titles[first ? 0 : 1][grade], result,
    grade: RESULT_GRADES[grade], revenueMultiplier,
    delta: resolved.delta + (extreme ? (won ? 7 : -7) : 0) };
}

// The hiring plan and the first renewal play out differently depending on
// whether the business brought customers into the decision.
const TEAM_RESULTS = {
  'CO003-C01': [
    ['入社前に案件が埋まった','採用告知を見た取引先から注文が来た。研修初日から請求できる。'],
    ['営業と開発が合流','商談に開発も同席した。「たぶん作れます」がその場で三件止まった。'],
    ['席だけ先に埋まった','採用は予定どおり。研修に使うはずだった案件は来期にずれた。'],
    ['給与日が先に来た','大きな見込み案件が消えた。人件費のほうは、見込みどおりだった。']],
  'CO003-C02': [
    ['少人数で連続受注','経験者が持ち込んだ改善を見て、顧客が取引先まで連れてきた。'],
    ['経験者の初仕事','最初に消えたのは営業資料の「何でもできます」だった。契約の範囲が決まった。'],
    ['経験者も順番待ち','改善は進んだ。新しい商談を受ける時間が足りなかった。'],
    ['少数精鋭、全員兼務','サポートに全員が入った。新規の見積もりを出せないまま、商談が流れた。']],
  'GR001-C01': [
    ['年間契約に追加発注','一年分の注文書の後ろに、別部署の注文書もついていた。'],
    ['一年分の発注書','年間契約が決まった。来年の単価も今年と同じに決まった。'],
    ['契約は四半期ごと','毎月使うが、一年分は約束できないという。次の提案は三カ月後だ。'],
    ['発注量に最低保証なし','契約期間は一年。初月の注文は一件。二カ月目からの数量欄は空白だ。']],
  'GR001-C02': [
    ['系列の共通予算を獲得','一社の実演で系列各社の発注が通った。次の実演は先方がやるという。'],
    ['系列各社に導入決定','系列での利用が決まった。問い合わせ窓口も各社に一つずつ増えた。'],
    ['系列の決裁は別々','元の契約は更新された。系列各社の決裁は別々だった。先に窓口だけ増えた。'],
    ['親会社が導入を凍結','元の一社しか残らなかった。系列分の体制で、一社の質問に答えている。']],
  'GR001-C03': [
    ['保守が主力商品に','追加料金の欄に丸が並んだ。開発より保守の見積もりが先に通った。'],
    ['電話番号も契約に入った','保守契約が更新された。先方の社内マニュアルに、こちらの電話番号が載った。'],
    ['問合せ、月額に込み','契約は更新。月に一度と聞いた質問が、毎週来るようになった。'],
    ['保守窓口が先方の内線に','定額で問い合わせが殺到した。ほかの見積もりに手が回らない。']],
};

function teamDecision(s, choice) {
  const recruiting = choice.id.startsWith('CO003');
  const risky = choice.id === (recruiting ? 'CO003-C01' : 'GR001-C02');
  const proof = recruiting ? s.company.retentionConfirmed : s.flags.paid_pilot ||
    s.phase2.history.some(e => e.eventId === 'CB005' && e.eventOutcome === 'win');
  const grade = decisionGrade(s, choice.id, (risky ? 50 : 66) + (proof ? 9 : 0) + (choice.originBonus ?? 0) + (choice.bonus ?? 0), risky ? 20 : 10, risky ? 15 : 7);
  const [headline,result] = (choice.replies ?? TEAM_RESULTS[choice.id])[grade];
  return { ...choice, grade: RESULT_GRADES[grade], headline, result,
    outcome: grade < 2 ? 'win' : 'modest', revenueMultiplier: [1.72, 1, .8, .48][grade],
    delta: (choice.delta ?? 0) + [10, 1, -4, -10][grade] };
}

// Let the procurement decision shape the next ordinary contract negotiation.
// A cash emergency, financing round or exit always takes priority.
function tenderFollowup(s, fallback) {
  const last = s.phase2.history.at(-1);
  if (last?.eventId !== 'HT011' || last.eventOutcome !== 'win' ||
      !['GR002','GR003','GR004'].includes(fallback) || (phase2Runway(s.company) ?? Infinity) < 4) return null;
  const wonBid = last.choiceId === 'HT011-C01';
  const event = OPERATING_DECISIONS[wonBid ? 'OP002' : 'OP006'];
  if (s.phase2.history.some(e => e.eventId === event.id) ||
      event.choices.some(c => phase2Statement(s, resolvedPhase2Choice(s, event, c)).reason)) return null;
  const text = wonBid
    ? '落札した案件の運用契約が届いた。仕様書にない「24時間対応」が、なぜか太字で入っている。'
    : '別業界に売れた標準版。更新のお知らせを出したら「前の仕様に戻せる機能がほしい」と返ってきた。';
  return { ...event, text };
}

// A later scene refers only to an action that happened in this run.
function contractAftermath(s, event) {
  const history = phase2CompanyHistory(s.phase2.history);
  const prior = latestCustomerStrategy(history);
  if (event.id === 'PF001') {
    const family = s.history.find(e => e.event === 'ST006');
    if (!['loss','crisis'].includes(family?.grade)) return event;
    const reminder = {
      'ST006-C01-O01': '親に見せた収支表、赤字の欄だけは予想どおりだ。',
      'ST006-C02-O01': '「まず就職」と言った実家には、まだ頼みづらい。',
      'ST006-C03-O01': '実家には「自分でやる」と言い切った手前、頼みづらい。',
    }[family.outcome];
    return reminder ? { ...event, text: reminder + '生活費の一部を翌月払いにした。知人の保守案件を、どこに入れる？' } : event;
  }
  if (event.id === 'RK001' && prior?.grade) {
    const custom = prior.choiceId.endsWith('C01');
    const text = custom
      ? prior.grade === 'crisis' ? '役員の異動で消えた本契約。残る試作費の入金で取引が終わる。確保した体制をどうする？'
        : '試験発注で残った一部署から、更新見送りの通知。作った専用版をほかの顧客がそのまま使える見込みは薄い。'
      : '大口の特注を断った後、既存契約の一つも競合へ。次の更新までに、残る顧客をどう支える？';
    return { ...event, text, title: custom ? '特注品を作ったのに契約終了' : '小口契約にも乗り換えの波' };
  }
  if (event.id === 'GR001') {
    if (history.some(e => e.eventId === 'RK001')) return { ...event, title:'やり直した製品に初の更新依頼',
      text:'前の契約を失って作り直した製品に、継続の打診が来た。今度はどこまで約束する？' };
    if (history.some(e => e.eventId === 'CB005' && e.eventOutcome === 'win')) return { ...event,
      text:'親の紹介先から更新の電話。「ご家族にはもう伝えてあります」。先に契約条件を聞きたい。' };
    const first = history.find(e => e.eventId === 'FD003');
    if (first?.origin && !history.some(e => e.eventId === 'GR001')) return originRenewal(event, first);
    if (first?.selectedLabel?.includes('受託')) return { ...event,
      text:'運転資金のために引き受けた集計業務に「毎月お願いできますか」と返信が来た。自社製品の予定表はまだ白い。' };
  }
  return event;
}

// Fulfilment follows the outcome, not the button position. Ease gains near
// the top of the scale, with a little protection against prolonged burnout.
function decisionHappiness(previous, choice, strain) {
  const workload = ['CO001-C01','CO003-C01','GR002-C01','GR003-C01','GR004-C01'].includes(choice.id);
  const achieved = choice.grade === 'breakthrough' || choice.outcome === 'win';
  const sustainable = ['GR002-C02','LP001-C01'].includes(choice.id);
  let change = (choice.delta ?? 0) + (workload ? (achieved ? 3 : -5) : sustainable ? 2 : 0) - strain;
  if (change > 0 && previous >= 75) change = Math.round(change * (previous>=90 ? .25 : .55));
  if (change < 0 && previous < 20) change = Math.round(change * .6);
  return happinessValue(previous + change);
}
