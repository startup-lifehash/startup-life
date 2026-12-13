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
      "smallTeam": {
        "below": 15,
        "art": "assets/events/GR003.png",
        "title": "見積もりの確認、全部自分宛て",
        "text": "同じような見積もりに、一件ずつ返事をしている。問い合わせが増えて、返信を待つ間に納期だけ近づく。",
        "choices": {
          "OR001-C01": {
            "label": "定型案件は見積もりの基準を決める",
            "result": "定額で受ける範囲を決めた。同じ条件なら、見積もりを一から作らずに済む。"
          },
          "OR001-C02": {
            "label": "自分で商談をさばき、拡大を急ぐ",
            "result": "大口案件が取れた。見積もりの返事を待つメールも増えた。"
          },
          "OR001-C03": {
            "label": "受ける案件の範囲を絞る",
            "result": "新分野への進出を止め、無理なく納品できる仕事に絞った。"
          }
        }
      },
      "title": "会議で会議を減らす",
      "text": "決裁を速めるための会議が四つある。今日、その四つをまとめるための会議が追加された。案件を誰が決める？",
      "choices": [
        {
          "id": "OR001-C01",
          "label": "案件の判断を各チームに任せる",
          "result": "小口案件は現場で決められるようになった。決裁を取りまとめる会議が一つ減った。",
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
          "result": "大口案件が取れた。最後の承認者を自分にしたので、社員がまず確認するのは顧客の納期より自分の空き時間になった。",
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
          "result": "新分野への進出を止め、今の人数で受けられる案件に絞った。採用定例の招待が消えた。",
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
      "title": "専用仕様、次の版にも入れる？",
      "text": "大口顧客の仕様書が届いた。要望一覧の先頭から相手の社内用語が並ぶ。この仕様だけで売上を立てるか、他社にも売れる製品にするか。",
      "choices": [
        {
          "id": "OR002-C01",
          "label": "専用案件を主力にする",
          "result": "大型契約が決まった。次から自社の製品会議は、取引先の部内会議の翌日に開く。",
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
          "result": "専用機能をいくつか断った。標準機能で続ける顧客が増え、休日の納期連絡は減った。",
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
      "title": "同業から買収提案が来た",
      "text": "同業の会社が株式を買いたいと言ってきた。契約が成立すれば自分の持分の代金が入り、経営権は買い手に移る。取締役の座も今のままではいられない。",
      "choices": [
        {
          "id": "EX001-C01",
          "label": "提案を受けて株式を売却する",
          "result": "株式を引き渡し、代金を受け取った。全社チャットへの最後の通知は、引き継ぎ会議の招待だった。",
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
          "result": "買収提案を断った。来月の経営会議には売却の話が消え、いつもの受注見込みが戻ってきた。",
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
      "title": "売却後の引き継ぎ",
      "text": "会社のチャットを開くと「権限がありません」。買い手からは週に数日の顧問契約が届いている。手元には、まだ誰にも見せていない事業案もある。",
      "choices": [
        {
          "id": "EX002-C01",
          "label": "買い手の会社で引き継ぎを手伝う",
          "result": "買い手の会社に入り、製品の運用を引き継いだ。問い合わせの宛先を新しい担当者に変えた。",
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
          "label": "週数日の顧問として引き継ぐ",
          "result": "顧問契約を結んだ。相談は決めた曜日にまとめ、ほかの日は自分の仕事に使える。",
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
          "label": "次の事業を小さく試す",
          "result": "新しい事業の聞き取りを始めた。最初の顧客候補に聞かれたのは、売却額より今度の製品の値段だった。",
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
      "title": "部門長の打診と転職の誘い",
      "text": "上司から部門を任せたいと言われた。翌日、別の会社から専門職のオファーが来た。前者の添付ファイルには採用計画、後者には担当業務が入っている。",
      "choices": [
        {
          "id": "WK005-C01",
          "label": "今の職場で部門を任される",
          "result": "部門長になり、給与が上がった。共有カレンダーに、部門全員の面談が追加された。",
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
          "result": "専門職で転職した。前職で承認していた書類の代わりに、初日から案件の仕様書を読む。",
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
          "label": "担当を広げず、今の仕事を続ける",
          "result": "昇進と転職を見送った。担当も勤務時間も据え置きで、夜の予定を入れやすくなった。",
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
      "title": "週二日の顧問に、CEOの打診",
      "text": "顧問先には週に数日だけ顔を出している。別のスタートアップからCEOを頼まれた。先方の就任案にある稼働日数は、いまの顧問契約よりずっと多い。",
      "choices": [
        {
          "id": "AD001-C01",
          "label": "週数日の顧問を続ける",
          "result": "日数は増やさず、相談は契約した曜日にまとめた。翌月の請求書も顧問料だけだ。",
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
          "result": "別の会社のCEOに就任した。初日に渡された資料の先頭は、新製品案ではなく未処理の案件一覧だった。",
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
          "label": "顧問契約を終え、再起業する",
          "result": "引き継ぎを済ませ、顧問契約を終えた。最初の顧客候補に、普段どの作業に何時間かかるか聞き始めた。",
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
      "title": "招かれたCEOの決裁待ち",
      "text": "役員会に二つの進行中の案件が決裁待ちで上がっている。新規事業の提案も一件ある。株主は三件とも今期に答えが欲しいらしい。",
      "choices": [
        {
          "id": "AD002-C01",
          "label": "招かれた会社で経営を続ける",
          "result": "チームと今期に続ける案件を決め、保留の理由を議事録に残した。次の会議の議題は三つから二つに減った。",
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
          "label": "経営を引き継ぎ、週数日の顧問に戻る",
          "result": "後任に決裁を渡した。次から自分が出るのは定例相談だけで、承認通知は後任に届く。",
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
          "label": "経営を引き継ぎ、再起業する",
          "result": "経営の引き継ぎを終えた。次の事業の資料は一枚で、まだ承認する相手も役員会もない。",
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
