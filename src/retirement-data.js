// Synced from the project Drive sheet “17. Phase 3 引退までの進行と人生の振り返り”.
const RETIREMENT_DATA = {
  "settings": {
    "firstLifeAge": 40,
    "secondLifeAge": 50,
    "earlyRetirementAge": 60,
    "retirementAge": 65,
    "adviserPay": 18
  },
  "events": {
    "LC101": {
      "smallTeam": {
        "below": 15,
        "art": "assets/events/CO002.png",
        "title": "小さな見積もりも社長宛て",
        "text": "休み明け、以前と同じ条件の見積もり依頼が届いていた。前回と同じ金額を出すために、今回も自分の確認を待っている。",
        "choices": {
          "LC101-C01": {
            "label": "少額の見積もりは定型にする",
            "result": "先に金額と例外の扱いを決めた。翌月から、確認が必要なのは例外だけになった。"
          },
          "LC101-C02": {
            "label": "自分で判断しながら新市場に出る",
            "result": "新市場で最初の契約が決まった。既存の見積もりは相変わらず自分宛てだ。"
          }
        }
      },
      "title": "決裁が社長席にたまる",
      "text": "部門の担当者だけで会議を進められるようになった。ところが、少額の見積もりも最終確認は社長のまま。休暇明けの承認待ちは何十件もある。",
      "choices": [
        {
          "id": "LC101-C01",
          "label": "少額の決裁を部門に任せる",
          "result": "部門で決めてよい範囲を定めた。翌月から、社長宛てに届くのは承認依頼より結果報告の方が多くなった。",
          "action": "keep",
          "personIncome": 15,
          "personExpense": 0,
          "companyRevenue": 43,
          "companyExpense": 22,
          "fundedRevenue": 460,
          "fundedExpense": 321,
          "stat": "free_time",
          "delta": 9,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC101-C02",
          "label": "自分が決裁を続け、新市場に出る",
          "result": "新市場で最初の契約が決まった。見積もりの承認は持ったままなので、会議は増えた。",
          "action": "expand",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 51,
          "companyExpense": 32,
          "fundedRevenue": 520,
          "fundedExpense": 450,
          "stat": "health",
          "delta": -8,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LC102": {
      "title": "新人も通知先で迷う",
      "text": "新人から「急ぎの依頼はどのチャットに書けばいいですか」と聞かれた。入社時に自分も迷った質問だ。部署の手順書には三つの答えが載っている。",
      "choices": [
        {
          "id": "LC102-C01",
          "label": "新人と手順書を直し、判断の基準を教える",
          "result": "新人と急ぎの連絡先を一つに決めた。翌週から、違うチャットに同じ依頼を書く人が減った。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "relationships",
          "delta": 9,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC102-C02",
          "label": "育成は担当者に任せ、専門業務に集中する",
          "result": "専門の案件を選んで受けた。相談されるのは新人の手順より、自分が詳しい技術の話が増えた。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "skill.product",
          "delta": 8,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LC103": {
      "title": "大口案件で予定が埋まる",
      "text": "個人で続けている仕事に、半年分のまとまった依頼が来た。受けると平日の多くが埋まる。既存の顧客にも来月の予定を返す必要がある。",
      "choices": [
        {
          "id": "LC103-C01",
          "label": "既存の顧客との仕事を続ける",
          "result": "大口の依頼を断り、既存の契約を更新した。増収は見送ったが、月ごとの稼働日を固定できた。",
          "action": "keep",
          "personIncome": 19,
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
          "id": "LC103-C02",
          "label": "まとまった依頼を受け、新分野を試す",
          "result": "依頼を受けて新分野を覚えた。予定表に入れた空き枠の多くは、客先への移動に使った。",
          "action": "keep",
          "personIncome": 22,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "health",
          "delta": -6,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LC104": {
      "title": "食事会の出欠は今日まで",
      "text": "昔の仕事仲間から食事会の案内が来た。候補日は三つ。三つとも仮押さえの会議と重なっている。予約の都合で、出欠の締切は今日だ。",
      "choices": [
        {
          "id": "LC104-C01",
          "label": "予定表を押さえ、食事会に出る",
          "result": "その場で参加日を決めた。翌月にも一度集まり、次の予約候補が早めに届くようになった。",
          "action": "keep",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 36,
          "companyExpense": 19,
          "fundedRevenue": 405,
          "fundedExpense": 296,
          "stat": "relationships",
          "delta": 12,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC104-C02",
          "label": "引き受けた仕事を優先する",
          "result": "期限どおり仕事を片づけた。食事会は欠席で返し、集合写真だけ後で届いた。",
          "action": "keep",
          "personIncome": 19,
          "personExpense": 0,
          "companyRevenue": 46,
          "companyExpense": 26,
          "fundedRevenue": 480,
          "fundedExpense": 370,
          "stat": "relationships",
          "delta": -9,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LC105": {
      "smallTeam": {
        "below": 5,
        "text": "取引先に事情を知る人がいる。会社の運営を引き受ける話をしたら、新しい契約も自分で決められるかと聞かれた。",
        "choices": {}
      },
      "title": "会社の鍵を渡す日",
      "text": "次の責任者から、新規契約の承認も任せてほしいと言われた。社内の決裁表では最後の欄がまだ自分の名前になっている。鍵と署名権限をいつ渡す？",
      "choices": [
        {
          "id": "LC105-C01",
          "label": "後継者に決裁を渡し、相談だけ受ける",
          "result": "後継者に鍵と決裁権限を渡した。最初の相談を転送したら、その日のうちに後継者の名義で返事が出た。",
          "action": "delegate",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 36,
          "companyExpense": 16,
          "fundedRevenue": 425,
          "fundedExpense": 300,
          "stat": "free_time",
          "delta": 12,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC105-C02",
          "label": "経営を続け、業務ごとに引き継ぐ",
          "result": "最終決裁は続け、発注や問い合わせ対応から権限を移した。会社に行かないと処理できない案件は減った。",
          "action": "keep",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 40,
          "companyExpense": 21,
          "fundedRevenue": 456,
          "fundedExpense": 336,
          "stat": "happiness",
          "delta": 7,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LC106": {
      "title": "地域の相談会、あと一枠",
      "text": "以前の同僚が地域の事業者向け相談会を始めた。登壇を頼まれたが、今の仕事もある。受付表には相談希望者が並び、担当者の名前が入っていない枠が一つある。",
      "choices": [
        {
          "id": "LC106-C01",
          "label": "相談会を担当し、相談枠を設ける",
          "result": "受付に担当として名前を載せた。最初の相談は会社を始める話で、二件目は請求書の再発行だった。",
          "action": "keep",
          "personIncome": 17,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "relationships",
          "delta": 9,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC106-C02",
          "label": "今の仕事を続け、受ける曜日を絞る",
          "result": "相談会は辞退し、引き受ける仕事と曜日を絞った。稼働日以外の依頼は翌週に回した。",
          "action": "keep",
          "personIncome": 17,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "health",
          "delta": 8,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "RT001": {
      "title": "引退の手続き",
      "text": "引き継ぎ一覧はほぼ埋まった。残っているのは連絡先の変更と、退職日を知らせるメール。共有カレンダーには来年の定例まで入っている。",
      "choices": [
        {
          "id": "RT001-C01",
          "label": "引き継ぎを終えて、引退する",
          "result": "担当と連絡先を変え、引き継ぎを終えた。退職日の後にも定例の招待が届いたので、一括で辞退した。",
          "action": "retire",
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
          "id": "RT001-C02",
          "label": "65歳まで今のペースで続ける",
          "result": "仕事を続けることにした。毎年の契約更新に合わせ、後任に渡す案件を増やした。",
          "action": "keep",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 39,
          "companyExpense": 18,
          "fundedRevenue": 435,
          "fundedExpense": 301,
          "stat": "happiness",
          "delta": 5,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    }
  }
};
