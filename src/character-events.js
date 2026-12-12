// Synced from the project Drive sheet “12. 主人公選択・先輩創業者と投資家のイベント”.
const CHARACTER_EVENTS = {
  "mentor": {
    "event": {
      "event_id": "ST011",
      "title": "先輩創業者の名刺",
      "description": "交流会の帰り際、女性創業者の先輩が声をかけてきた。「最初の一社を探してるなら、顔をつなげるよ。資金の話なら、議事録を嫌がらない人も知ってる」",
      "career_conditions": "STUDENT",
      "other_conditions": "avatar=woman AND flag.startup_interest=true",
      "weight": 100,
      "priority": 95
    },
    "art": "assets/events/ST011.png",
    "choices": [
      {
        "choice_id": "ST011-C01",
        "event_id": "ST011",
        "label": "顧客候補を紹介してもらう",
        "display_order": 1
      },
      {
        "choice_id": "ST011-C02",
        "event_id": "ST011",
        "label": "投資家を紹介してもらう",
        "display_order": 2
      },
      {
        "choice_id": "ST011-C03",
        "event_id": "ST011",
        "label": "お礼を伝え、今は自分で進める",
        "display_order": 3
      }
    ],
    "outcomes": [
      {
        "outcome_id": "ST011-C01-O01",
        "choice_id": "ST011-C01",
        "result_text": "先輩が、同じ課題に悩む会社につないでくれた。先方は試作品を見てくれるという。",
        "base_weight": 100,
        "elapsed_months": 0,
        "set_flags": "mentor_customer"
      },
      {
        "outcome_id": "ST011-C02-O01",
        "choice_id": "ST011-C02",
        "result_text": "先輩は、事業の数字で話ができる投資家を紹介してくれた。売上が立ったら、正式な面談を申し込める。",
        "base_weight": 100,
        "elapsed_months": 0,
        "set_flags": "mentor_investor"
      },
      {
        "outcome_id": "ST011-C03-O01",
        "choice_id": "ST011-C03",
        "result_text": "連絡先を交換し、今日は帰ることにした。先輩が最後に言う。「困ったら連絡して。相談は資本政策に響かないから」",
        "base_weight": 100,
        "elapsed_months": 0,
        "set_flags": ""
      }
    ]
  },
  "investor": {
    "id": "CO004",
    "title": "投資面談の帰り際",
    "text": "売上の説明をしていたのに、投資家は容姿の話を始めた。面談の最後に言う。「続きは二人きりの会食で。そういう場の方が、本音で話せるでしょ？」",
    "art": "assets/events/CO004.png",
    "choices": [
      {
        "id": "CO004-C01",
        "label": "事業の話に戻し、条件を書面で確認する",
        "result": "会食は断り、条件を書面で確認した。投資は正式な手続きでまとまった。",
        "decision": "fund"
      },
      {
        "id": "CO004-C02",
        "label": "同席者を入れて、正式な面談を申し込む",
        "result": "同席者と議事録のある面談に切り替えた。話題が売上と事業計画に戻り、出資条件がまとまった。",
        "decision": "fund"
      },
      {
        "id": "CO004-C03",
        "label": "交渉を切り上げ、別の投資家を探す",
        "result": "その場の交渉を終えた。創業者仲間から、事業の話ができる別の投資家を紹介してもらった。",
        "decision": "redirect"
      }
    ]
  }
};
