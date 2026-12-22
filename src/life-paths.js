// Drive 51 and 53. Keep the student's original choice and the wording they actually saw.
// ST002 has the same three effects in each setting: a contact, an interview, or a break.
const INVESTOR_MEETINGS = {
  savings: {
    title:'学祭のアプリに投資家が来た',
    description:'たこ焼きの列から投資家がひと言。\n「この整理券アプリ、君が作ったの？」',
    contact:'学祭でたこ焼きに並んでいた投資家',
    replies:{
      'ST002-C01':{label:'アプリを売り込む', headline:'名刺と整理券を交換',
        text:'「来週、続きを聞かせて」と名刺をもらった。こちらも一枚渡した。たこ焼きの整理券だ。'},
      'ST002-C02':{label:'就職先を紹介してもらう', headline:'たこ焼き待ちで一次面接',
        text:'「出資先の社長なら、すぐ後ろにいるよ」。列が進むたびに、面接も一歩ずつ進んだ。'},
      'ST002-C03':{label:'たこ焼きを焼きに戻る', headline:'「42番の方ー！」',
        text:'投資家が両手を挙げた。アプリを見たときより、いい顔だった。'},
    },
  },
  'family-home': {
    title:'父が勝手に名刺を配った',
    description:'就活イベントで投資家に名前を呼ばれた。父が配った名刺には「代表取締役」。会社はまだない。',
    contact:'学生時代に父が名刺を渡した投資家',
    replies:{
      'ST002-C01':{label:'社長の顔で事業を語る', headline:'設立前に名刺交換',
        text:'「会社を作ったら連絡して」と名刺をもらった。父が隣で設立日を決めていた。'},
      'ST002-C02':{label:'出資先の面接を頼む', headline:'社長、新卒枠に応募',
        text:'紹介された会社から面接の案内が届いた。「当日は社長ご本人がお越しください」'},
      'ST002-C03':{label:'父から名刺を取り上げる', headline:'名刺を没収',
        text:'残りの名刺を回収して、やっと一息。父は口頭で紹介を続けていた。'},
    },
  },
  'work-contact': {
    title:'就活仲間が投資家を紹介',
    description:'「登壇者の会社に出資した人、紹介しようか？」\n返事をする前に、背中を押された。',
    contact:'就活仲間が紹介してくれた投資家',
    replies:{
      'ST002-C01':{label:'投資家に試作品を見せる', headline:'次は二人で来て',
        text:'投資家が名刺を二枚くれた。背中を押しただけの友人が、共同創業者だと思われている。'},
      'ST002-C02':{label:'登壇者の会社に応募する', headline:'紹介から一次面接へ',
        text:'登壇した社長と面接が決まった。紹介してくれた友人が小声で「私も紹介して」。'},
      'ST002-C03':{label:'仲間と求人票を見比べる', headline:'二人とも見るのは初任給',
        text:'「圧倒的に成長できる会社だって」。二人で探した給与欄には「応相談」。'},
    },
  },
};
const CAMPUS = {
  ST005: {
    savings:['初日から開発責任者？','面接で「開発チームは何人ですか」と聞いた。社長がこちらを指した。'],
    'family-home':['面接前に、もう社員証','父の知人の会社へインターンの面接に来た。履歴書を出す前に、社員証を渡された。'],
    'work-contact':['バイト先の社長からスカウト','閉店後、社長から本社の長期インターンに誘われた。時給を聞いた。今の深夜シフトが勝った。'],
  },
  ST007: {
    savings:['研究室で試作品が大流行','教授「ここ、試験に出ますよ」\n誰も顔を上げない。'],
    'family-home':['父の紹介先から初めての注文','試作品を見せたら「お父さんに値段は聞いています」。こちらはまだ聞いていない。'],
    'work-contact':['大学のOGから初注文？','OG訪問で試作品を見せた先輩から「うちで使いたい。月いくら？」。手元のメモにある金額は先輩の初任給だけだ。'],
  },
};
const ALUMNI_PILOT = ['OB訪問が商談に','大学のOBに就職の相談をした。試作品を見せると「担当を呼ぶよ」。来たのは購買部長だった。'];
const INTERNSHIP_REPLIES = {
  savings: {
    'ST005-C01':{label:'採用も開発も引き受ける',headline:'初日から部長',text:'名刺には開発部長。部下の名前を聞いたら、求人サイトのパスワードが届いた。'},
    'ST005-C02':{label:'開発だけ引き受ける',headline:'開発部は私一人',text:'障害の連絡先には社長の番号を書いた。社長が初めてテストに参加した。'},
    'ST005-C03':{label:'辞退する',headline:'開発部、解散',text:'面接を辞退した。帰りの電車で求人を見たら「CTO急募」に変わっていた。'},
  },
  'family-home': {
    'ST005-C01':{label:'何でもやってみる',headline:'翌朝は鍵当番',text:'社員証でドアを開けた。社長が外で待っていた。もう一枚作ってほしい。'},
    'ST005-C02':{label:'担当と時間を決めて入る',headline:'定時に退館',text:'五時に上がる約束で入った。五時一分、社員証でドアが開かなくなった。'},
    'ST005-C03':{label:'社員証を返す',headline:'勤続十二分',text:'面接を辞退した。入社前に退館手続きをした。'},
  },
  'work-contact': {
    'ST005-C01':{label:'時給は下がっても本社へ',headline:'本社初日',text:'最初の仕事は求人広告の作成。深夜シフトの時給を見て、少し手が止まった。'},
    'ST005-C02':{label:'授業後だけ本社へ',headline:'本社勤務、週二日',text:'残りは店に出る。店長に「本社の人に時給の件、伝えといて」と頼まれた。'},
    'ST005-C03':{label:'深夜シフトを守る',headline:'本社を辞退',text:'本社で働くには、まずバイトを増やさないといけなかった。'},
  },
};

