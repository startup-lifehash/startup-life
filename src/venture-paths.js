// Drive 54. Each opening replaces one GR001 turn. The core product already
// has paying regulars. What we draw here is the next opportunity, not its result.
const BUSINESS_PATHS = Object.fromEntries([
  story('BR001','chance','product','first-person/ST004', f=>!f.exclusive,
    '寝ている間に売れていた','常連向けに作った申込ページから、知らない会社が購入した。営業担当の私は熟睡していた。',
    ['申込から納品まで自動にする',69,
      ['朝起きると入金がある','説明会を一度も開かずに売れた。今朝はコーヒーをいれている間にもう一件。',9],
      ['注文だけ自動になった','最後に私が納品ボタンを押す。深夜の注文が多いことを身をもって知った。',-4]],
    ['使い方を有料講座にする',61,
      ['講座が満席、追加公演へ','受講者が同僚を連れて戻ってきた。来月の土曜も満席だ。',6],
      ['受講者は常連一人','予定どおり二時間しゃべった。最後の質問は「これ、録画でよくない？」。',-3]]),
  story('BR002','chance','people','first-person/ST003', f=>f.canHire,
    '友人が履歴書を持ってきた','毎月の注文で手が回らないとこぼした翌日、友人が履歴書を持ってきた。志望動機は「見てられない」。',
    ['社員として迎える',66,
      ['友人のほうが商売上手','初出勤で仕事を二件取ってきた。私の机に「開発に専念してください」とメモがある。',9],
      ['初仕事は給与の相談','採用した友人が給料日前に聞いてきた。「で、お前の分は足りてるの？」',-5]],
    ['二人で新商品を作る',54,
      ['試作品が即完売','友人のアイデアを形にして、売上を山分けした。二人で初めて、お金の話で盛り上がった。',11],
      ['売れたのは一個','購入者の名前に見覚えがある。友人が「母には言うなって頼んだのに」。',-3]]),
  story('BR003','chance','time','PL010', f=>!f.funded,
    '金曜を休みにしてみる？','毎月の仕事が木曜で片づくようになった。昔ほしかった週休三日、自分で決められる。',
    ['金曜を定休日にする',75,
      ['平日の遊び方を覚えた','金曜の昼、行列で諦めていた店に入れた。来週の予約も取った。',13],
      ['金曜は休み、木曜は徹夜','金曜の昼に目が覚めた。休日はあと半日。',-3]],
    ['金曜だけ新作を開発する',52,
      ['金曜の新作が本業を抜いた','趣味で作った機能に注文が殺到。来週から月曜も趣味の時間になった。',10],
      ['自分だけ毎日使っている','利用者一名。使い心地を聞いたら、改善点が百個出た。',-2]]),
]);

// Standard monthly sales and expenses (万円). The funded tier uses the
// existing scale and payroll rules. Only the hiring decision adds a salary.
const PATH_BUDGETS = {
  'BR001-C01':[21,4,195,130], 'BR001-C02':[28,8,230,155],
  'BR002-C01':[53,8,360,234], 'BR002-C02':[37,13,340,260],
  'BR003-C01':[16,3], 'BR003-C02':[25,8],
};

function pathChoice(s,choice,won=recoveryRoll(s,s.months,choice.id)<choice.chance) {
  const [headline,result,delta]=won?choice.win:choice.loss;
  const [sales,cost,fundedSales=sales,fundedCost=cost]=PATH_BUDGETS[choice.id];
  const funded=s.company.seedFunded;
  return {...choice, action:'confirm_retention', headline,result,delta,
    grade:won?'win':'loss',outcome:won?'win':'loss',
    companyRevenue:(funded?fundedSales:sales)*(won?1.25:.62),
    companyExpense:funded?fundedCost:cost, referrals:choice.id==='BR002-C01'?1:0,
    capital:0,customerBonus:0,personIncome:0,personExpense:0};
}

