// Title, scene, availability, then two choices with a distinct payoff and drawback.
const SATIRE_EVENTS = Object.fromEntries([
  ['SA001', '今年の注目起業家', '表彰式の招待が来た。会社が今の支出を続けられる月数は、写真撮影の順番より少ない。', 'runway',
    ['壇上で顧客を探す', '授賞式のあと、試用を希望する会社が一社残った。', '名刺は全部なくなった。問い合わせは写真の掲載許可だけだった。'],
    ['辞退して支払いの交渉に行く', '支払日を延ばせた。欠席の盾は着払いで届いた。', '支払日は動かなかった。来年の審査員依頼だけは来た。']],
  ['SA002', '調達のお知らせに二千いいね', '調達のお知らせには大量の反応が付いた。製品の管理画面で、今日の登録はまだ一桁だ。', 'funded',
    ['発表文から顧客を案内する', '添付した試用ページを見て、大口の見込み客から連絡が来た。', '申込欄に長い文章が届いた。内容は投資を受ける方法の相談だった。'],
    ['採用の案内を追記する', '仕事の中身を読んだ人から応募が来た。', '一番拡散されたのは「この調達額でこの給与？」という引用だった。']],
  ['SA003', '発表会が迫るのに製品が未完成', '発表会場を予約して二年。まだ完成していない製品の説明を、担当者が初めて読み合わせる。', 'solo',
    ['未完成のまま三社に見せる', '試用先が、外せる機能を正確に教えてくれた。', '外せる機能を教えてもらった。その中に製品の中心があった。'],
    ['会場をキャンセルし検証に戻る', '違約金の一部が戻った。初めて、会場以外に日程を使えた。', '会場だけはキャンセル不可だった。使い道を聞かれたのは会場の広さだった。']],
  ['SA004', '昨年の受賞者に連絡がつかない', '起業家賞の懇親会に呼ばれた。昨年の受賞者一覧で、連絡先が現役なのは一人だった。', 'founder',
    ['現役の一人に話を聞く', '受賞後に減らした仕事の話を聞いた。紹介先の返事は早かった。', '近況の説明は省略された。名刺にあるのは資産管理会社だけだった。'],
    ['受賞歴を見ずに顧客へ会いに行く', '話題が製品に絞られ、試験導入が前に進んだ。', '顧客の最初の質問は「どの賞を受賞しましたか」だった。']],
  ['SA005', '応募者「残業代は出ますか？」', '求人票の見出しは「世界を変える仲間」。応募者の最初の質問は、固定残業代の内訳だった。', 'company',
    ['勤務時間と給与を明記する', '応募は減った。面談した人が全員、条件を理解して来た。', '応募者は内訳を読んで辞退した。理由は求人票には書いていなかった。'],
    ['仕事の範囲を先に切り直す', '採用の役割を一つにしたら、必要な人が一人来た。', '範囲を絞った。範囲の外の仕事に担当者がいないことが分かった。']],
  ['SA006', '投資家との定例で予定が埋まる', '投資家の定例が増え、カレンダーの空きは金曜の夕方だけになった。どの会議でも最初に進捗を聞かれる。', 'funded',
    ['全社に同じ月次資料を送る', '数社が会議を取り下げた。金曜に顧客へ会えた。', '会議は減らなかった。資料の書式について新しい定例ができた。'],
    ['支援の担当を一社に絞る', '残した一社は採用を紹介してくれた。定例の議題が初めて埋まった。', '取りまとめ役を決めた。ほかの投資家から個別に事情を聞かれた。']],
  ['SA007', '投資家が今期中の売却を要求', '長期支援を約束した投資家から、今期中に出口を作ってほしいと連絡があった。ファンドの期限が近い。', 'funded',
    ['売却以外の持分整理を提案する', '別の株主が一部を引き受けた。会社の計画を変えずに済んだ。', '整理を相談した一覧が、買い手候補に転送されていた。'],
    ['会社の計画を維持する', '他の株主が計画を支持し、売却の話は次回に見送られた。', 'その場では同意が得られた。翌週、投資担当が交代した。']],
  ['SA008', '投資家が社長の権限を見直す', '投資担当から、代表の権限を見直すという連絡が来た。署名欄は以前の出資発表と同じだった。', 'board',
    ['株主ごとの権限を確認する', '賛成が足りず、議案は取り下げられた。確認の議事録は残した。', '確認した契約が全部違った。次の株主会議の議題が増えた。'],
    ['自分から期限付きの見直しを出す', '期限だけは全員の同意を取れた。次の採決まで事業を続けられる。', '期限付きになったのは改善計画ではなく、自分の決裁権だった。']],
  ['SA009', '三社とも出資は他社待ち', '三社から前向きな返事が来た。いずれも「リード投資家が決まったら」の一文が付いている。', 'unfunded',
    ['誰が先に条件を出せるか聞く', '一社が小さな提案を出した。他の二社も金額を言い始めた。', '次の会議には三社とも来た。誰も先に発言しなかった。'],
    ['既存客に前払いの契約を提案する', '半年分の契約を取った。議決権の話は一度も出なかった。', '前払いは断られた。三社への進捗報告だけは翌週も残った。']],
  ['SA010', '会社の評価額と住宅ローン', '住宅ローン担当は、調達発表の記事を最後まで読んだ。紙を閉じて、課税証明を求めた。', 'funded',
    ['実際の報酬で買える範囲を探す', '購入条件を小さくすると、必要な証明が揃った。', '報酬の見通しが変わり、希望した契約の期限に間に合わなかった。'],
    ['今の住まいを更新する', '更新できた。借り直した部屋には、新しい評価額の欄がなかった。', '更新料が上がった。評価額は据え置きでも家賃は据え置きではなかった。']],
  ['SA011', '求人の給与が古参社員より高い', '初期メンバーが新しい求人票を持ってきた。今の自分より高い給与で、同じ職務を募集していた。', 'team',
    ['役割と給与帯を揃える', '初期メンバーの条件を更新した。次の求人票は本人が確認した。', '給与の差を直した。過去の説明には差額の訂正欄がなかった。'],
    ['約束した報酬を全員分調べる', '食い違っていた約束を精算する日程が決まった。', '採用時のメモが三つ見つかった。どれも書いた相手が違った。']],
  ['SA012', '匿名アンケートの犯人探し', '社内調査で経営への不信が出た。役員会に、「そもそも誰が書いたか」という資料が用意されている。', 'managers',
    ['共有を止め外部調査を頼む', '回答の扱いを独立させた。退職済みの人からも話が聞けた。', '共有は止めたが、役員の個人端末に資料が残っていた。'],
    ['回答者の保護と改善期限を示す', '個別の申告を求めず、期限ごとに対応状況を知らせることにした。', '期限後の報告会に、答えた人が来なくなった。']],
  ['SA013', '幹部会は前職の同窓会', '新しい幹部の職歴を並べた。五人とも同じ前職で、承認手順のひな型も出どころが同じだった。', 'managers',
    ['現場の責任者も採用審議に入れる', '選考に別の経験者が入り、欲しかった仕事を言葉にできた。', '審議の参加者は増えた。最終会議の日に呼ばれたのは前職の五人だけだった。'],
    ['現場に決裁を返す実験を始める', '少額の承認が早まり、ひな型を使う機会が減った。', '決裁を返す承認が必要になった。承認者は五人だった。']],
  ['SA014', '合宿の自由時間に転職相談', '経営陣が未来を語っている間、隣の部屋には転職先の紹介を待つ列ができている。', 'managers',
    ['現場の話を先に聞く', '帰る前に、合宿で扱うテーマが経営陣の予定から職場の問題に変わった。', '本音の時間を設けた。会場に残ったのは経営陣だけだった。'],
    ['合宿後の労働条件を決め直す', '勤務と評価の変更日を確定させ、退職を考えていた人も一部残った。', '条件の説明会は来月になった。転職の面接は来週だった。']],
  ['SA015', '家族という件名の人員削減案', '人事から削減案が来た。対象者の一覧は、創業記念の「家族写真」と同じ並び順だった。', 'managers',
    ['役員経費も含め代案を出す', '役員報酬と一部の外注費を見直し、削減は延期できた。', '削減を延期した。人事には、次回までに対象を広げる宿題が残った。'],
    ['説明と再就職支援を準備する', '対象者が同報メールで知る事態は避けた。相談窓口を先に開けられた。', '窓口は開けた。案内役の担当者も一覧に入っていた。']],
  ['SA016', '同窓会でも支払いが気になる', '大手に就職した友人は家のローンを組んだ。自分は会社の支払日を確認していた。', 'founder',
    ['個人の支払い余力を先に確保する', '会社の予算と家の予定を分け、生活費を立て替える回数を減らした。', '会社の支払日をずらした。自宅の払込日は動かなかった。'],
    ['取引先との条件を組み直す', '分割の検収で、家の支払いより先に振込みが来た。', '先払いは断られた。同窓会の会費はその日に払った。']],
  ['SA017', '子どもの作文に出てくる職業', '子どもの作文には、仕事をしている自分が登場する。場所は家。いっしょにしていることは書いてなかった。', 'child',
    ['家の予定を先に確保する', '次の作文には公園が出てきた。自分の仕事の名前は書かれていなかった。', '空けた時間に客の電話が入った。クレヨンだけ机に並んでいた。'],
    ['仕事の窓口を別の人に任せる', '代わりの担当者が納品を終え、家で仕事を説明しない夜が一度できた。', '窓口を任せた。承認を待つ通知だけは家まで届いた。']],
  ['SA018', '友人の結婚式と面談が重なった', '友人の式と面談が重なった。友人は、前回の集まりでは日程を変えてくれた。今回は招待状に変更欄がない。', 'personal',
    ['式に行き、面談をずらす', '式のあとで面談を調整できた。どちらからも日程以外の連絡が来た。', '式には出た。投資家からは面談枠が埋まったと連絡が来た。'],
    ['面談を優先し自分で説明する', '面談は進んだ。友人からは来週会えるかと聞かれた。', '面談は前向きだった。友人からはご祝儀のお礼だけ届いた。']],
  ['SA019', '同級生から事業相談', '久しぶりの連絡だった。元気かと聞かれて答える前に、添付されたピッチ資料の感想を求められた。', 'personal',
    ['資料を読んで取引先を紹介する', '紹介先で商談が始まった。次は資料なしで食事しようと言われた。', '次に届いたのは二社目の資料だった。まだお互いの近況は知らない。'],
    ['仕事の話は置いて食事を提案する', '互いの話を聞いた。融資額も持株比率も話題にならなかった。', '食事の誘いに返信はなかった。資料の共有期限だけが延びた。']],
  ['SA020', '平日の午後、全員が会議中', '働く日を減らせるだけの資産はできた。平日の午後に会える昔の友人は、予定表では全員会議中だ。', 'wealth',
    ['別の集まりを一つ作る', '会社とは別の連絡先が増えた。予定表に役職を入れる欄はなかった。', '集まりの参加者は自分だけだった。会場の利用料だけ定期払いになった。'],
    ['仕事は残し、会える時間を選ぶ', '仕事を週の前半に寄せた。友人とは土曜に会えた。', '空けたはずの土曜が、月曜の準備日になった。']],
  ['SA021', '上場祝いの翌朝のチャート', '鐘を鳴らした翌朝、株価が下がった。掲載予定の祝い記事には、前日の写真しかない。', 'listed',
    ['現状を開示し事業に集中する', '売上の説明で質問に答えた。翌週には製品を聞く人が戻ってきた。', '説明は予定どおり出した。引用されたのは、笑っている方の写真だった。'],
    ['報道を延期し説明の場を作る', '編集側が数字を更新し、株主への説明を先に出せた。', '説明の場は開けた。報道にはまた新しい写真が一枚付いた。']],
  ['SA022', '会ったことのない親戚から祝電', '売却が報じられた。親戚から連絡が来たが、記事の数字は会社の価格で、自分の振込額ではない。', 'sold',
    ['内訳は伏せて一線を引く', '久しぶりに集まれた。誰も買収額の筆算をしなかった。', '境界は伝えた。次に会う店は、自分が払う前提で決まっていた。'],
    ['今後の仕事へ話題を切り替える', '元取引先を紹介してもらい、新しい商談が一つできた。', '新しい会社の話をした。次は売却予定日を聞かれた。']],
  ['SA023', '今度は私が起業の相談を受ける', '創業相談を受けた。口に出してから、最初の投資家の質問をそのまま覚えていたことに気づいた。', 'advisor',
    ['過去に欲しかった紹介を渡す', '紹介先から試用の連絡が来た。相談の意味が一件分だけ残った。', '紹介しましたという連絡のあと、両方から返事が来なくなった。'],
    ['質問を具体的な検証手順に変える', '一週間で数字を測れる形にできた。委員会に出す前に答えが出た。', '測った結果ははっきりした。相談相手が聞きたかったのは資金の話だった。']],
  ['SA024', '承認者が十二人になった', '大企業の稟議が嫌で起業した。今日の新しいテンプレートには、十二人分の承認欄がある。', 'large',
    ['一定額未満の決裁を現場に返す', '現場から先に返事が届くようになった。印鑑が一つ余った。', '現場が使い始めたころ、監査が例外の一覧を求めた。'],
    ['承認順を一つずつ棚卸しする', '止まっていたのは同じ目的の承認三つだと分かった。', '承認者に聞き取った。「他の人が必要だと言っている」が十二件だった。']],
  ['SA025', '前回の成功で今度の資料が通る', '新しい事業の話をした。投資家がメモしていたのは、前の会社の売却額だった。', 'return',
    ['新しい顧客の証拠から出す', '一人が契約書を見たいと言った。次の面談も今回の製品の話になった。', '契約が先だと言われたあと、前回の成功について取材を頼まれた。'],
    ['知名度を使って顧客を探す', '広報経由で今回の顧客に会えた。前の会社の資料は使わずに済んだ。', '問い合わせが急増した。全件が前の製品についてだった。']],
  ['SA026', '元社員の転職先から見積依頼', '退職時に紹介状を渡した社員から電話が来た。新しい職場で導入先を探しているという。こちらに見積もりを頼みたいらしい。', 'formerStaff',
    ['契約条件をそろえて提案する', '発注が決まった。紹介先の稟議書には、あなたが昔書いた推薦文が添付されていた。', '紹介してくれた本人が決裁会議に呼ばれなかった。見積もりだけ次の担当者に引き継がれた。'],
    ['小さな試験導入から始める', '試験導入の枠が取れた。向こうの担当者は、こちらにいた頃と同じ質問から始めた。', '試験導入はできた。稟議の結論は「担当者が知り合いなので相見積もり」だった。']],
].map(([id, title, text, gate, ...options]) => [id, {
  title, text, gate,
  art: 'assets/events/' + ({
    SA016: 'PL003', SA017: 'PL009', SA018: 'PL001', SA019: 'PL012', SA020: 'LC106',
    SA022: 'EX002', SA023: 'AD001', SA026: 'GR004',
  }[id] ?? id) + '.png',
  choices: options.map(([label, win, loss], i) => ({ id: id + '-C0' + (i + 1), label, win, loss, careful: i === 0 })),
}]));

