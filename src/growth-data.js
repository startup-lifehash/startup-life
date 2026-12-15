// Synced from the project Drive sheet “14. Phase 3 継続利用と成長戦略の試遊”.
const GROWTH_DATA = {
  "settings": {
    "horizonMonths": 36,
    "seriesAInvestment": 30000,
    "seriesAPreMoney": 120000,
    "scaledSaleValue": 250000,
    "stableFounderSalary": 12,
    "firstYearStepMonths": 3,
    "laterStepMonths": 6,
    "growthUnlockMonths": 8,
    "teamLeadMonths": 12,
    "graduationAge": 22
  },
  "events": {
    "GR001": {
      "smallTeam": {
        "below": 1,
        "text": "顧客から届く表を、創業者が手作業で整えて返す。自動化したのは受付メールだけだ。来月もお金を払ってくれる理由を探そう。",
        "choices": {
          "GR001-C01": { "label": "毎週届く表の使い道を聞く", "result": "月曜の会議に間に合えばいいらしい。集計を定型化し、翌月の発注も受けた。" }
        }
      },
      "title": "続けて使う理由",
      "text": "最初のお客さんは支払ってくれた。契約を更新してまで使い続ける理由はあるだろうか。資料の「導入済み」の文字と、利用ログの静けさが少し気になる。",
      "choices": [
        {
          "id": "GR001-C01",
          "label": "使い続ける顧客に理由を聞く",
          "result": "毎週繰り返す仕事に使われていた。契約の更新を確認し、どの業務に役立っているか言葉にできた。",
          "action": "confirm_retention",
          "personIncome": 12,
          "personExpense": 0,
          "companyRevenue": 13,
          "companyExpense": 6,
          "fundedRevenue": 160,
          "fundedExpense": 205,
          "stat": "skill.sales",
          "delta": 4,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "GR001-C02",
          "label": "新規の商談を優先する",
          "result": "新規の契約は取れた。売上は伸びたが、使い続ける理由はまだ分からない。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 20,
          "companyExpense": 12,
          "fundedRevenue": 230,
          "fundedExpense": 320,
          "stat": "skill.sales",
          "delta": 3,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "GR001-C03",
          "label": "受託を入れて、検証費を抑える",
          "result": "受託の合間に既存顧客を支えた。生活費の足しはできたが、利用状況を掘り下げる時間は取れなかった。",
          "action": "keep",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 8,
          "companyExpense": 5,
          "fundedRevenue": 125,
          "fundedExpense": 148,
          "stat": "free_time",
          "delta": -2,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "GR002": {
      "smallTeam": {
        "below": 1,
        "art": "assets/events/CO002.png",
        "text": "営業も集計も問い合わせも創業者が担当。「開発部に確認します」と返信して、椅子を回した。",
        "choices": {
          "GR002-C01": { "label": "最初の一人を週3日で雇い、集計を自動化する", "result": "従業員が一人になった。開発部への相談に、初めて返事が来た。" },
          "GR002-C02": { "label": "定型の集計だけを引き受ける", "result": "特注を断って作業を定型化した。創業者だけでも納品が間に合う。" }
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
          "stat": "skill.management",
          "delta": 4,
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
          "stat": "skill.management",
          "delta": 3,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "GR002-C03",
          "label": "判断を保留し、受託で生活を支える",
          "result": "受託で生活費を補い、事業の運営は今の規模にとどめた。大きな判断は先に持ち越した。",
          "action": "keep",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 13,
          "companyExpense": 8,
          "fundedRevenue": 164,
          "fundedExpense": 160,
          "stat": "free_time",
          "delta": -2,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "GR003": {
      "title": "受注の先に、人が足りない",
      "text": "事業計画の受注欄は右肩上がり。問い合わせも同じ方向に伸びてきた。今の体制でどこまで引き受ける？",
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
          "stat": "skill.management",
          "delta": 4,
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
          "stat": "skill.management",
          "delta": 4,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "GR003-C02",
          "label": "追加採用を急がず、対応を整理する",
          "result": "まず問い合わせを整理し、よくある問題は製品で解決した。販路の拡大は続けるが、採用を増やす順番が見えてきた。",
          "action": "keep",
          "personIncome": 12,
          "personExpense": 0,
          "companyRevenue": 31,
          "companyExpense": 19,
          "fundedRevenue": 415,
          "fundedExpense": 318,
          "stat": "skill.product",
          "delta": 4,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "GR003-C03",
          "label": "新規の受注を絞り、運営を整える",
          "result": "これ以上の受注を一度止めた。今の顧客を支える運営に切り替え、余裕のある働き方を取り戻した。",
          "action": "stabilize",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 27,
          "companyExpense": 12,
          "fundedRevenue": 205,
          "fundedExpense": 158,
          "stat": "health",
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
          "stat": "skill.management",
          "delta": 3,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "GR004": {
      "smallTeam": {
        "below": 1, "text": "一社だけ集計の書式が違う。専用の処理を作れば大口契約。ただし、今の人数ではほかの納品に間に合わない。",
        "choices": {
          "GR004-C01": { "label": "週3日で一人雇い、専用の処理を作る", "result": "初めて従業員を雇った。入社初日の資料は、先方の集計ルール全四十ページ。" },
          "GR004-C02": { "label": "書式を統一し、今の顧客に絞る", "result": "特注は引き受けず、毎週の集計を予定どおり納めた。" }
        }
      },
      "title": "大口一社に寄せる？",
      "text": "大口顧客から、専用機能を条件に契約したいと言われた。注文書は厚い。いまの顧客から聞いた改善の要望も、同じくらい積み上がっている。",
      "choices": [
        {
          "id": "GR004-C01",
          "label": "専用機能を受け入れ、大口契約を結ぶ",
          "result": "売上は伸びた。専用機能の問い合わせも増え、対応できるチームを整える必要が出てきた。",
          "action": "expand",
          "personIncome": 12,
          "personExpense": 0,
          "companyRevenue": 47,
          "companyExpense": 26,
          "fundedRevenue": 495,
          "fundedExpense": 377,
          "stat": "skill.sales",
          "delta": 4,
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
          "stat": "skill.product",
          "delta": 4,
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
          "stat": "skill.management",
          "delta": 5,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "WK004-C02",
          "label": "今の担当を続け、副業の有料検証を試す",
          "result": "引き受ける仕事の範囲を守り、終業後に小さな有料の試験導入を行った。将来の独立を考える材料ができた。",
          "action": "pilot",
          "personIncome": 4,
          "personExpense": 2,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "skill.sales",
          "delta": 4,
          "sideBusiness": true,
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
          "stat": "health",
          "delta": 5,
          "sideBusiness": false,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    }
  }
};
