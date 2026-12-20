const LIFE_END_AGE = 40;
const EXIT_LIMIT_AGE = 45;

// Let an existing large round or active IPO review reach its own decision.
// Do not give every profitable firm extra years merely for being eligible.
function lifeEndAge(s) {
  const c = s.company;
  return c?.ipoPrepared || ['series-a','series-b','series-c'].includes(c?.growthScale)
    ? EXIT_LIMIT_AGE : LIFE_END_AGE;
}

const LIFE_ENDINGS = {
  sale: { label: '会社売却', art: 'sale' },
  ipo: { label: '株式上場', art: 'ipo' },
  bankruptcy: { label: '法人倒産', art: 'closure' },
  closure: { label: '事業清算', art: 'closure' },
  voluntary: { label: '自主廃業', art: 'closure' },
  oust: { label: '経営権喪失', art: 'oust' },
  departure: { label: '代表退任', art: 'oust' },
  age: { label: '経営継続', art: 'age' },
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
    age: Math.min(EXIT_LIMIT_AGE, Math.floor(phase2AgeMonths(s) / 12)),
    company: company || exitCompany ? {
      ageMonths: company?.foundedAt == null ? null : s.months - company.foundedAt,
      cash: exitCompany?.departure?.cash ?? exitCompany?.before ?? company?.cash,
      employees: exitCompany?.departure?.employees ?? exitCompany?.employeesBefore ?? phase2Employees(company),
      share: exitCompany?.ownershipBefore ?? company?.ownershipPct,
      valuation: company?.valuation,
      cofounder: company?.cofounder,
    } : null,
  };
  s.screen = 'phase2-complete';
}

