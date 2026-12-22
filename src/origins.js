// Drive 44 and 53. Keep stable launch / renewal ids for existing contract and recovery rules.
const ORIGIN_LAUNCH = {
  'family-home': {
    title:'父が一千万円の出資を申し出た', art:'assets/events/PL012.png',
    text:'父が通帳を開いた。「1,000万円出す。株は10％。あと、取締役って毎週行けばいいのか？」',
    options:[
      {label:'父を取締役にして出資を受ける', headline:'取締役会は実家で',
        result:'法人口座に1,000万円が入った。父から「議事録は母さんにも送ってくれ」。',
        action:'family_invest', raise:1000, preMoney:9000, companyRevenue:0, companyExpense:0, delta:5},
      {label:'出資を断り紹介だけ頼む', headline:'株は渡さず、名字は借りた',
        result:'父の取引先から有料の試験発注。「お父さんにはいつもお世話に」と、見積書の値引き欄を指された。',
        companyRevenue:9, companyExpense:3, delta:-2},
    ],
  },
  savings: {
    title:'開発も営業も私一人', art:'assets/events/PS001.png',
    text:'試作なら自分で書ける。問題は、商談の時間と開発の時間が、完全に同じ人の予定表にあることだ。',
    options:[
      {label:'自作の簡易版を直接売る', headline:'受注した。土日が消えた',
        result:'外注費はゼロ。土曜の開発担当も、日曜のサポート担当も私だった。',
        companyRevenue:8, companyExpense:1, delta:-6},
      {label:'代理店に販売を頼む', headline:'代理店のロゴが一番大きい',
        result:'代理店経由で受注。手数料で手元には少ししか残らなかったが、来週の商談も先方が入れてくれた。',
        companyRevenue:10, companyExpense:7, delta:4},
    ],
  },
  'work-contact': {
    title:'友人「客を三社紹介するよ」', art:'assets/events/first-person/ST003.png',
    text:'サークルの元会計係が居酒屋で取引先を紹介してくれることに。お礼の話になった瞬間、割り勘用の電卓が出てきた。',
    options:[
      {label:'「成功したら株をあげる」と頼む', headline:'乾杯と同時に三社紹介',
        result:'二社から発注が来た。「株の件もよろしく」のメッセージに、勢いで親指を立ててしまった。',
        companyRevenue:14, companyExpense:4, delta:3},
      {label:'一社に絞って紹介料を払う', headline:'請求書の品目は「ご縁」',
        result:'紹介先から受注。友人に紹介料を振り込んだ。これで次に会うときは普通に割り勘でいい。',
        companyRevenue:9, companyExpense:6, delta:6},
    ],
  },
};

function originLaunch(s, event) {
  const {title,art,text,options} = ORIGIN_LAUNCH[s.background];
  const choices = event.choices.filter(c => c.id !== 'FD003-C03' || s.company.familyHousingOffered).map((base,i) => {
    const c = {...base, ...options[i]};
    if (s.company.leanLaunch) c.companyExpense = Math.max(0, c.companyExpense - 1);
    return c;
  });
  const family = s.history.find(e => e.event === 'ST006');
  const reconsidered = s.background === 'family-home' && ['loss','crisis'].includes(family?.grade);
  const opening = reconsidered ? '学生時代は渋い顔をしていた父が、登記簿を見て通帳を開いた。' : '';
  return {id:'FD003', origin:s.background, title, art,
    text:opening ? opening + text.slice(text.indexOf('「')) : text, choices};
}

// The three existing renewal options still mean annual, group rollout, and support.
const ORIGIN_RENEWAL = {
  'family-home': {
    title:'契約更新に父が口を出す',
    direct:'父の紹介先と更新の相談だ。「去年のご恩は、今年の単価に入っていますか？」',
    other:'更新の相談が来た。父は「一年分まとめて取れ」。電話を切った後で、顧客の要望を聞いた。',
    labels:['値引き幅を決めて年間契約を取る','紹介を頼んで系列にも広げる','値引きせず有料保守を提案'],
    bonus:[12,0,-6],
  },
  savings: {
    title:'契約更新の商談、実演は五分',
    agencyTitle:'更新のたびに代理店手数料', directTitle:'実演はできた。見積書がない',
    direct:'更新の商談で新機能を実演した。「すごいですね。で、見積書は？」。また作る順番を間違えた。',
    agencyLabels:['手数料込みで年契約にする','系列共通版で件数を稼ぐ','保守の電話を別料金にする'],
    agency:'代理店が系列各社の決裁者を集めてくれた。手数料は更新のたびにかかるらしい。',
    other:'契約更新の相談だ。新機能の実演は五分で終わった。残り五十五分は契約の話だった。',
    labels:['機能を固定して年間契約にする','系列向けに共通版を作る','技術相談の電話を有料にする'],
    bonus:[0,-12,14],
  },
  'work-contact': {
    title:'更新の話が系列各社に広がる',
    direct:'更新の話を聞いたサークル仲間が「系列にも知り合いいるよ」。まだ一社目の単価も決まっていない。',
    other:'顧客の担当者と飲んだ。翌朝、系列各社の担当者がグループに増えていた。全員、既読だ。',
    labels:['紹介を止めて一社と年間契約する','紹介の勢いで系列に一斉提案する','個別の相談を有料保守にまとめる'],
    bonus:[-5,16,0],
  },
};

