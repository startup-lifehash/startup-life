const LIFE_END_AGE = 60;

function lifeEndingOffer(s) {
  const history = s.phase2.history;
  const last = history.at(-1);
  const milestone = last?.company?.sale ? 'sale'
    : last?.company?.closing ? 'closure'
    : last?.company?.round === 'ipo' ? 'ipo'
    : ['rescue', 'rescueShrink', 'stepDown', 'stepDownShrink', 'oust'].includes(last?.hardThingEffect) ? 'oust' : null;
  const seen = s.phase2.endingOffers ?? [];
  if (milestone && !seen.includes(history.length)) return { reason: milestone, key: history.length };
  const assets = phase2Round(s.stats.cash - (s.stats.debt ?? 0));
  if (assets >= 10000 && !seen.includes('fire')) return { reason: 'fire', key: 'fire' };
  if (s.stats.happiness <= 15 && !seen.includes('strain')) return { reason: 'strain', key: 'strain' };
  return null;
}

function finishLife(s, reason) {
  if (s.phase2.ending) return;
  s.phase2.ending = { reason, age: Math.min(LIFE_END_AGE, Math.floor(phase2AgeMonths(s) / 12)) };
  s.screen = 'phase2-complete';
}

function finishAtAgeLimit(s) {
  if (phase2AgeMonths(s) < LIFE_END_AGE * 12 || phase2Finished(s)) return false;
  finishLife(s, 'age');
  return true;
}

function endingFacts(s, company) {
  const history = s.phase2.history;
  const sales = history.filter(entry => entry.company?.sale);
  const closures = history.filter(entry => entry.company?.closing);
  const reason = s.phase2.ending?.reason ?? 'age';
  const previousSale = sales.at(-1)?.company;
  const rounds = history.filter(entry => entry.company?.raised);
  const eventIds = new Set(history.map(entry => entry.eventId));
  const choices = new Set(history.map(entry => entry.choiceId));
  return {
    eventIds, choices, recovered: closures.length > 0 && Boolean(s.company),
    studentDebt: Math.max(0, (s.stats.debt ?? 0) - phase2GuaranteeBalance(s)),
    profitable: Boolean(s.company && phase2OperatingBalance(s.company) > 0),
    personalCash: s.stats.cash, staffPeak: Math.max(0, ...history.map(entry =>
      Math.max(entry.company?.employees ?? 0, entry.company?.employeesBefore ?? 0))),
    fundsRaised: rounds.reduce((sum, entry) => sum + (entry.company.raised ?? 0), 0),
    currentStaffPeak: s.company ? Math.max(0, ...phase2CompanyHistory(history).map(entry => entry.company?.employees ?? 0)) : 0,
    founder: s.phase2.route === 'founder',
    reason, sales: sales.length, closures: closures.length, staff: company.employees ?? 0,
    previousSale, bootstrapSale: Boolean(previousSale && !history.slice(
      history.findLastIndex(entry => entry.company?.closing ||
        entry.company?.sale && entry.company !== previousSale) + 1,
      history.findLastIndex(entry => entry.company === previousSale)
    ).some(entry => entry.company?.raised)),
    upperRound: rounds.some(entry => ['series_b', 'series_c'].includes(entry.company.round)),
    rounds: rounds.length, listed: history.some(entry => entry.company?.round === 'ipo'),
    asset: phase2Round(s.stats.cash - (s.stats.debt ?? 0)), happiness: s.stats.happiness,
    age: s.phase2.ending?.age ?? Math.floor(phase2AgeMonths(s) / 12),
    share: s.company?.ownershipPct ?? previousSale?.ownershipBefore ?? 100,
    guaranteeBalance: phase2GuaranteeBalance(s), companyCash: company.cash ?? 0,
    customer: phase2HasCustomer(s), advisor: s.phase2.route === 'advisor',
    hiredCeo: s.phase2.route === 'ceo', partner: history.some(entry => entry.lifeSignal === 'partner'),
    majorValuation: Math.max(s.company?.valuation ?? 0, ...sales.map(entry => entry.company.sale.equityValue)),
    yearsSeed: history.filter(entry => entry.company?.growthScale === 'seed')
      .reduce((total, entry) => total + (entry.elapsedMonths ?? 1), 0) / 12,
  };
}