function campusScene(s, event) {
  if (event.event_id==='ST001') return {...event, replies:{
    'ST001-C01':{label:'大手・外資の選考を受ける',headline:'自己PR、残り400字',text:'応募フォームを開いた。自己PRの欄で、同級生の調達記事をもう一度開いた。'},
    'ST001-C02':{label:'スタートアップを受ける',headline:'いきなり最終面接',text:'面接官は社長。一次面接も兼ねている。社員はまだ社長しかいない。'},
    'ST001-C03':{label:'在学中に事業を試す',headline:'最初の営業先',text:'同じゼミの全員に困りごとを聞いた。一番多かったのは就活だった。'},
  }};
  if (event.event_id==='ST003' && s.flags.paid_pilot) return {...event, replies:{
    'ST003-C02':{label:'次の一件を一緒に取る',headline:'二人で営業へ',text:'名刺はCEOとCTO。営業はまだいない。株の話は次の受注までお預けだ。'},
    'ST003-C03':{label:'今の客は一人で担当する',headline:'持分はそのまま',text:'株を分けずに一人で続ける。請求書の催促も、私の担当になった。'},
  }};
  if (event.event_id==='ST002') return {...event, ...INVESTOR_MEETINGS[s.background]};
  if (event.event_id==='ST007' && s.flags.mentor_customer) {
    return {...event, replies:{
      'ST007-C01':{label:'月3万円で請求する',headline:'47枚目、送信',text:'月3万円で送った。先方は即決した。48枚目に、5万円と書いてみた。'},
      'ST007-C02':{label:'お試しは無料にする',headline:'請求額、ゼロ円',text:'47枚かけて無料にした。先方から「ゼロ円の見積書もお願いします」。'},
      'ST007-C03':{label:'他社にも予算を聞く',headline:'見積もり、もう一社分',text:'相場を聞いた相手も使いたいと言う。金額が空欄の請求書が二社分になった。'},
    }};
  }
  // A stable alternate scene, independent of the event/outcome RNG.
  const variant = event.event_id==='ST007' && s.background==='work-contact' && recoveryRoll(s,0,'alumni-pilot')<50
    ? ALUMNI_PILOT : CAMPUS[event.event_id]?.[s.background];
  if (!variant) return event;
  const scene = {...event, title:variant[0], description:variant[1]};
  if (event.event_id === 'ST005') scene.replies = INTERNSHIP_REPLIES[s.background];
  if (variant === CAMPUS.ST007.savings) {
    scene.replies = {
      'ST007-C01':{label:'有料版を出す',headline:'最初の課金は教授',text:'領収書の宛名は大学。「学生が何をしているのか研究する」そうだ。'},
      'ST007-C02':{label:'無料で改善を続ける',headline:'教授からの改善要望',text:'学生から要望が三十件。教授からは一件。「授業中だけ止めて」'},
      'ST007-C03':{label:'他の研究室にも広める',headline:'隣の教授から電話',text:'「そっちも誰も聞いてない？」'},
    };
  }
  return scene;
}