function originRenewal(event, first) {
  const data = ORIGIN_RENEWAL[first.origin];
  const agency = first.origin === 'savings' && first.choiceId === 'FD003-C02';
  const direct = first.choiceId === (first.origin === 'family-home' ? 'FD003-C02' : 'FD003-C01');
  const title = agency ? data.agencyTitle : direct ? (data.directTitle ?? data.title) : data.title;
  return {...event, origin:first.origin, title, text:agency ? data.agency : direct ? data.direct : data.other,
    choices:event.choices.map((c,i) => ({...c, label:(agency ? data.agencyLabels : data.labels)[i],
      originBonus:agency && i === 1 ? 10 : data.bonus[i],
      companyExpense:agency ? c.companyExpense * 1.15 : c.companyExpense}))};
}

// Reuse an interlude slot. Each option trades upside against a different downside.
function originScene(id, title, art, text, options) {
  const choices = options.map(([label, chance, win, loss, effects],i) => ({
    id:id + '-C0' + (i + 1), label, chance, win, loss, action:'keep',
    personIncome:0, personExpense:0, capital:0, customerBonus:0, ...effects,
  }));
  return {id, title, text, art:'assets/events/' + art + '.png', choices};
}

// Each outcome contains the headline, result, monthly sales factor and happiness change.
const ORIGIN_EVENTS = {
  FA001:originScene('FA001','取締役の父が幼なじみを紹介','PS025',
    '父が取締役として初めて案件を持ち込んだ。幼なじみの会社だ。「金はある。払う気にさせてくれ」',[
      ['父に価格交渉まで任せる',55,
        ['同窓会で受注','定価で契約が決まった。父の名刺の「非常勤」が消えた。',1.35,-3],
        ['親友価格','契約書に「永久に半額」。父は「長く付き合える」と喜んだ。',.83,-9]],
      ['父抜きで有料の実証を提案する',72,
        ['父の出番、終了','一部署から入金があった。父は次の取締役会を欠席した。',1.12,7],
        ['実証前に失注','「お父さんなら話が早いのに」。商談は流れ、週末の食事だけ決まった。',.95,-4]],
    ]),
  FA002:originScene('FA002','親戚から注文の相談が殺到','PL012',
    '父に紹介してもらった縁で、親戚から一斉に問い合わせが来た。全員が「身内で最初の有料顧客になる」と言う。',[
      ['親族割を作ってまとめて受ける',60,
        ['法事で一括受注','親戚の会社にまとめて売れた。法事の席順が契約額順になった。',1.32,-3],
        ['年中無休の親族窓口','正月も問い合わせが来た。ほかの顧客の更新を一件落とした。',.85,-10]],
      ['定価で一社ずつ契約する',78,
        ['一社だけ本気','見積書を出したら一社だけ残った。翌週、定価で入金された。',1.1,5],
        ['既読、親戚の数だけ','誰も買わなかった。「商売っ気が強い」という評判だけ広まった。',1,-6]],
    ]),
  FA003:originScene('FA003','母が私の役員報酬をチェック','first-person/ST006',
    '母が「経理を手伝う」と電卓を持ってきた。初仕事は、あなたの役員報酬が適正かどうかの検証らしい。',[
      ['経費の見直しだけ頼む',62,
        ['領収書の鬼','重複契約を解約できた。会食の参加者を一人ずつ説明した。',1,-4,{cost:.87}],
        ['監査の範囲','レシートの時刻から帰宅時間を逆算された。経費は減らなかった。',1,-8]],
      ['外部の経理代行に任せる',75,
        ['週末が空いた','月末の作業が消えた。空いた時間で追加受注も取れた。',1.12,8],
        ['入力は御社で','代行費を払って、夜中に自分で数字を打ち込んだ。',1,-5],{cost:1.04}],
    ]),
  TE001:originScene('TE001','新人「誰のコードですか？」','PS022',
    '採用したエンジニアの希望年収は社長より上。初日の質問は「この書き方、誰が決めたんですか」。自分だ。',[
      ['自分で直して今週出す',56,
        ['最速の修正','追加機能が間に合った。社長の席に次の修正依頼が積まれた。',1.28,-5],
        ['社長待ち','修正中に大口の商談が終わった。議事録には「先方の社長が来ない」。',.8,-10]],
      ['納期を延ばして設計ごと任せる',74,
        ['創業者依存を解消','社長抜きで新機能が出た。開発用の権限も外された。',1.12,9],
        ['引き継ぎ資料の納期','設計の説明だけで一月かかった。延期中に一部の契約が切れた。',.9,-5]],
    ]),
  TE002:originScene('TE002','代理店が自社開発と偽って販売','SA003',
    '創業時に組んだ代理店の展示会。「完全自社開発」の文字の下で、あなたの製品が動いている。',[
      ['代理店名義で最低発注を求める',57,
        ['匿名のヒット商品','大口の発注が入った。導入事例の掲載は一切禁止になった。',1.34,-3],
        ['発注は努力目標','代理店のロゴを大きくする作業だけ決まった。直販の機会も逃した。',.82,-8]],
      ['連名にして直販も始める',72,
        ['小さく社名が載った','展示会の写真を拡大した人から、直接注文が届いた。',1.14,6],
        ['展示、終了','代理店が次の展示を取りやめた。自社サイトのアクセスは二人増えた。',.9,-4]],
    ]),
  TE003:originScene('TE003','無料版のほうが人気','SA002',
    '無料公開した試作品が話題になった。有料版への問い合わせは一件。「無料版はいつ更新しますか？」',[
      ['移行ツールを作って有料版に誘う',52,
        ['移行ボタンが売れた','データを移せると知って法人の申込が殺到した。移行は今夜だ。',1.42,-4],
        ['移行先は競合','データの書き出し機能だけ使われた。既存客まで引っ越した。',.77,-9]],
      ['無料版を残し、保守だけ売る',78,
        ['無料版に予算がついた','利用料はゼロ。保守の見積書には即日で判が押された。',1.15,4],
        ['質問も無料','無料版の質問で一日が終わった。見積書は一枚も出なかった。',.96,-5]],
    ]),
  NW001:originScene('NW001','友人が営業トップを連れてきた','PL002',
    '友人が営業経験者を連れてきた。「前の会社じゃ売上トップ」。前の会社の営業は一人だった。',[
      ['固定給で募集する',58,
        ['前職の記録を更新','初月に大型契約を取った。本人の希望で表彰式を開いた。',1.4,6],
        ['固定給だけ固定','商談は全部「来月決まりそう」。給与の振り込みだけは今月からだ。',.95,-9],{referrals:1}],
      ['まず販売代理を頼む',76,
        ['紹介の紹介','別の営業を紹介してくれた。手数料を払っても黒字の案件が取れた。',1.13,3],
        ['専属ではない','競合の資料も同じかばんに入っていた。案件を一つ持っていかれた。',.89,-5]],
    ]),
  NW002:originScene('NW002','初対面の客が友達価格を要求','PS029',
    '飲み仲間が取引先を連れてきた。「友達価格でお願い」。初対面の先方も、もう下の名前で呼んでくる。',[
      ['紹介が続く限り割引する',61,
        ['友達が法人単位で増えた','三社から申込が来た。次の飲み会は貸し切りだ。',1.3,-2],
        ['定価を知る人','割引の話が既存客に回った。定価で契約していた一社が去った。',.8,-8]],
      ['定価で初期設定だけ引き受ける',73,
        ['初日から稼働','設定がその場で終わり、月額は満額で通った。',1.14,4],
        ['友達解除','商談は流れた。飲み会の連絡も来なくなった。',1,-7]],
    ]),
  NW003:originScene('NW003','友人「株をくれる約束だよね」','SU002',
    'シリーズBの調達記事を見たサークルの元会計係から、創業時の「成功したら株をあげる」のスクショが届いた。親指の絵文字まで鮮明だ。',[
      ['自分の保有株の1％を譲る',76,
        ['親指、契約成立','名義変更が済んだ。友人は初めて乾杯の前に契約書を出した。',1,12],
        ['分母の認識違い','株を渡した。「会社全体の1％だと思ってた」。既読がつかなくなった。',1,-8],{equityTransfer:1}],
      ['株は渡さず販売契約を提案する',51,
        ['二度目の紹介','「今度は現金で」。紹介料を決めた翌週、大口の発注が来た。',1.22,5],
        ['スクショ公開','調達記事より、昔のやり取りのほうが読まれた。商談が何件か止まった。',.88,-12]],
    ]),
};

