// Artwork is chosen only from the visible prompt and the recorded outcome.
// Looking up a picture must never advance a random draw or change a decision.
const campusPictures = {
  ST002: {savings:'festival','family-home':'cards','work-contact':'intro'},
  ST005: {'family-home':'badge','work-contact':'shift-wage'},
  ST007: {savings:'lecture','work-contact':'alumna'},
};

// The campus set has distinct scenes for each starting background.
function studentArtwork(s, event) {
  const id = event.event_id;
  const avatar = avatarId(s);
  let subject = campusPictures[id]?.[s.background] ?? `${id}-${avatar}`;
  if (['cards', 'intro', 'badge'].includes(subject)) subject = `${subject}-${avatar}`;
  if (id === 'ST006') subject = `suit-${avatar}`;
  if (id === 'ST007') {
    // A mentor's introduction overrides the background-specific customer.
    if (s.flags.mentor_customer) subject = `invoice-${avatar}`;
    else if (event.title === ALUMNI_PILOT[0]) subject = `ST007-${avatar}`;
    else if (s.background === 'family-home') subject = `father-${avatar}`;
  }
  if (id === 'ST009' && pursuingStartup(s)) subject = `ST009-startup-${avatar}`;
  if (id === 'ST010') subject = `career-fork-${avatar}`;
  if (id === 'ST011') subject = id;
  return `assets/events/student/${subject}.webp`;
}

const workplacePortraits = new Set([
  'office','holders','copier-desk','walkout','ceremony',
  'spinner','zage','zbankruptcy','zbootstrapped','zclosure','zdeparture','zipo','zoust','zreunion','zsale','zshort-sale','zteam-ipo','zvoluntary',
  'LG003','LG004','SU009','large','startup','incorporated','solo','duo','dad-contract','small-change',
  'seed','series_a','series_b','series_c','timezone',
]);
const workplaceScenes = new Set([
  'BR001','BR002','BR003','BV001','BV002','BV003','CB003','CB004',
  'CB005','CO001','CO002','CO003','CO004','CO005','CO006','CO007',
  'CO008','EX001','EX003','EX004','FA001','FA002','FA003','FD003',
  'FD005','FS001','FS002','FS003','FS004','FS005','FS006','FS007',
  'FS008','FS009','FS010','FS011','FS012','FS013','FS014','FS015',
  'FS016','FS019','FS020','FS021','FS022','FS023','FS024','FS025',
  'FS026','FS027','FS028','FS029','FS030','GB001','GB002','GB003',
  'GB004','GB005','GB006','GR001','GR002','GR003','GR004','IP001',
  'IP002','LC104','LF002','LP001','LP002','LY001','LY002','LY003',
  'LY004','LY006','LY007','LY008','LY009','LY010','LY011','LY012',
  'LY013','LY014','LY015','MA001','NW001','NW002','OP001','OP002',
  'OP003','OP004','OP005','OP006','OP007','OP008','OR001','OR002',
  'PF001','PL001','PL002','PL003','PL004','PL005','PL006','PL007',
  'PL008','PL009','PL010','PL011','PL012','PS001','PS002','PS003',
  'PS004','PS005','PS006','PS007','PS010','PS011','PS012','PS013',
  'PS014','PS015','PS016','PS017','PS018','PS019','PS020','PS021',
  'PS022','PS024','PS025','PS027','PS028','PS029','PS030','PS031',
  'PS032','RC001','RE001','RK001','RK002','RK003','RP001','RP002',
  'RP003','RP004','RP005','RP006','RP007','RP008','RP009','RP010',
  'RP011','RP012','SA001','SA002','SA003','SA004','SA005','SA010',
  'SA011','SA013','SA014','SA016','SA017','SA018','SA019','SA020',
  'SA021','SA022','SA024','SA025','SA026','TE001','TE002','TE003',
  'LG001','LG002','LG005','LG006','LG007','LG008','WV001','WV002','WV003',
  'SU001','SU002','SU003','SU004','SU005','SU006','SU007','SU008','SU010','SU011','SU012',
  'WK003','WK004','WK006',
  'VC001','SA006','SA007','SA008','SA009','FS017','FS018','GX001','GX002',
  'CB001','PS008','PS009',
  'HT001','HT002','HT003','HT004','HT005','HT006','HT007','HT008','HT009',
  'HT010','HT011','HT012','HT013','HT014','HT015','HT016','HT017','HT018',
]);

