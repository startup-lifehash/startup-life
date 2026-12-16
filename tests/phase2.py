"""Play from all five recruiting endings into Phase 2 in Chromium."""

import argparse
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from phase1 import after_happiness_migration, game_state, local_site, render_and_check, restore_game


def button(page, name):
    if name == "先へ進む":
        return page.get_by_role("button", name=re.compile(
            r"^(先へ進む|経営を続ける|売却後の進路を選ぶ|再起の道を探す|次の道を探す|挑戦を続ける|もう少し続ける)$"))
    return page.get_by_role("button", name=name, exact=True)


def happiness_migration(browser, url):
    for width in (320, 390):
        page = browser.new_page(viewport={"width": width, "height": 800})
        try:
            page.goto(url)
            page.evaluate("""() => {
                const legacy = profile(42);
                legacy.stats.network = 100; legacy.stats.relationships = 73;
                legacy.stats.health = 30;
                legacy.stats.happiness = 69;
                nextEvent(legacy);
                localStorage.setItem(KEY, JSON.stringify(legacy));
            }""")
            page.reload()
            stats = game_state(page)["stats"]
            assert stats["happiness"] == 50 and "health" not in stats
            assert set(stats) == {"cash", "debt", "happiness"}
            page.evaluate("() => { state.stats.happiness = 0; render(); }")
            expect(page.locator("meter")).to_have_count(0)
            expect(page.locator(".wellbeing-cell dd")).to_have_text("0 / 100")
            assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
            page.locator("[data-choice]").first.click()
            assert len(game_state(page)["history"]) == 1
            assert 0 <= game_state(page)["stats"]["happiness"] <= 100
        finally:
            page.close()
    print("OK 旧データの幸福度移行、幸福度ゼロからの進行、320px・390pxの表示")


def finance_dashboard(browser, url):
    for width in (320, 390):
        page = browser.new_page(viewport={"width": width, "height": 800})
        try:
            page.goto(url)
            page.evaluate("""() => {
                const s = profile(42);
                s.screen = 'ending';
                s.career = 'FOUNDER';
                startPhase2(s);
                s.stats.cash = 500;
                s.stats.debt = 120;
                s.company = {stage: 'EARLY', cash: 24000, employees: 48, ownershipPct: 80,
                    monthlyExpense: 2200, monthlyRevenue: 400};
                state = s;
                render();
            }""")
            runway = page.locator(".cash-runway")
            expect(runway).to_contain_text("月間バーン 1,800万円")
            expect(runway).to_contain_text("残り約13.3カ月")
            expect(page.locator(".phase2-accounts")).to_contain_text("48人")
            details = page.locator(".account-details")
            expect(details.get_by_text("個人の現預金")).to_be_hidden()
            details.locator("summary").click()
            expect(details.get_by_text("380万円")).to_be_visible()
            for cash, revenue, status, label in (
                (9000, 400, "warning", "残り約5カ月"),
                (1799, 400, "critical", "残り1カ月未満"),
                (0, 400, "critical", "資金が尽きています"),
                (24000, 2200, "balanced", "月次収支は均衡"),
                (24000, 3000, "balanced", "月間黒字 800万円"),
            ):
                page.evaluate("""([cash, monthlyRevenue]) => {
                    Object.assign(state.company, {cash, monthlyRevenue});
                    render();
                }""", [cash, revenue])
                expect(runway).to_have_attribute("data-status", status)
                expect(runway).to_contain_text(label)
                assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        finally:
            page.close()
    print("OK 経営画面の赤字・均衡・黒字、残り1カ月未満、個人資産の詳細を320px・390pxで確認")


def employment_startup_finances(browser, url):
    page = browser.new_page()
    try:
        page.goto(url)
        assert page.evaluate("""() => {
            const s = profile(42);
            s.career = 'EMPLOYEE';
            s.employer = '大手・外資系企業';
            s.screen = 'ending';
            startPhase2(s);
            s.stats.cash = 600;
            s.phase2.launchLead = true;
            const choice = phase2EventById('WK003').choices.find(c => c.action === 'independent');
            if (!phase2Statement(s, choice).reason) return false;
            s.phase2.hasCustomer = true;
            const statement = phase2Statement(s, choice);
            if (statement.reason) return false;
            phase2ApplyCareer(s, choice);
            return s.phase2.route === 'founder' && phase2HasCustomer(s) && s.stats.cash === 600;
        }""")
    finally:
        page.close()
    print("OK 勤務経験の旧フラグによる独立優遇を廃止し、貯金と取引実績を引き継ぐ")


def hiring_after_funding(browser, url):
    page = browser.new_page(viewport={"width": 390, "height": 820}, is_mobile=True)
    try:
        page.goto(url)
        result = page.evaluate("""() => {
            const s = profile(42);
            s.screen = 'ending';
            s.career = 'FOUNDER';
            startPhase2(s);
            s.stats.cash = 600;
            s.phase2.hasCustomer = true;
            s.company = {cash: 500, stage: 'EARLY', employees: 0, monthlyExpense: 10,
                monthlyRevenue: 18, ownershipPct: 100};
            const seed = phase2CompanyStatement(s, PHASE2_DATA.events.CO001.choices.find(c => c.action === 'fund'), 0, 1);
            if (seed.raised !== 8000 || seed.ownershipAfter !== 80 || seed.revenue >= seed.raised) {
                throw Error('Seed equity or cash flow');
            }
            Object.assign(s.company, {cash: seed.after, seedFunded: true, growthScale: 'seed',
                ownershipPct: 80, retentionConfirmed: true, stage: 'GROWTH'});
            const scenario = (source, choice) => {
                const statement = phase2Statement(source, choice);
                const { company: c, elapsedMonths } = statement;
                const monthly = {cash: c.after, monthlyRevenue: c.revenue / elapsedMonths,
                    monthlyExpense: (c.expense + c.founderPay) / elapsedMonths};
                if (statement.reason || c.after !== phase2Round(
                    c.before + c.raised + c.capital + c.revenue - c.expense - c.founderPay)) {
                    throw Error('Cash does not reconcile for ' + choice.id);
                }
                return {employees: c.employees, expense: monthly.monthlyExpense,
                    runway: phase2Runway(monthly), raised: c.raised, ownership: c.ownershipAfter};
            };
            const seedPlans = PHASE2_DATA.events.CO003.choices.slice(0, 2).map(c => scenario(s, c));
            s.months = 30;
            s.phase2.history = [{eventId: 'GR002', choiceId: 'GR002-C01', month: 22, elapsedMonths: 11,
                personal: {before: 600, after: 600, salary: 0, livingCost: 12}}];
            s.company.employees = 12;
            s.company.cash = 5000;
            const round = phase2Event(s);
            const seriesA = round.choices.filter(c => c.action === 'series_a').map(c => scenario(s, c));
            state = s;
            render();
            return {seedPlans, seriesA};
        }""")
        fast, cautious = result["seedPlans"]
        assert (fast["employees"], cautious["employees"]) == (20, 8)
        assert fast["expense"] > cautious["expense"] and fast["runway"] < cautious["runway"]
        fast, cautious = result["seriesA"]
        assert (fast["employees"], cautious["employees"]) == (50, 25)
        assert fast["expense"] > cautious["expense"] and fast["runway"] is not None
        assert cautious["runway"] is None or fast["runway"] < cautious["runway"]
        assert fast["raised"] == cautious["raised"] == 30000 and fast["ownership"] == cautious["ownership"] == 64
        expect(page.locator('[data-phase2-choice="GR003-C01"]')).to_contain_text("採用後 50人")
        expect(page.locator('[data-phase2-choice="GR003-C05"]')).to_contain_text("採用後 25人")
        month(page, "GR003-C01")
        expect(page.locator(".phase2-accounts")).to_contain_text("50人")
        expect(page.locator(".cash-runway")).to_contain_text("月間バーン")
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    finally:
        page.close()
    print("OK 8000万円・3億円と20人／8人・50人／25人の資金、持分、固定費、残り月数")