const SECOND_START = {
  id:'RE001', title:'もう一度、会社を作る？', art:'assets/events/FD001.png',
  text:'司法書士から連絡が来た。「二社目からは、前回の書類が使えます」',
  choices:[
    ['一人で出直す','今度の登記も同じ司法書士に頼んだ。社名より先に、毎月の出費を決めた。'],
    ['新しい相棒と組む','新しい相棒と株を半分ずつ持った。今回は別れ方から話し合った。'],
    ['ここで区切りをつける',''],
  ].map(([label,result],i)=>({label,result,id:'RE001-C0'+(i+1),action:i===2?'finish':'restart',
    personIncome:0,personExpense:0,customerBonus:0,capital:0,delta:i===2?0:4})),
};

function retryAvailable(s, reason, entry) {
  if (phase2AgeMonths(s) >= 30*12 || s.phase2.history.some(e=>e.eventId==='RE001')) return false;
  const displaced = reason==='departure' && (['rescue','rescueShrink'].includes(entry.hardThingEffect) ||
    entry.choiceId==='HT009-C02');
  return reason==='voluntary' || reason==='oust' || displaced;
}

function launchContext(s, base) {
  const co = s.company.cofounder === 'active';
  const fromWork = s.phase2.history.some(e=>e.formation);
  const launch = {...base};
  const context = [];
  if (!co && fromWork && !startupPromises(s).spinout) {
    if (s.phase2.firstEmployer==='大手・外資系企業') {
      context.push('前職の取引先から「独立したなら直接頼める？」。');
      launch.choices=launch.choices.map(c=>c.id==='FD003-C02'?{...c,companyRevenue:c.companyRevenue+8,
        result:c.result+' 前職の取引先とも月8万円で契約した。'}:c);
    } else if (s.phase2.firstEmployer==='スタートアップ') {
      context.push('前職の同僚が週末だけ開発を手伝ってくれる。');
      launch.choices=launch.choices.map(c=>({...c,companyExpense:Math.max(0,c.companyExpense-1)}));
    }
  }
  if (co) {
    context.push((fromWork && startupPromises(s).partner ? '前職の同僚' : '共同創業者')+'と株は半分ずつ。');
    if (s.background==='savings') {
      launch.title='二人で創業、営業はどっち？';
      launch.text='相棒も開発を希望した。商談の予定だけ、どちらのカレンダーにも入っていない。';
    }
  }
  const internship = s.history.find(e=>e.event==='ST005');
  if (s.flags.paid_pilot && !context.length) {
    context.push('学生時代の試験導入先から、法人名での請求を頼まれた。');
    launch.choices=launch.choices.map(c=>c.id==='FD003-C01'?{...c,customerAdvance:18,
      result:c.result+' 試験導入先からも18万円が入った。'}:c);
  } else if (internship?.outcome==='ST005-C01-O01' && !context.length) {
    context.push('インターン先の社長が最初の商談に付き合ってくれる。');
    launch.choices=launch.choices.map(c=>c.id==='FD003-C02'?{...c,companyRevenue:c.companyRevenue+5,
      result:c.result+' 元インターン先からも月5万円の依頼が来た。'}:c);
  }
  if (startupPromises(s).spinout) context.push('前職から保守の初回分が入った。');
  return {...launch,text:context.join('')+launch.text};
}

