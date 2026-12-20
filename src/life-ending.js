const LIFE_END_AGE = 60;

const LIFE_ENDINGS = {
  sale: { label: '会社売却', art: 'sale' },
  ipo: { label: '株式上場', art: 'ipo' },
  bankruptcy: { label: '法人倒産', art: 'closure' },
  closure: { label: '事業清算', art: 'closure' },
  voluntary: { label: '自主廃業', art: 'closure' },
  oust: { label: '経営権喪失', art: 'oust' },
  departure: { label: '代表退任', art: 'oust' },
  age: { label: '60歳の決算', art: 'age' },
};

function companyEndingReason(entry) {
  const company = entry?.company;
  if (company?.sale) return 'sale';
  if (company?.round === 'ipo') return 'ipo';
  if (company?.departure) return entry.hardThingEffect === 'oust' ? 'oust' : 'departure';
  if (!company?.closing) return null;
  if (company.insolvent) return 'bankruptcy';
  if (['bankFail', 'close'].includes(entry.hardThingEffect)) return 'bankruptcy';
  if (company.debtAfter > 0) return 'bankruptcy';
  if (entry.choiceId === 'CO001-C04' || entry.choiceId === 'CO003-C03') return 'voluntary';
  return 'closure';
}

function finishLife(s, reason, company = s.company) {
  if (s.phase2.ending) return;
  const entry = s.phase2.history.at(-1);
  const accounts = entry?.company;
  const exitCompany = reason !== 'ipo' && companyEndingReason(entry) ? accounts : null;
  s.phase2.ending = {
    reason,
    age: Math.min(LIFE_END_AGE, Math.floor(phase2AgeMonths(s) / 12)),
    company: company || exitCompany ? {
      ageMonths: company?.foundedAt == null ? null : s.months - company.foundedAt,
      cash: exitCompany?.departure?.cash ?? exitCompany?.before ?? company?.cash,
      employees: exitCompany?.departure?.employees ?? exitCompany?.employeesBefore ?? phase2Employees(company),
      share: exitCompany?.ownershipBefore ?? company?.ownershipPct,
      valuation: company?.valuation,
    } : null,
  };
  s.screen = 'phase2-complete';
}

function finishAtAgeLimit(s) {
  if (s.phase2.ending) return true;
  if (phase2AgeMonths(s) < LIFE_END_AGE * 12) return false;
  finishLife(s, 'age');
  return true;
}

// All ledger values are in 万円. IPO shares are a valuation, not a cash payment.
function founderWin(s, ending) {
  const { reason, company } = ending;
  const ipo = reason === 'ipo';
  if (!ipo && reason !== 'sale') return null;
  const amount = ipo ? company?.valuation * company?.share / 100
    : s.phase2.history.at(-1)?.company?.sale?.proceeds;
  if (!Number.isFinite(amount) || amount < 100 * 10000) return null;
  const label = ipo ? '保有株の評価額' : '本人の受取（税引前）';
  const oku = Math.round(amount / 10000);
  const value = (oku * 10000 === amount ? '' : '約') + oku.toLocaleString('ja-JP') + '億円';
  return { label, value };
}