const SATIRE_FOLLOWUPS = {
  HT006: ['SA022'], HT007: ['SA014'], HT009: ['SA012', 'SA015'],
  HT015: ['SA011'], PS011: ['SA011'], PS018: ['SA012'], PS025: ['SA008'],
  PS009: ['SA026'], CO003: ['SA002','SA006'], IP002: ['SA021'], GR003: ['SA002'], GX001: ['SA002'], GX002: ['SA002'],
};

function satireEligible(s, event) {
  const { company } = s;
  const history = s.phase2.history;
  const founder = s.phase2.route === 'founder';
  const staff = phase2Employees(company);
  switch (event.gate) {
    case 'runway': return company && phase2Burn(company) > 0 && phase2Runway(company) <= 6 &&
      phase2Runway(company) > 1;
    case 'funded': return Boolean(company?.seedFunded);
    case 'unfunded': return company && !company.seedFunded && phase2HasCustomer(s) && s.phase2.investorMeeting?.eventId !== 'CO006';
    case 'solo': return founder && !company && phase2ElapsedMonths(s) >= 18;
    case 'founder': return founder;
    case 'company': return staff >= 2;
    case 'team': return staff >= 5 && (event !== SATIRE_EVENTS.SA011 || hasEarlyStaff(s, phase2CompanyHistory(history)));
    case 'managers': return staff >= 15;
    case 'large': return staff >= 50;
    case 'board': return company?.seedFunded && (company.ownershipPct <= 55 || company.investorBoardSeat);
    case 'formerStaff': return company && Boolean(satireSource(s, 'SA026'));
    case 'child': return founder && personalEventGap(s) && history.some(entry => entry.lifeSignal === 'child');
    case 'personal': return founder && personalEventGap(s);
    case 'wealth': return !company && personalEventGap(s) && s.stats.cash - (s.stats.debt ?? 0) >= 10000;
    case 'listed': return company?.listed && history.at(-1)?.company?.round === 'ipo';
    case 'sold': return !company && history.some(entry => entry.company?.sale && s.months - entry.month <= 36) &&
      s.phase2.route !== 'between';
    case 'advisor': return s.phase2.route === 'advisor';
    case 'return': return founder && phase2CompanyHistory(history).length < 10 && history.some(entry => entry.company?.sale);
    default: return false;
  }
}

