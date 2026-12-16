"""Check the mobile layout, save compatibility and artwork fallbacks."""

import argparse
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from phase1 import after_happiness_migration, game_state, local_site


def button(page, name):
    return page.get_by_role("button", name=name, exact=True)


def check_layout(page):
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    hit_areas = page.locator("button:visible").evaluate_all(
        "buttons => buttons.map(button => button.getBoundingClientRect().height)"
    )
    assert min(hit_areas) >= 44, hit_areas


def screenshot(page, directory, width, name):
    if directory and width in (390, 1280):
        page.screenshot(path=directory / f"{width}-{name}.png", full_page=True)


def check_screens(browser, url, width, directory):
    context = browser.new_context(
        viewport={"width": width, "height": 844},
        is_mobile=width <= 480,
        has_touch=width <= 480,
        reduced_motion="reduce" if width == 320 else "no-preference",
    )
    try:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.add_init_script("crypto.getRandomValues = x => { x[0] = 42; return x; };")
        page.goto(url)
        expect(page.get_by_role("heading", name="起業家人生")).to_be_visible()
        page.wait_for_function("document.querySelector('.hero-scene img').naturalWidth > 0")
        check_layout(page)
        assert page.locator(".wrap").bounding_box()["width"] <= 540
        screenshot(page, directory, width, "title")
        button(page, "はじめる").click()
        expect(page.get_by_role("heading", name="あなたのプロフィール")).to_be_visible()
        check_layout(page)
        screenshot(page, directory, width, "character-profile")
        button(page, "この人物で始める").click()
        options = page.locator("[data-choice]")
        expect(options).to_have_count(3)
        expect(page.locator(".hud-cell")).to_have_count(2)
        expect(page.locator(".experience-panel")).to_have_count(0)
        expect(page.locator("[role='progressbar']")).to_have_count(0)
        assert len(set(options.evaluate_all(
            "buttons => buttons.map(button => getComputedStyle(button).backgroundColor)"
        ))) == 1
        event_image = page.locator(".event-scene img")
        expect(event_image).to_have_attribute("src", "assets/events/ST001.png")
        page.wait_for_function("document.querySelector('.event-scene img').naturalWidth > 0")
        check_layout(page)
        screenshot(page, directory, width, "event")
        before = game_state(page)
        button(page, "タイトル").click()
        button(page, "つづきから").click()
        assert game_state(page) == before
        options.first.click()
        expect(page.get_by_text("1カ月経過")).to_be_visible()
        expect(button(page, "次へ")).to_have_count(0)
        check_layout(page)
        screenshot(page, directory, width, "turn-result")
        expect(event_image).to_have_attribute("src", f'assets/events/{game_state(page)["pending"]}.png')
        for _ in range(9):
            options.first.click()
            after = game_state(page)
            if after["career"] != "STUDENT":
                assert after["screen"] == "ending"
                banner = page.locator(".milestone-banner.is-revealing")
                expect(banner.locator("h2")).to_be_focused()
                effect = banner.evaluate("element => getComputedStyle(element, '::after').animationName")
                assert effect == ("none" if width == 320 else "milestone-sweep")
                check_layout(page)
                screenshot(page, directory, width, "career-milestone")
                break
            if after["screen"] == "result":
                button(page, "次へ").click()
        expect(page.get_by_role("heading", name="就職という選択")).to_be_visible()
        expect(button(page, "初出勤へ")).to_be_visible()
        expect(page.locator("#app")).not_to_contain_text(re.compile(r"就活編|第[0-9]+章"))
        expect(page.locator(".personal-finances div:not(.wellbeing-cell) dd")).to_have_text([f'{game_state(page)["stats"]["cash"]}万円'])
        page.wait_for_function("document.querySelector('.ending-scene img').naturalWidth > 0")
        check_layout(page)
        screenshot(page, directory, width, "ending")
        assert not errors, errors
        print(f"OK 画面幅 {width} px")
    finally:
        context.close()