// The same event ID can refer to different offers depending on earlier decisions.
const workplacePrompts = {
  '「一緒に住まない？」':'floorplan',
  '最初の一人、何を任せる？':'spinner',
  '取引先がうちの製品を改名':'TE002',
  '見積もりの確認、全部自分宛て':'solo',
  '友人から二度目の紹介料？':'split',
  '取引先が実家に電話':'dad-call',
  '日曜の朝六時に父から催促':'dad-call',
  '大手が機能の独占を希望':'GR004',
  '月末の問い合わせに人手不足':'BV002',
  '月末に問い合わせが殺到':'auto-support',
  '一人でどこまで受注する？':'solo',
  '友人との新作、次も作る？':'sketch',
  '次の講師は誰にする？':'tutor',
  '金曜の開発を続ける？':'fridaylab',
  '金曜に限って商談の誘い':'friday',
  '新人研修、誰がやる？':'trainingday',
  '支店同士で値下げ合戦':'BV003',
  '更新のたびに代理店手数料':'renewal',
  '更新の話が系列各社に広がる':'CB004',
  'そろそろ営業を一人雇う？':'BR002',
  '人を雇って新規開拓する？':'CO003',
  '海外拠点の朝礼は深夜2時':'timezone',
  '新人研修は誰の仕事？':'training',
  '競合のチームが転職希望':'lateral',
  '投資家から幹部候補が来た':'executive',
  '3億円で採用を増やす？':'expansion',
  '新入社員が全員「一人目」':'first-sales',
  '「軽微な変更」がシート14枚':'small-change',
  '自動販売の裏で電話が鳴る':'auto-support',
  '契約更新に父が口を出す':'dad-contract',
  '退職届の提出期限':'deadline',
  '相棒「退職日、いつにする？」':'partner',
  '投資家「もう会社作った？」':'backer',
  '保守の仕事で独立する？':'support',
  '前職から最初の発注書':'order',
  '退職日に同僚と会社を作る':'colleague',
  'ボツ企画に取引先が興味':'rejected',
  '退職日にアプリの相談が来た':'fax',
  '父が一千万円の出資を申し出た':'family',
  '友人「客を三社紹介するよ」':'friends',
  '開発も営業も私一人':'office',
  '二人で創業、営業はどっち？':'duo',
  '二社目の最初の売上':'second',
  '実演はできた。見積書がない':'quote',
};

function workArtwork(name, avatar) {
  const suffix = workplacePortraits.has(name) ? '-' + avatar : '';
  return `assets/events/work/${name}${suffix}.webp`;
}

const laterScenes = {
  'HT007':'walkout',
  'LY005':'RP009',
  'EX002':'locked',
  'IP003':'RP003',
  'OP009':'LF002',
  'SA012':'PS018',
  'SA015':'HT007',
  'SA023':'SA019',
  'CB002':'HT013',
  'NW003':'HT015',
  'LC101':'SA008',
  'LC102':'RK003',
  'LC103':'LC104',
  'LC105':'zdeparture',
  'LC106':'LY015',
  'PF101':'OP001',
  'PF102':'GB002',
  'PF103':'SA006',
  'PF104':'SA007',
  'FD001':'RE001',
  'FD002':'notary',
  'FD004':'GB002',
  'GR005':'GR001',
  'LP003':'OP006',
  'LP004':'SA006',
  'LP005':'vacation',
  'LP006':'SA019',
  'LP007':'SA007',
  'LP008':'RE001',
  'LP009':'GB002',
  'LP010':'debit',
  'LP011':'RP005',
  'LP012':'RP012',
  'LF001':'PL010',
  'PS023':'IP001',
  'PS026':'IP001',
  'RT001':'zvoluntary',
  'AD001':'LY007',
  'AD002':'SA008',
  'WK005':'WK004'
};

function eventArtwork(id, art, avatar, title) {
  // Some event IDs have different prompts depending on earlier decisions.
  const subject = workplacePrompts[title] ?? laterScenes[id];
  if (subject) return workArtwork(subject, avatar);
  if (workplacePortraits.has(id) || workplaceScenes.has(id)) return workArtwork(id, avatar);
  return art ?? `assets/events/${id}.png`;
}

// Match the founder's share of the sale, not just the price in the headline.
function salePicture(sale) {
  return sale && (sale.proceeds <= 0 || sale.proceeds < sale.equityValue * .1) ? 'short-sale' : 'sale';
}