def recruiting_ending(page, url, seed, choices, *, baseline_business_events=False):
    if baseline_business_events:
        # Keep the fixed walkthroughs focused on the older financing and listing branches.
        page.route("**/src/hard-things-data.js?*", lambda route: route.fulfill(
            content_type="text/javascript",
            body="const HARD_THINGS_DATA = { events: {}, effects: {}, settings: { maxPerRun: 0 } };"
        ))
    page.add_init_script(f"crypto.getRandomValues = x => {{ x[0] = {seed}; return x; }};")
    page.goto(url)
    # Keep walkthroughs on their chosen legacy events. The added event pools have their own tests.
    page.evaluate("typeof CAREER_LIFE_DATA !== 'undefined' && Object.assign(CAREER_LIFE_DATA.settings, { workLimit: 0, privateLimit: 0 })")
    if page.evaluate("typeof nextPressureEvent !== 'undefined'"):
        # Scripted older paths keep the original pools. New routes are tested separately.
        page.evaluate("""() => {
            nextPressureEvent = () => null;
            nextScaleRound = () => null;
            nextSatireEvent = () => null;
            lifeEndingOffer = s => {
                const company = s.phase2.history.at(-1)?.company;
                if (!(company?.sale || company?.closing || company?.round === 'ipo' || company?.departure)) return null;
                if ((s.phase2.endingOffers ?? []).includes(s.phase2.history.length)) return null;
                return {reason: company.sale ? 'sale' : company.closing ? 'closure' : company.departure ? 'oust' : 'ipo',
                    key: s.phase2.history.length};
            };
        }""")
    button(page, "はじめる").click()
    page.get_by_role("button", name=re.compile(r"^(?:就活を始める|この人物で始める)$")).click()
    for _ in range(11):
        event = game_state(page)["pending"]
        choice = choices.get(event, 1)
        page.locator(f'[data-choice="{event}-C{choice:02}"]').click()
        after = game_state(page)
        if after["career"] != "STUDENT":
            if after["screen"] == "result":
                button(page, "就活編を終える").click()
            return render_and_check(page, "ending")
        if after["screen"] == "result":
            button(page, "次へ").click()
    raise AssertionError("Phase 1 did not reach an ending")


def enter_work(page, ending, route):
    button(page, "初出勤へ" if route == "employee" else "事業検証へ").click()
    begin = render_and_check(page, "phase2-event")
    assert begin["phase2"] == {"route": route, "history": []}
    assert begin["stats"] == ending["stats"]
    assert begin["history"] == ending["history"]
    assert begin["flags"] == ending["flags"]
    assert begin["employer"] == ending["employer"]
    assert begin["studentStatus"] == ending["studentStatus"]
    assert begin["company"] is None
    expect(page.locator("#app")).not_to_contain_text(re.compile(r"就活編|第[0-9]+章|勤務・経営編"))
    if ending["studentStatus"] == "休学":
        assert begin["months"] == ending["months"]
    else:
        assert begin["months"] >= max(ending["months"], 9)
    return begin


def elapsed_work(state):
    return sum(entry.get("elapsedMonths", 1) for entry in state["phase2"]["history"])


def month(page, choice_id):
    before = game_state(page)
    event_id = choice_id.split("-")[0]
    illustration = page.locator(".illustrated-event .event-scene img")
    asset_version = "retirement-results" if event_id in {"LC105", "RT001"} else "visual-satire"
    artwork_id = "FD001" if event_id == "WK006" else event_id
    artwork = page.evaluate("phase2Event(state).art") or f"assets/events/{artwork_id}.png"
    expect(illustration).to_have_attribute("src", f"{artwork}?v={asset_version}")
    page.wait_for_function("document.querySelector('.illustrated-event .event-scene img')?.naturalWidth > 0")
    for label in page.locator("[data-phase2-choice]").all_text_contents():
        assert "万円" not in label and "法人残高" not in label
    page.locator(f'[data-phase2-choice="{choice_id}"]').click()
    acted = game_state(page)
    elapsed = acted["phase2"]["history"][-1]["elapsedMonths"]
    if acted["screen"] == "phase2-complete" and acted["phase2"].get("ending"):
        return acted["phase2"]["history"][-1]
    milestone = choice_id in {
        "FD002-C01", "FD004-C03", "WK003-C03", "WK006-C01", "WK006-C02", "CO001-C03", "CO002-C03",
        "CO001-C04", "CO002-C04", "CO003-C03", "RC001-C01", "RC001-C02",
        "GR001-C01", "GR003-C01", "GR003-C04", "GR003-C05",
        "EX001-C01", "EX002-C02", "EX002-C03", "WK005-C01", "WK005-C02",
        "AD001-C02", "AD001-C03", "AD002-C02", "AD002-C03",
        "IP002-C01", "LC105-C01", "RT001-C01", "RK003-C01",
    } or choice_id.startswith(("RK001-", "RK002-")) or (event_id.startswith("WV") and choice_id.endswith("-C03"))
    expect(page.locator(".milestone-banner.is-revealing")).to_have_count(int(milestone))
    if milestone:
        after = render_and_check(page, "phase2-result")
        expect(page.locator(".milestone-banner h2")).to_be_visible()
    else:
        after = render_and_check(page, "phase2-event")
        expect(page.locator(".brief-result")).to_be_visible()
        expect(button(page, "先へ進む")).to_have_count(0)
        expect(button(page, "引退の結果を見る")).to_have_count(0)
    entries = after["phase2"]["history"]
    assert len(entries) == len(before["phase2"]["history"]) + 1
    if choice_id == "RT001-C01":
        assert elapsed == 0 and after["stats"]["cash"] == before["stats"]["cash"]
        assert after["company"] == before["company"]
    else:
        max_elapsed = 120 if event_id.startswith(("LC", "RT", "AD")) else 24 if event_id == "LF001" else 12
        assert 1 <= elapsed <= (120 if choice_id.startswith("LP") else max_elapsed)
    assert after["months"] == before["months"] + elapsed
    assert after["history"] == before["history"]
    entry = entries[-1]
    assert entry["choiceId"] == choice_id
    assert entry["month"] == after["months"]
    person = entry["personal"]
    assert person["before"] == before["stats"]["cash"]
    assert after["stats"]["cash"] == person["after"]
    assert person["after"] == round(person["before"] + person["salary"] + person.get("advisorPay", 0)
        + person.get("ceoPay", 0) + person["income"] + person["founderPay"]
        + person["distribution"] + person.get("saleProceeds", 0) - (
        person["livingCost"] + person["expense"] + person["capital"] + person.get("loanPayment", 0)
    ), 2)
    if entry["company"]:
        company = entry["company"]
        assert company["before"] == (before["company"] or {"cash": 0})["cash"]
        assert company["after"] == round(company["before"] + company["capital"] + company["raised"]
            + company["revenue"] - company["expense"] - company["founderPay"]
            - company["debtPaid"] - company["payout"], 2)
        assert company["founderPay"] == person["founderPay"]
        if company["closing"]:
            assert after["company"] is None
            assert person["distribution"] == company["founderPayout"]
        elif company.get("sale"):
            assert after["company"] is None
            assert company["after"] == company["before"]
            assert person["saleProceeds"] == company["sale"]["proceeds"]
            assert company["raised"] == company["payout"] == 0
        else:
            assert after["company"]["cash"] == company["after"]
            assert after["company"]["ownershipPct"] == company["ownershipAfter"]
        assert company["capital"] == person["capital"]
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    return entry


def regular_work(page):
    event = page.evaluate("phase2Event(state).id")
    return month(page, f"{event}-C02" if event.startswith("WV") else "WK003-C01")


