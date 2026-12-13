// Synced from the project Drive sheet “16. Phase 3 上場・生活と10年の振り返り”.
const LISTING_DATA = {
  "settings": {
    "horizonMonths": 120,
    "ipoRaise": 50000,
    "ipoPreMoney": 200000,
    "ipoCashFloor": 1200,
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
          "result": "決裁と帳簿が一つの記録で追えるようになった。「最新」は一つに減り、ほかの八つには更新日が付いた。",
          "action": "prepare_ipo",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 455,
          "fundedExpense": 386,
          "stat": "skill.management",
          "delta": 6,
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
          "fundedRevenue": 430,
          "fundedExpense": 320,
          "stat": "happiness",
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
          "fundedRevenue": 455,
          "fundedExpense": 386,
          "stat": "reputation",
          "delta": 10,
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
          "fundedRevenue": 435,
          "fundedExpense": 327,
          "stat": "free_time",
          "delta": 6,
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
          "stat": "health",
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
          "stat": "free_time",
          "delta": 7,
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
          "stat": "relationships",
          "delta": -6,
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
          "stat": "relationships",
          "delta": 8,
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
          "stat": "free_time",
          "delta": 8,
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
          "stat": "health",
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
          "stat": "health",
          "delta": 9,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    }
  }
};