def check_character_profile(browser, url):
    profiles = (
        (1, "ST001-C03", "まず顧客候補に話を聞くことにした。"),
        (2, "ST001-C01", "選考準備を始めた。"),
        (3, "ST001-C02", "経営者と直接話せる面接に進んだ。"),
    )
    for seed, choice_id, result_text in profiles:
        page = browser.new_page(
            viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True,
        )
        try:
            page.add_init_script(f"""
                const rolls = [4400, {seed}];
                crypto.getRandomValues = x => {{ x[0] = rolls.shift(); return x; }};
            """)
            page.goto(url)
            button(page, "はじめる").click()
            bio = page.locator(".profile-bio")
            expect(bio).to_contain_text("実家の家計に余裕は少ない。")
            first_profile = game_state(page)
            assert first_profile["stats"]["debt"] > 0
            expect(page.locator(".personal-finances div:not(.wellbeing-cell) dd")).to_have_text([
                f'{first_profile["stats"]["cash"]}万円', f'{first_profile["stats"]["debt"]}万円',
            ])
            button(page, "引き直す").click()
            profile = game_state(page)
            assert profile["seed"] == seed
            expect(bio).to_contain_text(f'{profile["home"]}で暮らす21歳。')
            expect(bio).to_contain_text(f'{profile["school"]}で{profile["major"]}を専攻している。')
            expect(bio).to_contain_text("実家の家計には余裕がある。")
            expect(page.locator(".personal-finances div:not(.wellbeing-cell) dd")).to_have_text([f'{profile["stats"]["cash"]}万円'])
            expect(page.get_by_text("ステータス詳細", exact=True)).to_have_count(0)

            button(page, "この人物で始める").click()
            before = game_state(page)
            assert before["stats"] == profile["stats"]
            page.evaluate("render()")
            assert game_state(page) == before
            expect(page.locator(".option")).to_have_count(3)
            expect(page.locator(".options")).not_to_contain_text("強みが活きる")
            page.locator(f'[data-choice="{choice_id}"]').click()
            after = game_state(page)
            assert set(after["stats"]) == {"cash", "debt", "happiness"}
            assert after["stats"] == before["stats"]
            assert len(after["history"]) == 1
            assert after["screen"] == "event"
            assert after["history"][-1]["text"] == result_text
            expect(page.locator(".brief-result p")).to_have_text(result_text)
            expect(page.locator(".chip")).to_have_count(0)
            page.evaluate("render()")
            assert game_state(page) == after
        finally:
            page.close()
    print("OK 人物カードの引き直しと奨学金表示、初回イベントの3選択肢")


def check_avatar_art(browser, url, directory):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    try:
        page.add_init_script("const rolls = [2, 4400]; crypto.getRandomValues = x => { x[0] = rolls.shift(); return x; };")
        page.goto(url)
        button(page, "はじめる").click()
        assert game_state(page)["avatar"] == "man" and game_state(page)["background"] == "savings"
        expect(page.get_by_role("img", name="男性の主人公")).to_be_visible()
        expect(page.locator(".profile-context")).to_contain_text("バイトで貯めた一人暮らし")
        assert page.evaluate("""() => new Set([2, 12, 513, 516, 1088, 1094].map(seed => {
            const person = profile(seed);
            return person.avatar + ':' + person.background;
        })).size""") == 6
        button(page, "引き直す").click()
        page.evaluate("render()")
        assert game_state(page)["avatar"] == "woman" and game_state(page)["background"] == "family-home"
        expect(page.get_by_role("img", name="女性の主人公")).to_be_visible()
        expect(page.locator(".profile-context")).to_contain_text("実家から通う学生")
        expect(page.get_by_role("radio")).to_have_count(0)
        page.wait_for_function("document.querySelector('.profile-intro img').naturalWidth > 0")
        check_layout(page)
        screenshot(page, directory, 390, "random-profile")

        button(page, "タイトル").click()
        expect(page.locator(".hero-scene img")).to_have_attribute("src", "assets/title/dusk-woman.png")
        button(page, "つづきから").click()
        button(page, "この人物で始める").click()
        image = page.locator(".event-scene img")
        expect(image).to_have_attribute("src", "assets/events/first-person/ST001.png")
        page.locator('[data-choice="ST001-C03"]').click()
        expect(image).to_have_attribute("src", "assets/events/ST011.png")
        page.wait_for_function("document.querySelector('.event-scene img').naturalWidth > 0")
        screenshot(page, directory, 390, "founder-mentor")
        page.locator('[data-choice="ST011-C01"]').click()
        assert game_state(page)["pending"] == "ST007"
        expect(image).to_have_attribute("src", "assets/events/first-person/ST007.png")
        expect(page.locator(".milestone-context")).to_contain_text("先輩創業者が紹介")
        for index in range(1, 11):
            event = f"ST{index:03}"
            page.evaluate("""event => { state.screen = 'event'; state.pending = event; render(); }""", event)
            expect(image).to_have_attribute("src", f"assets/events/first-person/{event}.png")
            page.wait_for_function("document.querySelector('.event-scene img').naturalWidth > 0")
        print("OK 男女と生活背景の6通りの組み合わせ、人物ごとの引き直し、女性主人公の絵と先輩の紹介")
    finally:
        page.close()