// Each opening has two viable bets. A bonus belongs either to the founder or to the company.
const LIFE_STORIES = Object.fromEntries([
  ...Object.entries(LATE_REWARDS),
  story('LY001','chance','campus','first-person/ST004', f=>f.pilot,
    '学生時代の試作品に買い手','学生時代の試験導入先から電話。「あの旧版だけ、うちに売ってくれませんか」。現行版の感想は聞けなかった。',
    ['旧版の権利を会社で売る',68,['旧版に千万円','会社に千万円が入った。いちばん高く売れた機能は「更新されないこと」だった。',10,{cash:1000}],
      ['旧版は現役だった','引き渡しの前に現行版が動かなくなった。共通の部品があった。',-5,{sales:.94}]],
    ['利用許諾だけ出す',79,['全支店で旧版採用','支店が増えるたびに利用料が入る。新機能の要望は今のところゼロ。',7,{sales:1.65}],
      ['まずは一店舗','利用料は一店舗分。サポートの電話は本部からも来る。',-3,{sales:1.08}]]),
  story('LY002','chance','campus','first-person/ST002',f=>f.tech,
    '大学の教授が海外で実演','大学時代の教授がうちの製品を海外の学会で紹介した。英語の問い合わせが一晩で百件。教授の返信は「任せた」。',
    ['英語版を自社で出す',57,['寝ている間に初の海外売上','朝起きると売上が倍になっていた。時差を味方につけた。問い合わせにも時差があった。',12,{sales:2}],
      ['無料版だけ世界進出','ダウンロード数は過去最高。請求が来たのはサーバー代だけだ。',-6,{cost:1.16}]],
    ['現地の代理店に任せる',80,['初の海外契約','翻訳も営業も現地任せで契約成立。社名の発音だけは訂正した。',8,{cash:450,sales:1.25}],
      ['来年の学会で再挑戦','代理店は見つからず、教授の次の出張だけが決まった。',-2]]),
  story('LY003','chance','campus','PL003',f=>f.family,
    '父の食事会に社長が三人','父が「小さい会だから」と呼んだ食事会。席順表に上場企業の社長が三人いる。',
    ['その場で協賛を募る',57,['三社連名で協賛決定','三社合わせて千二百万円。父の名刺に「渉外担当」が増えた。',9,{cash:1200}],
      ['断り方もそっくり','三人とも「お父さんによろしく」。父は隣にいる。',-5]],
    ['一社と共同企画を組む',77,['全国の店舗で採用','全国で実演が始まった。実家に帰るたび、父が新しいポスターを持ってくる。',8,{sales:1.6}],
      ['試験店舗は実家の隣','一店だけ試してくれた。父が毎日客数を送ってくる。',1,{sales:1.06}]]),
  story('LY004','chance','campus','PL003',f=>f.network,
    '部活の元主将が会社を売った','大学の部活で世話になった元主将から連絡。「会社を売った。何か手伝おうか？」。現役の頃は、練習相手を頼むと朝五時に来る人だった。',
    ['販売先を紹介してもらう',75,['紹介先は全国チェーン','一店舗ずつ紹介するのが面倒だったらしい。本部との契約が決まった。',10,{sales:1.7}],
      ['全員が元社長','紹介された三人も会社を売っていた。平日のゴルフに誘われた。',0]],
    ['新事業を一緒に試す',56,['開発費を全額前払い','試作品の開発に八百万円が入った。請求書を送るより先に入金された。',12,{cash:800}],
      ['趣味の相談だった','事業計画を聞いた。本人が欲しいだけだった。',-4]]),
  story('LY005','chance','job','first-person/ST005',f=>f.large,
    '前職の上司が面接に来た','大手時代に自分を評価していた上司が応募してきた。履歴書の「育成実績」に私がいる。',
    ['営業責任者として迎える',62,['上司が部下になった','前職の取引先と契約が決まった。報告メールはまだ「ご苦労さん」で終わる。',9,{staff:1,sales:1.65}],
      ['最終面接で辞退','年収を伝えた。初めて私の給与の低さを心配してくれた。',-5]],
    ['顧問をお願いする',77,['初仕事は前職との契約','五年かかると言われた稟議が通った。どの印鑑が要らないか全部知っていた。',7,{cash:650}],
      ['月一の面談が復活','近況報告の最後に、また目標設定シートが届いた。',-3]]),
  story('LY006','chance','job','SU008',f=>f.options,
    '前職が上場、あの株が売れる','給料の代わりに受け取った前職のストックオプション。売却制限が外れた。退職者のチャットが久しぶりに動いている。',
    ['すぐ売却を申し込む',79,['個人口座に二千万円','前職で一番稼いだ日は、退職後だった。',14,{bonus:2000}],
      ['売却前に急落','手続き中に決算が出た。手元には百万円が残った。',-3,{bonus:100}]],
    ['次の決算を待って売る',48,['給料十年分の入金','売却代金は三千万円。退職時の寄せ書きを額に入れた。',16,{bonus:3000}],
      ['公募価格を割った','行使価格を下回った。今も持っているのは記念の上場タオルだけ。',-6]]),
  story('LY007','chance','job','SU008',f=>f.startup,
    '前職の社長が仕事を持ってきた','昔の社長が製品を一つ畳むという。「顧客ごと引き継がない？」。退職時の引き継ぎ資料は私が書いた。',
    ['サービスごと引き取る',60,['古巣の顧客が移ってきた','契約数が倍に。最初の問い合わせは前職で自分が放置したものだった。',10,{sales:1.9}],
      ['引き継いだのはクレーム','更新前に大半が解約した。古いマニュアルに私の携帯番号があった。',-7,{cost:1.12}]],
    ['移行作業だけ受ける',80,['前職からの臨時ボーナス','移行費用六百万円が会社に入金された。在職中は通らなかった金額だ。',8,{cash:600}],
      ['見事な引き継ぎ資料','資料だけで移行できたらしい。丁寧な仕事が裏目に出た。',-2]]),
  story('LY008','chance','life','PL007',f=>f.delegated,
    '社員から一カ月の休暇命令','仕事を任せた社員が、私の予定表に一カ月の休みを入れた。「大丈夫です。社長の承認も外しました」',
    ['携帯を置いて旅に出る',70,['社長不在で最高売上','帰国したら過去最高の月商。次はいつ行くのか、全員が聞いてくる。',22,{sales:1.4}],
      ['旅先に届いた速達','押印が一件残っていた。ホテルのフロントで会社の実印を受け取った。',4]],
    ['週に一度だけ電話する',82,['週四日が自由になった','電話は初回の三分だけ。自分が埋めていた定例会議を全部消した。',15,{cost:.87}],
      ['一日に一週間分の会議','朝九時に始まった電話が、現地の夕飯時に終わった。',-4]]),
  story('LY009','chance','life','first-person/ST003',f=>f.friend,
    '起業を断った友人から大型発注','学生時代に一緒にやろうと誘われた友人が発注責任者になっていた。「今なら一緒にやれる？」',
    ['二人で新製品を企画する',57,['友人との初仕事','開発費千五百万円が振り込まれた。二人の企画書は大学の共有フォルダにまだあった。',14,{cash:1500}],
      ['二人とも社長気分','製品名が決まらないうちに先方の予算が消えた。',-6]],
    ['今の製品を提案する',81,['昔の友人が最大の顧客','全社で採用された。「友達価格で」と言われた。定価にした。',8,{sales:1.5}],
      ['友人枠はなかった','公平な審査で負けた。慰める会の予約だけは早かった。',-3]]),
  story('LY010','chance','life','PL007',f=>f.parent,
    '父が取締役を辞めたい','創業時に出資した父が退任を切り出した。「昔からやりたかったことがある」。旅行のパンフレットは二人分だ。',
    ['一緒に旅行する',75,['親子で初の長期休暇','旅先で父が初めて会社の話をしなかった。帰りの便で次の予約をした。',20],
      ['旅行中も取締役会','観光バスで原価の話が始まった。逃げ場がない。',-4]],
    ['父の送別会を開く',82,['父の最後の営業','招待客の紹介から契約が決まった。挨拶は三分、商談は二時間。',10,{cash:650}],
      ['二次会で復帰宣言','父が「まだやれる」と言い出した。母が先に帰った。',-4]]),
  story('LY011','chance','life','first-person/ST003',f=>f.partner,
    '共同創業者が半年休めと言う','創業直後に営業を巡って揉めた相棒から「今度は一人で任せてほしい」。机の上に休暇届がある。私の名前で。',
    ['半年の経営を任せる',69,['相棒が過去最高益を出した','復帰初日の議題は、私の次の休暇だった。',19,{sales:1.45}],
      ['休暇は一週間で終了','二人の署名が必要な契約が来た。昔、私が入れた条項だった。',-6]],
    ['交代で休む',81,['交代制の社長業','二人とも初めて夏休みが取れた。休みが重なった日に一番売れた。',14,{cost:.9}],
      ['交代できたのは出張だけ','同じ出張先で週末にすれ違った。',-3]]),
]);

