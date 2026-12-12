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
      "text": "上場準備を始めるなら、事業の数字を誰が見ても説明できるようにする必要がある。試しに過去の議事録を探すと、最新という名前のファイルが九つ見つかった。",
      "choices": [
        {
          "id": "IP001-C01",
          "label": "監査と内部管理の体制を整える",
          "result": "帳簿と意思決定の記録を揃えた。最新という名前の書類は一つに減り、誰に聞いても同じ数字が返るようになった。",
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
          "label": "上場準備は始めず、今の経営を続ける",
          "result": "株主には、投資の予定と必要な期間を説明した。表に出す数字を揃える代わりに、いま抱えている顧客の課題から手を付けた。",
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
      "title": "鐘を鳴らす前に",
      "text": "監査と社内体制の準備は進んだ。上場すれば新しい資金が入る。次からは、社内用の見通しを社外にも自分の言葉で説明することになる。",
      "choices": [
        {
          "id": "IP002-C01",
          "label": "新株を発行して上場する",
          "result": "会社に新しい資金が入った。鐘が鳴ったあと、次に開いたのは決算説明会までの日数を知らせる予定表だった。",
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
          "result": "準備してきた仕組みは残し、上場の手続きを見送った。社員に説明すると、最初の質問は会議の回数が戻るかどうかだった。",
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
      "text": "上場後、初めて投資家に説明する日が来た。開発には時間がかかるが、質問は次の四半期に集中している。どの約束なら守り続けられる？",
      "choices": [
        {
          "id": "IP003-C01",
          "label": "短期の売上目標を優先する",
          "result": "追加案件を取り、売上は伸びた。説明資料の見通しを更新する仕事も伸び、引き継ぐ相手を探す時間がなくなった。",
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
          "result": "増収の見通しを控えめに示した。質問は増えたが、約束した開発の時間をチームに残せた。",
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
      "title": "その日は予定がある",
      "text": "納期が前倒しになった日と、ずっと会えていなかった人との約束が重なった。予定表にはどちらも入っているのに、片方だけが何度でも動かせる色で表示されている。",
      "choices": [
        {
          "id": "LF001-C01",
          "label": "仕事を引き受け、約束を延期する",
          "result": "仕事には間に合った。新しい日を決めようと連絡すると、相手も次は都合が合わなかった。",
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
          "label": "引き継ぎを頼んで、約束した日に会う",
          "result": "同僚と仕事を分けた。待ち合わせに着いてからは、机に戻れば答えられる質問のことを思い出さずに済んだ。",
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
          "label": "担当範囲を見直し、時間を取り戻す",
          "result": "急な納期を毎回受ける運用を見直した。予定が減ったのは自分だけではなく、翌週のチーム全体のカレンダーだった。",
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
      "text": "久しぶりに仕事から離れた朝、取引先から連絡が入った。折り返せば安心してもらえる。折り返すたびに、次も自分が出る前提ができていく。",
      "choices": [
        {
          "id": "LF002-C01",
          "label": "自分が対応して、取引を守る",
          "result": "返事をしたおかげで進んだ仕事はあった。夕方には、一日休んだはずの予定表が仕事の記録で埋まっていた。",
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
          "label": "急ぎの基準を決めて、休日を取り戻す",
          "result": "当日対応が必要な連絡の条件を決めた。最初の休日は何度か画面を見たが、次の週には途中まで忘れていた。",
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