function finishAtAgeLimit(s) {
  if (s.phase2.ending) return true;
  if (phase2AgeMonths(s) < lifeEndAge(s) * 12) return false;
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

function exitSentence(ending) {
  const staff = ending.company?.employees;
  const company = staff > 0 ? '従業員' + staff.toLocaleString('ja-JP') + '人の会社' : '自分の会社';
  return company + (ending.reason === 'ipo' ? 'を上場させた。' : 'を売却した。');
}

function minorityEpilogue(ending) {
  return ['他人の会社を大きくした人', exitSentence(ending) +
    '持分は' + ending.company.share + '％。記者に「ご自身の会社ですよね」と聞かれた。創業当時なら即答できた。'];
}

function majorExitCopy(s, ending, diluted) {
  const history = s.phase2.history;
  const ipo = ending.reason === 'ipo';
  const achievement = exitSentence(ending);
  const signal = name => history.some(entry => entry.lifeSignal === name);
  if (s.stats.happiness < 35) return ['ようやく取れた休暇', achievement +
    '一週間、予定を空けた。初日の朝、目覚ましを止めるつもりでメールを開いた。'];
  if (signal('child')) return ['本日の主役、交代', achievement +
    'お祝いのケーキを買った。ろうそくを吹き消す権利は、交渉の余地なく子どもに渡った。'];
  if (signal('partner')) return ['二人分の鍵、その後', achievement +
    '「引っ越そうか」と聞いたら、「まず、リビングから仕事用の机を撤去して」と言われた。'];
  if (ipo && s.history.some(e => e.outcome === 'ST006-C02-O01')) {
    return ['親へのプレゼン、最終回', achievement +
      '「まずは就職する」と話した親に報告した。「よかった。これで上場企業に勤めてるって言えるね」'];
  }
  if (diluted) return minorityEpilogue(ending);
  if (ipo && s.stats.happiness >= 75) return ['創業以来、最大のモテ期', achievement +
    '「ぜひ一度、二人でお食事を」と次々に連絡が来た。全員、証券会社の人だった。'];
  if (ipo) return ['朝から鳴りやまない電話', achievement +
    '経済紙に名前が載った。朝一番に届いたのは「記事を読みました。ところで、不動産にご興味は？」'];
  if (history.at(-1)?.choiceId === 'EX003-C02') return ['最後に買ったもの', achievement +
    '一番高い買い物は、値引きと引き換えに残したサービス名だった。領収書は出ない。'];
  return ['支店長に会えた朝', achievement +
    '朝一番に銀行から電話が来た。事業計画を一度も聞かれずに、初めて支店長と会えた。'];
}

// A postponed plan and a plan that was successfully rescheduled have different epilogues.
function privateEpilogue(history, opening) {
  const missed = history.findLast(e => e.eventOutcome === 'loss' &&
    ['PL004-C02', 'PL007-C02', 'PL009-C02'].includes(e.choiceId));
  if (missed?.choiceId === 'PL009-C02') return ['写真の外の応援団', opening +
    'あの日の運動会の写真を見返した。面談相手の名前はもう思い出せない。子どもが何着だったかは、今でも聞けない。'];
  if (missed?.choiceId === 'PL004-C02') return ['最後の未決議事項', opening +
    'あれから、暮らしの話をする日を相手に催促されなくなった。初めて自分から候補日を三つ送った。'];
  if (missed?.choiceId === 'PL007-C02') return ['いちばん高いキャンセル料', opening +
    'あのとき仕事で取りやめた旅行を、ようやく予約した。マイルの有効期限は、とっくに切れていた。'];
  return null;
}

// Only the venture being settled can supply a business anecdote.
// A founder's home life and the cost of taking the risk travel with them.
function ventureEpilogue(s, ending, venture) {
  const {reason,company}=ending;
  const has=id=>venture.some(e=>e.eventId===id);
  const bought=venture.find(e=>e.choiceId==='MA001-C01');
  const walked=venture.find(e=>e.eventId==='HT007' && e.company?.employeesBefore>e.company?.employees);
  const mood=s.stats.happiness;
  if (reason==='ipo') {
    if (walked && mood<25) return ['鐘の音より通知音',
      '上場の鐘を鳴らした。あの日、一斉に辞めた社員たちから一斉に「おめでとう」。通知音を切る手が震えた。'];
    if (mood<20) return ['上場初日の退職相談',
      '上場の鐘を鳴らした足で、人事に「ちょっと相談が」。会議室を予約したら、件名が「社長の引き留め」だった。'];
    if (walked) return ['上場祝いは二次会から',
      '上場パーティーに、あのとき一斉に辞めた面々から招待状が届いた。向こうも同じ店を押さえていた。'];
    if (has('HT016')) return ['今度は解禁時間どおり',
      '情報漏えいを教えてくれた記者から、上場祝いの電話。「今回は御社の発表で知りました」'];
  }
  if (reason==='sale' && mood<20) return ['最初に替えたのは電話番号',
    '会社を売った。携帯ショップで新しい番号をもらった。教えたい人の名前が、三人しか浮かばなかった。'];
  if (reason==='sale' && bought) return ['買った会社ごと売りました',
    'かつて競合の事業を買い取った私が、今度は会社を売った。引き継ぎ資料は当時のもの。買い手の欄から自分の名前を切り取って、売り手に貼った。'];
  if (reason==='age') {
    if (mood<20 && has('LF002')) return ['電話に出たら、もう朝だった',
      '誕生日の朝、携帯の電源を切った。壊れていないか確かめるために、三分で入れ直した。'];
    if (bought && bought.eventOutcome==='win' && company?.employees>=3) return ['負けた相手が味方になった',
      'あの日、競合から来た三人と創業当時の話をした。私が徹夜で作った機能を、一番よく褒めてくれたのは元の敵だった。'];
    if (bought && bought.eventOutcome==='loss') return ['買い物上手の授業料',
      '三人分の給料と、半分の契約を引き継いだ。今でも「直近の売上」と聞くと、何月の話か先に確かめる。'];
    const book=venture.some(e=>e.choiceId==='LY012-C02' && e.eventOutcome==='win');
    const won=choice=>venture.some(e=>e.choiceId===choice && e.eventOutcome==='win');
    if (book && mood>=65 && has('FS013')) return ['今度は本名で出した',
      '製品名が他社の登録商標だと知ったあの日以来、何でも検索する癖がついた。入門書を出す前に自分の名前も調べた。'];
    if (book && mood>=65 && won('BR003-C02')) return ['金曜日だけの会社',
      '金曜だけ作っていた新作が本業を抜いて、ついに本も出した。講演で「月曜から木曜、何してたんですか？」'];
    if (book && mood>=65 && won('LY001-C02')) return ['学生時代の私に拍手',
      '学生時代の試作品で利用料を、入門書で印税をもらった。先生から「卒論の締切も守れたらよかったね」。'];
    if (book && mood>=65 && has('HT001')) return ['元相棒から星ひとつ',
      '入門書に初めて低評価がついた。「共同創業者の貢献に触れていない」。あの人、読んでくれたんだ。'];
    if (book && mood>=65 && has('HT011')) return ['今度は印税が入る',
      '昔は提案書を競合に回された。今度は私の入門書が競合の研修に採用された。人数分、買ってくれた。'];
    if (book && mood>=65 && has('PL003')) return ['同窓会の肩書きは作家',
      '社長になっても誰も連絡をくれなかった。入門書を出したら、同級生から献本のお願いが十件来た。'];
    if (mood>=90 && has('HT001') && company?.employees===0) return ['今度の相棒は留守電',
      '相棒と客を取り合った私が、今は一人で会社を回す。留守電は客の名前と番号を必ず残してくれる。'];
  }
  return null;
}

function endingCopy(s, ending = s.phase2.ending, highlight = majorExit(s, ending)) {
  const entry = s.phase2.history.at(-1);
  const sale = entry?.company?.sale;
  const history = s.phase2.history;
  // Age can be reached on an ordinary decision. Keep that decision in the story.
  const venture = phase2CompanyHistory(ending.reason === 'age' ? history : history.slice(0, -1));
  const parent = venture.some(e => e.eventId === 'CB005' && e.eventOutcome === 'win');
  // A service being absorbed is compatible with a friend cashing out.
  // Failed payouts and negotiated terms still take precedence.
  const shared=venture.find(e=>e.choiceId==='NW003-C01');
  if (shared && (ending.reason==='ipo' || (ending.reason==='sale' && sale?.proceeds>0 &&
      entry.hardThingEffect!=='saleDeal' && sale.proceeds>=sale.equityValue*.1))) {
    const settled=venture.some(e=>e.eventId==='RP004');
    if (settled) return reunionEnding(s,ending,venture);
    if (shared.eventOutcome==='win' && entry.hardThingEffect==='saleBreakup') return ['最後まで残った約束',
      '会社を売って製品名は消えた。株を渡した友人から、創業当時の「株あげるよ」のスクショが届いた。「これ、額に入れた」'];
    const [title,line]=originEnding(s,ending);
    return [title,exitSentence(ending)+line];
  }
  if (ending.reason === 'sale' && entry?.eventId === 'HT006' && sale) {
    if (entry.hardThingEffect === 'saleDeal') {
      const before = sale.originalProceeds;
      if (sale.proceeds <= before) return ['交渉成立、取り分はゼロ',
        '投資家は譲ってくれた。それでも私の順番まで代金は残らなかった。友人には店の予約を席だけに変えてもらった。'];
      const ratio = before > 0 ? Math.round(sale.proceeds / before * 10) / 10 : 0;
      const gain = ratio > 1 ? '自分の取り分は' + (phase2Round(ratio * before) === sale.proceeds ? '' : '約') + ratio + '倍に。' : '自分の取り分が' + phase2LargeMoney(phase2Round(sale.proceeds-before)) + '増えた。';
      return ['最後に目覚めた営業の才能', '売値はそのまま、' + gain + '投資家が判を押しながら一言。「その交渉力、なんで営業で使わなかったの？」'];
    }
    if (entry.hardThingEffect === 'saleBreakup') return ['最後に名前が残った場所',
      'サービスは買い手の製品に吸収された。消えたはずの名前が、今夜の店の予約台帳に一つだけ残っていた。'];
    if (sale.proceeds===0) return ['残ったのは予約だけ','サービスは残った。優先分配で売却代金は全部なくなった。友人の予約はキャンセル不可だった。'];
    if (venture.some(e=>e.eventId==='SA008')) return ['最後の決裁は私だけで',
      '会社を売った。経費の承認を求めてきた株主と食事へ。伝票を見て初めて、誰にも聞かずに「割り勘で」と言えた。'];
    return ['売った翌日に初課金', '取り分の再交渉はせず、サービスを残して会社を売った。ずっと無料で使っていた友人が翌日、初めて課金した。売上は買い手に入った。'];
  }
  if (ending.reason === 'sale' && sale) {
    if (sale.equityValue===0 && entry.company.debtAfter>0) return ['会社の値段はゼロ円',
      '借入ごと会社を引き取ってもらった。友人から「何億？」と聞かれたので、借金のほうを答えた。'];
    if (sale.proceeds === 0) return ['お祝いだけが届いた日',
      '会社は売れた。通帳を何度更新しても、増えるのは「売却おめでとう」の通知だけだった。'];
    if (sale.preferredPayment && sale.proceeds < sale.equityValue * 0.1) return ['友人が見た額、私が見た額',
      '投資家への支払いを済ませたら、自分の取り分は売値の1割未満。「売却額、すごいね」と言う友人に、電卓を渡した。'];
  }
  if (['ipo','sale','age'].includes(ending.reason) && s.stats.happiness>=25) {
    const reunion=reunionEnding(s,ending,venture);
    if (reunion) return reunion;
  }
  const epilogue = ventureEpilogue(s,ending,venture);
  if (epilogue) return epilogue;
  if (s.stats.happiness>=75 && (ending.reason==='ipo' || sale?.proceeds>=10000)
    && ending.company?.cofounder==='active' && !venture.some(e=>e.eventId==='HT003')) {
    return ['二人で頼んだ一番高いコース',exitSentence(ending)+' 創業した日に二人で一皿を分けた店に戻った。今日は値段を見ずに、一番高いコースを二人分頼んだ。'];
  }
  if (ending.reason === 'ipo' || ending.reason === 'sale') {
    const personal = privateEpilogue(history, exitSentence(ending));
    if (personal) return personal;
  }
  if (ending.reason === 'sale' && !highlight && sale?.proceeds > 0 && !sale.preferredPayment &&
      ending.company?.share === 100 && sale.proceeds === sale.equityValue) {
    const price = phase2LargeMoney(sale.equityValue);
    if (s.stats.happiness < 35) return ['目覚ましを捨てた月曜日',
      price + 'が自分の口座に入った。翌朝、目が覚めたのはいつもの出勤時間だった。もう一度、寝た。'];
    if (parent) return ['わが家の初代営業部長',
      '売却代金の' + price + 'は全額、自分の口座へ。取引先を紹介してくれた親から電話が来た。「紹介料の話、今してもいい？」'];
    if (ending.company.employees === 0) return ['昨日まで、全部わたし',
      price + 'で会社を売った。引き継ぎ初日、買い手は営業、経理、開発の担当を一人ずつ連れてきた。こちらは椅子が一つで足りた。'];
    return ['ひとり株主、最後の一票',
      '「株主全員の同意は？」と聞かれ、一度うなずいて満場一致。' + price + 'は自分のもの。会社は今日から、人のもの。'];
  }
  if (['ipo','sale'].includes(ending.reason) && history.some(e=>e.eventId==='RE001')) {
    if (venture.some(e=>e.choiceId==='BR002-C01' && e.eventOutcome==='win')) return ['面接したのは友人だった',
      exitSentence(ending)+' 二社目に履歴書を持ってきた友人が、帰り際に「次も面接ある？」。今度は私が履歴書を出す番かもしれない。'];
    if (venture.some(e=>e.eventId==='HT005')) return ['引き継ぎ先は元担当者',
      exitSentence(ending)+' 振込日に退職を知った投資担当から、お祝いと転職先の名刺が届いた。「次こそ最後まで担当します」'];
    if (venture.some(e=>e.choiceId==='RE001-C02') && ending.company?.cofounder==='active') return ['二社目の創業写真',
      exitSentence(ending)+' やり直す日に一緒に写った相棒が、写真の裏に書き足した。「今度は二人とも最後までいた」'];
    return ['二社目の報告',exitSentence(ending)+' 一社目の登記から世話になった司法書士から「三社目の書類も用意しますか？」'];
  }
  const callback = originEnding(s, ending);
  if (callback) {
    if (ending.reason === 'sale') callback[1] = '会社を売却した。' + callback[1];
    else if (!callback[1].includes('上場')) callback[1] = '会社を上場させた。' + callback[1];
    return callback;
  }
  const { reason, company } = ending;
  const accounts = entry?.company;
  const last = entry?.choiceId;
  const low = s.stats.happiness < 35;
  const high = s.stats.happiness >= 75;
  const solo = company?.employees === 0 && company.cofounder!=='active';
  const rounds = venture.filter(e => e.company?.raised && e.company.round !== 'ipo');
  const diluted = reason === 'ipo' && company?.share < 35 && rounds.filter(e => e.company.round).length >= 2;
  if (highlight) return majorExitCopy(s, ending, diluted);
  const funded = rounds.length > 0;
  const family = rounds.some(e => e.company.round === 'family');
  const stockAward = venture.find(e => e.eventId === 'HT015' && e.hardThingEffect === 'option');
  const lostPartner = venture.some(e => e.eventId === 'HT001');
  const weekend = history.some(e => e.choiceId === 'PF001-C01');
  if (reason === 'sale') {
    if (last === 'EX003-C02') return ['元社長も有料会員', '売値を下げて、サービスを残した。元社長のアカウントにも、きっちり値上げのお知らせが来た。'];
    if (last === 'EX003-C01') return ['最後の顧客は宿敵だった', '競合への売却が決まった。何年もかけて追いかけた相手に、一番高い契約書を出せた。'];
    if (last === 'EX004-C02') return ['鐘の代わりにサインを', '上場記念のボールペンで、株式譲渡契約書にサインした。書き心地は最高だった。'];
    if (lostPartner) return ['二人三脚、ゴールで再結成', '辞めた共同創業者が買収の翌日にプロフィールを更新した。「二人三脚で売却まで走り切りました」'];
    if (parent) return ['紹介料は帰省一回', '親に売却を報告した。「で、紹介した社長にはお礼言った？」'];
    if (low) return ['休養、先に完売', '売却したら半年休むと決めていた。「起業家の燃え尽きを防ぐには」。講演依頼が半年分来た。'];
    if (solo) return ['元社長、求人票を二度見', '一人で回していた事業を売った。翌週、買い手が求人を出した。「前任者と同じことができる方」。応募したくなった。'];
    if (!funded) return ['最初の支援者', '起業家仲間に「どの投資家に一番助けられた？」と聞かれた。最初に請求書を払ってくれたお客さんの顔が浮かんだ。'];
    if (high) return ['会社を売って月曜を買った', '入金通知では泣かなかった。「全社定例のすべての予定が削除されました」で、ちょっと泣いた。'];
    return ['元社長のパスワード', '会社を売った翌朝、社内チャットに入れない。「再発行には代表者の承認が必要です」。昨日まで自分だった。'];
  }
  if (reason === 'ipo') {
    if (low) return ['鐘の余韻は何秒か', '上場の鐘を鳴らした。余韻が消える前に、次の四半期の数字を聞かれた。'];
    if (company?.share < 25) return ['実家が物言う株主に', '上場して株主が増えた。最初の質問は母から。「一株だけ買ったけど、総会で発言していい？」'];
    if (stockAward?.choiceId === 'HT015-C02') return ['現物支給の仲直り', 'あのとき自分の株を渡した古参社員から、上場初日に連絡が来た。「社長、今ならあの件、許せます」'];
    if (diluted) return minorityEpilogue(ending);
    if (company?.employees >= 150) return ['創業者、ついに有名人', '従業員' + company.employees + '人の会社を上場させた。社内チャットで新入社員が「この鐘を鳴らしてる人、誰ですか？」'];
    if (high) return ['上場祝いは大盛り無料', '上場の鐘を鳴らした足で、創業当時の定食屋へ。「社長、今日は大盛りにしといたよ」。昨日までの呼び名は「いつもの人」だった。'];
    return ['時価総額で割り勘', '上場祝いの席で全員がこちらを見た。公募でお金が入ったのは会社だ。領収書の宛名を二度聞かれた。'];
  }
  if (reason === 'oust') {
    if (last === 'PS025-C02') return ['社長を降りて、口も閉じた', '解任の理由を会社は大々的に発表した。こちらの言い分は、秘密保持契約で非公開になった。'];
    if (last === 'PS025-C03') return ['社長から来客へ', '株主の支持を失い、解任された。翌朝、受付で「本日はどなたにご用ですか？」。昨日まで自分だった。'];
    return ['表紙から消えた創業者', '自分が書いた計画を、来期からは新社長が実行する。資料の修正は、表紙の名前だけで済んだ。'];
  }
  if (reason === 'departure') {
    if (last === 'HT009-C02') return ['報告書の最後に自分の名前', '自分も調査対象に含めた。委員会は経営陣の責任を認め、取締役会が後任を決めた。'];
    if (entry?.hardThingEffect === 'stepDownShrink') return ['社長の椅子だけが埋まった', '後任が調査を引き継いだ。部門は縮小した。社長を替えるだけでは、働く環境まで変わらなかった。'];
    if (last === 'HT009-C03') return ['自分のハンコが要らない会社', '後任が独立調査と社員の保護を続け、部門は再び動き出した。自分の承認が要らなくなったのが、最後の成果だった。'];
    if (entry?.hardThingEffect === 'rescue' && venture.some(e => e.choiceId === 'TE001-C02' && e.eventOutcome === 'win')) {
      return ['創業者依存、完全に解消', '開発を任せたら、自分抜きで新機能が出た。救済出資で社長も交代した。もう一度、権限を外された。'];
    }
    if (entry?.hardThingEffect === 'rescueShrink') return ['一部門だけの再出発', '救済の対象に残ったのは一部門。社長室は対象外だった。'];
    return ['会社を残して、席を譲った', '救済出資の入金を確認した。次に届いた通知は「管理者権限が変更されました」。仕事が早い。'];
  }
  if (accounts?.closing && phase2GuaranteeBalance(s) > 0) {
    if (venture.some(e=>e.eventId==='HT001')) return ['二人で始めて一人で完済へ',
      '相棒は競合になった。会社を閉じた今、私と毎月会ってくれるのは個人保証を取った銀行の担当者だ。'];
    if (venture.some(e=>e.eventId==='HT017')) return ['最後に自動化できたもの',
      '自動化率99％をうたっていた会社を畳んだ。今は個人保証の返済だけが、毎月きっちり自動で引き落とされる。'];
    if (venture.some(e=>e.eventId==='HT005')) return ['銀行の担当は辞めなかった',
      '振込日に投資担当者の退職を知り、ついに会社も畳んだ。個人保証の返済が終わるまで、銀行の担当者はずっと私についてくれるらしい。'];
    return ['個人保証だけ現役', '会社を閉じても、保証した借金の返済は続く。会社の電話を解約したら、銀行は携帯にかけてきた。'];
  }
  if (reason === 'bankruptcy') {
    if (stockAward?.choiceId === 'HT015-C01') return ['約束のストックオプション',
      '株主に掛け合って、ようやく通した付与枠。倒産を知らせた日、「いつもらえますか」という質問が初めてゼロになった。'];
    if (stockAward?.choiceId === 'HT015-C02') return ['最後まで株主平等',
      '約束を守って自分の株を初期メンバーに分けた。倒産後、株主への分配は一株あたり、仲良くゼロ円。'];
    if (s.stats.cash < s.stats.debt && history.some(e => e.eventId === 'PL003' && e.eventOutcome === 'win')) {
      return ['人生で一番高い授業料', '会社が潰れ、貯金より借金が多い。久々につながった同級生に「もう社長じゃない」と送った。「ごめん、何の会社だっけ。で、いつ飲む？」'];
    }
    if (last === 'HT014-C02') return ['あの日、押さなかったハンコ', '事業を縮めても支払いに間に合わなかった。あの日、銀行に断った借金まで背負わずに済んだ。'];
    if (last === 'HT004-C02') return ['辞任届は使わずじまい', '救済の条件は退任だった。残った代表の仕事は、会社を閉じることだった。'];
    if (solo && last === 'CO001-C04') return ['最後の自動引き落とし', '一人で会社を畳むことにした。最後の支払いは、経費削減アプリの月額料金だった。'];
    if (company?.share === 100 && accounts?.founderPayout === 0) return ['資本政策だけは完璧だった',
      '倒産するまで持分は100％。残ったゼロ円を独り占めした。'];
    if (family && rounds.length === 1) return ['実家の臨時株主総会',
      '倒産の報告に実家へ帰った。父が出したのは、創業時の議事録とビール二本。「今日は母さんに送らなくていい」'];
    if (!solo && venture.some(e=>e.eventId==='HT007' && e.eventOutcome==='loss')) return ['最後の全社会議',
      '会社を畳むと伝えた。あの日まとめて退職届を出した面々から、今度はまとめて求人票が届いた。'];
    if (venture.some(e=>e.eventId==='HT012')) return ['最後の請求書は受け取る側',
      '三億円の賠償を求められた頃の資料を片づけた。創業時の目標は「三億円規模の案件を獲る」。紙を裏返した。'];
    if (venture.some(e=>e.eventId==='HT013')) return ['投資家のリスク分散',
      '倒産の報告に、大株主から「業界の未来は信じています」。競合にも出資していたことを思い出した。'];
    if (funded && venture.some(e=>e.eventId==='FS018')) return ['最後の一斉送信',
      '倒産の連絡を一人ずつ送った。全員の給料を一斉送信した日から、宛先だけは三度確認する。'];
    if (funded && venture.some(e=>e.eventId==='HT005')) return ['今度は私が退職します',
      '倒産を伝えようと投資家の名刺をめくった。振込日に退職を知ったあの担当者が、転職先で再就職の相談に乗ってくれた。'];
    if (funded && !solo) return ['過去最高のアクセス数', '倒産の記事から、資金調達のプレスリリースに人が殺到した。「採用を加速します」のところが一番読まれている。'];
    return ['一番短い事業計画', '資金が尽きた。創業時には三十枚かかった事業の説明が、今では「入金より支払いが早かった」で済む。'];
  }
  if (reason === 'voluntary') {
    if (family && accounts?.founderPayout > 0) return ['父と最後の取締役会',
      '会社を畳んで残金を分けた。父が「今後も月に一度は集まろう」と言う。母が議事録に「帰省」と書いた。'];
    if (last === 'CO003-C03' && solo) return ['見覚えのあるスカウト',
      '会社を畳んで、転職サイトを開いた。「創業メンバー募集。裁量は無限大」。昨日までの自分から届いたのかと思った。'];
    if (last === 'CO003-C03') return ['求人広告の中では成長中', '会社を畳み、残った資金を精算した。採用サイトにだけ、まだ「急成長中」と出ていた。'];
    if (accounts?.founderPayout > 0 && high) return ['余力を残して店じまい', '会社を畳んで、残ったお金を受け取った。翌月の予定はゼロ件。初めて、それでよかった。'];
    if (weekend) return ['土曜日を取り戻した', '会社を畳んだ。週末に生活費を稼いだことは、会社の決算書には出てこない。'];
    return ['自分で決めた最終営業日', '終了のお知らせを出した。「今なら解約を撤回できます」と返してきたのは会計ソフトだった。'];
  }
  if (reason === 'closure') {
    if (['RK001-C03-B', 'RK002-C03-B'].includes(entry?.recoveryOutcome)) {
      return ['廃業初日、いきなり受注', '会社を畳んだ途端、引き継ぎの仕事が来た。先方の発注システムに個人で登録した。業務経験は「あり」にした。'];
    }
    if (last === 'RK001-C03') return ['最後まで離れなかった一社', '会社を畳むので契約を一つずつ解約した。最後まで継続を希望してくれたのは、コピー機のリース会社だった。'];
    if (last === 'RK002-C03') return ['投資家からの最速返信', '出資の返事を待たずに会社を畳んだ。報告のメールには一分で返事が来た。「次の起業もぜひご相談ください」'];
    return ['人生初の、本当の最終版', '最後の支払いを済ませた。「最終版_本当の最終版.xlsx」が、創業以来初めて本当の最終版になった。'];
  }
  if (!company) return ['明日から目標は自分で決める', 'ここまでの収支を締めた。来年の目標を聞いてくる人がいないので、ひとまず昼まで寝る。'];
  const reward = rewardEnding(s,venture);
  if (reward) return reward;
  const lastStory = venture.findLast(e => ['FS009-C01','FS007-C01'].includes(e.choiceId) && e.eventOutcome === 'win');
  if (lastStory?.eventId === 'FS009')
    return ['退職届の続き', '元社員と始めた共同開発が今も続いている。誕生日に届いた花の札には「元部下の社長より」。'];
  if (lastStory?.eventId === 'FS007' && company.employees > 0)
    return ['休暇届は社員から', '誕生日の朝、社員から旅行券が届いた。「次の納期に間に合わせたいんです」。帰りの日付が空欄だった。'];
  const privateLife = privateEpilogue(history, '社長のまま' + (ending.age ?? LIFE_END_AGE) + '歳。');
  if (privateLife) return privateLife;
  if (high && !funded && s.company && phase2OperatingBalance(s.company)>0 &&
      company.employees<=5 && s.stats.cash-s.stats.debt>=1000 && venture.some(e=>e.choiceId==='GR002-C02')) {
    if (venture.some(e=>e.choiceId==='EX001-C02')) return ['売値に入っていないもの',
      '黒字の会社を手放さなかった。買い手がくれた条件表に、いちばん大事な「好きな日に休める」がなかった。'];
    if (venture.some(e=>e.eventId==='FS016')) return ['秘密の質問、答え合わせ',
      '昔のドメインの秘密の質問は「将来の夢は？」。当時の答えは思い出せない。今なら「毎週水曜は休み」と書く。'];
    return ['会社は小さく、休みは長く','少人数で黒字を出して、個人でも一千万円以上を残せた。来年の目標は、夏休みを学生時代より長く取ることだ。'];
  }
  const personalEnding = lifeAtForty(s,venture);
  if (personalEnding) return personalEnding;
  if (!funded && s.company && s.company.cash - (s.company.debt ?? 0) >= 10000 &&
      phase2OperatingBalance(s.company) > 0 && s.stats.cash - s.stats.debt < 10000) {
    return ['億万長者は法人のほう', '出資を受けずに黒字を出し、会社の口座には一億円以上。昼の定食に卵をつけるか、個人としてはまだ迷う。'];
  }
  if (recurringContractWork(venture)) {
    return ['世界を変える予定だった', '当面の資金を稼ぐために始めた受託。誕生日の朝、古いフォルダを開いた。「一時しのぎ」の中に、会社の歴史が入っていた。'];
  }
  if (last === 'OP009-C02') return ['誕生日の一番電話', '誕生日の電話、一番乗りは有料サポートの契約先だった。'];
  if (solo && low) return ['社長の代わり、募集中', '今年も社員は私一人。休暇の申請は即決できる。休んだ日の仕事も、翌日の自分が全部やる。'];
  if (solo && high && venture.some(e=>e.choiceId==='EX001-C02')) return ['売らなかった月曜日',
    '買収を断った会社から「来週月曜に情報交換を」。月曜は定休日にした。決めたのは今だ。'];
  if (solo && venture.some(e=>e.choiceId==='FS012-C02')) return ['社員より多い看板',
    '起業家賞で駅前に顔を出した頃の写真を、会社案内に使っている。集合写真に見えるけど、私と看板の私だ。'];
  if (solo && venture.some(e=>e.eventId==='HT011')) return ['転送しても困らない資料',
    '提案書が競合に渡ったあの日以来、最後のページに必ず一言入れている。「一緒に働きませんか」'];
  if (solo && high) return ['旅の合間に社長業', '来年の営業日を決めた。先に旅行を入れて、空いている日に仕事を入れた。社内に反対意見はない。'];
  if (solo) return ['引き継ぎ先は来年の自分', '今も従業員ゼロ。久しぶりに業務マニュアルを開いた。「ここは覚えているから省略」。覚えていなかった。'];
  if (low && weekend) return ['週末も営業中', '生活費のために空けた土曜の仕事枠。来年の予定表にも、空白は少ない。'];
  if (low) return ['仕事は週休ゼロ日', '「あと一件だけ」を何年も続けた。スマホの写真を見返したら、旅先の景色より領収書が多かった。'];
  if (company.employees >= 150) return ['社長の昼休みは予約制', '従業員は' + company.employees + '人になった。全員と一度は昼ご飯を食べようと決めた。一巡する前に、二巡目の希望者が出た。'];
  if (high && company.employees <= 8) return ['小さな会社の大きな決議', '来年もこの規模で続けることにした。満場一致で決まったのは、週明けの定例をなくすことだった。'];
  if (!funded) return ['古参のスタートアップ', '今年も契約更新の連絡が来た。「御社、まだスタートアップって呼んでいいですか？」'];
  return ['永遠に、あと五年', '会社は続く。創業時の資料に「5年後に引退」と書いてあったので、日付だけ更新した。'];
}

function endingTimeline(s) {
  const history = s.phase2.history;
  const founder = history.find(e => e.formation || e.eventId === 'FD003');
  const last = history.findLast(e => e.eventId !== 'GR005');
  const entries = history.map((entry, index) => {
    const id = entry.eventId;
    const founding = entry === founder;
    const terminal = entry === last;
    if (id === 'GR005') return null;
    const personal = REUNIONS[id] || FOUNDER_STORIES[id] || /^(PL|CB)/.test(id);
    const turningPoint = entry.company?.raised || entry.company?.employeesBefore === 0 && entry.company.employees > 0 ||
      /^HT/.test(id);
    const choice = recordedPhase2Choice(entry);
    const month = entry.month - (founding && !entry.formation ? entry.elapsedMonths ?? 0 : 0);
    return {
      index, id, founding, terminal, weight: turningPoint || personal ? 1.5 : 0,
      age: Math.floor((phase2AgeMonths(s) - s.months + month) / 12),
      title: founding ? '法人を設立した' : entry.eventTitle ?? phase2EventById(id).title,
      choice: entry.selectedLabel ?? choice.label,
      result: choice.result,
    };
  }).filter(Boolean);
  // Keep the beginning and the end. Choose the two middle memories together.
  const selected = entries.filter(e => e.terminal || e.founding);
  const origin = s.history.find(e=>e.event==='ST003' && e.outcome==='ST003-C01-O01') ??
    s.history.find(e=>e.event==='ST006' && e.offer) ??
    s.history.find(e=>CAMPUS[e.event]) ?? s.history.find(e=>e.event==='ST009');
  const student = origin && {student:true,index:-1,id:origin.event,age:Math.floor((phase2AgeMonths(s) - s.months + (origin.month ?? 0))/12),
    title:origin.title ?? eventMap.get(origin.event).title,choice:origin.choice,result:origin.text};
  if (selected.length !== 2) return student ? [student,...selected] : selected;
  const [start, end] = selected;
  if (student) selected.push(student);
  const middle = entries.filter(e => e.index>start.index && e.index<end.index &&
    e.result && e.id!==start.id && e.id!==end.id);
  // Credit a setback and a windfall separately. A failed negotiation is
  // not a completed acquisition, and a resignation threat isn't a walkout.
  for (const item of middle) {
    const e = history[item.index], c=e.company, id=item.id;
    const loss = e.eventOutcome==='loss' || ['loss','crisis'].includes(e.grade);
    const win = e.eventOutcome==='win' || ['win','breakthrough'].includes(e.grade);
    const left = (c?.employeesBefore ?? 0) - (c?.employees ?? 0);
    const base = item.weight + (ORIGIN_EVENTS[id] || LIFE_STORIES[id] ? 3 : 0);
    item.trouble =
      c?.departure || c?.closing ? 17 :
      REUNIONS[id] && loss ? 16 :
      id==='HT007' && left>0 ? 16 :
      ['HT001','HT012','HT016'].includes(id) ? 14 :
      id==='SA008' || id==='HT013' || e.grade==='crisis' ? 11 :
      left>=5 || c?.guaranteedDebt>0 && id==='HT014' ? 10 :
      loss ? 5 + base : base;
    item.gain =
      id==='RE001' ? 17 :
      REUNIONS[id] && win ? 16 :
      e.choiceId==='MA001-C01' || id==='NW003' ? 16 :
      id==='PL006' || e.grade==='breakthrough' ? 13 :
      c?.raised || id==='LY013' && win ? 12 :
      c?.employeesBefore===0 && c.employees>0 ? 9 :
      win ? 5 + base : base;
  }
  let best=[], score=-Infinity;
  for (let i=0;i<middle.length;i++) {
    const a=middle[i];
    for (const b of middle.slice(i+1)) {
      if (a.id===b.id) continue;
      const gap=Math.max(a.age-start.age,b.age-a.age,end.age-b.age);
      const impact=Math.max(a.trouble+b.gain,b.trouble+a.gain);
      const value=impact - Math.max(0,gap-9)*100 - gap*.25 - (a.age===b.age ? 1 : 0);
      if (value>score) {best=[a,b];score=value;}
    }
  }
  if (!best.length && middle.length) {
    const impact=e=>Math.max(e.trouble,e.gain);
    best=[middle.reduce((a,b)=>impact(a)>=impact(b)?a:b)];
  }
  return [...selected,...best].sort((a,b)=>a.index-b.index);
}

function lifeAtForty(s,venture) {
  const history=s.phase2.history;
  const won=id=>venture.some(e=>e.eventId===id && e.eventOutcome==='win');
  const signals=name=>history.some(e=>e.lifeSignal===name);
  if (signals('child')) {
    if (history.some(e=>e.choiceId==='PL009-C01')) return ['運動会の常連','今年も運動会に行けた。取引先から「来年もこの週は空けておきますね」と連絡が来た。'];
    return ['社長の帰宅時間','家族が増えてから、一日の最後の会議は短くなった。保育園の延長料金は経費で落ちない。'];
  }
  if (won('LY008')) return ['長期休暇も仕事のうち','休んでいる間も会社は回った。今年の休暇はいつにするか、社員のほうから聞いてきた。'];
  if (won('LY011') && s.company?.cofounder==='active') return ['相棒の休みは私の出番','創業当時は営業の担当で揉めた。今年はどっちが先に夏休みを取るかで揉めている。'];
  if (won('LY009')) return ['友人と初めての共同作業','学生時代に起業の誘いを断った友人と今は取引している。学生時代の飲み会が、今は接待費になった。'];
  if (won('LY010')) return ['父からの電話は旅行の相談','創業時に出資した父が取締役を退いた。月に一度の電話で今も予算を聞かれる。今度は旅費だ。'];
  if (history.some(e=>e.eventId==='RE001') && s.stats.happiness>=75 && s.company && phase2OperatingBalance(s.company)>0) {
    return ['二度目の創業記念日','二社目は黒字。昔、会社を離れた日に一人で飲んだ店を予約した。今日はお祝いだと、やっと大将に言えた。'];
  }
  if (history.some(e=>e.eventId==='RE001')) return ['二社目も営業中','一社目を離れたとき、次は何年もつかと聞かれた。今年も同じ人から年賀状が来た。「まだやってたのか！」'];
  if (s.stats.happiness<35) return null;
  if (signals('partner')) return ['自宅から会社を追い出した','同居を始めた頃は食卓が会議室だった。今は二人で夕飯を食べている。パソコンの席はない。'];
  if (venture.some(e=>e.choiceId==='LY001-C02' && e.eventOutcome==='win')) return ['学生時代の作品が現役','学生時代の試作品から今年も利用料が入った。最初に作った自分を表彰したい。保守担当としては一言ある。'];
  if (won('LY006')) return ['前職の株で手に入れた休日','前職の株を売ったお金がある。久しぶりに、稼ぎの悪い仕事を面白そうだから引き受けた。'];
  if (s.company?.cofounder==='active' && s.company.employees===0) return ['二人だけの株主総会','今年も二人で会社を回した。決算の承認は一分。どっちの家で忘年会をやるかで一時間。'];
  if (won('LY004')) return ['元主将との朝練、再開','お世話になった元主将に「今度は私がおごります」。朝五時、母校のグラウンドに集合。朝ご飯は五キロ走ったあとだ。'];
  if (won('LY002') && venture.some(e=>e.choiceId==='LY002-C01')) return ['教授に送った英語版','大学の教授に海外の売上を報告した。「次は君が学会で話して」。発表は英語で二時間だ。'];
  if (won('LY007')) return ['前職の社長からの年賀状','前の会社の仕事を引き受けた縁で、今年も年賀状が来た。「例の件、今年も頼める？」。発注書だった。'];
  if (venture.some(e=>e.choiceId==='LF002-C02' && e.eventOutcome==='win')) {
    if (s.background==='savings') return ['休日当番からの戦力外通告','日曜日。休日対応を任せた先から報告が届く。件名は「今週も社長の出番なし」。少しだけ悔しい。'];
    if (s.background==='work-contact') return ['紹介料なしの飲み会','日曜の朝、久しぶりにサークルの元会計係から電話が来た。「今夜、飲まない？」。紹介料の話をせずに二軒目まで行った。'];
    return ['日曜の電話は私用です','日曜の朝に電話が鳴った。仕事の癖で社名を名乗ったら、母に「こちら実家です」と返された。'];
  }
  return null;
}