function lifeStoryOutcome(s,event,choice,won = recoveryRoll(s,s.months,choice.id) < choice.chance) {
  const effect = (won ? choice.win : choice.loss)[3];
  return {...founderStoryOutcome(s,event,choice,won),personBonus:effect?.bonus ?? 0,
    grade:won?'breakthrough':'loss'};
}

function nextLifeStory(s,id) {
  const c=s.company, all=s.phase2.history, age=phase2AgeMonths(s)/12;
  if (!['CO001','GR001','GR002','GR003','GR004','LP001','LP002','LF002'].includes(id) ||
      !(c.monthlyRevenue>0) || c.ipoPrepared || c.exclusiveUntil>s.months || (phase2Runway(c)??Infinity)<4 ||
      age>=lifeEndAge(s)-1 || c.hasSuccessor) return null;
  // A rare stroke of luck can skip a life entirely. Never force a win.
  if (recoveryRoll(s,0,'fortune')>=73) return null;
  const played=all.filter(e=>LIFE_STORIES[e.eventId]);
  const later=age>=30;
  if (played.length>=2 || played.length && (!later || s.months-played[0].month<48)) return null;
  const current=phase2CompanyHistory(all);
  if (!current.some(e=>e.eventId==='FD003')) return null;
  const has=event=>current.some(e=>e.eventId===event);
  const fromWork=all.some(e=>e.eventId?.startsWith('WK') || /^(LG|SU)/.test(e.eventId));
  const facts={
    pilot:s.flags.paid_pilot && !later && !has('RE001'), tech:s.background==='savings' && !later,
    family:s.background==='family-home' && !later, network:s.background==='work-contact' && !later,
    large:fromWork && s.phase2.firstEmployer==='大手・外資系企業' && c.monthlyRevenue>=50,
    options:fromWork && age>=27 && all.some(e=>e.lifeSignal==='options') && !all.some(e=>e.eventId==='SU008'),
    startup:fromWork && s.phase2.firstEmployer==='スタートアップ',
    friend:later && s.history.some(e=>e.outcome==='ST003-C03-O01'),
    delegated:later && phase2Employees(c)>=2 && current.some(e=>e.lifeSignal==='delegated' || e.choiceId==='OR001-C01'),
    parent:later && current.some(e=>e.company?.round==='family'),
    partner:later && c.cofounder==='active' && has('CB001'),
  };
  const pool=Object.values(LIFE_STORIES).filter(e=>!LATE_REWARDS[e.id] && e.eligible(facts) && !played.some(p=>p.eventId===e.id));
  if (!pool.length) return null;
  const priority=pool.filter(e=>e.id==='LY006' || e.topic===(later?'life':'job') || e.id==='LY001');
  const choices=priority.length?priority:pool;
  const chance=later ? 70 : fromWork ? 42 : 19;
  if (recoveryRoll(s,s.months,'life-story')>=chance) return null;
  const event=choices[Math.floor(recoveryRoll(s,0,'which-life')*choices.length/100)];
  return event.choices.every(ch=>!phase2Statement(s,lifeStoryOutcome(s,event,ch)).reason) ? event : null;
}

