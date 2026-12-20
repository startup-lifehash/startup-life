// Synced from the project Drive sheet “16. Phase 3 上場・生活と10年の振り返り”.
const LISTING_DATA = {
  "settings": {
    "horizonMonths": 120,
    "ipoRaise": 50000,
    "ipoPreMoney": 200000,
    "ipoCashFloor": 1200,
    "auditFees": { "series-a": 600, "series-b": 1500, "series-c": 3000 },
    "fundTermMonths": 96,
    "employeeLifeMonths": 24
  },
  "events": {
    "IP001": {
      "title": "監査の棚が足りない",
      "text": "上場準備のため監査担当から議事録を求められた。「最新」という名前のファイルが九つ。数字が全部一致するものは、まだ見つかっていない。",
      "choices": [
        {
          "id": "IP001-C01",
          "label": "監査と内部管理の体制を整える",
          "result": "監査費用を振り込んだ。「最新」は一つに減った。請求書は「着手金」と書いてある。",
          "action": "prepare_ipo",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "IP001-C02",
          "label": "上場準備を後回しにし、経営を続ける",
          "result": "今期は監査の体制づくりを見送った。株主には必要な期間を伝え、顧客対応を優先した。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "delta": 5,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "IP002": {
      "title": "上場の最終判断",
      "text": "監査の準備は終わった。上場すれば新株で資金が入る。公開後は四半期ごとに、社内の見通しを社外の投資家にも説明する。",
      "choices": [
        {
          "id": "IP002-C01",
          "label": "新株を発行して上場する",
          "result": "新株を発行し、法人に資金が入った。鐘を鳴らしたその日に、最初の決算説明会が予定表に入った。",
          "action": "list_ipo",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "IP002-C02",
          "label": "上場を見送り、非公開のまま経営する",
          "result": "上場手続きを止めた。監査用の管理表は残すと伝えたら、社員からは会議も残るのかと聞かれた。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "IP003": {
      "title": "最初の決算説明会",
      "text": "投資家から次の四半期の売上を聞かれた。新機能の完成予定は、その次の四半期。受注を追加するか、今の開発計画を守るか。",
      "choices": [
        {
          "id": "IP003-C01",
          "label": "短期の売上目標を優先する",
          "result": "短期の受注を足して売上は伸びた。社内では見通しの更新と説明会の準備が、開発より先に入るようになった。",
          "action": "expand",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 550,
          "fundedExpense": 488,
          "delta": -7,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "IP003-C02",
          "label": "長期の開発計画を株主に説明する",
          "result": "開発日程を示し、短期の売上見込みは控えめに伝えた。質問は増えたが、開発日程は動かさずに済んだ。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 485,
          "fundedExpense": 389,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LF001": {
      "title": "納期と食事の予約が重なった",
      "text": "納期が前倒しになり、前から入れていた食事の予約と重なった。上司は「少し調整できる？」と言う。どちらの予定を動かすかは言っていない。",
      "choices": [
        {
          "id": "LF001-C01",
          "label": "納期を優先し、食事を延期する",
          "result": "納品は間に合った。日時を決め直そうとしたが、相手の予定にはもう空きがなかった。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LF001-C02",
          "label": "同僚に作業を頼み、予約どおり会う",
          "result": "担当を分けて納品した。予約時刻にも間に合い、食事中に作業の通知を確認せずに済んだ。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LF001-C03",
          "label": "急な依頼の受け方を見直す",
          "result": "前倒しを受ける条件をチームで決めた。翌週は急ぎの予定で埋まる人が減った。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LF002": {
      "title": "休日も電話が鳴る",
      "text": "朝食の途中で取引先から電話が来た。昨日も同じ件で折り返した。そのおかげで、先方の手順書には休日もこの番号にかけると書かれている。",
      "choices": [
        {
          "id": "LF002-C01",
          "label": "自分が対応して、取引を守る",
          "result": "問い合わせに対応し、取引は続いた。休日の作業をまとめたら、平日と同じくらいの記録が残った。",
          "action": "keep",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 39,
          "companyExpense": 21,
          "fundedRevenue": 470,
          "fundedExpense": 370,
          "delta": -7,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LF002-C02",
          "label": "緊急時だけ対応するルールを決める",
          "result": "当日対応は障害などに限ると連絡した。翌週末から、緊急欄に該当しない相談は月曜に回った。",
          "action": "keep",
          "personIncome": 15,
          "personExpense": 0,
          "companyRevenue": 32,
          "companyExpense": 16,
          "fundedRevenue": 407,
          "fundedExpense": 294,
          "delta": 9,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    }
  }
};

// A secondary sale pays shareholders. Neither buyer adds operating cash.
const FUND_EXIT = {
  EX003: {
    title: '「長期で応援します」の満期',
    text: 'シリーズBの投資家から電話。「御社の成長はこれからです。うちのファンドは今期までです」。買収の条件が届いた。',
    art: 'assets/events/EX001.png',
    choices: [
      { id:'EX003-C01', action:'sell', label:'競合に売って、サービスを統合する', delta:-6,
        result:'競合の傘下に入った。最初の共同作業は、お互いの比較広告を消すことだった。' },
      { id:'EX003-C02', action:'sell', label:'売値を下げて、サービスの存続を条件にする', delta:8,
        result:'サービス名を残す条件で契約した。買い手のサイトに「自社開発」と載った。' },
      { id:'EX003-C03', action:'prepare_ipo', label:'買収に即答せず、上場審査に進む',
        result:'監査を発注した。買い手からは「審査が長引くほど、お値段のご相談がしやすくなります」。' },
      { id:'EX003-C04', action:'close', label:'売却を断り、残金で会社を清算する', result:'営業を停止した。' },
    ],
  },
  EX004: {
    title:'鐘を鳴らすか、振り込んでもらうか',
    text:'監査を通過した。上場すれば会社に資金が入る。株を売れば、振込先は株主だ。買収提案の回答期限は今日。',
    art:'assets/events/IP002.png',
    choices:[
      { id:'EX004-C01', action:'list_ipo', label:'新株を発行して上場する', result:'公募の入金を確認した。投資家からはもう、いつ株を売れるか聞かれた。' },
      { id:'EX004-C02', action:'sell', label:'上場を取りやめ、競合に全株を売る', result:'上場記念のノベルティだけが届いた。買い手のロゴを上から貼ることになった。' },
    ],
  },
};