function satireSource(s, target) {
  const activeCompany = phase2CompanyHistory(s.phase2.history);
  return s.phase2.history.findLast(entry => SATIRE_FOLLOWUPS[entry.eventId]?.includes(target) &&
    (target !== 'SA002' || entry.company?.raised && s.months - entry.month <= 3) &&
    s.months - entry.month <= 48 && (target !== 'SA026' || entry.choiceId === 'PS009-C03') &&
    (activeCompany.includes(entry) || entry.company?.sale || ['PS029', 'PS031'].includes(entry.eventId)));
}

function nextSatireEvent(s, fallback) {
  if (fallback === 'IP003' && satireEligible(s, SATIRE_EVENTS.SA021) &&
      recoveryRoll(s,s.months,'ipo-morning') < 40) return 'SA021';
  if (!/^(CO00[13]|FD00[45]|GR00[234]|AD00[12]|LP\d{3})$/.test(fallback)) return null;
  const history = s.phase2.history;
  const previous = history.filter(entry => SATIRE_EVENTS[entry.eventId]);
  if (previous.length >= 2 || s.months - (previous.at(-1)?.month ?? -Infinity) < 18) return null;
  let candidates = Object.entries(SATIRE_EVENTS).filter(([id, event]) =>
    (!PRICE_AND_APPROVAL.has(id) || !pricingUsed(s)) &&
    (id !== 'SA002' || satireSource(s, id)) && !previous.some(entry => entry.eventId === id) && satireEligible(s, event));
  const linked = candidates.filter(([id]) => satireSource(s, id));
  const roll = recoveryRoll(s, s.months, 'satire');
  if (linked.length && roll < 45) candidates = linked;
  else if (roll >= 19) return null;
  if (!candidates.length) return null;
  return candidates[Math.floor(recoveryRoll(s, s.months, 'satire-pick') * candidates.length / 100)][0];
}