function founderWinCopy(s, ending) {
  const history = s.phase2.history;
  const ipo = ending.reason === 'ipo';
  const staff = ending.company?.employees;
  const company = staff > 0 ? '従業員' + staff.toLocaleString('ja-JP') + '人の会社' : '自分の会社';
  const achievement = company + (ipo ? 'を上場させた。' : 'を売却した。');
  const signal = name => history.some(entry => entry.lifeSignal === name);
  if (s.stats.happiness < 35) return ['ようやく取れた休暇', achievement +
    '一週間、予定を空けた。初日の朝、目覚ましを止めるつもりでメールを開いた。'];
  if (signal('child')) return ['本日の主役、交代', achievement +
    'お祝いのケーキを買った。ろうそくを吹き消す権利は、交渉の余地なく子どもに渡った。'];
  if (history.some(e => e.choiceId === 'PL004-C02' && e.eventOutcome === 'loss')) {
    return ['最後の未決議事項', achievement +
      '帰宅すると、食卓に二人分のお茶と、あのとき先送りした「今後の暮らしについて」の議題があった。'];
  }
  if (signal('partner')) return ['二人分の鍵、その後', achievement +
    '「引っ越そうか」と聞いたら、「まず、リビングから仕事用の机を撤去して」と言われた。'];
  if (ipo && s.history.some(e => e.outcome === 'ST006-C02-O01')) {
    return ['親へのプレゼン、最終回', achievement +
      '「まずは就職する」と話した親に報告した。「よかった。これで上場企業に勤めてるって言えるね」'];
  }
  if (ipo && s.stats.happiness >= 75) return ['創業以来、最大のモテ期', achievement +
    '「ぜひ一度、二人でお食事を」と次々に連絡が来た。全員、証券会社の人だった。'];
  if (ipo) return ['上場初日の大株主', achievement +
    '経済紙に名前が載った。朝一番に届いたのは「記事を読みました。ところで、不動産にご興味は？」'];
  if (history.at(-1)?.choiceId === 'EX003-C02') return ['最後に買ったもの', achievement +
    '一番高い買い物は、値引きと引き換えに残したサービス名だった。領収書は出ない。'];
  return ['売却翌日、最初の営業', achievement +
    '朝一番に銀行から電話が来た。事業計画を一度も聞かれずに、初めて支店長と会えた。'];
}

