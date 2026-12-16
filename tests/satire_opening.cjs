// Run with Node. Pass a checkout path and --report-only to measure the previous release.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = process.argv.slice(2).find(arg => !arg.startsWith('--')) ?? path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const rules = Array.from(html.matchAll(/<script src="(src\/[^?]+)\?/g), match =>
  fs.readFileSync(path.join(root, match[1]), 'utf8')
).join('\n');
const data = html.match(/id="game-data" type="application\/json">([^\n]+)<\/script>/)[1];
const inline = html.split('<script>')[1].split('validate();\nstate')[0];
const document = { getElementById: () => ({ textContent: data }), querySelector: () => ({}) };
const context = vm.createContext({ document, console, assert, reportOnly: process.argv.includes('--report-only') });

vm.runInContext(rules + '\n' + inline + '\n(' + measure.toString() + ')()', context);

function measure() {
  const studentPriorities = new Set(['ST001-C03', 'ST009-C03', 'ST007-C01', 'ST003-C01']);
  const founderPriorities = new Set([
    'FD001-C02', 'FD002-C01', 'FD004-C03', 'CO001-C03', 'CO003-C01', 'GR001-C01', 'GR002-C01',
    'GR004-C02', 'GX001-C01', 'GX002-C01', 'IP001-C01', 'IP002-C01', 'EX001-C02', 'RK003-C02',
  ]);

  function play(seed, growth) {
    const s = profile(seed);
    const rng = { rng: seed ^ 345267 };
    nextEvent(s);
    while (s.career === 'STUDENT') {
      const choices = choicesFor(s.pending);
      const preferred = growth && choices.find(choice => studentPriorities.has(choice.choice_id));
      choose(s, (preferred || pick(rng, choices)).choice_id);
      nextEvent(s);
    }
    startPhase2(s);
    let repeat = 0;
    let prior = null;
    let priorForced = null;
    const counts = { pressure: 0, privatePressure: 0, hardThings: 0, fd004Repeat: 0, forcedRepeat: 0 };
    for (let attempt = 0; attempt < 145 && !phase2Finished(s); attempt++) {
      const event = phase2Event(s);
      assert.deepEqual(Object.keys(s.stats).sort(), ["cash", "debt", "happiness"]);
      assert.ok(Object.values(s.stats).every(Number.isFinite));
      if (!reportOnly && (['HT004', 'HT014'].includes(event.id) || event.title === PHASE2_DATA.events.CO002.title)) {
        const runway = phase2Runway(s.company);
        assert.ok(runway !== null && runway <= 1, 'False corporate emergency ' + event.id);
      }
      const allowed = event.choices.filter(choice => !phase2Statement(s, resolvedPhase2Choice(s, event, choice)).reason);
      assert.ok(allowed.length, `No choices: seed ${seed}, ${event.id}`);
      const seriesAChoice = s.company?.seriesAFunded ? 'GR003-C02' : 'GR003-C05';
      const preferred = growth && allowed.find(choice => founderPriorities.has(choice.id) || choice.id === seriesAChoice);
      const choice = preferred || pick(rng, allowed);
      const before = s.phase2.history.length;
      resolvePhase2Choice(s, choice.id);
      if (pendingInvestorMeeting(s)) finishInvestorMeeting(s, pick(rng, CHARACTER_EVENTS.investor.choices).id);
      if (s.phase2.history.length > before) {
        repeat = event.id === prior ? repeat + 1 : 1;
        prior = event.id;
        if (event.id === 'FD004' && repeat === 3) counts.fd004Repeat++;
        const forced = event.id === 'FD004' && allowed.length === 1 ? choice.id : null;
        if (forced && forced === priorForced) counts.forcedRepeat++;
        priorForced = forced;
        if (HARD_THINGS_DATA.events[event.id]) counts.hardThings++;
        const pressure = PRESSURE_EVENTS[event.id];
        if (pressure) {
          counts.pressure++;
          if (pressure.prerequisite === 'private') counts.privatePressure++;
        }
      }
      nextPhase2(s);
    }
    assert.ok(phase2Finished(s), `Seed ${seed} did not finish`);
    const facts = endingFacts(s, retirementCompany(s));
    const [title] = LIFE_TITLES.find(([, , matches]) => matches(facts));
    const hasGuarantee = s.phase2.history.some(entry => entry.company?.personalGuarantee);
    counts.falseGuarantee = Number(title === '個人保証だけ現役' && !hasGuarantee);
    counts.choices = s.phase2.history.length;
    return counts;
  }

  if (!reportOnly) {
    const s = profile(1);
    s.career = 'FOUNDER';
    s.screen = 'ending';
    startPhase2(s);
    for (const [debt, history, balance] of [[240, [], 0], [50, [50], 50], [290, [50], 50],
      [0, [50], 0], [125, [50, 75], 125]]) {
      s.stats.debt = debt;
      s.phase2.history = history.map(personalGuarantee => ({company: {closing: true, personalGuarantee}}));
      assert.equal(phase2GuaranteeBalance(s), balance);
    }
    s.phase2.history = ['FD001-C01', 'FD002-C03', 'FD004-C02'].map(choiceId => ({
      eventId: choiceId.split('-')[0], choiceId, month: s.months,
    }));
    s.stats.cash = 0;
    assert.equal(phase2Event(s).id, 'FD005');
    const choices = phase2Event(s).choices;
    assert.ok(choices.every(choice => !phase2Statement(s, choice).reason));
    resolvePhase2Choice(s, 'FD005-C02');
    assert.ok(phase2HasCustomer(s));
  }

  if (!reportOnly) {
    const s = profile(42);
    s.career = 'FOUNDER';
    s.screen = 'ending';
    startPhase2(s);
    s.company = { cash: 8000, employees: 0, monthlyRevenue: 25, monthlyExpense: 10, ownershipPct: 100 };
    s.stats.cash = -1;
    assert.equal(phase2Event(s).id, 'PF001');
    const cash = s.company.cash;
    choosePhase2(s, 'PF001-C01');
    assert.ok(s.stats.cash > 0 && s.company.cash > cash);
    for (const id of ['GR002', 'GR004', 'LP002']) {
      const event = phase2CompanyEvent(phase2EventById(id), s.company);
      assert.ok(event.teamCopy);
      const hire = event.choices.find(c => c.action === 'expand');
      assert.equal(phase2StaffAfter(s, event, hire), 1);
    }
    assert.equal(phase2Runway({...s.company, growthScale: 'seed', employees: 10,
      monthlyRevenue: 500, monthlyExpense: 500, cash: 100}), 1);
    const event = { ...PRESSURE_EVENTS.PS001, id: 'PS001' };
    const scores = [19, 20, 39, 40, 69, 70].map(score => {
      s.stats.happiness = score;
      return wellbeingBonus(s);
    });
    assert.deepEqual(scores, [-16, -8, -8, 0, 0, 8]);
    const wins = score => {
      s.stats.happiness = score;
      return Array.from({length: 200}, (_, seed) =>
        pressureOutcome({...s, seed}, event, event.choices[0]).outcome).filter(x => x === 'win').length;
    };
    assert.ok(wins(70) > wins(40) && wins(40) > wins(19));
  }

  if (!reportOnly) {
    const s = profile(42);
    s.career = 'EMPLOYEE';
    s.employer = 'スタートアップ';
    s.screen = 'ending';
    s.stats.cash = 150;
    startPhase2(s);
    const won = choiceId => ({ eventId: choiceId.split('-')[0], choiceId, eventOutcome: 'win', month: s.months });
    s.phase2.history.push(won('SU009-C01'), won('SU010-C01'), won('SU005-C01'));
    phase2ApplyCareer(s, {id: 'WK006-C02', action: 'independent'});
    s.phase2.history.push(won('WK006-C02'));
    const offer = phase2Event(s);
    assert.equal(offer.title, '前職から最初の発注書');
    const contract = JSON.parse(JSON.stringify(s));
    choosePhase2(contract, 'FD004-C01');
    assert.ok(contract.phase2.history.at(-1).personal.income >= 35);
    assert.ok(!startupPromises(contract).spinout);
    choosePhase2(s, 'FD004-C03');
    assert.equal(s.company.cofounder, 'active');
    assert.equal(s.company.employees, 0);
    assert.equal(s.company.monthlyRevenue, 6);
    assert.equal(seedDeclineChance(s, {action: 'fund'}), 8);
    s.phase2.history.push({...won('CO002-C04'), company: {closing: true}});
    assert.ok(!Object.values(startupPromises(s)).some(Boolean));
    assert.equal(seedDeclineChance(s, {action: 'fund'}), 20);
  }

  for (const growth of [false, true]) {
    const runs = Array.from({length: 500}, (_, i) => play(Math.imul(2654435761, i + 1) >>> 0, growth));
    const sum = (key) => runs.reduce((total, run) => total + run[key], 0);
    const lengths = runs.map(run => run.choices).sort((a, b) => a - b);
    const report = {
      runs: runs.length, median: (lengths[249] + lengths[250]) / 2,
      fd004Repeat: runs.filter(run => run.fd004Repeat).length,
      forcedRepeat: runs.filter(run => run.forcedRepeat).length,
      falseGuarantee: sum('falseGuarantee'), hardThings: sum('hardThings'),
      privatePressure: sum('privatePressure'), pressure: sum('pressure'),
    };
    console.log(growth ? 'growth' : 'random', report);
    if (!reportOnly) {
      assert.equal(report.fd004Repeat, 0);
      assert.equal(report.forcedRepeat, 0);
      assert.equal(report.falseGuarantee, 0);
      assert.ok(report.privatePressure > 0 && report.privatePressure / report.pressure <= 0.4);
    }
  }
}