// The epilogue and its downloadable card use the same frame. Group by subject
// so that callbacks can also share their original event artwork.
const endingPictures = {
  reunion:['上場祝いは二次会から','同窓会は経費で'],
  confess:['退職届の裏に入社日'],
  locked:['元社長のパスワード','会社を残して、席を譲った','秘密の質問、答え合わせ'],
  'dad-call':['一代で築いた会社','紹介料は帰省一回','日曜の電話は私用です','実家が物言う株主に'],
  split:['最後の決裁は私だけで','最後まで会計係','あの晩の割り勘','時価総額で割り勘'],
  receipt:['二人で頼んだ一番高いコース','負けた相手が味方になった'],
  vacation:['旅の合間に社長業','長期休暇も仕事のうち','会社は小さく、休みは長く','休暇届は社員から'],
  bootstrapped:['ひとり株主、最後の一票'],
  'first-payment':['売った翌日に初課金'],
  guarantee:['個人保証だけ現役','銀行の担当は辞めなかった','二人で始めて一人で完済へ','最後に自動化できたもの'],
  forwarded:['無断転載の常連','転送しても困らない資料'],
};
const endingStories = {
  ledger:['父、今日からエンジェル投資家','父と最後の取締役会','親へのプレゼン、最終回'],
  chair:['留守番の引き継ぎ'], copier:['最後まで離れなかった一社'], framed:['古巣の支払日'],
  debit:['最後の自動引き落とし'], notary:['二社目の報告'], flowers:['退職届の続き'], wedding:['ご祝儀の回収率'],
  lecture:['卒業してから必修科目','教授に送った英語版','学生時代の私に拍手','二社目の私に届いた手紙'],
  parents:['旅先でもうちの子自慢','父からの電話は旅行の相談'], trip:['会社案内の表紙'],
  dinner:['給料日が楽しみな社長','紹介料なしの飲み会','友人と初めての共同作業','二度目の創業記念日'],
  book:['今度は本名で出した','今度は印税が入る','同窓会の肩書きは作家','元相棒から星ひとつ'],
  competitor:['元相棒、現ライバル','最後の顧客は宿敵だった'], partners:['二人だけの株主総会','相棒の休みは私の出番'],
  introductions:['わが家の初代営業部長'], HT013:['投資家のリスク分散'], HT012:['最後の請求書は受け取る側'],
  OP003:['撤退理由に一票'], PL009:['運動会の常連','写真の外の応援団','砂場の指定席'],
  PL004:['最後の未決議事項'], PS032:['二人分の鍵、その後'], FS008:['週休三日の会社説明会'],
  PS017:['私が却下した看板商品'], PS022:['今度は解禁時間どおり'],
};
const endingCallbacks = {
  LC104:['全員の予定が合う日'], BR003:['目覚ましを捨てた月曜日','土曜日を取り戻した','売らなかった月曜日','会社を売って月曜を買った'],
  PF001:['売却後もバグ修正','上場初日もバグ修正','学生時代の作品が現役','金曜日だけの会社','仕事は週休ゼロ日'],
  textbook:['流出先から入金'], paid:['廃業初日、いきなり受注'],
  birthday:['誕生日休暇、三分'], flight:['いちばん高いキャンセル料'],
  LF002:['今度の相棒は留守電','週末も営業中','社長の代わり、募集中'],
  'partners-start':['やり直した先にいた右腕'], EX001:['買い物上手の授業料','買った会社ごと売りました'],
};
const classicEndings = {
  mother:['投資家の育て方'], overtime:['一番高く売れた残業'], review:['元上司の人事評価'],
  reservation:['最後に名前が残った場所','残ったのは予約だけ'], promise:['最後まで残った約束'],
  rules:['昔の私に稟議を却下された'], rival:['市場が小さすぎたおかげ'],
};
const classicCallbacks = {
  RP003:['父の講演料は別会計'], RP001:['元相棒の査定額'], RP010:['次の社長の公約'],
  PL006:['社長の帰宅時間'], supper:['自宅から会社を追い出した'], track:['元主将との朝練、再開'],
  fishing:['土曜の電話は釣りの誘い'], 'support-call':['休日当番からの戦力外通告'], SU008:['前職の株で手に入れた休日'],
  ST009:['世界を変える予定だった'],
};

const epilogueSubjects = {
  'reunion':'zreunion',
  'bootstrapped':'zbootstrapped',
  'wedding':'RP006',
  'trip':'LY014',
  'introductions':'CB005',
  'OP003':'RP007',
  'PS032':'PL002',
  'PS017':'LY013',
  'LC104':'dinner',
  'BR003':'monday',
  'PF001':'bug',
  'paid':'GB002',
  'partners-start':'partners',
  'EX001':'MA001',
  'SU008':'vacation',
  'ST009':'grad'
};
const epilogueFrames = new Map();
for (const subjects of [endingPictures, endingStories, endingCallbacks, classicEndings, classicCallbacks]) {
  for (const [name, titles] of Object.entries(subjects)) {
    const subject = epilogueSubjects[name] ?? name;
    for (const title of titles) epilogueFrames.set(title, avatar => workArtwork(subject, avatar));
  }
}

function endingArtwork(title, reason, avatar, sale) {
  const frame = epilogueFrames.get(title);
  if (frame) return frame(avatar);
  return outcomeArtwork(reason, avatar, sale);
}

function outcomeArtwork(reason, avatar, sale) {
  const name = reason === 'sale' ? salePicture(sale) : reason;
  return workArtwork(name === 'ipo' ? 'ceremony' : 'z'+name, avatar);
}