function endingCopy(s, ending = s.phase2.ending, win = founderWin(s, ending)) {
  const callback = originEnding(s,ending);
  if (callback) {
    if (win) callback[1] = (ending.reason === 'ipo' ? '上場を果たした。' : '会社を売却した。') + callback[1];
    return callback;
  }
  if (win) return founderWinCopy(s, ending);
  const { reason, company } = ending;
  const history = s.phase2.history;
  const entry = history.at(-1);
  const accounts = entry?.company;
  const sale = accounts?.sale;
  const last = entry?.choiceId;
  const low = s.stats.happiness < 35;
  const high = s.stats.happiness >= 75;
  const solo = company?.employees === 0;
  const funded = history.some(e => e.company?.raised && e.company.round !== 'ipo');
  const parent = history.some(e => e.eventId === 'CB005' && e.eventOutcome === 'win');
  const lostPartner = history.some(e => e.eventId === 'HT001');
  const weekend = history.some(e => e.choiceId === 'PF001-C01');
  if (reason === 'sale') {
    if (last === 'HT006-C02') return ['分配表、改訂第二版', '会社の売値は変わらない。交渉で増えたのは、自分の行の金額だった。'];
    if (sale?.preferredPayment && sale.proceeds < sale.equityValue * 0.1) {
      return ['分配表の下のほう', '買い手は買収額を発表した。取材の依頼も来た。手取りを聞く人はいなかった。'];
    }
    if (last === 'EX003-C02') return ['名前だけは残った', '値引きしてまで残したサービス名。翌月、その名前で自分宛てに値上げのお知らせが来た。'];
    if (last === 'EX003-C01') return ['競合、ついにゼロ', '投資家に「競合はいません」と言い続けた。今日、その競合に買われて、ようやく本当になった。'];
    if (last === 'EX004-C02') return ['目論見書、裏紙に転職', '上場用に刷った会社の成長戦略。その裏に、買い手の経費精算ルールが印刷されていた。'];
    if (lostPartner) return ['共同創業者、広報で復帰', '辞めた相方が、買収の翌日、経歴に「共同創業・売却」と書き足した。'];
    if (parent) return ['紹介料は帰省一回', '親に売却を報告した。「で、紹介した社長にはお礼言った？」'];
    if (low) return ['休養、先に完売', '売却したら半年休むと決めていた。「起業家の燃え尽きを防ぐには」。講演依頼が半年分来た。'];
    if (solo) return ['社員ゼロの買収案件', '従業員名簿は空欄のまま提出した。買い手が欲しかったのは、契約のほうだった。'];
    if (!funded) return ['調達総額、最後までゼロ', '起業家の集まりで初めて金額を聞かれた。今度は売った値段を答えた。'];
    if (high) return ['売却益、毎週月曜の朝', '入金通知では泣かなかった。「全社定例のすべての予定が削除されました」で、ちょっと泣いた。'];
    return ['元社長のパスワード', '会社を売った翌朝、社内チャットに入れない。「再発行には代表者の承認が必要です」。昨日まで自分だった。'];
  }
  if (reason === 'ipo') {
    if (low) return ['鐘を鳴らした翌朝', 'お祝いの花が届く前に、次の四半期の数字を聞かれた。'];
    if (company?.share < 25) return ['持分は小数点まで', '創業時は暗算できた持株比率を、今日は目論見書で確認した。'];
    if (company?.employees >= 150) return ['創業者、ついに有名人', '従業員' + company.employees + '人の会社を上場させた。社内チャットで新入社員が「この鐘を鳴らしてる人、誰ですか？」'];
    if (high) return ['終値より閉店時間', '初日の取引が終わった。今夜の店は、株価が決まる前から押さえてあった。'];
    return ['時価総額で割り勘', '上場祝いの席で全員がこちらを見た。公募でお金が入ったのは会社だ。領収書の宛名を二度聞かれた。'];
  }
  if (reason === 'oust') {
    if (last === 'PS025-C02') return ['最後に守った秘密', '解任の発表は全世界に公開された。こちらは秘密保持契約に署名済みだ。'];
    if (last === 'PS025-C03') return ['議決権と入館証', '株主への説明を終えた。自分の会社に入るには、明日から受付で名前を書く。'];
    return ['議事録で知った退任', '議事録に新しい代表の名前が載った。事業計画は自分が出した版のままだった。'];
  }
  if (reason === 'departure') {
    if (last === 'HT009-C02') return ['調査対象、代表まで', '相談を止めた部署を調べるよう頼んだ。報告書は、その部署の上までたどり着いた。'];
    if (entry?.hardThingEffect === 'stepDownShrink') return ['空席の多い新体制', '代表は交代した。調査は続いた。組織図にはほかにも空欄が残った。'];
    if (last === 'HT009-C03') return ['最後の決裁', '社員の相談を社長の承認なしで調べられるようにした。自分の名前も決裁欄から消えた。'];
    if (entry?.hardThingEffect === 'rescueShrink') return ['一部門だけの再出発', '救済の対象に残ったのは一部門。社長室は対象外だった。'];
    return ['入金日が退任日', '救済出資は予定どおり着金した。自分の退任も契約どおりだった。'];
  }
  if (phase2GuaranteeBalance(s) > 0) {
    return ['個人保証だけ現役', '会社の電話は解約した。銀行からは個人の番号にかかってくる。'];
  }
  if (reason === 'bankruptcy') {
    if (last === 'HT014-C02') return ['空欄にした保証人', '会社の営業はここまで。銀行に出さなかった署名には、値段があった。'];
    if (last === 'HT004-C02') return ['辞任届は使わずじまい', '救済の条件は退任だった。残った代表の仕事は、会社を閉じることだった。'];
    if (solo) return ['最後の自動引き落とし', '一人で経費を削った。最後まで残ったのは、経費を削るための会計ソフトだった。'];
    if (funded) return ['過去最高のアクセス数', '倒産の記事から、資金調達のプレスリリースに人が殺到した。「採用を加速します」のところが一番読まれている。'];
    return ['残高と残り時間', '口座には数字が残っていた。支払いを並べると、足りない分も数字で出た。'];
  }
  if (reason === 'voluntary') {
    if (last === 'CO003-C03') return ['使わなかった調達資金', '採用計画を閉じた。投資家に送った最後の表には、使わずに済んだ金額が並んだ。'];
    if (accounts?.founderPayout > 0 && high) return ['空白の予定表', '残金の分配を済ませた。翌月の予定を埋める営業は、もうしなくていい。'];
    if (weekend) return ['土曜日を取り戻した', '会社を畳んだ。週末に生活費を稼いだことは、会社の決算書には出てこない。'];
    return ['自分で決めた最終営業日', '終了のお知らせを出した。「今なら解約を撤回できます」と返してきたのは会計ソフトだった。'];
  }
  if (reason === 'closure') {
    if (last === 'RK001-C03') return ['更新されなかった会社', '契約が切れた。次の契約を追わず、会社のほうも更新をやめた。'];
    if (last === 'RK002-C03') return ['見送りのご連絡', '出資を見送るメールにあった「また次の機会に」。会社は今回で終わりにした。'];
    return ['最後の精算書', '最後の請求書を片付けた。ファイル名の「最終版」を、初めて信用できた。'];
  }
  if (!company) return ['最後の勤務表', '今月の予定を確認した。来月のシフトは入っていない。'];
  if (last === 'OP009-C02') return ['社長直通、契約更新', '60歳になった。誕生日の一番乗りは、追加料金を払った取引先だった。'];
  if (solo && low) return ['休暇の承認待ち', '有給の相談をする相手も、休むと仕事が止まる原因も、自分だった。'];
  if (solo && high) return ['定員一名、満席', '採用欄は空欄。来年の休みは自分の予定表に先に書いておいた。'];
  if (solo) return ['最短の決裁ルート', '見積もりを作った人が、その場で承認した。創業者一人、決裁時間ゼロ。'];
  if (low && weekend) return ['週末も営業中', '生活費のために空けた土曜の仕事枠。60歳の予定表にも、空白は少ない。'];
  if (low) return ['稟議は翌営業日', 'あと一件だけと言い続けて、60歳になった。来週の決裁も、まだ自分宛てだった。'];
  if (company.employees >= 150) return ['社長の顔は社内報で', '入社時に全員と話す計画を立てた。日程調整だけで来期になった。'];
  if (high && company.employees <= 8) return ['定例は一本だけ', '朝の定例で来月の予定が決まった。休む日は、全員のカレンダーに入れた。'];
  if (!funded) return ['未上場、更新中', '投資家向けの報告書は作らずに済んだ。顧客からは今年も更新の発注が来た。'];
  return ['60歳の決算', '創業日の残高と来月の入金予定を並べた。来期の予算案には、まだ自分の名前がある。'];
}

