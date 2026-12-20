// Mood and age are shared by the HUD, milestone scene and exported card.
function founderLook(s) {
  const age = Math.floor(phase2AgeMonths(s)/12);
  const happiness = s.stats.happiness;
  const shock = ['bankruptcy','oust'].includes(s.phase2?.ending?.reason);
  return { avatar:avatarId(s), stage:age<26 ? 0 : age<33 ? 1 : 2,
    mood:shock || happiness<25 ? 'sad' : happiness<45 ? 'tired' : happiness>=75 ? 'happy' : 'calm' };
}

function portrait(look, large=false) {
  const size = large ? 200 : 36;
  return `<canvas width="${size}" height="${size}" aria-hidden="true" class="${large?'founder-portrait':'founder-icon'}"
    data-founder="${esc(JSON.stringify(look))}"></canvas>`;
}

// Milestones and shared cards use the original character selection sprites.
// Share the decode across scenes. A missing sprite falls back to the HUD art.
const founderSprites = new Map();
function founderSprite(avatar) {
  if (!founderSprites.has(avatar)) {
    const image = new Image();
    image.src = avatarPortrait(avatar);
    founderSprites.set(avatar, image.decode().then(() => image, () => null));
  }
  return founderSprites.get(avatar);
}

function drawPortrait(canvas) {
  const look = JSON.parse(canvas.dataset.founder);
  const ctx = canvas.getContext('2d');
  if (canvas.width===36) return paintFounder(ctx,look);
  founderSprite(look.avatar).then(sprite => paintSceneFounder(ctx,look,sprite,0,0,canvas.width));
}

function paintSceneFounder(ctx, look, sprite, x, y, size) {
  if (!sprite) return paintFounder(ctx,look,x,y,size);
  const {avatar,stage,mood}=look;
  const woman=avatar==='woman';
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size/100,size/100);
  // The two 144px sprites have different transparent margins. Align the shoulders.
  ctx.translate(woman?-24:-19,woman?-20:-24);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(sprite,0,0);
  const box=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const ink='#282037', mouth='#96364a';
  const eyeY=woman?71:76, right=woman?94:92, lipX=woman?85:84, lipY=woman?83:87;
  if (mood==='happy') {
    for (const cx of [76,right]) {
      box('#ffc78e',cx-2,eyeY-5,5,10);
      box(ink,cx-2,eyeY-2,5,2);
      box(ink,cx-4,eyeY,3,2);
      box(ink,cx+2,eyeY,3,2);
      box('#f28a72',cx-3,eyeY+5,6,3);
    }
    box(mouth,lipX-5,lipY-1,10,3);
    box(mouth,lipX-3,lipY+2,6,2);
    box('#f57768',lipX-2,lipY+2,4,2);
  } else if (mood==='sad') {
    box(mouth,lipX-5,lipY+1,2,2);
    box(mouth,lipX+4,lipY+1,2,2);
    box('#78bce6',74,eyeY+4,4,7);
    box('#cdf6ff',75,eyeY+4,2,5);
  } else if (mood==='tired') {
    box('#9b595b',73,eyeY+6,6,1);
    box('#9b595b',right-2,eyeY+6,5,1);
    box('#7ac6e8',53,55,3,9);
    box('#7ac6e8',51,60,7,5);
    box('#e6ffff',52,61,2,3);
  }
  if (stage===2) {
    ctx.lineWidth=2;
    ctx.strokeStyle='#40314c';
    for (const cx of [76,right]) ctx.strokeRect(cx-7,eyeY-6,14,12);
    box('#40314c',83,eyeY-2,right-89,2);
    box('#40314c',61,eyeY-3,8,2);
  }
  ctx.restore();
}