function satireOutcome(s, event, choice) {
  const personal = ['child', 'personal', 'wealth'].includes(event.gate);
  const source = satireSource(s, event.id);
  const preparation = source?.eventOutcome === 'win' ? 10 : source?.eventOutcome === 'loss' ? -8 : 0;
  const chance = (choice.careful ? 66 : 54) + preparation;
  const win = recoveryRoll(s, s.months, choice.id) < chance;
  const company = s.company;
  return {
    ...choice, action: 'keep', outcome: win ? 'win' : 'loss',
    result: win ? choice.win : choice.loss,
    delta: win ? (personal ? 7 : 3) : (choice.careful ? -4 : -8),
    companyRevenue: (company?.monthlyRevenue ?? 0) * (personal ? 1 : win ? (choice.careful ? 1.02 : 1.07) : 0.95),
    companyExpense: Math.max(0, (company?.monthlyExpense ?? 0) - (company?.lastFounderPay ?? 0)),
    usesCurrentAccounts: true, personIncome: 0, personExpense: 0, capital: 0, customerBonus: 0,
    reservePerMonth: company || s.phase2.route !== 'founder' ? undefined : 0,
    ...(personal ? { lifeSignal: win ? 'boundary' : 'boundaryLoss' } : {}),
  };
}

// A break is already good news. The roll decides how far it goes, never whether it disappears.
const BREAKS = Object.fromEntries([
  ['GB001', '競合の解約記事にうちの申込先', '最大手が最低利用料を十倍にした。解約方法を解説する記事に、なぜかうちの申込先が載っている。', 'GR001',
    ['移行作業を有料で引き受ける', '移行料だけで今月の売上記録を更新した。最大手には来年も頑張ってほしい。', '移行料が入った。解約に手こずる人向けの説明書が一番売れた。'],
    ['移行は無料、月額契約で受ける', '新規契約が相次いだ。広告費の欄に、競合の社名を書きたい。', '最初の一社が契約した。問い合わせの残りは競合の解約方法だった。']],
  ['GB002', '断られた翌日に発注の連絡', '「今回は見送ります」と言われた翌日、同じ会社から「そちらの振込先を教えてください」。採用された他社が、納期を来年と書き直したらしい。', 'GR004',
    ['特急料金で今期分を納める', '特急料金が満額通った。先方が最初に削ったのは、相見積もりの手順だった。', '特急料金で一部を納めた。残りの納期は他社と同じになった。'],
    ['標準仕様で毎月納める', '定期契約が通った。比較表は先方がこちらに合わせて作り直した。', '小さな定期契約から始まった。比較表ではまだ補欠だ。']],
  ['GB003', '顧客の社内資料が業界の会報に', '顧客の社内勉強会で使われた資料が、業界団体の会報に転載された。最後のページにうちの連絡先がある。', 'ST004',
    ['業界団体に有料講習を売る', '講習は満席。録画の利用料まで振り込まれた。', '講師料が入った。出席者の半分は講師を探している人だった。'],
    ['会員向けの月額プランを出す', '会員企業がまとめて契約した。入会していないうちにも会報が届くようになった。', '会員が一社増え、うちの契約も一件増えた。同じ会社だ。']],
  ['GB004', '部署の申請が全社予算で通った', '顧客の担当者が、部署単位で出した申請を全社予算で通してきた。「私も初めて見ました、この決裁印」', 'CO001',
    ['全社向けの初期設定を請ける', '全拠点分が一括で入金された。担当者はその日から社内の導入事例になった。', '本社分が先に入金された。支店では決裁印の真偽を確認している。'],
    ['部署ごとの継続契約を積む', '各部署が契約した。先方の組織図がそのまま売上表になった。', '隣の部署が契約した。残りは来期の成功事例を待っている。']],
  ['GB005', '登壇後、応募が止まらない', '社員が登壇して失敗談を話した。「その程度ならうちよりマシ」と経験者から応募が来た。紹介料はゼロ。', 'ST004',
    ['経験者を迎えて受注枠を広げる', '二人が入社。最初に直したのは登壇資料の「人手不足」のページだった。', '一人が入社。次の登壇で話す失敗談も持参してくれた。'],
    ['当番を分担する仲間を募る', '一人が入社。夜の当番が減り、目覚ましで起きる生活が戻った。', '一人が入社。まず週末だけ電話を切れるようになった。']],
  ['GB006', 'クラウド割引の締切は今日', '出資元の提携特典で、クラウドの利用料が一部無料になる。申請期限は今日。担当者は三度「再送」と書いていた。', 'GR003',
    ['既存環境に充てて固定費を下げる', '割引が関連サービスにも適用された。以来、迷惑メールだけは毎朝欠かさず読んでいる。', '本番環境の割引が通った。検証環境は定価のままだ。'],
    ['余った処理枠を新プランに回す', '大口の契約が増えた。無料枠の使い方で初めて売上会議が開かれた。', '小口の契約が一件増えた。申請書より短い契約書だった。']],
].map(([id, title, text, art, ...options]) => [id, {
  title, text, art: 'assets/events/' + art + '.png',
  choices: options.map(([label, win, modest], i) => ({ id: id + '-C0' + (i + 1), label, win, modest, recurring: i === 1 })),
}]));

