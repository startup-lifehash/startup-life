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
  return {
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