// Small HUD icon.
function paintFounder(ctx, {avatar,stage,mood}, x=0, y=0, size=36) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size/36,size/36);
  const woman=avatar==='woman', sad=mood==='sad', tired=mood==='tired';
  const ink='#1b1635', hair='#382746', light='#66405b', glow='#a65b5a';
  const skin='#ffcb94', shadow='#e78568', coat=['#35345b','#2f3554','#2a233f'][stage];
  const box=(color,left,top,w,h)=>{ ctx.fillStyle=color; ctx.fillRect(left,top,w,h); };
  const rows=(color,top,...pairs)=>pairs.forEach(([l,r],i)=>box(color,l,top+i,r-l+1,1));
  // Jacket, collar, and tie.
  rows(ink,26,[12,24],[9,26],[8,28],[7,29],[6,30],[6,30],[5,31],[5,31],[5,31],[5,31]);
  box(coat,8,31,21,5); box(coat,10,29,16,4); box(coat,7,33,23,3);
  for(let i=0;i<7;i++) {
    box('#fff2d7',14+(i>>1),29+i,12-i,1);
    box('#535580',10+(i>>1),29+i,3,1);
    box('#535580',25-(i>>1),29+i,2,1);
  }
  if (!woman) { box(ink,18,30,4,2); box('#c85a4c',19,31,2,5); }
  else { box(shadow,19,29,3,3); box('#ffc958',26,33,2,2); }
  // Stepped hair silhouette. Side locks and fringe retain the selected avatar.
  rows(ink,1,[14,21],[10,25],[8,27],[6,28],[5,29],[5,30],[4,30],[4,31],[3,31]);
  box(ink,3,10,29,10); box(ink,4,20,27,4); box(ink,7,24,22,2);
  if (woman) { box(ink,3,16,30,9); box(ink,5,24,26,3); box(hair,5,18,26,6); }
  else {
    rows(ink,0,[9,10],[9,13],[10,17],[11,15]);
    rows(ink,6,[3,11],[2,10],[4,11],[5,10]);
    rows(ink,13,[2,9],[1,8],[2,9],[4,8]);
    box(ink,29,6,4,2); box(ink,31,12,3,2);
  }
  box(hair,6,8,23,13); box(hair,9,5,17,9); box(hair,13,3,10,4);
  box(hair,5,11,5,8); box(hair,27,10,3,7);
  box(light,9,6,15,4); box(light,14,4,8,3); box(light,7,10,5,3);
  for(const i of [9,13,19,24]) { box(glow,i,9,2,2); box(light,i+1,8,2,2); }
  if (stage===2) { box('#998096',6,14,2,5); box('#998096',8,13,2,2); }
  box(ink,11,16,19,9); box(ink,13,24,15,3); box(ink,15,27,11,2);
  box(shadow,9,18,19,5); box(skin,10,18,3,3);
  box(skin,14,15,14,10); box(skin,16,25,10,2);
  rows(skin,11,[23,24],[22,25],[20,26],[19,27]);
  rows(skin,12,[17,18],[16,18],[15,18],[14,18]);
  box(hair,13,14,2,5); box(hair,18,12,2,4); box(hair,25,11,2,3);
  if(woman) box('#ffd554',10,23,2,2);
  for(const i of [17,25]) {
    if (mood==='happy') { box(ink,i-1,18,4,1); box(ink,i,17,2,1); }
    else if(tired) { box(ink,i-1,18,4,1); box(shadow,i,20,2,1); }
    else { box(ink,i,17,2,4); if(sad) box('#8dd9f0',i,21,2,2); }
  }
  if (stage===2) {
    for(const i of [14,23]) {ctx.strokeStyle=ink; ctx.lineWidth=1; ctx.strokeRect(i+.5,16.5,6,5);}
    box(ink,20,18,4,1);
  }
  if(mood==='happy') {
    box('#ff896f',15,21,3,1); box('#ff896f',26,21,2,1);
    box('#892f4a',20,22,5,2); box('#f77761',21,24,3,1);
  } else {
    box('#a34446',21,23,3,1);
    if(sad) { box('#a34446',20,24,1,1); box('#a34446',24,24,1,1); }
    if(tired) {box('#7ecbff',7,11,2,5); box('#d8ffff',8,12,1,2);}
  }
  ctx.restore();
}

