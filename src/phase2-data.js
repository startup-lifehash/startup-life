// 試遊用イベントと仮数値のスナップショット
// 正本はプロジェクトのDriveフォルダにある「09. Phase 2 試遊データ（ドラフト）」
const PHASE2_DATA = {
  "settings": {
    "trialMonths": 3,
    "livingCost": 12,
    "largeSalary": 26,
    "startupSalary": 23,
    "defaultSalary": 23,
    "graduationMonth": 9
  },
  "events": {
    "WK001": {
      "title": "初出勤、最初の一カ月",
      "text": "最初の出社日。招待されたチャットは12個。どれが仕事用で、どれが雑談用かを聞ける人はまだいない。今月はどう動く？",
      "choices": [
        {
          "id": "WK001-C01",
          "label": "担当業務を覚える",
          "result": "手順書のリンクをたどった先に、ようやく現在の手順書があった。少しずつ一人で作業できるようになった。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.product",
          "delta": 3,
          "sideBusiness": false
        },
        {
          "id": "WK001-C02",
          "label": "同期や他部署に会いに行く",
          "result": "誰に何を聞けばいいか分かってきた。名前を覚える方が、チャットの検索より早いこともある。",
          "personIncome": 0,
          "personExpense": 1,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "network",
          "delta": 5,
          "sideBusiness": false
        }
      ]
    },
    "WK002": {
      "title": "定時のあとに",
      "text": "勤務の流れが見えてきた。帰宅して時間を使える先は、本業の勉強か、横で育てる小さな事業か。",
      "choices": [
        {
          "id": "WK002-C01",
          "label": "今月は本業に集中する",
          "result": "仕事の段取りを覚え、どの会議で物事が決まるのか見えてきた。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.management",
          "delta": 4,
          "sideBusiness": false
        },
        {
          "id": "WK002-C02",
          "label": "終業後に事業を試す",
          "result": "終業後の机でもう一つの仕事を始めた。試作品が一歩進んだ。",
          "personIncome": 0,
          "personExpense": 2,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.product",
          "delta": 5,
          "sideBusiness": true
        }
      ]
    },
    "FD001": {
      "title": "まだ法人のない事業",
      "text": "看板も会社の口座もない。目の前にあるのは試作品と、自分の生活費だ。最初の一カ月をどう使う？",
      "choices": [
        {
          "id": "FD001-C01",
          "label": "顧客候補に話を聞く",
          "result": "試作品を見せず、まず困りごとを聞いた。自分が考えていた課題と少し違っていた。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.sales",
          "delta": 4,
          "sideBusiness": false
        },
        {
          "id": "FD001-C02",
          "label": "小さく有料で試す",
          "result": "個人で少額の試験導入を引き受けた。売上と作業費が同じ月に立った。",
          "personIncome": 4,
          "personExpense": 2,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.sales",
          "delta": 5,
          "sideBusiness": false
        },
        {
          "id": "FD001-C03",
          "label": "短期の受託で生活費を補う",
          "result": "事業案の検証に使う時間が減った分、今月の生活費をまかなえた。",
          "personIncome": 12,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.product",
          "delta": 2,
          "sideBusiness": false
        }
      ]
    },
    "FD002": {
      "title": "会社の口座を作る？",
      "text": "検証を続けるうちに、取引を法人で受ける案が出てきた。出資に使うお金は、いまは自分の生活費と同じ口座にある。",
      "choices": [
        {
          "id": "FD002-C01",
          "label": "自己資金を出して法人を設立する",
          "result": "自分の口座から会社の口座に出資した。最初の事業費は会社が支払った。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 10,
          "companyRevenue": 0,
          "companyExpense": 2,
          "stat": "skill.management",
          "delta": 4,
          "sideBusiness": false
        },
        {
          "id": "FD002-C02",
          "label": "個人のまま試験導入を続ける",
          "result": "法人化を保留し、個人で小さな試験導入を続けた。対価と費用を自分の口座で管理した。",
          "personIncome": 4,
          "personExpense": 1,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.product",
          "delta": 3,
          "sideBusiness": false
        },
        {
          "id": "FD002-C03",
          "label": "短期の受託で生活費を補う",
          "result": "法人化の判断を先に延ばし、個人で受けた仕事の収入を生活費に充てた。",
          "personIncome": 12,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.product",
          "delta": 2,
          "sideBusiness": false
        }
      ]
    },
    "FD003": {
      "title": "法人の月末",
      "text": "今月は会社の口座から事業費が落ちる。少し広げて売上を狙うか、手の届く顧客に絞るか。自分の生活費も別にかかる。",
      "choices": [
        {
          "id": "FD003-C01",
          "label": "試験導入の顧客を増やす",
          "result": "営業に時間を割き、新しい試験導入を得た。売上と導入費の両方が法人の口座に反映された。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 6,
          "companyExpense": 3,
          "stat": "skill.sales",
          "delta": 5,
          "sideBusiness": false
        },
        {
          "id": "FD003-C02",
          "label": "既存の顧客に絞って運営する",
          "result": "新規営業を抑え、費用を絞った。既存の試験導入にていねいに対応する時間が取れた。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 3,
          "companyExpense": 1,
          "stat": "skill.product",
          "delta": 3,
          "sideBusiness": false
        }
      ]
    }
  }
};