// A familiar problem, but a different person to call depending on the first contract.
const WEEKEND_CALL = {
  savings:[
    ['自作の簡易版を売った頃から、休日の連絡先は私の携帯だ。','問い合わせの返答を自動化する',
      '週末の問い合わせが半減。自動返信へのお礼にも自動で返事をしていた。','「担当者に代わって」を検知するたびに私の携帯が鳴る。',.91],
    ['代理店が配った名刺に、私の携帯番号と「年中無休」の四文字がある。','代理店に休日当番を頼む',
      '担当者が決まった。代理店のサイトから「年中無休」が消えた。','代理店の留守電を聞いた。「お急ぎの方は開発元へ」。',1.04],
  ],
  'family-home':[
    ['出資してくれた父が、休日の問い合わせまで受けている。朝六時に父から折り返しの催促が来る。','父に受付時間を交渉してもらう',
      '土日は休みになった。先方も父から朝六時に電話が来ていた。','父が日曜の朝食会を始めた。先方と私が毎週呼ばれる。',1],
    ['父に紹介を頼んだ日から、取引先は私が出ないと実家に電話する。','家族への連絡を契約で断る',
      '実家の電話が静かになった。母が解約したがっている。','先方から実家に電話。「ご迷惑をおかけしてすみません」。',1],
  ],
  'work-contact':[
    ['創業時に取引先を紹介してくれたサークル仲間から、毎週日曜に電話。「先方が急ぎだって」。','紹介者を通さず直接話す',
      '先方は月曜でいいと言った。日曜に暇だったのは友人だ。','連絡先を交換した。休日にかかってくる電話が二本になった。',1],
    ['創業時に紹介料を払ったサークル仲間からまた電話。今度は休日に電話を取る会社を紹介できるらしい。','休日の受付を外注する',
      '電話が鳴らない朝。友人から二通目の紹介料の請求書が届いた。','外注先の緊急連絡先に私の番号が登録された。',1.05],
  ],
};
const WEEKEND_TITLES = {
  savings:['休日もサポートは私一人','代理店が勝手に年中無休に'],
  'family-home':['日曜の朝六時に父から催促','取引先が実家に電話'],
  'work-contact':['日曜に急かすのは紹介者','友人から二度目の紹介料？'],
};
function weekendCall(s,event) {
  const first=phase2CompanyHistory(s.phase2.history).find(e=>e.eventId==='FD003' && e.origin);
  const index=['FD003-C01','FD003-C02'].indexOf(first?.choiceId);
  if (index<0 || phase2AgeMonths(s)<27*12 || !s.company?.monthlyRevenue ||
    s.phase2.history.some(e=>e.eventId==='LY010' || e.eventId==='NW003')) return event;
  const [text,label,win,loss,cost]=WEEKEND_CALL[first.origin][index];
  return {...event,title:WEEKEND_TITLES[first.origin][index],text,choices:[event.choices[0],{...event.choices[1],label,weekend:{win,loss,cost}}]};
}