// Comic illustrations already include the chosen founder in the action.
function comicArtwork(name, avatar, folder='events') {
  return `assets/${folder}/comic/${name}-${avatar}.png`;
}

function endingArtwork(title, fallback, avatar) {
  // The same exit can finish very different stories. Keep the exported card
  // on the exact shot chosen for the epilogue.
  if (title === '上場祝いは二次会から' || title === '同窓会は経費で') {
    return comicArtwork('reunion', avatar, 'endings');
  }
  const epilogues = {
    '投資家の育て方':'mother', '一番高く売れた残業':'overtime',
    '元上司の人事評価':'review', '売った翌日に初課金':'first-payment',
    '無断転載の常連':'forwarded', '転送しても困らない資料':'forwarded',
    '最後に名前が残った場所':'reservation', '残ったのは予約だけ':'reservation',
    '個人保証だけ現役':'guarantee', '銀行の担当は辞めなかった':'guarantee',
    '二人で始めて一人で完済へ':'guarantee',
    'ひとり株主、最後の一票':'bootstrapped', 'わが家の初代営業部長':'bootstrapped',
    '目覚ましを捨てた月曜日':'bootstrapped',
    '最後まで残った約束':'promise', '昔の私に稟議を却下された':'rules', '市場が小さすぎたおかげ':'rival',
  };
  if (epilogues[title]) return 'assets/endings/'+epilogues[title]+'.png';
  const scenes = {
    ...Object.fromEntries(Object.values(REWARD_ENDINGS).map(([name,,art])=>[name,art])),
    'あの晩の割り勘':'PL003','最後まで会計係':'RP004',
    '父の講演料は別会計':'RP003','元相棒の査定額':'RP001',
    '次の社長の公約':'RP010','砂場の指定席':'PL009',
    '学生時代の私に拍手':'first-person/ST004','金曜日だけの会社':'first-person/ST004',
    '最後の決裁は私だけで':'RP004',
    '負けた相手が味方になった':'PL003','買い物上手の授業料':'EX001','同窓会の肩書きは作家':'PL003',
    '元相棒から星ひとつ':'first-person/ST004','今度は印税が入る':'first-person/ST002',
    '電話に出たら、もう朝だった':'LF002','今度の相棒は留守電':'LF002',
    '土曜の電話は釣りの誘い':'LF002','二度目の創業記念日':'PL003','会社は小さく、休みは長く':'PL007','二人で頼んだ一番高いコース':'PL003',
    '親へのプレゼン、最終回':'first-person/ST006','二人分の鍵、その後':'PL010','写真の外の応援団':'PL009','いちばん高いキャンセル料':'PL007','最後の未決議事項':'PL004',
    '運動会の常連':'PL009','社長の帰宅時間':'PL006','自宅から会社を追い出した':'PL010',
    '長期休暇も仕事のうち':'PL007','旅の合間に社長業':'PL007','相棒の休みは私の出番':'PL007',
    '友人と初めての共同作業':'PL003','元主将との朝練、再開':'PL009','二人だけの株主総会':'PL003',
    '父からの電話は旅行の相談':'PL007','上場初日もバグ修正':'first-person/ST004',
    '学生時代の作品が現役':'first-person/ST004','教授に送った英語版':'first-person/ST002',
    '紹介料なしの飲み会':'PL003','休日当番からの戦力外通告':'LF002',
    '日曜の電話は私用です':'first-person/ST006','休暇届は社員から':'PL007','仕事は週休ゼロ日':'LF002','週末も営業中':'LF002','前職の株で手に入れた休日':'SU008',
    '世界を変える予定だった':'first-person/ST009',
  };
  if (scenes[title]) return 'assets/events/'+scenes[title]+'.png';
  return 'assets/endings/'+fallback+'.png';
}
