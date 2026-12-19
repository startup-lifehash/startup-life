// Synced from the project Drive sheet “14. Phase 3 継続利用と成長戦略の試遊”.
const GROWTH_DATA = {
  "settings": {
    "horizonMonths": 36,
    "seriesAInvestment": 30000,
    "seriesAPreMoney": 120000,
    "scaledSaleValue": 250000,
    "stableFounderSalary": 30,
    "firstYearStepMonths": 3,
    "laterStepMonths": 6,
    "growthUnlockMonths": 8,
    "teamLeadMonths": 12,
    "graduationAge": 22
  },
  "events": {
    "GR005": {
      "title": "今の契約を続ける",
      "text": "新しい採用や出資は見送り、決めた条件で営業を続ける。",
      "art": "assets/events/GR004.png",
      "choices": [{
        "id": "GR005-C01",
        "label": "決めた条件で営業を続ける",
        "result": "既存の契約で営業を続けた。",
        "action": "keep",
        "usesCurrentAccounts": true,
        "revenueFactor": 1,
        "costFactor": 1,
        "capital": 0,
        "personIncome": 0,
        "personExpense": 0,
        "customerBonus": 0
      }]
    },
    "GR001": {
      "smallTeam": {
        "below": 1,
        "text": "請求書を送ったら「来月も」と返ってきた。続けて届いた要望は三つ。手は二本。どれを契約に入れる？",
        "choices": {}
      },
      "title": "契約更新、追加の一行",
      "text": "「来期もお願いします」。その下に、追加の要望が三つ並んでいた。今期の予算で引き受けられるのは一つだ。",
      "choices": [
        {
          "id": "GR001-C01",
          "label": "毎月の定型作業を年間契約にする",
          "result": "一年分の発注書が届いた。来年の単価も今年と同じに決まった。",
          "action": "confirm_retention",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 13,
          "companyExpense": 6,
          "fundedRevenue": 160,
          "fundedExpense": 205,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0,
          "delta": 5
        },
        {
          "id": "GR001-C02",
          "label": "系列展開に賭けて開発体制を広げる",
          "result": "系列での利用が決まり、元の契約も更新された。問い合わせ窓口は各社に一つずつ増えた。",
          "action": "confirm_retention",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 42,
          "companyExpense": 12,
          "fundedRevenue": 420,
          "fundedExpense": 320,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0,
          "delta": -4
        },
        {
          "id": "GR001-C03",
          "label": "個別対応を保守料込みで請ける",
          "result": "保守契約が更新された。先方の社内マニュアルに、こちらの電話番号が載った。",
          "action": "confirm_retention",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 23,
          "companyExpense": 5,
          "fundedRevenue": 200,
          "fundedExpense": 148,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0,
          "delta": -2
        }
      ]
    },
    "GR002": {
      "smallTeam": {
        "below": 1,
        "art": "assets/events/CO002.png",
        "text": "営業も集計も問い合わせも創業者が担当。「開発部に確認します」と返信して、椅子を回した。",
        "choices": {
          "GR002-C01": {
            "label": "一人を週3日で雇い、集計を自動化する",
            "result": "従業員が一人になった。開発部への相談に、初めて返事が来た。"
          },
          "GR002-C02": {
            "label": "定型の集計だけを引き受ける",
            "result": "特注を断って作業を定型化した。創業者だけでも納品が間に合う。"
          }
        }
      },
      "title": "販路を広げるか、黒字を積むか",
      "text": "契約を更新する顧客が増えた。次の販路を地図に書き込んだ。隣に、今の規模で営業を続けた場合の収支表を置く。どちらに資金を回す？",
      "choices": [
        {
          "id": "GR002-C01",
          "label": "採用と販路の拡大に投資する",
          "result": "新しい地域から問い合わせが来た。採用と顧客対応の予算も一緒に増えた。",
          "action": "expand",
          "personIncome": 12,
          "personExpense": 0,
          "companyRevenue": 24,
          "companyExpense": 27,
          "fundedRevenue": 260,
          "fundedExpense": 385,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "GR002-C02",
          "label": "少人数で黒字を積み上げる",
          "result": "使い続けてくれる顧客に開発を合わせた。受注のペースは穏やかで、役員報酬を出しても法人に資金が残った。",
          "action": "stabilize",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 26,
          "companyExpense": 11,
          "fundedRevenue": 194,
          "fundedExpense": 150,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "GR002-C03",
          "label": "判断を保留し、法人受託で運転資金を確保する",
          "result": "受託で運転資金を補い、事業の運営は今の規模にとどめた。大きな判断は先に持ち越した。",
          "action": "keep",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 13,
          "companyExpense": 8,
          "fundedRevenue": 164,
          "fundedExpense": 160,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "GR003": {
      "title": "断るなら、どの顧客？",
      "text": "大手からの発注条件は「専任の窓口を置くこと」。既存客の更新も同じ月だ。採用が間に合う保証はない。",
      "choices": [
        {
          "id": "GR003-C01",
          "label": "シリーズAを調達し、採用を一気に進める",
          "staffTarget": 50,
          "result": "増資分が法人口座に入った。創業者の持分は薄まり、受注に先回りして営業と顧客対応を増員した。給与の支払いは先に始まる。",
          "action": "series_a",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 300,
          "fundedExpense": 620,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "GR003-C05",
          "label": "シリーズAを調達し、経験者に絞って採用する",
          "staffTarget": 25,
          "result": "シリーズAが入った。採用を急がず、顧客対応の責任者と経験者を先に迎えた。",
          "action": "series_a",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 240,
          "fundedExpense": 360,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "GR003-C02",
          "label": "専任の条件を断り、既存客を優先する",
          "result": "既存客の更新を確保した。大手の発注書は競合へ。翌週、競合の採用ページに「急募」が並んだ。",
          "action": "keep",
          "personIncome": 12,
          "personExpense": 0,
          "companyRevenue": 31,
          "companyExpense": 19,
          "fundedRevenue": 415,
          "fundedExpense": 318,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "GR003-C03",
          "label": "採算の合わない契約を切り、規模を縮める",
          "result": "これ以上の受注を一度止めた。今の顧客を支える運営に切り替え、余裕のある働き方を取り戻した。",
          "action": "stabilize",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 27,
          "companyExpense": 12,
          "fundedRevenue": 205,
          "fundedExpense": 158,
          "delta": 4,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "GR003-C04",
          "label": "シード調達を相談する",
          "result": "出資を得て、増え始めた顧客に対応できる資金を確保した。増資に伴い、創業者の持分は薄まった。",
          "action": "fund",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 18,
          "companyExpense": 14,
          "fundedRevenue": 18,
          "fundedExpense": 14,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "GR004": {
      "smallTeam": {
        "below": 1,
        "text": "一社だけ集計の書式が違う。専用の処理を作れば大口契約。ただし、今の人数ではほかの納品に間に合わない。",
        "choices": {
          "GR004-C01": {
            "label": "週3日で一人雇い、専用の処理を作る",
            "result": "担当者を一人雇った。入社初日の資料は、先方の集計ルール全四十ページ。"
          },
          "GR004-C02": {
            "label": "書式を統一し、今の顧客に絞る",
            "result": "特注は引き受けず、毎週の集計を予定どおり納めた。"
          }
        }
      },
      "title": "大口一社に寄せる？",
      "text": "大口顧客から、専用機能を条件に契約したいと言われた。注文書は厚い。いまの顧客から聞いた改善の要望も、同じくらい積み上がっている。",
      "choices": [
        {
          "id": "GR004-C01",
          "label": "専用機能と増員を前提に大口契約を結ぶ",
          "result": "売上は伸びた。専用機能の問い合わせも増え、対応できるチームを整える必要が出てきた。",
          "action": "expand",
          "personIncome": 12,
          "personExpense": 0,
          "companyRevenue": 47,
          "companyExpense": 26,
          "fundedRevenue": 495,
          "fundedExpense": 377,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "GR004-C02",
          "label": "既存の顧客を広く支える",
          "result": "専用開発より共通の改善を優先した。小さな契約が積み上がり、一社の判断で予定が大きく動きにくくなった。",
          "action": "stabilize",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 29,
          "companyExpense": 14,
          "fundedRevenue": 236,
          "fundedExpense": 168,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "WK004": {
      "title": "小さなチームを任される",
      "text": "上司が「裁量が増える」と資料を置いた。最後のページには、今より増える会議の一覧がある。任される仕事と、自分が使える時間をどう考える？",
      "choices": [
        {
          "id": "WK004-C01",
          "label": "チームのリードを引き受ける",
          "result": "新しい役割の準備に時間を使い、一時金を受け取った。カレンダーは早速埋まり始めた。",
          "action": "keep",
          "personIncome": 12,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0,
          "delta": -4
        },
        {
          "id": "WK004-C02",
          "label": "役職を断り、退職して起業する",
          "result": "部下が付くはずだった。登記初日の社員はゼロ。",
          "action": "independent",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "WK004-C03",
          "label": "今の担当を続け、生活の時間を確保する",
          "result": "今抱えている仕事を整理し、久しぶりに仕事の連絡を切って夕食を食べた。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "delta": 5,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    }
  }
};
