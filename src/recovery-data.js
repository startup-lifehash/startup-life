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
      "text": "取引先から、来期は契約を更新しないと連絡が来た。予定していた売上が抜ける。他の顧客からは、まだ改善の要望が届いている。",
      "choices": [
        {
          "id": "RK001-C01",
          "label": "規模を縮め、残った顧客を支える",
          "result": "専用の仕事に使っていた体制を縮めた。売上は小さくなったが、残った顧客への対応を続けられる。",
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
          "result": "残った機能を整理し、別の顧客に検証をやり直した。何が継続利用につながるか、もう一度確かめることになった。",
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
          "result": "残っていた仕事を引き継いでから会社を清算した。次の働き方を考える時間ができた。",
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
      "text": "出資を打診したが、投資委員会で見送られた。質問されたのは、顧客がどのくらい使い続け、資金を受けると何を伸ばせるかだった。次に何を残す？",
      "choices": [
        {
          "id": "RK002-C01",
          "label": "広告を止め、残った売上と受託で続ける",
          "result": "広告の契約を見直し、今いる顧客に時間を戻した。当面の生活は受託で支えることにした。",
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
          "result": "約束していた拡大を延期した。使われている機能を絞り、次の商談の前に理由を確かめることにした。",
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
          "result": "新しい契約を止め、残った資金の支払いと分配を終えた。ここまでの経験を持って、次の仕事を探す。",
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
      "title": "また、自分宛ての通知",
      "text": "良い知らせも、障害の報告も、休日の朝から自分に届く。前に引き取った仕事が、次の仕事を自分宛てにしている。翌日の予定表には、休めるところが見当たらない。",
      "choices": [
        {
          "id": "RK003-C01",
          "label": "経営を引き継ぎ、助言だけに回る",
          "result": "次の責任者と判断の範囲を決めた。通知の送り先から、自分の名前を少しずつ外せるようになった。",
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
          "label": "受注を絞り、休む日を取り戻す",
          "result": "案件数を減らし、急ぎの基準を共有した。成長のペースは落ちたが、休むと決めた日は予定を守れた。",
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
          "label": "案件の区切りまで自分で抱える",
          "result": "抱えていた案件は片づいた。追加の連絡も自分に集まり、休みはまた先にずれた。",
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
      "result": "規模は縮められたが、契約の更新時期がずれて何社かの返事が遅れた。残す機能から、もう一度手を付けることにした。",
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
      "result": "試作への反応は良かったものの、すぐ契約する会社は少なかった。作り直す機能の順番を見直し、検証費をもう一度絞った。",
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
      "result": "支払いを整理し、会社を閉じた。引き継ぎに付き合った顧客から、次の仕事が決まるまでの小さな依頼が来た。",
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
      "result": "広告は止められた。受託は入ったが、既存顧客の反応が鈍く、いま残っている仕事にもう一度絞った。",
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
      "result": "使い続けている顧客に聞くと、作り直そうとしていた機能より別の機能が評価されていた。修正を減らし、早めに次の試験導入へ進んだ。",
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
      "result": "清算後、元の顧客が以前の仕事ぶりを覚えていて、短い引き継ぎを頼まれた。次の働き方を考える間の収入になった。",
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
      "result": "仕事を任せた直後は判断の引き戻しが多かった。相談する時間を決め直し、しばらくしてようやく手が空き始めた。",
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
      "result": "休む日は確保できたが、予定を調整しきれず一部の案件が先に終わった。残った仕事を無理なく引き受ける範囲を決めた。",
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
      "result": "急ぎの案件の一つは、顧客側で予定が変わった。残りは片づけたが、次も同じペースで引き受けるなら時間が足りなくなる。",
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
