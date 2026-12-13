// Synced from the project Drive sheet “18. Phase 3 事業の失速と立て直し”.
const RECOVERY_DATA = {
  "settings": {
    "customerLookbackMonths": 24,
    "workloadLookbackMonths": 72,
    "workloadMinimum": 2,
    "workloadHealthThreshold": 60,
    "recoveryMonths": 3,
    "concentratedLossChance": 55,
    "diversifiedLossChance": 18,
    "seedDefaultDeclineChance": 20,
    "seedRiskDeclineChance": 62,
    "seedProvenDeclineChance": 8,
    "workloadIncidentChance": 62,
    "diversifiedRevenuePerMonth": 4,
    "diversifiedFundedRevenuePerMonth": 45
  },
  "triggers": {
    "concentrate": [
      "GR004-C01",
      "OR002-C01"
    ],
    "diversify": [
      "GR004-C02",
      "OR002-C02"
    ],
    "spendBeforeProof": [
      "CO001-C01"
    ],
    "workload": [
      "CO003-C01",
      "OR001-C02",
      "IP003-C01",
      "LF002-C01"
    ]
  },
  "events": {
    "RK001": {
      "title": "契約が更新されない",
      "text": "更新月に取引先の購買担当から「次期の発注なし」とメールが来た。来月の売上予測に一つ空欄ができた。ほかの顧客からは今朝も改善要望が届いている。",
      "choices": [
        {
          "id": "RK001-C01",
          "label": "規模を縮め、残った顧客を支える",
          "result": "専用案件に使っていた人員を減らした。売上は落ちたが、残る顧客の問い合わせには対応できる。",
          "action": "stabilize",
          "personIncome": 14,
          "personExpense": 0,
          "companyRevenue": 14,
          "companyExpense": 6,
          "fundedRevenue": 164,
          "fundedExpense": 116,
          "stat": "free_time",
          "delta": 4,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "RK001-C02",
          "label": "製品の方針を変え、別の顧客を探す",
          "result": "使われていない機能を止め、別の顧客に試作品を見せた。継続して使うかを再検証する。",
          "action": "pivot",
          "personIncome": 18,
          "personExpense": 0,
          "companyRevenue": 8,
          "companyExpense": 7,
          "fundedRevenue": 145,
          "fundedExpense": 177,
          "stat": "skill.product",
          "delta": 5,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "RK001-C03",
          "label": "契約を整理して、事業をたたむ",
          "result": "残りの納品を引き継ぎ、取引と会社を清算した。次の仕事を探す。",
          "action": "close",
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
        }
      ]
    },
    "RK002": {
      "title": "投資委員会で止まった",
      "text": "担当者から投資委員会の結果が届いた。問い合わせは増えているが、翌月も使う顧客がどれだけいるか、資料では確認できなかったという。入金予定日は空欄のままだ。",
      "choices": [
        {
          "id": "RK002-C01",
          "label": "広告を止め、残った売上と受託で続ける",
          "result": "広告を止め、既存顧客への対応に時間を戻した。次の生活費は受託で補う。",
          "action": "stabilize",
          "personIncome": 18,
          "personExpense": 0,
          "companyRevenue": 6,
          "companyExpense": 2,
          "fundedRevenue": 90,
          "fundedExpense": 52,
          "stat": "free_time",
          "delta": -3,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "RK002-C02",
          "label": "機能を絞り、継続利用を検証し直す",
          "result": "拡大を延期し、毎月使われている機能に絞った。次の面談には利用ログを持っていく。",
          "action": "pivot",
          "personIncome": 18,
          "personExpense": 0,
          "companyRevenue": 3,
          "companyExpense": 2,
          "fundedRevenue": 80,
          "fundedExpense": 61,
          "stat": "skill.product",
          "delta": 4,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "RK002-C03",
          "label": "追加の支出を止め、事業をたたむ",
          "result": "新しい発注を止め、債務の支払いと残金の分配を済ませた。求人と受託の両方を探す。",
          "action": "close",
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
        }
      ]
    },
    "RK003": {
      "smallTeam": {
        "below": 2,
        "text": "障害、見積もり、納期変更の通知は全部自分に来る。休日に自動返信を設定したら、その返信にも電話番号が入っていた。",
        "choices": {
          "RK003-C01": null,
          "RK003-C02": {
            "label": "受注を減らし、休日の対応範囲を決める",
            "result": "受注を絞り、休日に対応する条件を伝えた。売上の伸びは落ちたが、休日の連絡も減った。"
          }
        }
      },
      "title": "障害通知、全部自分宛て",
      "text": "障害、見積もり、納期変更の通知先が全部自分になっている。休日の当番表も同じ名前で埋まっている。次の当番をどう組む？",
      "choices": [
        {
          "id": "RK003-C01",
          "label": "経営を引き継ぎ、相談だけ受ける",
          "result": "新しい責任者と決裁の範囲を決めた。障害通知の宛先も切り替え、相談だけ受ける。",
          "action": "delegate",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 33,
          "companyExpense": 13,
          "fundedRevenue": 379,
          "fundedExpense": 275,
          "stat": "health",
          "delta": 12,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "RK003-C02",
          "label": "受注を減らし、休日当番を見直す",
          "result": "受注を絞り、休日に対応する条件を共有した。売上の伸びは落ちたが、休日の連絡も減った。",
          "action": "stabilize",
          "personIncome": 15,
          "personExpense": 0,
          "companyRevenue": 25,
          "companyExpense": 13,
          "fundedRevenue": 275,
          "fundedExpense": 200,
          "stat": "health",
          "delta": 8,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "RK003-C03",
          "label": "受注済みの案件は自分で終える",
          "result": "受注済みの案件を終えた。次の問い合わせも同じ宛先に届いたので、休みは翌週に回った。",
          "action": "keep",
          "personIncome": 17,
          "personExpense": 0,
          "companyRevenue": 53,
          "companyExpense": 35,
          "fundedRevenue": 510,
          "fundedExpense": 415,
          "stat": "health",
          "delta": -9,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    }
  },
  "alternatives": {
    "RK001-C01": {
      "id": "RK001-C01-B",
      "chance": 35,
      "result": "規模は縮めたが、何社かの返事が遅れた。確定済みの契約で使う機能から保守を続ける。",
      "personIncome": 15,
      "companyRevenue": 11,
      "companyExpense": 7,
      "fundedRevenue": 139,
      "fundedExpense": 123,
      "stat": "free_time",
      "delta": 1
    },
    "RK001-C02": {
      "id": "RK001-C02-B",
      "chance": 35,
      "result": "試作を見せた会社から返事は来たが、すぐ契約した会社は少ない。作り直す順番と検証費を見直した。",
      "personIncome": 19,
      "companyRevenue": 5,
      "companyExpense": 5,
      "fundedRevenue": 119,
      "fundedExpense": 141,
      "stat": "skill.product",
      "delta": 2
    },
    "RK001-C03": {
      "id": "RK001-C03-B",
      "chance": 35,
      "result": "支払いを済ませて会社を閉じた。引き継いだ顧客から、一回分の受託が来た。",
      "personIncome": 8,
      "companyRevenue": 0,
      "companyExpense": 0,
      "fundedRevenue": 0,
      "fundedExpense": 0,
      "stat": "network",
      "delta": 5
    },
    "RK002-C01": {
      "id": "RK002-C01-B",
      "chance": 35,
      "result": "広告を止めて受託を取った。既存顧客からの追加注文は少なく、残った仕事に人員を絞った。",
      "personIncome": 18,
      "companyRevenue": 4,
      "companyExpense": 2,
      "fundedRevenue": 75,
      "fundedExpense": 49,
      "stat": "free_time",
      "delta": -5
    },
    "RK002-C02": {
      "id": "RK002-C02-B",
      "chance": 35,
      "result": "利用ログを見ると、作り直す予定の機能より別の機能が使われていた。改修を減らし、次の試験導入を早めた。",
      "personIncome": 17,
      "companyRevenue": 6,
      "companyExpense": 2,
      "fundedRevenue": 105,
      "fundedExpense": 63,
      "stat": "skill.product",
      "delta": 7
    },
    "RK002-C03": {
      "id": "RK002-C03-B",
      "chance": 35,
      "result": "清算後、以前の顧客から短期の引き継ぎを頼まれた。次の仕事が決まるまでの収入になる。",
      "personIncome": 8,
      "companyRevenue": 0,
      "companyExpense": 0,
      "fundedRevenue": 0,
      "fundedExpense": 0,
      "stat": "relationships",
      "delta": 5
    },
    "RK003-C01": {
      "id": "RK003-C01-B",
      "chance": 35,
      "result": "引き継ぎ直後は決裁が何度も戻った。相談の曜日と権限を決め直し、翌月から問い合わせは減った。",
      "personIncome": 0,
      "companyRevenue": 29,
      "companyExpense": 14,
      "fundedRevenue": 330,
      "fundedExpense": 265,
      "stat": "health",
      "delta": 6
    },
    "RK003-C02": {
      "id": "RK003-C02-B",
      "chance": 35,
      "result": "休日を確保した。納期を動かせなかった案件は終了し、残る顧客には新しい稼働日を連絡した。",
      "personIncome": 16,
      "companyRevenue": 21,
      "companyExpense": 12,
      "fundedRevenue": 247,
      "fundedExpense": 186,
      "stat": "health",
      "delta": 6
    },
    "RK003-C03": {
      "id": "RK003-C03-B",
      "chance": 35,
      "result": "急ぎの一件は顧客都合で翌週にずれた。残りは納品したが、次の当番表にはまだ自分の名前しかない。",
      "personIncome": 16,
      "companyRevenue": 42,
      "companyExpense": 31,
      "fundedRevenue": 425,
      "fundedExpense": 382,
      "stat": "health",
      "delta": -5
    }
  }
};