function firstBusinessPath(s) {
  const c=s.company, all=s.phase2.history, history=phase2CompanyHistory(all);
  const first=history.find(e=>e.eventId==='FD003');
  if (!first) return null;
  // Leave the parent's promised introduction intact. After a pivot
  // or restart prefer an opening the player hasn't seen in this run.
  const renewed=all.some(e=>e.eventId==='GR001');
  if (!renewed && (history.some(e=>e.eventId==='CB005' && e.eventOutcome==='win') ||
      recoveryRoll(s,c.foundedAt,'regulars')<23)) return null;
  const facts={exclusive:c.exclusiveUntil>s.months, funded:c.seedFunded,
    canHire:c.growthScale || phase2Employees(c)<15};
  const weight={BR001:1,BR002:1,BR003:1};
  if (first.origin==='savings' || s.flags.paid_pilot) weight.BR001++;
  if (first.origin==='work-contact' || c.cofounder==='active') weight.BR002++;
  if (first.choiceId==='FD003-C02' && !c.seedFunded) weight.BR003++;
  const pool=Object.values(BUSINESS_PATHS).filter(e=>e.eligible(facts) && !all.some(p=>p.eventId===e.id)
    && e.choices.every(ch=>[true,false].every(won=>!phase2Statement(s,pathChoice(s,ch,won)).reason)));
  if (!pool.length) return null;
  let draw=recoveryRoll(s,c.foundedAt,'path')*pool.reduce((n,e)=>n+weight[e.id],0)/100;
  return pool.find(e=>(draw-=weight[e.id])<0) ?? pool.at(-1);
}

// These rewards take the place of an ordinary operating decision. Their
// prerequisites are local to the current venture, even after a second start.
const LATE_REWARDS = Object.fromEntries([
  story('LY012','chance','reward','first-person/ST004',f=>f.product,
    '自作の製品が教科書に載る','大学の先生から掲載許可のお願いが来た。授業で寝ていた私の製品が、来年から必修になる。',
    ['教材版を会社で作る',70,
      ['全国の大学で採用','教材の代金が会社に入った。大学時代の学費を、まとめて取り返した気分だ。',12,{cash:1800}],
      ['まずは一クラス','全員が毎日使ってくれる。試験が終わる金曜まで。',2,{cash:30}]],
    ['自分で入門書を書く',64,
      ['印税で親を旅行へ','印税が個人口座に入った。旅行券を親に贈ったら、近所での私の職業が作家になった。',15,{bonus:300}],
      ['実家でベストセラー','最寄りの書店で売り切れ。実家に帰ったら、玄関に段ボールが積んであった。',3,{bonus:5}]]),
  story('LY013','chance','reward','PL003',f=>f.team,
    '社員が作った新作が大ヒット','私が会議で却下した企画が、社内コンテストで復活。発売初日に今月の目標を超えた。',
    ['利益をみんなで分ける',82,
      ['全員に臨時ボーナス','賞与を振り込んだ。社内チャットに、買った車と指輪と猫の写真が並んだ。',16,{sales:1.22}],
      ['打ち上げは貸し切り','広告費を引くと賞与までは出せなかった。今夜の店は会社で貸し切った。',3]],
    ['発案者に新事業を任せる',61,
      ['新事業が本業を抜いた','売上が倍になった。発案者の机には、私が書いた「売れない理由」が飾ってある。',11,{sales:2}],
      ['新事業の最初の部下は私','人手が足りない。発案者から私に、月曜までの宿題が来た。',-2,{sales:1.08}]]),
  story('LY014','chance','reward','PL007',f=>f.time,
    'ついに一カ月休める','来月の予定表が真っ白だ。休んでいる間の売上も確保できた。パスポートの期限を確認した。',
    ['仕事用の携帯を置いて旅に出る',78,
      ['一カ月、仕事の電話ゼロ','海辺で来年の宿も予約した。帰りの飛行機で、月末の入金通知をまとめて読んだ。',17],
      ['旅先で買ったのは充電器','三日目に緊急連絡。ホテルのフロントで静かな会議室を借りた。',1]],
    ['休みを毎週に分ける',70,
      ['週休三日で利益が増えた','仕事を一日減らしても利益は増えた。取引先がいちばん聞きたがるのは、そのやり方だ。',14,{cost:.82,sales:1.25}],
      ['休みは水曜、会議は火曜深夜','水曜は確かに休める。火曜の議事録の日付が水曜になっている。',2]]),
  story('LY015','chance','reward','first-person/ST002',f=>f.retry,
    '一社目の話に講演依頼','二社目の経営が落ち着いた頃、起業イベントから登壇依頼。「一社目を離れた日の話をぜひ」。',
    ['当時の通帳を見せる',73,
      ['あの通帳が人を救った','講演後「明日、銀行に相談します」と列ができた。今度は私が相談に乗る側だ。',12,{bonus:30}],
      ['残高より気になる一行','会場の質問は一つ。「最後の夜、焼肉に行ったんですか？」',3]],
    ['二社目の仲間を募集する',62,
      ['客席にいた次の右腕','講演を聞いた人が入社。苦しかった頃の話を全部聞いた上で、来てくれた。',14,{staff:1,sales:1.48}],
      ['応募者は全員、現役社長','採用はゼロ。代わりに、夜中でも相談できる友人が三人できた。',4]]),
]);

