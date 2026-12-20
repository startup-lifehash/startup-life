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
function majorExit(s, ending) {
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

function majorExitCopy(s, ending) {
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

function endingCopy(s, ending = s.phase2.ending, highlight = majorExit(s, ending)) {
  const entry = s.phase2.history.at(-1);
  const sale = entry?.company?.sale;
  const history = s.phase2.history;
  const venture = phase2CompanyHistory(history.slice(0, -1));
  const parent = venture.some(e => e.eventId === 'CB005' && e.eventOutcome === 'win');
  if (ending.reason === 'sale' && entry?.eventId === 'HT006' && sale) {
    if (entry.hardThingEffect === 'saleDeal') {
      const before = sale.originalProceeds;
      if (sale.proceeds <= before) return ['売却成立、取り分は据え置き',
        '投資家は譲ってくれた。借金の返済が先だった。今夜の店を居酒屋に変更した。'];
      const ratio = before > 0 ? Math.round(sale.proceeds / before * 10) / 10 : 0;
      const gain = ratio > 1 ? '取り分は' + (phase2Round(ratio * before) === sale.proceeds ? '' : '約') + ratio + '倍' : '取り分アップ';
      return ['売却交渉で' + gain, '売値はそのまま。取り分を譲った投資家が、判を押しながら一言。「その交渉力、なんで営業で使わなかったの？」'];
    }
    if (entry.hardThingEffect === 'saleBreakup') return ['最後に名前が残った場所',
      'サービスは買い手の製品に吸収された。消えたはずの名前が、今夜の店の予約台帳に一つだけ残っていた。'];
    return ['取り分を譲って残したもの', '買い手がサービスを引き継いだ。友人が「一生使うよ」と言ってくれた。まだ無料プランだった。'];
  }
  if (ending.reason === 'sale' && !highlight && sale?.proceeds > 0 && !sale.preferredPayment &&
      ending.company?.share === 100 && sale.proceeds === sale.equityValue) {
    const price = phase2LargeMoney(sale.equityValue);
    const headline = price.length <= 9 ? '持分100％、' + price + 'で売却' : '持分100％で売却';
    if (s.stats.happiness < 35) return [headline,
      '売却代金は全額、自分の口座へ。ずっと欲しかったものを手に入れた。目覚ましをかけない月曜日だ。'];
    if (parent) return [headline,
      '代金は全額、自分の口座へ。取引先を紹介した親から電話が来た。「紹介料の話、今してもいい？」'];
    if (ending.company.employees === 0) return [headline,
      '売却代金は全額、自分の口座へ。引き継ぎ初日、買い手が連れてきた担当者は、営業、経理、開発の三人。昨日まで全部、自分だった。'];
    return [headline, '「株主全員の同意は？」と聞かれ、一度うなずいて満場一致。売却代金は全部、自分のもの。会社は今日から、人のもの。'];
  }
  const callback = originEnding(s, ending);
  if (callback) {
    if (ending.reason === 'sale') callback[1] = '会社を売却した。' + callback[1];
    else if (!callback[1].includes('上場')) callback[1] = '会社を上場させた。' + callback[1];
    return callback;
  }
  if (highlight) return majorExitCopy(s, ending);
  const { reason, company } = ending;
  const accounts = entry?.company;
  const last = entry?.choiceId;
  const low = s.stats.happiness < 35;
  const high = s.stats.happiness >= 75;
  const solo = company?.employees === 0;
  const funded = venture.some(e => e.company?.raised && e.company.round !== 'ipo');
  const lostPartner = venture.some(e => e.eventId === 'HT001');
  const weekend = history.some(e => e.choiceId === 'PF001-C01');
  if (reason === 'sale') {
    if (sale?.proceeds === 0) return ['売却成立、本人の受取はゼロ',
      '会社は売れた。通帳を何度更新しても、増えるのは「売却おめでとう」の通知だけだった。'];
    if (sale?.preferredPayment && sale.proceeds < sale.equityValue * 0.1) {
      return ['売却成立、取り分は1割未満', '投資家への支払いが先だった。「売却額、すごいね」と言う友人に、電卓を渡した。'];
    }
    if (last === 'EX003-C02') return ['売値を譲って、サービスを守った', '売却後もサービスは続いた。元社長のアカウントにも、きっちり値上げのお知らせが来た。'];
    if (last === 'EX003-C01') return ['最大のライバルがお買い上げ', '競合への売却が決まった。何年もかけて追いかけた相手に、一番高い契約書を出せた。'];
    if (last === 'EX004-C02') return ['上場直前、競合に売却', '上場記念のボールペンで、株式譲渡契約書にサインした。書き心地は最高だった。'];
    if (lostPartner) return ['売却の日、相方も復活', '辞めた共同創業者が買収の翌日にプロフィールを更新した。「二人三脚で売却まで走り切りました」'];
    if (parent) return ['紹介料は帰省一回', '親に売却を報告した。「で、紹介した社長にはお礼言った？」'];
    if (low) return ['休養、先に完売', '売却したら半年休むと決めていた。「起業家の燃え尽きを防ぐには」。講演依頼が半年分来た。'];
    if (solo) return ['売却後、最初の採用', '一人で回していた事業を売った。翌週、買い手が求人を出した。「前任者と同じことができる方」。応募したくなった。'];
    if (!funded) return ['最初の支援者', '起業家仲間に「どの投資家に一番助けられた？」と聞かれた。最初に請求書を払ってくれたお客さんの顔が浮かんだ。'];
    if (high) return ['会社を売って月曜を買った', '入金通知では泣かなかった。「全社定例のすべての予定が削除されました」で、ちょっと泣いた。'];
    return ['元社長のパスワード', '会社を売った翌朝、社内チャットに入れない。「再発行には代表者の承認が必要です」。昨日まで自分だった。'];
  }
  if (reason === 'ipo') {
    if (low) return ['上場初日、もう次の締切', '上場の鐘を鳴らした。余韻が消える前に、次の四半期の数字を聞かれた。'];
    if (company?.share < 25) return ['上場初日から株主対応', '上場して株主が増えた。最初の質問は母から。「一株だけ買ったけど、総会で発言していい？」'];
    if (company?.employees >= 150) return ['創業者、ついに有名人', '従業員' + company.employees + '人の会社を上場させた。社内チャットで新入社員が「この鐘を鳴らしてる人、誰ですか？」'];
    if (high) return ['祝・上場、本日定休', '上場を祝って、創業当時に通った店へ行った。何年ぶりかに平日の夕方が空いた。店は閉まっていた。'];
    return ['時価総額で割り勘', '上場祝いの席で全員がこちらを見た。公募でお金が入ったのは会社だ。領収書の宛名を二度聞かれた。'];
  }
  if (reason === 'oust') {
    if (last === 'PS025-C02') return ['社長を降りて、口も閉じた', '解任の理由を会社は大々的に発表した。こちらの言い分は、秘密保持契約で非公開になった。'];
    if (last === 'PS025-C03') return ['社長から来客へ', '株主の支持を失い、解任された。翌朝、受付で「本日はどなたにご用ですか？」。昨日まで自分だった。'];
    return ['事業計画は承認、社長は解任', '自分が書いた計画を、来期からは新社長が実行する。資料の修正は、表紙の名前だけで済んだ。'];
  }
  if (reason === 'departure') {
    if (last === 'HT009-C02') return ['監督責任を問われて退任', '自分も調査対象に含めた。委員会は経営陣の責任を認め、取締役会が後任を決めた。'];
    if (entry?.hardThingEffect === 'stepDownShrink') return ['退任後も人は戻らなかった', '後任が調査を引き継いだ。部門は縮小した。社長を替えるだけでは、働く環境まで変わらなかった。'];
    if (last === 'HT009-C03') return ['退任して再建を託した', '後任が独立調査と社員の保護を続け、部門は再び動き出した。自分の承認が要らなくなったのが、最後の成果だった。'];
    if (entry?.hardThingEffect === 'rescueShrink') return ['一部門だけの再出発', '救済の対象に残ったのは一部門。社長室は対象外だった。'];
    return ['会社は救った。社長は交代', '救済出資の入金を確認した。次に届いた通知は「管理者権限が変更されました」。仕事が早い。'];
  }
  if (accounts?.closing && phase2GuaranteeBalance(s) > 0) {
    return ['個人保証だけ現役', '会社を閉じても、保証した借金の返済は続く。会社の電話を解約したら、銀行は携帯にかけてきた。'];
  }
  if (reason === 'bankruptcy') {
    if (last === 'HT014-C02') return ['会社は倒産、個人保証は回避', '事業を縮めても支払いに間に合わなかった。あの日、銀行に断った借金まで背負わずに済んだ。'];
    if (last === 'HT004-C02') return ['辞任届は使わずじまい', '救済の条件は退任だった。残った代表の仕事は、会社を閉じることだった。'];
    if (solo) return ['最後の自動引き落とし', '一人で経費を削り続けたが、資金が尽きた。最後の支払いは経費削減アプリの月額料金だった。'];
    if (funded) return ['過去最高のアクセス数', '倒産の記事から、資金調達のプレスリリースに人が殺到した。「採用を加速します」のところが一番読まれている。'];
    return ['最後の引き落とし', '資金が尽きて会社を閉じた。最後まで予定どおりだったのは、引き落としの日付だけだった。'];
  }
  if (reason === 'voluntary') {
    if (last === 'CO003-C03') return ['採用を止めて自主廃業', '会社を畳み、残った資金を精算した。採用サイトにだけ、まだ「急成長中」と出ていた。'];
    if (accounts?.founderPayout > 0 && high) return ['余力を残して店じまい', '会社を畳んで、残ったお金を受け取った。翌月の予定はゼロ件。初めて、それでよかった。'];
    if (weekend) return ['土曜日を取り戻した', '会社を畳んだ。週末に生活費を稼いだことは、会社の決算書には出てこない。'];
    return ['自分で決めた最終営業日', '終了のお知らせを出した。「今なら解約を撤回できます」と返してきたのは会計ソフトだった。'];
  }
  if (reason === 'closure') {
    if (last === 'RK001-C03') return ['失注を機に会社を清算', '主力の契約が切れ、事業を畳んだ。最後まで継続を希望してくれたのは、コピー機のリース会社だった。'];
    if (last === 'RK002-C03') return ['出資がつかず、会社を清算', '投資家から「また次の機会に」。次の機会用に、使い回せそうなスライドを三枚残した。'];
    return ['会社の清算が完了', '最後の支払いを済ませた。「最終版_本当の最終版.xlsx」が、創業以来初めて本当の最終版になった。'];
  }
  if (!company) return ['60歳、次の予定は未定', 'ここまでの収支を締めた。来年の目標を聞いてくる人がいないので、ひとまず昼まで寝る。'];
  if (last === 'OP009-C02') return ['社長直通、契約更新', '60歳になっても指名で仕事が来る。誕生日の電話、一番乗りは有料サポートの契約先だった。'];
  if (solo && low) return ['社長の代わり、募集中', '一人で会社を続けて60歳。休暇の申請は即決できる。休んだ日の仕事も、翌日の自分が全部やる。'];
  if (solo && high) return ['60歳、ひとり会社は健在', '来年の営業日を決めた。先に旅行を入れて、空いている日に仕事を入れた。社内に反対意見はない。'];
  if (solo) return ['最短の決裁ルート', '見積もりを作った人が、その場で承認した。創業者一人、決裁時間ゼロ。'];
  if (low && weekend) return ['週末も営業中', '生活費のために空けた土曜の仕事枠。60歳の予定表にも、空白は少ない。'];
  if (low) return ['稟議は翌営業日', 'あと一件だけと言い続けて、60歳になった。来週の決裁も、まだ自分宛てだった。'];
  if (company.employees >= 150) return ['従業員' + company.employees + '人の会社に育った', '全員と一度は昼ご飯を食べようと決めた。一巡する前に、二巡目の希望者が出た。'];
  if (high && company.employees <= 8) return ['少人数で、60歳まで現役', '来年もこの規模で続けることにした。満場一致で決まったのは、週明けの定例をなくすことだった。'];
  if (!funded) return ['60歳、契約更新', '今年も契約更新の連絡が来た。「御社、まだスタートアップって呼んでいいですか？」'];
  return ['60歳、来期も社長', '会社は続く。創業時の資料に「5年後に引退」と書いてあったので、日付だけ更新した。'];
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
