"""Check end choices, the age cap, fundraising, and the new event pool."""

import argparse
import base64

from playwright.sync_api import expect, sync_playwright

from phase1 import local_site


def check(page):
    page.evaluate("""() => {
        window.founderFixture = (seed = 1) => {
            const s = profile(seed);
            s.career = 'FOUNDER';
            s.screen = 'ending';
            startPhase2(s);
            s.stats.cash = 900;
            s.stats.happiness = 70;
            s.phase2.hasCustomer = true;
            s.months = 55;
            s.company = {cash: 35000, stage: 'GROWTH', employees: 25, growthScale: 'series-a',
                seedFunded: true, seriesAFunded: true, retentionConfirmed: true,
                monthlyRevenue: 4400, monthlyExpense: 2900, ownershipPct: 64, valuation: 150000};
            s.phase2.history = [{eventId: 'GR003', choiceId: 'GR003-C05', elapsedMonths: 1, month: 38,
                company: {round: 'series_a'}, personal: {before: 900}}];
            return s;
        };
    }""")
    rounds = page.evaluate("""() => {
        const s = founderFixture();
        let event = phase2Event(s);
        if (event.id !== 'GX001') throw Error('Missing B: ' + event.id);
        choosePhase2(s, 'GX001-C01');
        const b = s.phase2.history.at(-1).company;
        if (b.raised !== 150000 || b.employees !== 180 || b.ownershipAfter !== 51.2 ||
            b.revenue >= b.raised || b.valuation !== 750000) throw Error('Bad B statement');
        nextPhase2(s);
        s.months += 18;
        event = phase2Event(s);
        if (event.id !== 'GX002') throw Error('Missing C: ' + event.id);
        choosePhase2(s, 'GX002-C02');
        const c = s.phase2.history.at(-1).company;
        if (c.raised !== 500000 || c.employees !== 240 || c.ownershipAfter !== 40.96 ||
            c.revenue >= c.raised || c.valuation !== 2500000) throw Error('Bad C statement');
        nextPhase2(s);
        return [b.raised, c.raised];
    }""")
    assert rounds == [150000, 500000]

    result = page.evaluate("""() => {
        const observed = new Set();
        for (const staff of [0, 2, 10, 30, 110, 240]) {
            for (let seed = 1; seed <= 500; seed++) {
                const s = founderFixture(seed);
                if (pressurePrerequisite(s, 'PS005')) throw Error('Introduction without a contact');
                s.flags.mentor_customer = true;
                if (!pressurePrerequisite(s, 'PS005')) throw Error('Missing mentor introduction');
                s.company.foundedAt = 10;
                s.phase2.history.push(
                  {eventId:'GR001', choiceId:'GR001-C01', month:18, company:{employees:Math.min(staff,2), employeesBefore:0}},
                  {eventId:'GR002', choiceId:'GR002-C01', month:26},
                  {eventId:'GR004', choiceId:'GR004-C01', customerRenewed:true, month:42});
                s.company.maintenance = true;
                s.company.employees = staff;
                s.company.valuation = 2500000;
                s.company.monthlyExpense = 5000;
                s.company.ownershipPct = 40;
                s.company.ipoPrepared = true;
                s.phase2.history.push(
                    {eventId:'CO003', choiceId:'CO003-C02', month:49, company:{employees:staff, employeesBefore: Math.max(Math.min(staff,2),staff-10)}},
                    {eventId:'GR003', choiceId:'GR003-C02', month:50}
                );
                const id = nextPressureEvent(s, 'GR004');
                if (id) {
                    observed.add(id);
                    const e = PRESSURE_EVENTS[id];
                    if (!eligiblePressureEvent(s, e, pressureContext(s))) throw Error('Wrong event for staff: ' + id);
                }
                if (nextPressureEvent(s, 'IP002') === 'PS028') observed.add('PS028');
            }
        }
        for (const [id, event] of Object.entries(PRESSURE_EVENTS)) {
            const copy = new Set(event.choices.flatMap(choice => [choice.win, choice.loss]));
            if (copy.size !== 6 || copy.has(undefined)) throw Error('Shared result copy: ' + id);
            for (const choice of event.choices) {
                const outcomes = new Set();
                for (let seed = 1; seed <= 160; seed++) {
                    const s = founderFixture(seed);
                    s.company.valuation = 2500000;
                    const c = pressureOutcome(s, {...event, id}, choice);
                    outcomes.add(c.outcome);
                    if (c.result !== (c.outcome === 'win' ? choice.win : choice.loss)) throw Error('Wrong result copy');
                    if (id === 'PS009' && phase2Statement(s, c).company.employees !== s.company.employees -
                        (choice.id === 'PS009-C02' && c.outcome === 'win' ? 1 : 2)) throw Error('Wrong headcount');
                    if (choice.id === 'PS028-C01' && !c.cancelIpo) throw Error('Listing retained after withdrawal');
                    if (!Number.isFinite(phase2Statement(s, c).personal.after)) throw Error('Bad cash: ' + id);
                }
                if (outcomes.size !== 2) throw Error('Deterministic: ' + choice.id);
            }
        }
        return {count: observed.size, titles: Object.keys(LIFE_ENDINGS).length};
    }""")
    assert result == {"count": 32, "titles": 8}

    assert page.evaluate("""() => {
        if (Object.keys(SATIRE_EVENTS).length !== 26 || Object.keys(SATIRE_FOLLOWUPS).length < 10 ||
            Object.keys(LATER_LIFE_PLANS).length !== 12) return false;
        for (const [id, event] of Object.entries(SATIRE_EVENTS)) {
            for (const choice of event.choices) {
                const seen = new Set();
                for (let seed = 1; seed <= 160; seed++) {
                    const s = founderFixture(seed);
                    const resolved = satireOutcome(s, event, choice);
                    seen.add(resolved.outcome);
                    if (!Number.isFinite(phase2Statement(s, resolved).personal.after)) return false;
                }
                if (seen.size !== 2) throw Error('No alternate result: ' + id);
            }
        }
        const s = founderFixture();
        s.phase2.history[0].month = PHASE2_DATA.settings.graduationMonth + 1;
        s.months = phase2StartMonth(s) + 17 * 12;
        if (satireEligible(s, SATIRE_EVENTS.SA017)) throw Error('Child scene with no child');
        s.phase2.history.push({ eventId: 'PL006', lifeSignal: 'child', month: s.months - 48 });
        if (!satireEligible(s, SATIRE_EVENTS.SA017)) throw Error('Child scene unreachable');
        s.company = null;
        if (satireEligible(s, SATIRE_EVENTS.SA008)) throw Error('Board scene with no company');
        const daily = phase2EventById('LC104').choices[0];
        if (phase2Statement(s, daily).elapsedMonths > 6) throw Error('Daily event jumped years');
        for (const age of [33, 35, 40]) {
            s.months = PHASE2_DATA.settings.graduationMonth + (age - GROWTH_DATA.settings.graduationAge) * 12 - 1;
            const id = age === 40 ? 'LP010' : 'LP009';
            const event = { id, ...LATER_LIFE_PLANS[id] };
            if (phase2Statement(s, resolvedPhase2Choice(s, event, event.choices[0])).elapsedMonths !== 1) {
                throw Error('Age boundary: ' + age);
            }
        }
        return true;
    }""")

    distribution = page.evaluate("""() => {
        const tally = {};
        const paths = [];
        for (let seed = 1; seed <= 360; seed++) {
            const s = profile(seed);
            s.career = 'FOUNDER';
            s.screen = 'ending';
            s.stats.cash = 600;
            s.flags.paid_pilot = true;
            startPhase2(s);
            const listed = seed % 3 === 0;
            const bootstrapped = seed % 3 === 1;
            for (let step = 0; step < 145 && !phase2Finished(s); step++) {
                const event = phase2Event(s);
                const ready = event.choices.filter(c => !phase2Statement(s, resolvedPhase2Choice(s, event, c)).reason);
                if (!ready.length) throw Error('Blocked: ' + event.id);
                const priorities = {
                    FD001: 'FD001-C02', FD002: 'FD002-C01', FD004: 'FD004-C03',
                    CO001: bootstrapped ? 'CO001-C02' : 'CO001-C03',
                    CO003: seed % 2 ? 'CO003-C01' : 'CO003-C02',
                    GR001: 'GR001-C01', GR002: bootstrapped ? 'GR002-C02' : 'GR002-C01',
                    GR003: s.company?.seriesAFunded ? 'GR003-C02' : seed % 2 ? 'GR003-C01' : 'GR003-C05',
                    GR004: 'GR004-C02', RK003: 'RK003-C02', CO002: 'CO002-C04',
                    GX001: seed % 2 ? 'GX001-C01' : 'GX001-C02',
                    GX002: seed % 2 ? 'GX002-C01' : 'GX002-C02',
                    IP001: 'IP001-C01', IP002: 'IP002-C01', EX001: listed ? 'EX001-C02' : 'EX001-C01',
                    RC001: 'RC001-C02', LF002: 'LF002-C02',
                };
                const choice = ready.find(c => c.id === priorities[event.id]) ?? ready[(step + seed) % ready.length];
                choosePhase2(s, choice.id);
                nextPhase2(s);
            }
            if (!phase2Finished(s)) throw Error('Never finished: ' + seed);
            const count = s.phase2.history.length;
            paths.push(count);
            const reason = s.phase2.ending?.reason ?? 'age';
            tally[reason] = (tally[reason] ?? 0) + 1;
            const rounds = new Set(s.phase2.history.map(entry => entry.company?.round));
            for (const round of ['series_b', 'series_c']) {
                if (rounds.has(round)) tally[round] = (tally[round] ?? 0) + 1;
            }
            if (s.phase2.history.some(entry => entry.company?.sale) && bootstrapped &&
                !s.phase2.history.some(entry => entry.company?.raised)) tally.bootstrap = (tally.bootstrap ?? 0) + 1;
        }
        return {...tally, median: paths.toSorted((a, b) => a - b)[180]};
    }""")
    assert all(distribution.get(key, 0) > 0 for key in ("series_b", "series_c", "bootstrap", "sale", "ipo")), distribution
    print("OK 360通りの通常進行", distribution)

    for reason, entry in (
        ("sale", {"sale": {"employees": 25, "equityValue": 250000}, "after": 35000}),
        ("ipo", {"round": "ipo", "after": 35000}),
        ("closure", {"closing": True, "after": 0}),
        ("oust", {"departure": {"employees": 180, "cash": 20000}, "after": 20000}),
    ):
        page.evaluate("""([reason, company]) => {
            const s = founderFixture();
            if (reason !== 'ipo') s.company = null;
            const choices = {sale: 'EX001-C01', ipo: 'IP002-C01', closure: 'CO002-C04', oust: 'PS025-C01'};
            const choiceId = choices[reason];
            company = {before: 35000, revenue: 0, expense: 0, ...company};
            if (company.sale) company.sale.proceeds = 900;
            s.phase2.history.push({choiceId, eventId: choiceId.split('-')[0], month: s.months,
                elapsedMonths: 1, company, personal: {before: 900, after: 900, livingCost: 12},
                ...(reason === 'oust' ? {hardThingEffect: 'oust', lifeResult: '採決で退任した。'} : {})});
            finishLife(s, companyEndingReason(s.phase2.history.at(-1)));
            state = s;
            render();
        }""", [reason, entry])
        assert page.evaluate("""() => {
            const before = JSON.stringify(state);
            nextPhase2(state);
            resolvePhase2Choice(state, state.phase2.history.at(-1).choiceId);
            return JSON.stringify(state) === before;
        }""")
        expect(page.locator(".retirement-panel")).to_be_visible()
        expect(page.get_by_role("button", name="結果をシェア")).to_be_visible()
        artwork = page.evaluate("JSON.parse(document.querySelector('[data-share-image]').dataset.shareImage).artwork")
        expect(page.locator(".retirement-panel img")).to_have_attribute("src", artwork)
        page.wait_for_function("document.querySelector('.ending-scene img').naturalWidth === 480")
        assert page.evaluate("state.phase2.ending.reason") == reason
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")

    page.context.grant_permissions(["clipboard-read", "clipboard-write"])
    page.evaluate("Object.defineProperty(navigator, 'share', { value: undefined })")
    page.get_by_role("button", name="結果をシェア").click()
    expect(page.get_by_role("status")).to_contain_text("結果をコピーしました")
    assert "表紙から消えた創業者" in page.evaluate("navigator.clipboard.readText()")
    card = page.locator("[data-share-image]")
    expect(card).to_be_visible()
    with page.expect_download() as result_image:
        page.evaluate("Object.defineProperty(navigator, 'canShare', { value: () => false })")
        card.click()
    raw = result_image.value.path().read_bytes()
    assert raw.startswith(b"\x89PNG\r\n\x1a\n")
    assert int.from_bytes(raw[16:20], "big") == 900
    assert int.from_bytes(raw[20:24], "big") == 990
    # Sample a region outside the founder sprite. A decoded but discarded
    # background used to pass the size checks and leave a solid rectangle.
    assert page.evaluate("""async data => {
      const image = new Image();
      image.src = 'data:image/png;base64,' + data;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = 120; canvas.height = 80;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 360, 150, 460, 340, 0, 0, 120, 80);
      return new Set(new Uint32Array(ctx.getImageData(0,0,120,80).data.buffer)).size>10;
    }""", base64.b64encode(raw).decode('ascii'))
    expect(page.get_by_role("status")).to_contain_text("結果画像をダウンロード")
    page.get_by_role("button", name="もう一度起業する").click()
    expect(page.get_by_role("region", name="主人公の選択")).to_be_visible()

    assert page.evaluate("""() => {
        const s = founderFixture();
        s.stats.cash = 15000;

        s.stats.cash = 900;
        s.stats.happiness = 5;

        Object.assign(s.company, {growthScale:'seed', seriesAFunded:false, ipoPrepared:false});
        s.months = (40 - GROWTH_DATA.settings.graduationAge) * 12 + PHASE2_DATA.settings.graduationMonth - 1;
        const event = phase2Event(s);
        const choice = event.choices.find(c => c.action === 'keep' && !phase2Statement(s, resolvedPhase2Choice(s, event, c)).reason);
        choosePhase2(s, choice.id);
        nextPhase2(s);
        return s.phase2.ending?.age === 40 && s.phase2.ending.reason === 'age' && phase2Finished(s);
    }""")
    print("OK B/C、32事件×3選択で両結果、8つの終了理由、共有画像と40歳の決算")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--chromium")
    parser.add_argument("--url")
    args = parser.parse_args()
    with local_site() as local, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.chromium)
        for width in (320, 390):
            page = browser.new_page(viewport={"width": width, "height": 820}, is_mobile=True)
            page.goto(args.url or local)
            check(page)
            page.close()
        browser.close()