function nextBreak(s, fallback) {
  const c = s.company;
  if (!c || !['CO001', 'GR001', 'GR002', 'GR003', 'GR004', 'LP001', 'LP002', 'LP003', 'LP004'].includes(fallback) ||
      !(c.monthlyRevenue > 0) || c.exclusiveUntil > s.months || (phase2Runway(c) ?? Infinity) < 4) return null;
  const seen = s.phase2.history.filter(entry => BREAKS[entry.eventId]);
  const retry = lostAccount(phase2CompanyHistory(s.phase2.history));
  if (retry?.eventId === 'HT011' && s.months - retry.month <= 18 && seen.length < 3 &&
      !seen.some(e => e.eventId === 'GB002') && recoveryRoll(s, retry.month, 'retender') < 54) return 'GB002';
  if (seen.length >= 2 || s.months - (seen.at(-1)?.month ?? -Infinity) < 24 ||
      recoveryRoll(s, s.months, 'break') >= (seen.length ? 23 : 35)) return null;
  const overhead = c.monthlyExpense - (c.lastFounderPay ?? 0) - (c.growthScale ? phase2Employees(c) * 60 : 0);
  const loss = lostAccount(phase2CompanyHistory(s.phase2.history));
  const pool = Object.keys(BREAKS).filter(id => !seen.some(entry => entry.eventId === id) &&
    (id !== 'GB002' || loss && s.months - loss.month <= 24) &&
    (id !== 'GB004' || c.retentionConfirmed && !pricingUsed(s)) && (id !== 'GB005' || phase2Employees(c) >= 3 && (c.growthScale || phase2Employees(c) <= 13)) &&
    (id !== 'GB006' || c.seedFunded && !c.listed && overhead >= 10));
  if (!pool.length) return null;
  return pool[Math.floor(recoveryRoll(s, s.months, 'break-pick') * pool.length / 100)];
}