def employee(browser, url, seed, choices, employer, salary, side_business, screenshots):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True)
    try:
        ending = recruiting_ending(page, url, seed, choices)
        assert ending["employer"] == employer
        assert bool(ending["flags"].get("side_business")) == side_business
        enter_work(page, ending, "employee")
        expect(page.get_by_role("heading", name="初出勤、最初の一カ月")).to_be_visible()
        expect(page.locator(".career-header")).to_contain_text(employer)
        if side_business:
            expect(page.locator(".career-header")).to_contain_text("副業あり")
        if screenshots and not side_business and salary == 26:
            page.wait_for_function("document.querySelector('.illustrated-event img')?.naturalWidth > 0")
            page.screenshot(path=screenshots / "phase2-390-first-day.png", full_page=True)
        first = month(page, "WK001-C01")
        timeline = page.locator(".history")
        expect(timeline).to_have_count(1)
        timeline.locator("summary").click()
        expect(timeline.locator(".log").first).to_contain_text("就活解禁")
        expect(timeline.locator(".log").last).to_contain_text("初出勤、最初の一カ月")
        assert first["personal"]["salary"] == round(salary * .85, 2)
        assert first["personal"]["livingCost"] == 18
        assert round(first["personal"]["after"] - first["personal"]["before"], 2) == round(salary * .85 - 18, 2)
        recap = page.locator(".brief-result")
        expect(recap).to_contain_text("手順書のリンク")
        expect(recap.get_by_role("heading", name="個人の収支")).to_be_hidden()
        recap.get_by_text("収支の内訳", exact=True).click()
        expect(recap.get_by_role("heading", name="個人の収支")).to_be_visible()
        if screenshots and not side_business and salary == 26:
            page.screenshot(path=screenshots / "phase2-390-work.png", full_page=True)
        second = month(page, "WK002-C01")
        assert second["elapsedMonths"] == 3 and round(second["personal"]["salary"], 2) == round(salary * .85 * 3, 2)
        expect(page.locator(".brief-result")).to_contain_text("3カ月後")
        if not side_business:
            expect(page.locator('[data-phase2-choice="WK003-C03"]')).to_be_disabled()
        month(page, "WK003-C02")
        assert game_state(page)["flags"]["side_business"]
        if salary == 23:
            assert month(page, "WK003-C03")["personal"]["salary"] == 0
            assert game_state(page)["phase2"]["route"] == "founder"
            button(page, "先へ進む").click()
            project = month(page, "FD004-C01")
            assert project["personal"]["income"] == 8 * project["elapsedMonths"]
        else:
            month(page, "WK003-C01")
            month(page, "WK003-C01")
        if not side_business and salary == 26:
            expect(page.get_by_role("heading", name="小さなチームを任される")).to_be_visible()
            expect(page.locator(".career-header")).to_contain_text("23歳・勤務2年目")
            pilot = month(page, "WK004-C02")
            assert pilot["elapsedMonths"] == 6 and pilot["personal"]["income"] == 4
            assert game_state(page)["flags"]["side_business"]
            while page.evaluate("phase2Event(state).id") != "WK005":
                regular_work(page)
            career_decision = render_and_check(page, "phase2-event")
            assert 24 <= elapsed_work(career_decision) < 36
            remaining = 36 - elapsed_work(career_decision)
            expected_monthly_pay = page.evaluate("phase2Salary(state, 'promote')")
            promotion = month(page, "WK005-C01")
            assert promotion["elapsedMonths"] == min(6, remaining)
            assert promotion["personal"]["salary"] == expected_monthly_pay * promotion["elapsedMonths"]
            button(page, "先へ進む").click()
            expect(page.locator(".career-header")).to_contain_text("部門責任者")
            while elapsed_work(game_state(page)) < 36:
                regular_work(page)
            expect(page.get_by_role("heading", name="次は、自分の事業を始める")).to_be_visible()
            assert elapsed_work(game_state(page)) == 36
            assert page.locator("[data-phase2-choice]").count() == 2
            launch = month(page, "WK006-C01")
            assert launch["personal"]["salary"] == 0 and launch["personal"]["income"] == 4
            assert game_state(page)["phase2"]["hasCustomer"]
            button(page, "先へ進む").click()
            expect(page.get_by_role("heading", name="小さな売上を育てる")).to_be_visible()
            restore_game(page, career_decision)
            transfer = month(page, "WK005-C02")
            assert transfer["elapsedMonths"] == 1 and transfer["personal"]["salary"] == 19.55
            expect(page.locator(".career-header")).to_contain_text("勤務1年目")
            button(page, "先へ進む").click()
            while elapsed_work(game_state(page)) < 36:
                regular_work(page)
            assert elapsed_work(game_state(page)) == 36
            page.evaluate("""() => {
                state.flags.side_business = false;
                state.phase2.hasCustomer = false;
                state.stats.cash = -10;
                render();
            }""")
            expect(page.locator('[data-phase2-choice="WK006-C01"]')).to_be_disabled()
            launch = month(page, "WK006-C02")
            assert launch["personal"]["income"] >= launch["personal"]["livingCost"] + 4
            assert game_state(page)["phase2"]["route"] == "founder"
            button(page, "先へ進む").click()
            expect(page.get_by_role("heading", name="小さな売上を育てる")).to_be_visible()
        print(f"OK 勤務: {employer}{'・副業' if side_business else ''}")
    finally:
        page.close()


def founder(browser, url, *, leave, screenshots):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True)
    try:
        ending = recruiting_ending(page, url, 2, {"ST001": 3, "ST009": 4 if leave else 3})
        assert (ending["studentStatus"] == "休学") == leave
        enter_work(page, ending, "founder")
        expect(page.get_by_role("heading", name="まだ法人のない事業")).to_be_visible()
        if leave:
            expect(page.locator(".career-header")).to_contain_text("休学")
        first = month(page, "FD001-C02")
        assert first["personal"]["income"] == 4 and first["personal"]["expense"] == 2
        assert first["company"] is None
        if leave:
            second = month(page, "FD002-C03")
            assert second["company"] is None
            assert second["personal"]["after"] - second["personal"]["before"] == -3 * second["elapsedMonths"]
            month(page, "FD002-C03")
        else:
            second = month(page, "FD002-C01")
            assert second["personal"]["capital"] == 10
            assert second["company"]["capital"] == 10 and second["company"]["after"] == 8
            expect(page.get_by_role("heading", name="法人の収支")).to_be_hidden()
            page.get_by_text("収支の内訳", exact=True).click()
            expect(page.get_by_role("heading", name="法人の収支")).to_be_visible()
            if screenshots:
                page.screenshot(path=screenshots / "phase2-390-incorporation.png", full_page=True)
            button(page, "先へ進む").click()
            third = month(page, "FD003-C01")
            assert third["personal"]["income"] == 0
            assert third["company"]["after"] == 8 + 3 * third["elapsedMonths"]
        if leave:
            month(page, "FD004-C02")
            month(page, "FD005-C01")
            month(page, "FD004-C02")
        else:
            month(page, "CO001-C02")
            expect(page.get_by_text("シード出資が決まった場合", exact=False)).to_contain_text("8,000万円")
            funding = month(page, "CO001-C03")
            assert funding["company"]["raised"] == 8000
            assert funding["company"]["ownershipBefore"] == 100
            assert funding["company"]["ownershipAfter"] == 80
            assert funding["personal"]["income"] == 0
            assert funding["personal"]["founderPay"] == 30 * funding["elapsedMonths"]
            expect(page.get_by_text("創業者持分 100% → 80%", exact=False)).to_be_visible()
            expect(page.locator(".experience-panel")).to_contain_text("外部の出資者から資金を調達した")
            if screenshots:
                page.screenshot(path=screenshots / "phase2-390-funding.png", full_page=True)
            button(page, "先へ進む").click()
            expect(page.get_by_role("heading", name="シード資金を、どこに張る？")).to_be_visible()
            expansion = month(page, "CO003-C01")
            assert expansion["company"]["expense"] == (430 + 20 * 60) * expansion["elapsedMonths"]
            assert expansion["company"]["employees"] == 20
            assert expansion["company"]["raised"] == 0
            assert game_state(page)["company"]["ownershipPct"] == 80
        assert elapsed_work(render_and_check(page, "phase2-event")) >= 6
        print(f"OK 事業検証: {'休学して検証継続' if leave else '設立前後の収支'}")
    finally:
        page.close()