function originOutcome(s, choice) {
  const won = recoveryRoll(s,s.months,choice.id) < choice.chance;
  const [headline,result,sales,delta,effects] = won ? choice.win : choice.loss;
  const c = s.company;
  const cost = Math.max(0,c.monthlyExpense - (c.lastFounderPay ?? 0));
  return {...choice, headline, result, delta, usesCurrentAccounts:true,
    outcome:won ? 'win' : 'loss', grade:won ? 'win' : 'loss',
    companyRevenue:c.monthlyRevenue * sales,
    companyExpense:cost * (effects?.cost ?? choice.cost ?? 1) + (c.growthScale && choice.referrals ? 60 : 0)};
}

function nextOriginEvent(s, fallback) {
  const c = s.company;
  if (!c?.retentionConfirmed || !(c.monthlyRevenue > 0) || c.hasSuccessor || c.listed || c.ipoPrepared || c.exclusiveUntil > s.months ||
    !['GR002','GR003','GR004','LP001','LP002'].includes(fallback) ||
    (phase2Runway(c) ?? Infinity) < 4 || phase2AgeMonths(s) >= (LIFE_END_AGE - 3)*12) return null;
  const history = phase2CompanyHistory(s.phase2.history);
  const first = history.find(e => e.eventId === 'FD003');
  if (!first?.origin || history.some(e => ORIGIN_EVENTS[e.eventId]) || !history.some(e => e.eventId === 'GR001' || BUSINESS_PATHS[e.eventId])) return null;
  const staff = phase2Employees(c);
  let id;
  if (first.origin === 'family-home') {
    id = first.company?.round === 'family' ? 'FA001' : first.choiceId === 'FD003-C02' ? 'FA002' : 'FA003';
    if (staff < 5 && (id === 'FA003' || recoveryRoll(s,first.month,'family-books') < 25)) id = 'FA003';
    else if (id === 'FA003') return null;
  } else if (first.origin === 'savings') {
    id = c.seedFunded && staff >= 5 ? 'TE001' : first.choiceId === 'FD003-C02' ? 'TE002' : 'TE003';
  } else if (first.choiceId === 'FD003-C01' && history.some(e => e.company?.round === 'series_b')) {
    id = 'NW003';
  } else {
    if (first.choiceId === 'FD003-C01') return null;
    id = c.cash >= 360 && staff < 15 ? 'NW001' : 'NW002';
  }

  if (!roomForInterlude(s, id === 'NW003')) return null;
  const event = ORIGIN_EVENTS[id];
  if (event.choices.some(choice => phase2Statement(s,originOutcome(s,choice)).reason)) return null;
  if (id==='NW001' && s.history.some(e=>e.event==='ST002')) {
    return {...event,origin:first.origin,text:'集団面接で隣だった就活仲間が「前職で売上トップ」の人を紹介してくれた。営業は一人だった。'};
  }
  return {...event,origin:first.origin};
}

