// Drive 13 (budget), 44 (backgrounds) and 52 (selection).
const STARTING_PROFILES = {
  "backgrounds": {
    "savings": {
      "title": "技術系の学生",
      "cashMin": 54,
      "cashMax": 58,
      "livingCost": 15,
      "customerContact": false,
      "label": "技術",
      "art": "PS001",
      "strength": "試作品は自分で作れる",
      "drawback": "営業に出ると開発が止まる"
    },
    "family-home": {
      "title": "実家が太い学生",
      "cashMin": 16,
      "cashMax": 19,
      "livingCost": 4,
      "customerContact": false,
      "label": "実家",
      "art": "first-person/ST006",
      "strength": "父に出資を頼める",
      "drawback": "父は経営にも口を出す"
    },
    "work-contact": {
      "title": "人脈の広い苦学生",
      "cashMin": 28,
      "cashMax": 34,
      "livingCost": 12,
      "customerContact": true,
      "label": "人脈",
      "art": "first-person/ST003",
      "strength": "バイト先の常連が顧客候補",
      "drawback": "奨学金と友人への借りがある"
    }
  },
  "contactContext": "バイト先で知り合った人が、試作品を自分の会社で使ってみてくれた。今日はその感想を聞ける。",
  "partialLivingResult": "短期の受託を終え、今月の生活費の一部に充てた。事業案の検証に使える時間は減った。"
};