def cash_limit_and_old_save(browser, url, legacy_html):
    page = browser.new_page()
    try:
        if legacy_html:
            old_url = url + "legacy.html"
            page.route(old_url, lambda route: route.fulfill(
                content_type="text/html; charset=utf-8", body=legacy_html.read_bytes(),
            ))
            ending = recruiting_ending(page, old_url, 1, {"ST001": 3, "ST009": 3})
            page.goto(url)
            ending = after_happiness_migration(ending)
            assert game_state(page) == ending
            expect(button(page, "事業検証へ")).to_be_visible()
            page.evaluate("() => { state.screen = 'result'; render(); }")
            render_and_check(page, "result")
            expect(button(page, "事業検証へ")).to_be_visible()
        else:
            ending = recruiting_ending(page, url, 513, {"ST001": 3, "ST007": 2, "ST009": 3})
        enter_work(page, ending, "founder")
        first = month(page, "FD001-C01")
        assert first["personal"]["livingCost"] == (12 if legacy_html else 4)
        expect(page.locator('[data-phase2-choice="FD002-C01"]')).to_be_disabled()
        before = game_state(page)
        assert before["company"] is None
        expect(page.locator('[data-phase2-choice="FD002-C01"]')).to_contain_text("個人資金が足りません")
        contract = month(page, "FD002-C03")
        assert game_state(page)["stats"]["cash"] == before["stats"]["cash"] + (0 if legacy_html else 8 * contract["elapsedMonths"])
        print("OK 資金不足では出資を選べない。旧版の就活結果からも開始可能")
    finally:
        page.close()


def withdrawal_and_recovery(browser, url, *, restart, screenshots):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True)
    try:
        ending = recruiting_ending(page, url, 2, {"ST001": 3, "ST009": 3})
        enter_work(page, ending, "founder")
        month(page, "FD001-C03")
        expect(page.locator(".brief-result")).to_contain_text("生活費の一部に充てた")
        month(page, "FD002-C01")
        button(page, "先へ進む").click()
        month(page, "FD003-C01")
        if restart:
            # Isolate voluntary liquidation from the optional personal guarantee branch.
            page.evaluate("HARD_THINGS_DATA.settings.anchorChance = 0")
            while page.locator('[data-phase2-choice="CO001-C01"]').count():
                month(page, "CO001-C01")
            before = game_state(page)
            company = before["company"]
            if before["stats"]["cash"] < 0 and company["cash"] > company["monthlyExpense"] - company["monthlyRevenue"]:
                expect(page.get_by_text("会社のカードで家賃は払えない")).to_be_visible()
                month(page, "PF001-C01")
                company = game_state(page)["company"]
            assert company["cash"] <= company["monthlyExpense"] - company["monthlyRevenue"]
            expect(page.get_by_text("次の支払いが迫る")).to_be_visible()
            expect(page.locator(".cash-runway")).to_contain_text("月間バーン")
            if screenshots:
                page.screenshot(path=screenshots / "phase2-crisis.png", full_page=True)
            closure = month(page, "CO002-C04")
        else:
            month(page, "CO001-C03")
            button(page, "先へ進む").click()
            closure = month(page, "CO003-C03")
            assert closure["company"]["ownershipBefore"] == 80
        assert closure["company"]["founderPayout"] == round(
            closure["company"]["payout"] * closure["company"]["ownershipBefore"] / 100, 2
        )
        assert game_state(page)["career"] == "BETWEEN_JOBS"
        expect(page.locator(".milestone-banner--setback h2")).to_have_text("事業をたたむ")
        if screenshots and restart:
            page.screenshot(path=screenshots / "phase2-390-closure.png", full_page=True)
        button(page, "先へ進む").click()
        expect(page.get_by_text("次の収入をどう確保する？")).to_be_visible()
        if screenshots and restart:
            page.screenshot(path=screenshots / "phase2-recovery.png", full_page=True)
        month(page, "RC001-C02" if restart else "RC001-C01")
        assert game_state(page)["career"] == ("FOUNDER" if restart else "EMPLOYEE")
        button(page, "先へ進む").click()
        resumed = render_and_check(page, "phase2-event")
        assert resumed["phase2"]["history"][-1]["choiceId"] == ("RC001-C02" if restart else "RC001-C01")
        assert any(entry["company"] and entry["company"]["closing"] for entry in resumed["phase2"]["history"])
        if not restart:
            assert page.evaluate("phase2EmploymentPeriod(state).remaining") == 11
            for _ in range(12):
                event = page.evaluate("phase2Event(state).id")
                if event == "WK006":
                    break
                choice = page.locator('[data-phase2-choice]:enabled').first.get_attribute("data-phase2-choice")
                month(page, choice)
            assert page.evaluate("phase2EmploymentPeriod(state).remaining") == 0
            month(page, "WK006-C02")
            assert game_state(page)["career"] == "FOUNDER"
        print(f"OK 清算と{'再起業' if restart else '再就職'}")
    finally:
        page.close()


def resume_monthly_save(browser, url, months):
    page = browser.new_page()
    try:
        ending = recruiting_ending(page, url, 42, {})
        enter_work(page, ending, "employee")
        steps = page.evaluate("() => GROWTH_DATA.settings.firstYearStepMonths")
        page.evaluate("GROWTH_DATA.settings.firstYearStepMonths = 1")
        for choice in ("WK001-C01", "WK002-C01", *("WK003-C01",) * (months - 2)):
            month(page, choice)
        page.evaluate("steps => GROWTH_DATA.settings.firstYearStepMonths = steps", steps)
        page.evaluate("""() => {
            state.phase2.history.forEach(entry => delete entry.elapsedMonths);
            state.screen = 'phase2-result';
            render();
        }""")
        legacy_result = render_and_check(page, "phase2-result")
        expect(page.get_by_role("heading", name="選択の結果")).to_be_visible()
        button(page, "先へ進む").click()
        assert game_state(page)["phase2"] == legacy_result["phase2"]
        page.evaluate("""() => {
            state.screen = 'phase2-complete';
            state.phase2.history.forEach(entry => delete entry.personal.distribution);
            render();
        }""")
        before = render_and_check(page, "phase2-complete")
        expect(page.locator(".phase2-summary")).to_contain_text(f"{months}カ月")
        button(page, "続きを遊ぶ").click()
        after = render_and_check(page, "phase2-event")
        assert after["phase2"] == before["phase2"]
        assert after["stats"] == before["stats"]
        assert after["months"] == before["months"]
        assert month(page, "WK003-C01")["elapsedMonths"] == 3
        print(f"OK 旧{months}カ月完了画面から、同じ残高で再開")
    finally:
        page.close()


def seed_readiness(browser, url):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True)
    try:
        ending = recruiting_ending(page, url, 2, {"ST001": 3, "ST007": 2, "ST009": 3})
        assert not ending["flags"].get("paid_pilot")
        enter_work(page, ending, "founder")
        for choice in ("FD001-C03", "FD002-C03", "FD002-C01"):
            month(page, choice)
        button(page, "先へ進む").click()
        offer = page.locator('[data-phase2-choice="CO001-C03"]')
        expect(offer).to_be_disabled()
        expect(offer).to_contain_text("販売実績")
        month(page, "CO001-C02")
        month(page, "GR001-C03")
        expect(offer).to_be_enabled()
        expect(page.locator(".milestone-context")).to_contain_text("販売実績ができたので、シード出資を打診できます")
        expect(page.locator(".experience-panel")).to_contain_text("顧客から代金を受け取った")
        print("OK 販売実績を作るとシード調達が解放される")
    finally:
        page.close()