function endingTimeline(s) {
  const history = s.phase2.history;
  const founder = history.find(e => e.formation) ?? history.find(e => e.eventId === 'FD003');
  const last = history.findLast(e => e.eventId !== 'GR005');
  const entries = history.map((entry, index) => {
    const id = entry.eventId;
    const founding = entry === founder;
    const terminal = entry === last;
    const important = founding || ORIGIN_EVENTS[id] || terminal || entry.company?.raised || /^CB\d/.test(id) ||
      /^(FD003|GR001|RK001|HT001|HT007|HT014|PS021|LP001|LP002|PF001|PF101|PF102)$/.test(id);
    if (!important) return null;
    const choice = recordedPhase2Choice(entry);
    const month = entry.month - (founding && !entry.formation ? entry.elapsedMonths ?? 0 : 0);
    return {
      index, id, priority: terminal ? 6 : founding ? 5 : (ORIGIN_EVENTS[id] || /^CB\d/.test(id)) ? 4 : entry.company?.raised ? 3 : 2,
      age: Math.floor((phase2AgeMonths(s) - s.months + month) / 12),
      title: founding ? '法人を設立した' : entry.eventTitle ?? phase2EventById(id).title,
      choice: entry.selectedLabel ?? choice.label,
      result: choice.result,
    };
  }).filter(Boolean);
  const selected = new Map();
  for (const item of entries.sort((a, b) => b.priority - a.priority || b.index - a.index)) {
    if (selected.size >= 5) break;
    if (!selected.has(item.id)) selected.set(item.id, item);
  }
  return Array.from(selected.values()).sort((a, b) => a.index - b.index);
}
