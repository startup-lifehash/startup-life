// Synced from the project Drive sheet “15. Phase 3 組織・売却とその後の進路”.
const OUTCOME_DATA = {
  "settings": {
    "horizonMonths": 72,
    "outcomesStepMonths": 12,
    "stableEquityValue": 30000,
    "seriesAEquityValue": 80000,
    "promotionPay": 4,
    "advisorMonthlyPay": 12,
    "hiredCeoSalary": 75,
    "advisorStepMonths": 24
  },
  "events": {
    "OR001": {
      "title": "会議で会議を減らす",
      "text": "採用が進んだ。社内には意思決定を早めるための会議が四つあり、その四つを統合する会議が新設された。どこまで自分が決め続ける？",
      "choices": [
        {
          "id": "OR001-C01",
          "label": "判断を現場のチームに任せる",
          "result": "小さな案件を各チームで決められるようになった。予定表に、用途が決まっていない30分が戻ってきた。",
          "action": "keep",
          "personIncome": 12,
          "personExpense": 0,
          "companyRevenue": 28,
          "companyExpense": 17,
          "fundedRevenue": 435,
          "fundedExpense": 320,
          "stat": "free_time",
          "delta": 7,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "OR001-C02",
          "label": "自分が決裁し、拡大を急ぐ",
          "result": "大きな案件を取れた。社内の承認フローの最後に自分を置いた結果、顧客より先に社員が自分の空き時間を探し始めた。",
          "action": "expand",
          "personIncome": 8,
          "personExpense": 0,
          "companyRevenue": 43,
          "companyExpense": 33,
          "fundedRevenue": 510,
          "fundedExpense": 465,
          "stat": "health",
          "delta": -8,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "OR001-C03",
          "label": "採用を止めて、事業を絞る",
          "result": "新しい分野への進出を止めた。人数に合う案件に絞った結果、増員のために増やした会議が減った。",
          "action": "stabilize",
          "personIncome": 8,
          "personExpense": 0,
          "companyRevenue": 30,
          "companyExpense": 14,
          "fundedRevenue": 318,
          "fundedExpense": 205,
          "stat": "happiness",
          "delta": 6,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "OR002": {
      "title": "売上の柱は、一本で立つか",
      "text": "大きな契約を一つ取り続ければ、当面の売上は安心だ。相手から届いた仕様書には、こちらの製品名より先に相手の社内用語が並んでいる。",
      "choices": [
        {
          "id": "OR002-C01",
          "label": "専用案件を主力にする",
          "result": "大型契約が入り、売上の見通しは良くなった。自社の製品会議が、取引先の部内会議の次の日に固定された。",
          "action": "keep",
          "personIncome": 8,
          "personExpense": 0,
          "companyRevenue": 49,
          "companyExpense": 27,
          "fundedRevenue": 455,
          "fundedExpense": 315,
          "stat": "free_time",
          "delta": -7,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "OR002-C02",
          "label": "共通で使える機能に投資する",
          "result": "断った要望はあったが、標準機能だけで継続する会社が増えた。納期の連絡で休日が埋まらなくなった。",
          "action": "stabilize",
          "personIncome": 5,
          "personExpense": 0,
          "companyRevenue": 34,
          "companyExpense": 15,
          "fundedRevenue": 280,
          "fundedExpense": 172,
          "stat": "happiness",
          "delta": 7,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "EX001": {
      "title": "会社の値段を聞かれた",
      "text": "同業者から株式の買取提案が来た。契約が成立すれば、自分の持株は買い手に移る。続いてきた仕事を誰かに渡すか、引き続き自分で経営するか。",
      "choices": [
        {
          "id": "EX001-C01",
          "label": "提案を受けて株式を売却する",
          "result": "株式を引き渡し、買い手から代金を受け取った。全社チャットで最後に届いたメッセージは、引き継ぎ会議の日程調整だった。",
          "action": "sell",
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
        },
        {
          "id": "EX001-C02",
          "label": "売却を見送り、経営を続ける",
          "result": "提案を見送った。何のために手元に残した会社なのかを、次の経営会議で話すことにした。",
          "action": "keep",
          "personIncome": 6,
          "personExpense": 0,
          "companyRevenue": 33,
          "companyExpense": 15,
          "fundedRevenue": 350,
          "fundedExpense": 227,
          "stat": "happiness",
          "delta": 5,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "EX002": {
      "title": "会社を離れた、最初の朝",
      "text": "いつもなら通知が届く時間だ。画面は静かで、机には買い手から届いた週数日の顧問契約と、書きかけの新しい事業案がある。何から始めよう？",
      "choices": [
        {
          "id": "EX002-C01",
          "label": "買い手の会社で引き継ぎを手伝う",
          "result": "知っている製品を、新しい同僚に教える仕事が始まった。自分の名前を呼ばなくても仕事が回る日が少しずつ増えた。",
          "action": "reemploy",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "relationships",
          "delta": 5,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "EX002-C03",
          "label": "週に数日だけ、顧問として引き継ぎを支える",
          "result": "引き継ぎの相談を曜日と時間で区切った。相談のない日は、自分の次の仕事を考える時間にした。",
          "action": "advise",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "free_time",
          "delta": 5,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "EX002-C02",
          "label": "もう一度、小さく事業を試す",
          "result": "売却の資料を片づけて、新しい事業の聞き取りを始めた。最初の相手に聞かれたのは、前の会社の値段ではなく、今度は何ができるかだった。",
          "action": "restart",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "skill.product",
          "delta": 5,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "WK005": {
      "title": "肩書きを変えるか、職場を変えるか",
      "text": "上司から部門を任せたいと言われた翌日、別の会社から専門職の誘いが来た。今の仕事に慣れたところで、次は何を増やしたい？",
      "choices": [
        {
          "id": "WK005-C01",
          "label": "今の職場で部門を任される",
          "result": "肩書きと給料が変わった。議事録を読む側から、読まれる議事録をつくる側になった。",
          "action": "promote",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "free_time",
          "delta": -6,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "WK005-C02",
          "label": "声をかけてきた会社に移る",
          "result": "次の会社では、専門の仕事を担当する。初日は自己紹介を何度も繰り返したが、解きたい課題の話になると少し楽になった。",
          "action": "switch_job",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "network",
          "delta": 7,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "WK005-C03",
          "label": "今の仕事を続け、生活の時間を守る",
          "result": "役割を広げず、担当の仕事を続けた。カレンダーの空いた夜に、しばらく会えていなかった人との予定を入れた。",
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
        }
      ]
    },
    "AD001": {
      "title": "週二日の先に",
      "text": "顧問として週に数日だけ、顧問先のチームの相談に乗っている。その経験を聞いた別のスタートアップから、経営を任せたいと連絡が来た。空いている曜日を、何に使おう？",
      "choices": [
        {
          "id": "AD001-C01",
          "label": "週数日の顧問を続ける",
          "result": "契約の日数を増やさず、質問が来たときにだけ相談に乗った。平日の午前に、何も入っていない日が残った。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "free_time",
          "delta": 6,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "AD001-C02",
          "label": "別のスタートアップにCEOとして移る",
          "result": "別の会社のCEOを引き受けた。初出社の日に渡されたのは自分の事業案を説明する資料ではなく、すでに動いているチームの課題一覧だった。",
          "action": "hire_ceo",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "skill.management",
          "delta": 7,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "AD001-C03",
          "label": "顧問を終えて、もう一度起業する",
          "result": "顧問先に引き継ぎの区切りを伝えた。新しい事業の最初の聞き取りで、前の会社とは違う課題に出会った。",
          "action": "restart",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "skill.product",
          "delta": 5,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "AD002": {
      "title": "招かれたCEOの席",
      "text": "経営を任された会社には、すでにチームも株主もいる。席につくと、あなたの仕事は最初の事業案を考えることより、何を続けて何をやめるかをチームと決めることだった。",
      "choices": [
        {
          "id": "AD002-C01",
          "label": "招かれた会社で経営を続ける",
          "result": "チームと今後の優先順位を決めた。次に自分がいなくなったときも、決め方が残るように議事録を共有した。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "skill.management",
          "delta": 6,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "AD002-C02",
          "label": "経営を引き継いで、週数日の顧問に戻る",
          "result": "次の責任者に判断を任せ、相談の日だけ顔を出す契約に切り替えた。出社しない曜日が、自分の予定を入れる日になった。",
          "action": "advise",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "free_time",
          "delta": 6,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "AD002-C03",
          "label": "経営を引き継ぎ、自分の事業に挑む",
          "result": "招かれた会社の引き継ぎを終えた。新しい事業では、最初に何を作るかより、何を確かめたいかを書いた。",
          "action": "restart",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "skill.product",
          "delta": 6,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    }
  }
};