def investor_routes(browser, url, screenshots):
    for mentor_choice in (1, 2):
        page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True)
        try:
            plan = {"ST001": 3, "ST011": mentor_choice, "ST006": 3, "ST009": 3, "ST010": 2}
            ending = recruiting_ending(page, url, 12, plan)
            assert ending["avatar"] == "woman" and ending["career"] == "FOUNDER"
            events = [entry["event"] for entry in ending["history"]]
            assert events[:2] == ["ST001", "ST011"] and events.count("ST011") == 1
            assert ending["history"][1]["elapsed"] == 0
            if mentor_choice == 1:
                assert events[2] == "ST007" and ending["flags"]["mentor_customer"]
            else:
                assert ending["flags"]["mentor_investor"]
            expect(page.locator(".scene-portrait")).to_have_attribute("src", "assets/characters/player-woman.png")
            enter_work(page, ending, "founder")
            month(page, "FD001-C03")
            month(page, "FD002-C01")
            button(page, "先へ進む").click()
            month(page, "FD003-C01")
            sample_roll(page, game_state(page), "seed-funding", 20, 100)
            offer = page.locator('[data-phase2-choice="CO001-C03"]')
            expect(offer).to_be_enabled()
            if mentor_choice == 2:
                expect(page.locator(".milestone-context")).to_contain_text("先輩が紹介してくれた投資家")
                assert month(page, "CO001-C03")["company"]["raised"] == 8000
                assert "investorMeeting" not in game_state(page)["phase2"]
                continue

            before = game_state(page)
            expect(offer).to_have_text("投資家と面談する")
            offer.click()
            meeting = render_and_check(page, "phase2-event")
            assert meeting["months"] == before["months"] and meeting["company"] == before["company"]
            assert meeting["phase2"]["history"] == before["phase2"]["history"]
            expect(page.get_by_role("heading", name="投資面談の帰り際")).to_be_visible()
            expect(page.locator(".illustrated-event img")).to_have_attribute("src", "assets/events/CO004.png?v=visual-satire")
            page.wait_for_function("document.querySelector('.illustrated-event img').naturalWidth > 0")
            if screenshots:
                page.screenshot(path=screenshots / "390-investor-meeting.png", full_page=True)

            for index in (1, 2, 3):
                if index > 1:
                    restore_game(page, meeting)
                choice_id = f"CO004-C0{index}"
                page.locator(f'[data-investor-choice="{choice_id}"]').click()
                if index == 3:
                    after = render_and_check(page, "phase2-event")
                    assert after["months"] == before["months"] and after["company"] == before["company"]
                    assert after["phase2"]["history"] == before["phase2"]["history"]
                    expect(offer).to_have_text("別の投資家にシード出資を打診する")
                    expect(page.locator(".history .log").last).to_contain_text("交渉を切り上げ")
                    assert month(page, "CO001-C03")["company"]["raised"] == 8000
                else:
                    after = render_and_check(page, "phase2-result")
                    entry = after["phase2"]["history"][-1]
                    assert after["months"] == before["months"] + entry["elapsedMonths"]
                    assert entry["company"]["raised"] == 8000 and entry["company"]["ownershipAfter"] == 80
                    assert entry["investorChoiceId"] == choice_id
        finally:
            page.close()
    print("OK 女性主人公の先輩紹介、投資面談3分岐、別の投資家からの調達、保存再開")


def starting_background_routes(browser, url):
    examples = ((2, "savings", 15), (513, "family-home", 4), (1094, "work-contact", 12))
    no_sale_plan = {"ST001": 3, "ST007": 2, "ST009": 3}
    runways = {}
    for seed, background, cost in examples:
        page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True)
        try:
            ending = recruiting_ending(page, url, seed, no_sale_plan)
            assert ending["background"] == background
            assert not ending["flags"].get("paid_pilot")
            if background == "work-contact":
                assert [item["event"] for item in ending["history"][:2]] == ["ST001", "ST007"]
            after = enter_work(page, ending, "founder")
            assert after["background"] == background
            first = month(page, "FD001-C01")["personal"]
            assert first["livingCost"] == cost
            assert first["after"] == first["before"] - cost
            runways[background] = first["before"] / cost
            incorporate = page.locator('[data-phase2-choice="FD002-C01"]')
            if background == "savings":
                expect(incorporate).to_be_enabled()
            if background == "family-home":
                expect(incorporate).to_be_disabled()
        finally:
            page.close()
    assert runways["family-home"] > runways["savings"] > runways["work-contact"]
    print("OK 3つの生活背景の月額負担、手元資金による法人化の違い、顧客候補への接点")


def work_art_fallback(browser, url):
    page = browser.new_page(viewport={"width": 320, "height": 844}, is_mobile=True)
    try:
        page.route(re.compile(r"/assets/events/WK001\.png\?v=visual-satire$"), lambda route: route.abort())
        ending = recruiting_ending(page, url, 42, {})
        enter_work(page, ending, "employee")
        image = page.locator(".illustrated-event .event-scene img")
        expect(image).to_have_attribute("src", "assets/events/first-person/ST001.png")
        page.wait_for_function("document.querySelector('.illustrated-event img')?.naturalWidth > 0")
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        page.locator('[data-phase2-choice="WK001-C01"]').click()
        expect(page.locator(".illustrated-event img")).to_have_attribute("src", "assets/events/WK002.png?v=visual-satire")
        print("OK 専用画像を読み込めない場合の一人称背景と、次月への進行（320 px）")
    finally:
        page.close()


def finish_retirement(page, age):
    finished = render_and_check(page, "phase2-complete")
    assert finished["phase2"]["ending"] == {"reason": "age", "age": age}
    expect(page.locator(".retirement-panel h2")).to_be_visible()
    expect(page.locator(".retirement-panel")).to_contain_text(f"{age}歳・人生の振り返り")
    expect(page.locator(".retirement-metrics dt")).to_have_text(
        ["会社の現金", "従業員数", "個人の純資産", "幸福度"]
    )
    expect(page.locator(".retirement-record")).not_to_have_attribute("open", "")
    expect(page.locator(".phase2-accounts")).to_have_count(0)
    expect(page.locator(".retirement-panel")).not_to_contain_text("人間関係")
    expect(button(page, "続きを遊ぶ")).to_have_count(0)
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    return finished


def founder_retirement(page):
    # Give this age-boundary fixture enough runway to exercise every long plan.
    # The separate accounting cases exercise early stops when either balance runs out.
    page.evaluate("() => { state.stats.cash += 10000; state.company.cash += 10000; render(); }")
    listed = game_state(page)["company"].get("listed")
    first_plan, second_plan = ("LP003-C01", "LP004-C01") if listed else ("LP001-C01", "LP002-C01")
    until_40 = page.evaluate("40 * 12 - phase2AgeMonths(state)")
    assert month(page, first_plan)["elapsedMonths"] == until_40
    assert month(page, "LC104-C01")["elapsedMonths"] == 6
    assert month(page, first_plan)["elapsedMonths"] == 114
    assert month(page, second_plan)["elapsedMonths"] == 120
    return finish_retirement(page, 60)