function breakOutcome(s, choice) {
  const c = s.company;
  const big = recoveryRoll(s, s.months, choice.id) < (choice.recurring ? 45 : 70);
  const hiring = choice.id.startsWith('GB005');
  const discount = choice.id === 'GB006-C01';
  const referrals = hiring ? (big && !choice.recurring ? 2 : 1) : 0;
  const operatingCost = Math.max(0, c.monthlyExpense - (c.lastFounderPay ?? 0));
  const payroll = c.growthScale ? phase2Employees(c) * 60 : 0;
  const savings = discount ? Math.max(0, operatingCost - payroll) * (big ? 0.35 : 0.15) : 0;
  const fee = choice.recurring || hiring || discount ? 0 : Math.max(8, Math.round(c.monthlyRevenue * (big ? 1.5 : 0.55)));
  const growth = choice.recurring && !hiring ? (big ? 1.45 : 1.12) : 1;
  return {
    ...choice, action: 'keep', usesCurrentAccounts: true, outcome: big ? 'win' : 'modest',
    result: big ? choice.win : choice.modest, delta: choice.recurring ? (big ? 10 : 6) : 2,
    customerAdvance: fee, referrals,
    companyRevenue: c.monthlyRevenue * growth + (c.growthScale ? referrals * 68 : 0),
    companyExpense: operatingCost - savings + (c.growthScale ? referrals * 60 : 0),
    personIncome: 0, personExpense: 0, capital: 0, customerBonus: 0,
  };
}