function originEnding(s, ending) {
  if (!['ipo','sale'].includes(ending.reason)) return null;
  // A sale is itself the last company-history boundary.
  const history = phase2CompanyHistory(s.phase2.history.slice(0,-1));
  if (history.some(e => e.choiceId === 'NW003-C01' && e.eventOutcome === 'loss')) {
    return ['友情の分母','「会社の1％じゃなくて、私の持ち株の1％」。あの日から既読のつかなかった友人が、今日初めて親指の絵文字を返してきた。'];
  }
  if (history.some(e => e.choiceId === 'NW003-C01')) {
    return ['あの晩の割り勘','株を渡したサークルの元会計係と、創業当時の居酒屋に行った。会計で「持株比率で払おう」と言われた。'];
  }
  const father = history.some(e => e.origin === 'family-home' && e.company?.round === 'family');
  if (father && ending.reason === 'sale' && ending.company?.employees > 0 &&
      s.phase2.history.at(-1)?.eventId === 'EX001' && s.phase2.history.at(-1).company?.sale?.proceeds >= 10000) {
    return ['父、今日からエンジェル投資家','父が親戚の前で「創業時に一千万出した」と話している。母が当時の家計簿を開いた。費目は「教育費」だった。'];
  }
  if (father && ending.reason === 'ipo') {
    return ['一代で築いた会社','上場記念の創業者インタビューが経済誌に載った。父から「俺の1,000万円のくだりがないぞ」と電話が来た。'];
  }
  if (history.some(e => e.choiceId === 'TE001-C01')) {
    return ending.reason==='ipo'
      ? ['上場初日もバグ修正','上場の鐘を鳴らした直後、開発チームから連絡が来た。「社長、創業時に書いたこの部分、いつ直せますか？」']
      : ['売却後もバグ修正','買い手から最初の発注書が来た。創業時に自分で書いたプログラムを、自分で直す仕事だった。'];
  }
  return null;
}