def retirement_scorecard(browser, url, screenshots):
    page = browser.new_page(viewport={"width": 320, "height": 800}, is_mobile=True, has_touch=True)
    try:
        page.goto(url)
        for route, heading, company_values in (
            ("successor", "人生の振り返り", ["3億500万円", "37人"]),
            ("sale", "会社を売却した", ["2,100万円", "12人"]),
            ("close", "事業をたたんだ", ["0万円", "0人"]),
            ("employee", "人生の振り返り", ["—", "—"]),
        ):
            page.evaluate("""route => {
                const s = profile(42);
                s.career = route === 'employee' ? 'EMPLOYEE' : 'FOUNDER';
                s.screen = 'ending';
                startPhase2(s);
                s.stats.cash = 1000;
                s.stats.debt = 1200;
                s.stats.happiness = 82;
                if (route === 'successor') {
                    s.company = { cash: 30500, employees: 37, stage: 'GROWTH', hasSuccessor: true, ownershipPct: 68 };
                } else if (route === 'sale' || route === 'close') {
                    const sale = route === 'sale';
                    s.phase2.history.push({
                        eventId: sale ? 'EX001' : 'CO002', choiceId: sale ? 'EX001-C01' : 'CO002-C04',
                        month: 36, elapsedMonths: 1,
                        company: sale ? { after: 2100, sale: { proceeds: 20000, employees: 12 } } : { closing: true },
                    });
                }
                s.career = 'RETIRED';
                s.screen = 'phase2-complete';
                s.months = 465;
                s.phase2.ending = { age: 60, reason: route === 'sale' ? 'sale' : route === 'close' ? 'closure' : 'age' };
                state = s;
                render();
            }""", route)
            expect(page.locator(".retirement-outcome")).to_have_text(f"60歳・{heading}")
            expect(page.locator(".retirement-company dd")).to_have_text(company_values)
            expect(page.locator(".retirement-personal dd")).to_have_text(["-200万円", "82 / 100"])
            assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
            if screenshots and route == "successor":
                page.screenshot(path=screenshots / "320-retirement-scorecard.png", full_page=True)
            page.locator(".retirement-record summary").click()
            expect(page.get_by_text("人間関係", exact=True)).to_have_count(0)
        button(page, "もう一度プレイ").click()
        expect(page.get_by_role("heading", name="あなたのプロフィール")).to_be_visible()
        page.evaluate("""() => {
            const s = profile(42);
            s.company = { employees: 14 };
            if (phase2StaffAfter(s, { id: 'HT007' }, { outcome: 'loss' }) !== 7) throw Error('Mass departure did not reduce staff');
            const hires = { action: 'expand', companyExpense: 1400 };
            if (phase2StaffAfter(s, { id: 'GR002' }, hires) !== 31) throw Error('Expansion did not increase staff');
        }""")
        print("OK 320pxのエンド画面。承継・売却・清算・会社員の4つの結果と従業員数を確認")
    finally:
        page.close()


def sample_roll(page, snapshot, key, low, high, month=None):
    target_month = snapshot["months"] if month is None else month
    seed = page.evaluate("""([key, low, high, month]) => {
        for (let seed = 1; seed < 1000; seed++) {
            const roll = recoveryRoll({ seed }, month, key);
            if (roll >= low && roll < high) return seed;
        }
        throw Error("No example for the requested outcome");
    }""", [key, low, high, target_month])
    example = {**snapshot, "seed": seed}
    restore_game(page, example)
    return example


def customer_decision_month(page, choice_id):
    return page.evaluate("""id => state.months + phase2Statement(state,
      phase2Event(state).choices.find(c => c.id === id)).elapsedMonths""", choice_id)


def renew_customer_contract(page, choice_id):
    snapshot = game_state(page)
    chosen_month = customer_decision_month(page, choice_id)
    if page.evaluate("m => recoveryRoll(state, m, 'customer-renewal')", chosen_month) < 18:
        sample_roll(page, snapshot, "customer-renewal", 18, 100, chosen_month)
    return month(page, choice_id)


def regular_business(page):
    event = page.evaluate("phase2Event(state).id")
    if event == "GR004":
        return renew_customer_contract(page, "GR004-C02")
    return month(page, f"{event}-C02")


def varied_events(browser, url):
    page = browser.new_page(viewport={"width": 320, "height": 820}, is_mobile=True)
    try:
        page.goto(url)
        fixture = page.evaluate("""() => {
            const sample = profile(42);
            Object.assign(sample, {career: 'FOUNDER', screen: 'phase2-event', months: 58});
            sample.stats.cash = 400;
            sample.company = {stage: 'STABLE', retentionConfirmed: true, cash: 150,
              monthlyRevenue: 25, monthlyExpense: 12, ownershipPct: 100, seedFunded: false};
            const history = [
                ['FD002', 'FD002-C01', 10], ['GR004', 'GR004-C02', 45], ['OR002', 'OR002-C02', 46],
                ['EX001', 'EX001-C02', 47], ['GR002', 'GR002-C02', 58],
            ].map(([eventId, choiceId, month]) => ({eventId, choiceId, month, elapsedMonths: 1,
              personal: {before: 400, after: 400, livingCost: 15}, customerRenewed: true}));
            sample.phase2 = {route: 'founder', history, hasCustomer: true};
            return sample;
        }""")
        outcomes = []
        for low, high in ((35, 40), (55, 60), (82, 90)):
            seed = page.evaluate("""([sample, low, high]) => {
                for (let seed = 1; seed < 10000; seed++) {
                    const test = {...sample, seed};
                    const roll = recoveryRoll(test, sample.months, 'BV003-C01');
                    if (phase2Event(test).id === 'BV003' && roll >= low && roll < high) return seed;
                }
                throw Error('No example for this event and outcome');
            }""", [fixture, low, high])
            restore_game(page, {**fixture, "seed": seed})
            expect(page.locator(".milestone-context")).to_contain_text("値下げ以外の提案")
            entry = month(page, "BV003-C01")
            outcomes.append(entry)
            assert page.evaluate("phase2Event(state).id") != "BV003"
        assert [entry["eventOutcome"] for entry in outcomes] == ["win", "mixed", "loss"]
        assert outcomes[0]["company"]["after"] > outcomes[0]["company"]["before"]
        assert outcomes[2]["company"]["after"] < outcomes[2]["company"]["before"]
        assert game_state(page)["company"]["stage"] == "PMF_SEARCH"
        assert not game_state(page)["company"]["retentionConfirmed"]
        expect(page.locator(".brief-result")).to_contain_text("競合へ移した")
        restore_game(page, fixture)
        assert page.evaluate("""() => {
            const differentRoles = new Set();
            for (let seed = 1; seed <= 200; seed++) differentRoles.add(phase2Event({...state, seed}).id);
            return differentRoles.has('BV001') && differentRoles.has('BV002') && differentRoles.has('BV003');
        }""")
        print("OK 事業イベントの抽選、経験の加点、同じ判断から成功・一部成功・失敗、失敗後の再検証")
    finally:
        page.close()