function lateReward(s,slot) {
  const c=s.company, all=s.phase2.history, age=phase2AgeMonths(s)/12;
  if (!c?.retentionConfirmed || age<33 || c.listed || c.ipoPrepared || c.hasSuccessor || c.exclusiveUntil>s.months ||
      s.months>=fundDeadline(s) || !(c.monthlyRevenue>0) || (phase2Runway(c)??Infinity)<6 ||
      all.some(e=>LATE_REWARDS[e.eventId]) || recoveryRoll(s,s.months,'reward')>=(age>=37?82:47)) return null;
  const history=phase2CompanyHistory(all);
  const chose=(...ids)=>history.some(e=>ids.includes(e.choiceId));
  const staff=phase2Employees(c);
  const facts={
    product:chose('BR001-C01','BR001-C02','BR003-C02','GR001-C02') && !history.some(e=>e.choiceId==='LY001-C01' && e.eventOutcome==='win'),
    team:staff>=2 && (chose('BR002-C01','CO003-C01','GR002-C01') || staff>=5),
    time:phase2OperatingBalance(c)>0 && chose('BR003-C01','BR001-C01','GR002-C02','LF002-C02','OR001-C01'),
    retry:history.some(e=>e.eventId==='RE001') && (c.growthScale || staff<15),
  };
  const pool=Object.values(LATE_REWARDS).filter(e=>e.eligible(facts));
  if (!pool.length) return null;
  const offset=Math.floor(recoveryRoll(s,c.foundedAt,'which-reward')*pool.length/100);
  for (const event of [...pool.slice(offset),...pool.slice(0,offset)]) {
    const choices=event.choices.map(ch=>({...ch,storySlot:slot}));
    if (choices.every(ch=>[true,false].every(won=>!phase2Statement(s,lifeStoryOutcome(s,event,ch,won)).reason)))
      return {...event,choices};
  }
  return null;
}

// Keep the financial choices of GR002, but tie the next hiring decision
// to the bet the founder actually took. A pivot retires the old story.
const PATH_FOLLOWUPS = {
  'BR001-C01':['自動販売の裏で電話が鳴る','申込は自動になった。電話の第一声はみんな同じ。「人と話せますか？」'],
  'BR001-C02':['次の講師は誰にする？','講座の録画を見た人から、別の街でも開いてほしいと連絡が来た。講師は今のところ私だけだ。'],
  'BR002-C01':['新人研修、誰がやる？','友人を採用したときは話が早かった。今度の応募者からは、入社後の研修について質問が来た。'],
  'BR002-C02':['友人との新作、次も作る？','友人から新作のラフが十枚届いた。今の仕事を続けながら作れるのは一つだ。'],
  'BR003-C01':['金曜に限って商談の誘い','定休日の金曜に限って商談が入る。木曜を提案したら「うちは木曜が休みです」。'],
  'BR003-C02':['金曜の開発を続ける？','新作を作る金曜に、本業の仕事が入ってきた。カレンダーの「趣味」を「研究開発」に書き換えた。'],
};