def check_event_artwork(browser, url, directory):
    seen = set()
    for seed, choices in ((1, {"ST001": 3, "ST009": 3}), (4, {"ST001": 3, "ST002": 2, "ST006": 2})):
        page = browser.new_page(
            viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True,
        )
        try:
            page.add_init_script(f"crypto.getRandomValues = x => {{ x[0] = {seed}; return x; }};")
            page.goto(url)
            button(page, "はじめる").click()
            button(page, "この人物で始める").click()
            image = page.locator(".event-scene img")
            for _ in range(10):
                current = game_state(page)
                event_id = current["pending"]
                perspective = "first-person/" if current["avatar"] == "woman" and event_id != "ST011" else ""
                source = f"assets/events/{perspective}{event_id}.png"
                expect(image).to_have_attribute("src", source)
                page.wait_for_function("document.querySelector('.event-scene img').naturalWidth > 0")
                check_layout(page)
                if event_id not in seen:
                    screenshot(page, directory, 390, event_id)
                seen.add(event_id)
                if event_id == "ST008":
                    expect(page.locator(".milestone-context")).to_contain_text("役割と株式")
                    expect(page.locator(".experience-panel")).to_contain_text("共同創業者候補と役割・株式を話し合った")
                    screenshot(page, directory, 390, "milestone-cofounder")
                if event_id == "ST010":
                    expect(page.locator(".milestone-context")).to_contain_text("有料の試験導入")
                    expect(page.locator(".experience-panel")).to_contain_text("顧客から代金を受け取った")
                    screenshot(page, directory, 390, "milestone-paid-pilot")
                if event_id == "ST003" and current["flags"].get("paid_pilot"):
                    expect(page.locator(".event-content")).to_contain_text("初めての請求書")
                    expect(page.locator(".event-content")).not_to_contain_text("まだ顧客も売上もない")
                if event_id == "ST009":
                    if current["flags"].get("paid_pilot"):
                        expect(page.locator(".event-content")).to_contain_text("有料の試験導入")
                choice = choices.get(event_id, 1)
                page.locator(f'[data-choice="{event_id}-C{choice:02}"]').click()
                after = game_state(page)
                if event_id == "ST005" and choice == 1:
                    expect(page.locator(".experience-panel")).to_contain_text("スタートアップでインターンを経験した")
                if event_id == "ST007" and choice == 1:
                    expect(page.locator(".chip")).to_have_text("手元資金 +3万円")
                    expect(page.get_by_role("heading", name="初めての売上")).to_be_visible()
                if event_id == "ST002":
                    assert after["screen"] == "event" and after["pending"] != event_id
                    brief = page.locator(".brief-result")
                    expect(brief).to_contain_text(after["history"][-1]["text"])
                    expect(brief).to_contain_text("1カ月経過")
                    expect(brief.locator(".chip")).to_have_count(0)
                    expect(button(page, "次へ")).to_have_count(0)
                    page.evaluate("render()")
                    assert game_state(page) == after
                    expect(brief).to_be_visible()
                    screenshot(page, directory, 390, "brief-result")
                if after["screen"] == "event":
                    expect(page.locator(".brief-result")).to_contain_text(after["history"][-1]["text"])
                    continue
                expect(image).to_have_count(0)
                if after["career"] != "STUDENT":
                    assert after["screen"] == "ending"
                    break
                button(page, "次へ").click()
            assert game_state(page)["screen"] == "ending"
        finally:
            page.close()
    assert seen == {f"ST{index:03}" for index in range(1, 12)}, seen
    print("OK 在学中の全11イベントの画像、短い結果の表示、節目での過去の選択")


def check_all_choices(browser, url):
    page = browser.new_page()
    try:
        page.goto(url)
        choices = page.evaluate("DATA.Choices.map(c => [c.event_id, c.choice_id])")
        assert len(choices) == 34
        for event_id, choice_id in choices:
            page.evaluate("""eventId => {
                state = profile(123);
                state.pending = eventId;
                state.screen = 'event';
                render();
            }""", event_id)
            page.locator(f'[data-choice="{choice_id}"]').click()
            after = game_state(page)
            assert len(after["history"]) == 1
            milestone = event_id in ("ST008", "ST009", "ST010") or choice_id == "ST007-C01"
            screen = "ending" if after["career"] != "STUDENT" else "result" if milestone else "event"
            assert after["screen"] == screen
            expect(page.locator(".milestone-banner.is-revealing")).to_have_count(int(milestone))
            entry = after["history"][-1]
            assert entry["event"] == event_id
            assert entry["outcome"].startswith(choice_id + "-")
        print("OK 在学中の全11イベント・34選択肢をクリック")
    finally:
        page.close()