def financing_and_recovery(browser, url, screenshots):
    page = browser.new_page(viewport={"width": 320, "height": 820}, is_mobile=True)
    try:
        ending = recruiting_ending(page, url, 513, {"ST001": 3, "ST009": 3, "ST010": 2},
                                   baseline_business_events=True)
        enter_work(page, ending, "founder")
        month(page, "FD001-C03")
        month(page, "FD002-C01")
        button(page, "先へ進む").click()
        month(page, "FD003-C01")
        # Keep household cash out of the funding rejection / contract renewal scenarios.
        page.evaluate("state.stats.cash = 300; render()")
        proof = game_state(page)
        month(page, "CO001-C01")
        page.evaluate("state.company.cash = phase2Burn(state.company); render()")
        risky = game_state(page)
        offer = page.locator('[data-phase2-choice="CO001-C03"], [data-phase2-choice="CO002-C03"]')
        expect(offer).to_be_enabled()
        page.evaluate("state.avatar = 'man'; render();")
        risky = game_state(page)
        sample_roll(page, risky, "seed-funding", 25, 50)
        before = game_state(page)
        offer.click()
        declined = render_and_check(page, "phase2-event")
        assert declined["months"] == before["months"] and declined["stats"] == before["stats"]
        assert declined["company"]["cash"] == before["company"]["cash"]
        assert declined["company"]["ownershipPct"] == before["company"]["ownershipPct"]
        assert declined["phase2"]["history"] == before["phase2"]["history"]
        expect(page.get_by_role("heading", name="投資委員会で止まった")).to_be_visible()
        if screenshots:
            page.screenshot(path=screenshots / "320-funding-declined.png", full_page=True)
        month(page, "RK002-C01")
        assert "fundingRejected" not in game_state(page)["company"]
        assert not game_state(page)["company"]["seedFunded"]
        sample_roll(page, risky, "seed-funding", 70, 100)
        funded_choice = offer.get_attribute("data-phase2-choice")
        assert month(page, funded_choice)["company"]["raised"] == 8000
        assert game_state(page)["company"]["ownershipPct"] == 80

        stable = {**proof, "months": proof["months"] + 15,
                  "company": {**proof["company"], "stage": "STABLE", "retentionConfirmed": True}}
        restore_game(page, stable)
        loss_revenues = []
        for choice_id, expected_chance in (("GR004-C01", 55), ("GR004-C02", 18)):
            for roll in (10, 35, 80):
                restore_game(page, stable)
                chosen_month = customer_decision_month(page, choice_id)
                sample_roll(page, stable, "customer-renewal", roll, roll + 5, chosen_month)
                decision = month(page, choice_id)
                lost = roll < expected_chance
                assert decision["customerRenewed"] is not lost
                expect(page.get_by_role("heading", name="契約が更新されない")).to_have_count(int(lost))
                if not lost:
                    expect(page.locator(".brief-result")).to_contain_text("契約は更新された")
                elif roll == 10:
                    failure = game_state(page)
                    expect(page.locator('.milestone-context')).to_contain_text('以前の判断')
                    ordinary = sample_roll(page, failure, "RK001-C01", 65, 100)
                    recovery = month(page, "RK001-C01")
                    assert "recoveryOutcome" not in recovery
                    loss_revenues.append(recovery["company"]["revenue"] / recovery["elapsedMonths"])
                    restore_game(page, ordinary)
                    assert month(page, "RK001-C01") == recovery
                    sample_roll(page, failure, "RK001-C01", 0, 30)
                    variant = month(page, "RK001-C01")
                    assert variant["recoveryOutcome"] == "RK001-C01-B"
                    expect(page.locator(".phase2-milestone")).to_contain_text("何社かの返事が遅れた")
        assert loss_revenues[1] > loss_revenues[0]

        restore_game(page, stable)
        weary = page.evaluate("""() => {
            const snapshot = structuredClone(state);
            snapshot.stats.happiness = 54;
            snapshot.company.employees = 5;
            for (const [eventId, choiceId, delta] of [
                ['OR001','OR001-C02',-8], ['LF002','LF002-C01',-7]
            ]) {
                const last = snapshot.phase2.history.at(-1);
                snapshot.phase2.history.push({...last, eventId, choiceId, month: state.months,
                  change: {field: 'happiness', delta}});
            }
            return snapshot;
        }""")
        sample_roll(page, weary, "workload", 70, 100)
        expect(page.get_by_role("heading", name="障害通知、全部自分宛て")).to_have_count(0)
        sample_roll(page, weary, "workload", 0, 50)
        expect(page.get_by_role("heading", name="障害通知、全部自分宛て")).to_be_visible()
        handover = month(page, "RK003-C01")
        assert handover["change"]["delta"] > 0
        assert game_state(page)["company"]["hasSuccessor"]
        assert handover["company"]["ownershipBefore"] == handover["company"]["ownershipAfter"]
        print("OK 同じ判断で複数の展開、分散で被害縮小、調達成立と見送り、過労から承継")
    finally:
        page.close()


def listing_route(page, acquisition_offer, screenshots):
    restore_game(page, acquisition_offer)
    month(page, "EX001-C02")
    month(page, "GR003-C02")
    page.evaluate("() => { state.screen = 'phase2-complete'; render(); }")
    old = render_and_check(page, "phase2-complete")
    assert elapsed_work(old) == 72
    button(page, "続きを遊ぶ").click()
    assert render_and_check(page, "phase2-event") == {**old, "screen": "phase2-event"}
    assert month(page, "IP001-C01")["elapsedMonths"] == 12
    prepared = game_state(page)
    assert prepared["company"]["ipoPrepared"] and not prepared["company"].get("listed")
    expect(page.locator(".milestone-context")).to_contain_text("5億円")
    expect(page.locator(".milestone-context")).to_contain_text("64% → 51.2%")
    if screenshots:
        page.screenshot(path=screenshots / "390-listing-offer.png", full_page=True)
    deferred = month(page, "IP002-C02")
    assert deferred["company"]["raised"] == 0 and deferred["company"]["ownershipAfter"] == 64
    assert not game_state(page)["company"]["ipoPrepared"]
    expect(page.get_by_role("heading", name="休日も電話が鳴る")).to_be_visible()
    restore_game(page, prepared)
    listing = month(page, "IP002-C01")
    assert listing["elapsedMonths"] == 1
    assert listing["company"]["round"] == "ipo" and listing["company"]["raised"] == 50000
    assert listing["company"]["ownershipBefore"] == 64 and listing["company"]["ownershipAfter"] == 51.2
    assert listing["personal"]["founderPay"] == 30 and "saleProceeds" not in listing["personal"]
    assert game_state(page)["company"]["listed"] and game_state(page)["company"]["stage"] == "GROWTH"
    expect(page.locator(".milestone-banner")).to_contain_text("株式を上場した")
    button(page, "先へ進む").click()
    expect(page.get_by_role("heading", name="最初の決算説明会")).to_be_visible()
    expect(page.locator(".career-header")).to_contain_text("上場企業・経営中")
    month(page, "IP003-C02")
    assert month(page, "LF002-C02")["change"]["delta"] > 0
    while elapsed_work(game_state(page)) < 120:
        choice = "GR003-C02" if page.locator('[data-phase2-choice="GR003-C02"]').count() else "GR002-C01"
        month(page, choice)
    assert elapsed_work(render_and_check(page, "phase2-event")) == 120
    finished = founder_retirement(page)
    assert sum(entry["company"].get("round") == "ipo" for entry in finished["phase2"]["history"] if entry["company"]) == 1
    expect(page.locator(".retirement-panel")).to_contain_text("上場した事業")
    expect(page.locator(".retirement-panel")).to_contain_text("緊急時だけ対応するルールを決める")
    if screenshots:
        page.screenshot(path=screenshots / "390-retirement.png", full_page=True)