// Ordered so specific outcomes take precedence over general financial results.
const LIFE_TITLES = [
  ['金はある。友達はいない。', '残高の通知は毎日来る。誕生日の通知は来なかった。', f => f.asset >= 100000 && f.happiness <= 10],
  ['元代表取締役', '名刺は刷り直した。入館証の更新は断られた。', f => f.reason === 'oust'],
  ['VCのポートフォリオの傷', '投資先一覧の社名だけ、クリックできなくなった。', f => f.reason === 'closure' && f.upperRound],
  ['七転び八起き', '法人番号の控えが、ようやく役に立つ順に並んだ。', f => f.closures >= 2 && (f.listed || f.sales || f.companyCash >= 5000)],
  ['ユニコーン創業者', '評価額の桁が増えた。精算書の行数も増えた。', f => f.majorValuation >= 10000000],
  ['株主のための人生', '売却額の見出しは大きい。分配表の自分の行は小さい。', f => f.sales && f.share < 30],
  ['連続起業家', '次の会社名は、もうドメインだけ取ってある。', f => f.sales >= 2],
  ['会社は100億円。家賃は今月分。', '評価額のニュースには、自分の振込先が載っていなかった。', f => f.majorValuation >= 1000000 && !f.sales && f.personalCash <= 20],
  ['売却のお知らせに返信できない', '先に振り込まれたのは、成功談の取材謝礼だった。', f => f.reason === 'sale' && f.previousSale?.sale.equityValue >= 100000 && f.previousSale.sale.proceeds < 1000],
  ['四度目の開業届', '開業届をつくる手順には、もう人に聞くところがなかった。', f => f.closures >= 3 && f.founder && !f.guaranteeBalance],
  ['最後の従業員', '全員分の会議を消した。創業当時と同じ人数に戻った。', f => f.staff === 0 && f.currentStaffPeak >= 15 && f.companyCash > 0 && f.founder],
  ['人生のPMF', '店の予約も会社の入金も、今月は一度で決まった。', f => f.profitable && f.staff <= 14 && f.happiness >= 82 && f.asset >= 1000],
  ['静かなる億万長者', '調達のお知らせは書かなかった。入金予定表はずっと更新していた。', f => f.rounds === 0 && f.asset >= 10000 && f.happiness >= 65 && !f.sales],
  ['資料だけ先に上場', '監査の確認事項が、会社の歴史より長くなった。', f => !f.listed && f.eventIds.has('PS028') && f.staff >= 50],
  ['定例の指名打者', '報告書の送信先はいくつもあった。顧客の連絡先は一行だった。', f => f.eventIds.has('SA006') && f.rounds >= 2 && f.happiness <= 43],
  ['最終選考は取締役会', '自分を採用した日より、自分の権限を説明する日のほうが長かった。', f => f.hiredCeo && f.choices.has('LP007-C01')],
  ['受託からの黒字化', '作業一式と書いた請求書が、最初の社員の給料になった。', f => f.choices.has('FD005-C02') && f.profitable && f.staff >= 2 && f.staff < 15 && f.rounds === 0],
  ['称号より先に請求書', '受賞歴は更新しなかった。振込先だけは変えずに済んだ。', f => f.eventIds.has('SA001') && f.asset >= 1000 && f.rounds === 0],
  ['休日の窓口は閉じました', '取引先は月曜まで待ってくれた。自分も待てるようになった。', f => f.eventIds.has('PS007') && f.happiness >= 75 && f.staff < 50],
  ['晩年に初めての休日出勤なし', '子どもに、今日は仕事しないのかと聞かれた。答えはその場で決まった。', f => f.eventIds.has('SA017') && f.happiness >= 65],
  ['競合ではなく元社員です', '会社案内を見比べた。連絡先が変わった人の名前は、どちらにも載っていた。', f => f.eventIds.has('PS021') && f.recovered],
  ['個人の屋号、法人並みの入金', '見積書の肩書きは空欄だった。毎月の振込額は空欄にならなかった。', f => f.founder && !f.sales && f.staff === 0 && f.choices.has('LP009-C02') && f.asset >= 1800],
  ['取引先が先、肩書きは後', '会社名より先に、昔の発注先から年末の挨拶が来た。', f => f.choices.has('LP011-C01') && f.closures && f.happiness >= 68],
  ['赤字より遅い稟議', '承認期限を過ぎても、赤字のほうは毎月更新された。', f => f.eventIds.has('SA024') && !f.profitable && f.staff >= 50],
  ['前職は前回売った会社', '新しい会社の自己紹介から、前の売却額を三度消した。', f => f.eventIds.has('SA025') && f.sales === 1 && f.founder],
  ['週二日の起業家育成', '経験を話した回より、取引先を一件つないだ日のほうが喜ばれた。', f => f.advisor && f.eventIds.has('SA023')],
  ['奨学金の引落日は変わらない', '会社の口座はなくなった。学生時代の口座はそのままだった。', f => f.closures > 0 && f.studentDebt > 0 && f.guaranteeBalance === 0 && f.asset < 200],
  ['若き億万長者', '同期の昇進祝いは、今回は全部出した。', f => f.age < 30 && f.asset >= 10000],
  ['ブートストラップの神', '株主向けの報告書は、最後まで自分宛てだった。', f => f.bootstrapSale && f.asset >= 10000],
  ['上場記念日', '鐘を鳴らした翌朝、決算説明の下書きが届いた。', f => f.reason === 'ipo' && f.happiness >= 50],
  ['鐘のあとも平日', '鐘を鳴らして帰った。通知設定はそのままだった。', f => f.reason === 'ipo'],
  ['小さな会社、大きな幸せ', '定例は一本だけ。全員の予定を口頭で合わせられる。', f => f.staff > 0 && f.staff <= 8 && f.happiness >= 75],
  ['予約表は空白', '来年の予定を聞かれた。初めて、本当に何も入っていなかった。', f => f.reason === 'fire'],
  ['連絡先を変更しました', '自動返信の最終行から、携帯番号を消した。', f => f.reason === 'strain'],
  ['起業しなければよかった', '勉強代というには、請求書が多かった。', f => f.happiness <= 15 && f.asset < 1000],
  ['個人保証だけ現役', '会社の電話は解約した。銀行からは個人の番号にかかってくる。', f => f.closures && f.guaranteeBalance > 0],
  ['閉鎖のお知らせ', 'サービス終了の告知が、いちばん読まれた。', f => f.reason === 'closure'],
  ['静かなる勝者', '取材依頼は来ない。入金は予定どおり来る。', f => f.asset >= 20000 && f.happiness >= 70 && !f.listed],
  ['上場済み、返信は明日', '株主への返事より先に、夕食の予約を入れた。', f => f.listed && f.happiness >= 65],
  ['IR資料の最終版', '最終版のファイルが、今度こそ最終版になった。', f => f.listed],
  ['引き継ぎ先は買い手', '管理者権限を渡した。通知だけは翌日も来た。', f => f.reason === 'sale'],
  ['二度目の初日', '設立書類の下書きだけは前職から持ち出せた。自分の会社だった。', f => f.closures && f.companyCash > 0],
  ['資金調達のプロ', '調達の投稿は伸びた。会計の打ち合わせも伸びた。', f => f.rounds >= 3 && f.companyCash > f.asset * 5],
  ['オフィスが二フロア', '新しい会議室は増えた。会議も増えた。', f => f.staff >= 150],
  ['永遠のシード期', '次のラウンドは、次の四半期から検討することになった。', f => f.yearsSeed >= 8],
  ['週二日の肩書き', '月曜と木曜だけ、代表に意見を言う。', f => f.advisor],
  ['二社目は雇われ社長', '今回は退任の手続きまで契約書に書いてある。', f => f.hiredCeo],
  ['食卓に間に合った', '最後の通知は、夕食ができたという連絡だった。', f => f.partner && f.happiness >= 72],
  ['法人番号のない商売', '屋号がなくても、入金通知には名前が出る。', f => f.staff === 0 && f.customer],
  ['最終営業日', '明日の予定表に、定例は入っていない。', () => true],
];

function endingCareerFact(facts) {
  if (facts.previousSale) {
    const sale = facts.previousSale.sale;
    if (Number.isFinite(sale.equityValue) && Number.isFinite(sale.proceeds)) {
      return '最後の売却 ' + phase2LargeMoney(sale.equityValue) +
        '／本人の受取 ' + phase2LargeMoney(sale.proceeds) + '（税引前）';
    }
    return '売却した会社 ' + facts.sales + '社';
  }
  if (facts.closures) return '清算した会社 ' + facts.closures + '社';
  if (facts.fundsRaised) return '累計調達 ' + phase2LargeMoney(facts.fundsRaised) + '／最多従業員 ' + facts.staffPeak + '人';
  return facts.choices.has('FD005-C02') ? '受託の仕事から有料の試験導入を獲得' : '';
}