// Indexed by the original decision and the financial choice IDs, never by display order.
const PATH_REPLIES = {
  'BR001-C01': {
    'GR002-C01':['電話担当を雇う','自動販売部、初採用','電話に人が出るようになった。最初の質問は「社長います？」'],
    'GR002-C02':['電話の受付時間を絞る','午後だけ有人営業','午前中の留守電を聞いた。「午後は何時からですか？」'],
    'GR002-C03':['個別対応を有料で請ける','人間は別料金','一番売れた追加機能は、私と三十分話せる権利だった。'],
  },
  'BR001-C02': {
    'GR002-C01':['講師を募集する','新講師、初回から満席','私の担当は、受付。受講者に「先生はまだですか」と聞かれた。'],
    'GR002-C02':['自分の講座だけ残す','次の空きは半年後','急に人気講師になった。開講日は月に一日だ。'],
    'GR002-C03':['企業研修を請ける','講師の仕事は今回限り','人事担当が熱心にメモを取っていた。「次回から私が教えます」'],
  },
  'BR002-C01': {
    'GR002-C01':['研修込みで採用する','研修資料、完成','一行目は「まず私に聞く」。二行目は私の電話番号。'],
    'GR002-C02':['今の人数で回す','まずは社内研修','友人に仕事を教えてもらった。私の知らない手順が三つあった。'],
    'GR002-C03':['採用を待って受託する','研修は来月から','受託の納期が先に決まった。研修資料には来月の日付だけ入れた。'],
  },
  'BR002-C02': {
    'GR002-C01':['制作仲間を募る','企画会議に新メンバー','手を増やしたかった。新しい人もラフを十枚持ってきた。'],
    'GR002-C02':['二人で一案に絞る','十案から一つに決定','友人がその色違いを十個送ってきた。'],
    'GR002-C03':['先に受託で稼ぐ','新作の資金集め','受託先にラフを一枚見せた。「残り九枚も見たいです」'],
  },
  'BR003-C01': {
    'GR002-C01':['金曜の担当を雇う','金曜担当、初出勤','引き継ぎのため私も出勤した。次の引き継ぎも金曜だ。'],
    'GR002-C02':['金曜は休みを通す','金曜を守った','先方から月曜でどうかと来た。最初から空いていた。'],
    'GR002-C03':['金曜だけ受託する','定休日に初受注','金曜は休みのままにした。受託用の名刺をもう一枚作った。'],
  },
  'BR003-C02': {
    'GR002-C01':['本業の担当を雇う','金曜の開発を確保','新しい担当から金曜に会議の招待が来た。議題は「開発時間の確保」。'],
    'GR002-C02':['金曜は開発に残す','金曜の予定は死守','商談を木曜に移した。日付が変わる前に終わった。二分前に。'],
    'GR002-C03':['金曜も受託する','研究開発、延期','カレンダーの「研究開発」を「先方訪問」に直した。'],
  },
};

function pathFollowup(history,choices) {
  const last=history.findLast(e=>BUSINESS_PATHS[e.eventId] || e.eventId==='GR001' || e.resolvedAction==='pivot');
  const text=PATH_FOLLOWUPS[last?.choiceId];
  if (!text) return null;
  return {title:text[0],text:text[1],contextualChoices:true,choices:choices.map(c=>{
    const [label,headline,result] = PATH_REPLIES[last.choiceId][c.id];
    return {...c,label,headline,result};
  })};
}

const REWARD_ENDINGS = {
  'LY012-C01':['卒業してから必修科目','作った製品が大学の授業で使われている。講義に呼ばれた私に、最前列の学生が聞いた。「ここ、試験に出ますか？」','first-person/ST002'],
  'LY012-C02':['旅先でもうちの子自慢','私の書いた本の印税で、親に旅行を贈った。旅先の本屋で店員さんに「これ、うちの子が書いたんです」と言ったらしい。','PL007'],
  'LY013-C01':['給料日が楽しみな社長','臨時ボーナスを出した夜、社員たちが夕飯に誘ってくれた。会計で全員が財布を出した。「今日は社長も割り勘ですよ」','PL003'],
  'LY013-C02':['私が却下した看板商品','社員に任せた新事業が会社の柱になった。今も新人研修の最初に、私が却下した企画書を見せている。','PS017'],
  'LY014-C01':['旅の合間に社長業','仕事用の携帯を置いて一カ月旅をした。来年の予定表にも、真っ先に休みを入れた。行き先はまだ決めていない。','PL007'],
  'LY014-C02':['週休三日の会社説明会','週に三日休める会社を作った。見学の希望者が後を絶たない。来るのは転職希望者より、よその社長のほうが多い。','LC106'],
  'LY015-C01':['二社目の私に届いた手紙','一社目の通帳を見せた講演から、一通の手紙が届いた。「あの日、銀行に行きました。うちもまだ続いてます」','first-person/ST002'],
  'LY015-C02':['やり直した先にいた右腕','一社目の話を聞いて入社した仲間と、二社目の次の作戦を練っている。今度は残高が減る前に相談できる。','first-person/ST003'],
};

function rewardEnding(s,venture) {
  if (s.stats.happiness<65) return null;
  const paidOff=venture.findLast(e=>e.eventOutcome==='win' && REWARD_ENDINGS[e.choiceId]);
  if (paidOff && (paidOff.choiceId!=='LY015-C02' || phase2Employees(s.company)>0)) {
    return REWARD_ENDINGS[paidOff.choiceId].slice(0,2);
  }
  if (venture.some(e=>e.choiceId==='FS025-C02' && e.eventOutcome==='win')) {
    return ['土曜の電話は釣りの誘い','以前は土曜の朝にも社員に仕事の電話をしていた。今朝は向こうから。「社長、船が出ますよ！」'];
  }
  return null;
}