def growth_routes(browser, url, screenshots):
    for seeded in (True, False):
        page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True)
        try:
            plan = {"ST001": 3, "ST009": 3, "ST010": 2}
            ending = recruiting_ending(page, url, 2 if seeded else 513, plan, baseline_business_events=True)
            enter_work(page, ending, "founder")
            month(page, "FD001-C03")
            month(page, "FD002-C01")
            button(page, "先へ進む").click()
            pilot = month(page, "FD003-C01")
            if seeded:
                assert pilot["elapsedMonths"] == 2
                month(page, "CO001-C03")
                button(page, "先へ進む").click()
                month(page, "CO003-C02")
            else:
                month(page, "CO001-C02")
            expect(page.get_by_role("heading", name="続けて使う理由")).to_be_visible()
            assert not game_state(page)["company"].get("retentionConfirmed")
            if screenshots and seeded:
                page.wait_for_function("document.querySelector('.illustrated-event img')?.naturalWidth > 0")
                page.screenshot(path=screenshots / "390-retention.png", full_page=True)
            month(page, "GR001-C01")
            assert game_state(page)["company"]["retentionConfirmed"]
            expect(page.locator(".milestone-banner h2")).to_have_text("継続利用を確認した")
            button(page, "先へ進む").click()
            expect(page.get_by_role("heading", name="販路を広げるか、黒字を積むか")).to_be_visible()
            if seeded:
                assert month(page, "GR002-C01")["elapsedMonths"] in (3, 6)
                assert game_state(page)["company"]["stage"] == "GROWTH"
                expect(page.locator(".career-header")).to_contain_text("23歳・創業2年目")
                expect(page.locator(".phase2-event-content .milestone-context")).to_contain_text("3億円")
                expect(page.locator(".phase2-event-content .milestone-context")).to_contain_text("80% → 64%")
                if screenshots:
                    page.wait_for_function("document.querySelector('.illustrated-event img')?.naturalWidth > 0")
                    page.screenshot(path=screenshots / "390-series-a.png", full_page=True)
                investment = month(page, "GR003-C01")
                assert investment["company"]["round"] == "series_a"
                assert investment["company"]["raised"] == 30000
                assert investment["elapsedMonths"] == 1
                assert investment["company"]["ownershipAfter"] == 64
                assert investment["personal"]["income"] == 0
                assert game_state(page)["company"]["seriesAFunded"]
                button(page, "先へ進む").click()
                assert game_state(page)["company"]["employees"] == 50
                while elapsed_work(game_state(page)) < 36:
                    expect(page.locator('[data-phase2-choice="GR003-C01"], [data-phase2-choice="GR003-C05"]')).to_have_count(0)
                    if page.locator('[data-phase2-choice="GR002-C01"]').count():
                        month(page, "GR002-C01")
                    else:
                        month(page, "GR003-C02")
            else:
                stable = month(page, "GR002-C02")
                assert game_state(page)["company"]["stage"] == "STABLE"
                assert stable["company"]["ownershipAfter"] == 100
                assert stable["personal"]["founderPay"] == 12 * stable["elapsedMonths"]
                assert stable["company"]["after"] > stable["company"]["before"]
                while elapsed_work(game_state(page)) < 36:
                    if page.locator('[data-phase2-choice="GR004-C02"]').count():
                        decision = renew_customer_contract(page, "GR004-C02")
                    else:
                        decision = month(page, "GR002-C02")
                    assert decision["company"]["raised"] == 0
            page.evaluate("() => { state.screen = 'phase2-complete'; render(); }")
            legacy = render_and_check(page, "phase2-complete")
            assert elapsed_work(legacy) == 36
            assert legacy["company"]["ownershipPct"] == (64 if seeded else 100)
            button(page, "続きを遊ぶ").click()
            resumed = render_and_check(page, "phase2-event")
            assert resumed == {**legacy, "screen": "phase2-event"}
            milestone = month(page, "OR001-C01") if seeded else renew_customer_contract(page, "OR002-C02")
            assert milestone["elapsedMonths"] == 12
            expect(page.locator(".career-header")).to_contain_text("26歳・創業5年目")
            expect(page.locator(".phase2-event-content .milestone-context")).to_contain_text("16億円" if seeded else "3億円")
            if screenshots:
                page.wait_for_function("document.querySelector('.illustrated-event img')?.naturalWidth > 0")
                page.screenshot(path=screenshots / ("390-acquisition.png" if seeded else "390-stable-offer.png"), full_page=True)
            if not seeded:
                # This walkthrough tests succession. Cover the founder's living costs while keeping the company's balance intact.
                page.evaluate("() => { state.stats.cash += 600; render(); }")
                declined = month(page, "EX001-C02")
                assert not declined["company"].get("sale")
                assert game_state(page)["company"]["ownershipPct"] == 100
                assert regular_business(page)["elapsedMonths"] == 12
                expect(page.locator('[data-phase2-choice="IP001-C01"]')).to_have_count(0)
                month(page, "LF002-C02")
                while elapsed_work(game_state(page)) < 120:
                    regular_business(page)
                finished = founder_retirement(page)
                assert finished["company"]["ownershipPct"] == 100
                expect(page.locator(".retirement-panel")).to_contain_text("終了時の会社")
                continue
            acquisition_offer = game_state(page)
            sale = month(page, "EX001-C01")
            assert sale["elapsedMonths"] == 1
            assert sale["company"]["sale"] == {
                "equityValue": 250000, "proceeds": 160000, "employees": acquisition_offer["company"]["employees"],
            }
            expect(page.locator(".milestone-banner")).to_contain_text("会社の株式を売却した")
            button(page, "先へ進む").click()
            expect(page.get_by_role("heading", name="売却後の引き継ぎ")).to_be_visible()
            after_sale = game_state(page)
            expect(page.locator('[data-phase2-choice="EX002-C01"]')).to_have_count(0)
            next_job = month(page, "EX002-C03")
            assert game_state(page)["employer"] == "買い手の会社"
            assert not next_job["personal"].get("saleProceeds")
            assert next_job["personal"]["advisorPay"] == 12 and next_job["personal"]["salary"] == 0
            expect(page.locator(".career-header")).to_contain_text("パートタイム顧問")
            expect(page.locator(".phase2-detail")).to_contain_text("顧問料")
            button(page, "先へ進む").click()
            while elapsed_work(game_state(page)) < 72:
                retained = month(page, "AD001-C01")
                assert retained["personal"]["advisorPay"] == retained["elapsedMonths"] * 12
                assert retained["personal"]["salary"] == 0
            assert elapsed_work(game_state(page)) == 72
            expect(page.locator(".experience-panel")).to_contain_text("会社の株式を売却し")
            assert page.locator('[data-phase2-choice^="WK"]').count() == 0
            advisor = game_state(page)
            hired = month(page, "AD001-C02")
            assert hired["personal"]["ceoPay"] == 75 and not hired["personal"].get("advisorPay")
            assert hired["personal"]["salary"] == 0
            assert game_state(page)["company"] is None
            expect(page.locator(".career-header")).to_contain_text("招かれた会社・CEO")
            expect(page.locator(".phase2-detail")).to_contain_text("CEO報酬")
            button(page, "先へ進む").click()
            continued = month(page, "AD002-C01")
            assert continued["personal"]["ceoPay"] == 75 * continued["elapsedMonths"]
            returned = month(page, "AD002-C02")
            assert returned["personal"]["advisorPay"] == 12 and returned["personal"]["salary"] == 0
            assert game_state(page)["phase2"]["route"] == "advisor"
            restore_game(page, after_sale)
            assert month(page, "EX002-C02")["personal"]["salary"] == 0
            assert game_state(page)["phase2"]["route"] == "founder"
            restore_game(page, advisor)
            next_company = month(page, "AD001-C03")
            assert not next_company["personal"].get("saleProceeds")
            assert not next_company["personal"].get("advisorPay")
            assert game_state(page)["career"] == "FOUNDER" and game_state(page)["company"] is None
            button(page, "先へ進む").click()
            expect(page.get_by_role("heading", name="小さな売上を育てる")).to_be_visible()
            while elapsed_work(game_state(page)) < 120:
                choice = next(
                    choice_id for choice_id in ("LF002-C02", "FD005-C01", "FD004-C02")
                    if page.locator(f'[data-phase2-choice="{choice_id}"]').count()
                )
                month(page, choice)
            assert month(page, "LP009-C01")["elapsedMonths"] == 96
            assert month(page, "LC104-C01")["elapsedMonths"] == 6
            assert month(page, "LP009-C01")["elapsedMonths"] == 114
            assert month(page, "LP010-C01")["elapsedMonths"] == 120
            finish_retirement(page, 60)
            expect(page.locator(".retirement-panel")).to_contain_text("売却した事業")
            listing_route(page, acquisition_offer, screenshots)
        finally:
            page.close()
    print("OK 売却後のパートタイム顧問・CEO就任・再起業、承継、引退時の結果")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chromium")
    parser.add_argument("--legacy-html", type=Path)
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    with local_site() as url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.chromium)
        try:
            happiness_migration(browser, url)
            finance_dashboard(browser, url)
            hiring_after_funding(browser, url)
            employment_startup_finances(browser, url)
            employee(browser, url, 42, {}, "大手・外資系企業", 26, False, args.screenshots)
            employee(browser, url, 42, {"ST009": 2}, "スタートアップ", 23, False, args.screenshots)
            employee(browser, url, 3, {"ST001": 3, "ST006": 2}, "大手・外資系企業", 26, True, args.screenshots)
            founder(browser, url, leave=False, screenshots=args.screenshots)
            founder(browser, url, leave=True, screenshots=args.screenshots)
            cash_limit_and_old_save(browser, url, args.legacy_html)
            withdrawal_and_recovery(browser, url, restart=False, screenshots=args.screenshots)
            withdrawal_and_recovery(browser, url, restart=True, screenshots=args.screenshots)
            for months in (3, 6, 10):
                resume_monthly_save(browser, url, months)
            seed_readiness(browser, url)
            investor_routes(browser, url, args.screenshots)
            starting_background_routes(browser, url)
            work_art_fallback(browser, url)
            varied_events(browser, url)
            financing_and_recovery(browser, url, args.screenshots)
            growth_routes(browser, url, args.screenshots)
            retirement_scorecard(browser, url, args.screenshots)
        finally:
            browser.close()