def check_startup_direction(browser, url):
    page = browser.new_page()
    try:
        page.add_init_script("crypto.getRandomValues = x => { x[0] = 1; return x; };")
        page.goto(url)
        button(page, "はじめる").click()
        button(page, "この人物で始める").click()
        button(page, "学生起業に向けて事業を検証する").click()
        for _ in range(10):
            if game_state(page)["screen"] == "result":
                button(page, "次へ").click()
            if game_state(page)["pending"] == "ST009":
                break
            page.locator("[data-choice]").first.click()
        expect(page.get_by_role("heading", name="事業の続け方")).to_be_visible()
        expect(button(page, "卒業後も事業を続ける")).to_be_visible()
        expect(button(page, "休学して事業検証に専念する")).to_be_visible()
        employment = page.locator('[data-choice="ST009-C01"]')
        expect(employment).to_have_count(0)
        page.evaluate("render()")
        expect(button(page, "卒業後も事業を続ける")).to_be_visible()
        expect(employment).to_have_count(0)
        page.get_by_text("方針を変えて就職を考える", exact=True).click()
        before = game_state(page)
        button(page, "事業の選択に戻る").click()
        assert game_state(page) == before
        button(page, "方針を変えて就職を考える").click()
        employment.click()
        assert game_state(page)["career"] == "EMPLOYEE"
        expect(page.get_by_role("heading", name="就職という選択")).to_be_visible()
        button(page, "初出勤へ").click()
        expect(page.get_by_role("heading", name="初出勤、最初の一カ月")).to_be_visible()
        print("OK 起業を選ぶと事業の続け方を提示し、明示的に方針変更できる")
    finally:
        page.close()


def check_missing_art(browser, url):
    for missing_fallback in (False, True):
        page = browser.new_page()
        try:
            page.add_init_script("crypto.getRandomValues = x => { x[0] = 2; return x; };")
            page.route("**/assets/events/ST001.png", lambda route: route.abort())
            if missing_fallback:
                page.route("**/assets/placeholders/career-desk.png", lambda route: route.abort())
            page.goto(url)
            button(page, "はじめる").click()
            button(page, "この人物で始める").click()
            if missing_fallback:
                expect(page.locator(".event-scene img")).to_have_count(0)
                expect(page.locator(".event-scene")).to_be_visible()
            else:
                page.wait_for_function("""() => {
                    const img = document.querySelector('.event-scene img');
                    return img?.getAttribute('src').endsWith('/career-desk.png') && img.naturalWidth > 0;
                }""")
            page.locator("[data-choice]").first.click()
            expect(page.get_by_text("1カ月経過")).to_be_visible()
        finally:
            page.close()
    print("OK 個別画像欠落 → 共通画像 → CSS 背景")


def check_legacy_save(browser, url, legacy_html):
    page = browser.new_page()
    try:
        previous_url = url + "legacy.html"
        page.route(previous_url, lambda route: route.fulfill(
            content_type="text/html; charset=utf-8", body=legacy_html.read_bytes(),
        ))
        page.goto(previous_url)
        button(page, "はじめる").click()
        page.get_by_role("button", name=re.compile(r"^(?:就活を始める|この人物で始める)$")).click()
        page.locator("[data-choice]").first.click()
        before = game_state(page)
        legacy_value = page.evaluate("localStorage.getItem('startup-life-phase1-v1')")
        assert before["screen"] in ("result", "event")
        page.goto(url)
        expect(page.get_by_text("1カ月経過")).to_be_visible()
        assert game_state(page) == after_happiness_migration(before)
        if before["screen"] == "result":
            button(page, "次へ").click()
        assert game_state(page)["history"] == before["history"]
        assert page.evaluate("localStorage.getItem('startup-life-phase1-v1')") == legacy_value
        print("OK 公開版の保存を新UIで再開")
    finally:
        page.close()

def check_session_only(browser, url):
    page = browser.new_page()
    try:
        page.goto(url)
        button(page, "はじめる").click()
        button(page, "この人物で始める").click()
        page.locator("[data-choice]").first.click()
        selected = game_state(page)
        assert len(selected["history"]) == 1
        assert page.evaluate("localStorage.getItem('startup-life-phase1-v1')") is None
        button(page, "タイトル").click()
        button(page, "つづきから").click()
        assert game_state(page) == selected
        page.reload()
        expect(button(page, "はじめる")).to_be_visible()
        expect(button(page, "つづきから")).to_have_count(0)
        assert game_state(page) is None
        print("OK 同じタブでタイトルから戻れる。再読み込みでは新規プレイに戻る")
    finally:
        page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chromium")
    parser.add_argument("--legacy-html", type=Path, help="Phase 1 HTML from before the UI update")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    with local_site() as url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.chromium)
        try:
            for width in (320, 390, 480, 1280):
                check_screens(browser, url, width, args.screenshots)
            check_character_profile(browser, url)
            check_avatar_art(browser, url, args.screenshots)
            check_event_artwork(browser, url, args.screenshots)
            check_all_choices(browser, url)
            check_startup_direction(browser, url)
            check_missing_art(browser, url)
            check_session_only(browser, url)
            if args.legacy_html:
                check_legacy_save(browser, url, args.legacy_html)
        finally:
            browser.close()
