"""Check the mobile layout, fresh starts and artwork fallbacks."""

import argparse
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from phase1 import game_state, local_site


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
        expect(page.get_by_role("region", name="主人公の選択")).to_be_visible()
        check_layout(page)
        expect(page.locator(".profile-card")).to_be_focused()
        expect(page.get_by_text("あなたのプロフィール")).to_have_count(0)
        screenshot(page, directory, width, "character-profile")
        button(page, "この人物で始める").click()
        options = page.locator("[data-choice]")
        expect(options).to_have_count(3)
        expect(page.locator(".hud-cell")).to_have_count(2)
        expect(page.locator(".experience-panel")).to_have_count(0)
        expect(page.locator("[role='progressbar']")).to_have_count(0)
        # Compare idle choices. On desktop the pointer may still hover a choice after the transition.
        page.mouse.move(0, 0)
        assert len(set(options.evaluate_all(
            "buttons => buttons.map(button => getComputedStyle(button).backgroundColor)"
        ))) == 1
        event_image = page.locator(".event-scene img")
        expect(event_image).to_have_attribute("src", f"assets/events/student/ST001-{game_state(page)['avatar']}.webp")
        page.wait_for_function("document.querySelector('.event-scene img').naturalWidth > 0")
        assert event_image.evaluate("""img => getComputedStyle(img).objectFit === 'contain'
            && Math.abs(img.clientHeight - img.clientWidth * 7 / 15) < 1""")
        check_layout(page)
        screenshot(page, directory, width, "event")
        expect(button(page, "つづきから")).to_have_count(0)
        options.first.click()
        expect(page.get_by_text("1カ月経過")).to_be_visible()
        expect(button(page, "次へ")).to_have_count(1)
        check_layout(page)
        screenshot(page, directory, width, "turn-result")
        expect(event_image).to_have_attribute("src", f"assets/events/student/ST001-{game_state(page)['avatar']}.webp")
        button(page, "次へ").click()
        for _ in range(9):
            options.first.click()
            after = game_state(page)
            if after["career"] != "STUDENT":
                assert after["screen"] == "ending"
                banner = page.locator(".turn-result")
                expect(banner.locator("h2")).to_be_focused()
                effect = banner.locator(".turn-meta b").evaluate("element => getComputedStyle(element).animationName")
                assert effect == ("none" if width == 320 else "stamp")
                check_layout(page)
                screenshot(page, directory, width, "career-milestone")
                break
            if after["screen"] == "result":
                button(page, "次へ").click()
        expect(page.get_by_role("heading", name="就職という選択")).to_be_visible()
        expect(button(page, "次へ")).to_be_visible()
        expect(page.locator("#app")).not_to_contain_text(re.compile(r"就活編|第[0-9]+章"))
        expect(page.locator("#app button")).to_have_count(1)
        page.wait_for_function("document.querySelector('.event-scene img').naturalWidth > 0")
        check_layout(page)
        screenshot(page, directory, width, "ending")
        assert not errors, errors
        print(f"OK 画面幅 {width} px")
    finally:
        context.close()


def check_background_switch(browser, url):
    for width, height, seed in [(320, 568, 2), (390, 844, 516)]:
        page = browser.new_page(viewport={"width": width, "height": height}, is_mobile=True, has_touch=True)
        try:
            page.add_init_script(f"crypto.getRandomValues = x => {{x[0]={seed}; return x;}}")
            page.goto(url)
            button(page, "はじめる").tap()
            initial = game_state(page)
            seen = {}
            for key, title, low, high in [
                ("savings", "技術系の学生", 54, 58),
                ("family-home", "実家が太い学生", 16, 19),
                ("work-contact", "人脈の広い苦学生", 28, 34),
            ]:
                page.locator(f'[data-background="{key}"]').tap()
                person = game_state(page)
                seen[key] = person
                assert person["background"] == key
                assert low <= person["stats"]["cash"] <= high
                assert (key != "family-home" or person["stats"]["debt"] == 0)
                assert (key != "work-contact" or person["stats"]["debt"] >= 120)
                for field in ("avatar", "seed", "rng", "school", "home"):
                    assert initial[field] == person[field]
                assert initial["stats"]["happiness"] == person["stats"]["happiness"]
                expect(page.locator(".profile-context")).to_have_text(title)
                expect(page.locator('[data-background][aria-pressed=true]')).to_have_attribute("data-background",key)
                expect(page.locator(".profile-traits dd")).to_have_count(2)
                page.wait_for_function("Array.from(document.querySelectorAll('.profile-card img')).every(img=>img.naturalWidth>0)")
                assert page.evaluate("""() => {
                  const nodes = document.querySelectorAll('.profile-card button, .profile-traits dd, .profile-bio');
                  return Array.from(nodes).every(node=>{
                    const r=document.createRange();
                    r.selectNodeContents(node.lastChild);
                    return r.getClientRects().length===1;
                  }) && document.querySelector('.profile-card .primary').getBoundingClientRect().bottom<=innerHeight;
                }""")
                portrait = page.locator(".profile-intro img")
                expect(portrait).to_have_attribute("src", f"assets/characters/{key}-{person['avatar']}.webp")
                assert portrait.evaluate("""img => img.naturalWidth === 1050 && img.naturalHeight === 490
                    && getComputedStyle(img).imageRendering === 'auto'
                    && Math.abs(img.clientHeight - img.clientWidth * 7 / 15) < 1""")
                assert page.evaluate("document.querySelector('.profile-intro').clientWidth === document.querySelector('.profile-card').clientWidth")
                check_layout(page)
            page.locator(f'[data-background="{initial["background"]}"]').tap()
            assert game_state(page) == initial
            button(page, "人脈").tap()
            assert game_state(page) == seen["work-contact"]
            button(page, "この人物で始める").tap()
            assert game_state(page)["background"] == "work-contact"
            assert game_state(page)["stats"] == seen["work-contact"]["stats"]
            print("OK", width, "px 背景3種の切替、条件の保持、改行、決定後の引き継ぎ")
        finally:
            page.close()


def check_character_profile(browser, url):
    profiles = (
        (1, "ST001-C03", "同じゼミの全員に困りごとを聞いた。一番多かったのは就活だった。"),
        (2, "ST001-C01", "応募フォームを開いた。自己PRの欄で、同級生の調達記事をもう一度開いた。"),
        (3, "ST001-C02", "面接官は社長。一次面接も兼ねている。社員はまだ社長しかいない。"),
    )
    for seed, choice_id, result_text in profiles:
        page = browser.new_page(
            viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True,
        )
        try:
            page.add_init_script(f"""
                const rolls = [1094, {seed}];
                crypto.getRandomValues = x => {{ x[0] = rolls.shift(); return x; }};
            """)
            page.goto(url)
            button(page, "はじめる").click()
            bio = page.locator(".profile-bio")
            expect(page.locator(".profile-context")).to_have_text("人脈の広い苦学生")
            assert game_state(page)["family"] == "家計に余裕が少ない"
            first_profile = game_state(page)
            assert first_profile["stats"]["debt"] > 0
            expect(page.locator(".personal-finances div:not(.wellbeing-cell) dd")).to_have_text([
                f'{first_profile["stats"]["cash"]}万円', f'{first_profile["stats"]["debt"]}万円',
            ])
            button(page, "引き直す").click()
            profile = game_state(page)
            assert profile["seed"] == seed
            expect(bio).to_have_text(f'21歳・{profile["home"]}・{profile["school"]}・{profile["major"]}')
            assert profile["family"] == "一般的な家庭"
            expect(page.locator(".personal-finances div:not(.wellbeing-cell) dd")).to_have_text([
                f'{profile["stats"]["cash"]}万円', 'なし',
            ])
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
            assert after["screen"] == "result"
            assert after["history"][-1]["text"] == result_text
            expect(page.locator(".turn-result p")).to_have_text(result_text)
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
        expect(page.locator(".profile-context")).to_contain_text("技術系の学生")
        assert page.evaluate("""() => new Set([2, 12, 513, 516, 1088, 1094].map(seed => {
            const person = profile(seed);
            return person.avatar + ':' + person.background;
        })).size""") == 6
        button(page, "引き直す").click()
        page.evaluate("render()")
        assert game_state(page)["avatar"] == "woman" and game_state(page)["background"] == "family-home"
        expect(page.get_by_role("img", name="女性の主人公")).to_be_visible()
        expect(page.locator(".profile-context")).to_contain_text("実家が太い学生")
        expect(page.get_by_role("radio")).to_have_count(0)
        page.wait_for_function("document.querySelector('.profile-intro img').naturalWidth > 0")
        check_layout(page)
        screenshot(page, directory, 390, "random-profile")

        button(page, "この人物で始める").click()
        image = page.locator(".event-scene img")
        expect(image).to_have_attribute("src", "assets/events/student/ST001-woman.webp")
        page.locator('[data-choice="ST001-C03"]').click()
        button(page, "次へ").click()
        expect(image).to_have_attribute("src", "assets/events/student/ST011.webp")
        page.wait_for_function("document.querySelector('.event-scene img').naturalWidth > 0")
        screenshot(page, directory, 390, "founder-mentor")
        page.locator('[data-choice="ST011-C01"]').click()
        button(page, "次へ").click()
        assert game_state(page)["pending"] == "ST007"
        expect(image).to_have_attribute("src", "assets/events/student/invoice-woman.webp")
        expect(page.locator(".event h2")).to_have_text("初めての請求、いくら？")
        expect(page.locator(".event-text")).to_contain_text("もう47枚目")
        expect(page.locator(".milestone-context")).to_contain_text("先輩創業者が紹介")
        for index in range(1, 11):
            event = f"ST{index:03}"
            page.evaluate("""event => { state.screen = 'event'; state.pending = event; render(); }""", event)
            subject = {"ST002": "cards-woman", "ST005": "badge-woman", "ST006": "suit-woman",
                       "ST007": "invoice-woman", "ST009": "ST009-startup-woman",
                       "ST010": "career-fork-woman"}.get(event, f"{event}-woman")
            expect(image).to_have_attribute("src", f"assets/events/student/{subject}.webp")
            page.wait_for_function("document.querySelector('.event-scene img').naturalWidth > 0")
        print("OK 男女と生活背景の6通りの組み合わせ、人物ごとの引き直し、女性主人公の絵と先輩の紹介")
    finally:
        page.close()


def check_event_artwork(browser, url, directory):
    seen = set()
    for seed, choices in ((1, {"ST001": 3, "ST009": 3}), (2, {"ST001": 3, "ST009": 3}), (3, {"ST001": 3, "ST009": 3}), (40, {"ST001": 3, "ST002": 2})):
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
                source = page.evaluate("studentArtwork(state, campusScene(state, eventMap.get(state.pending)))")
                expect(image).to_have_attribute("src", source)
                page.wait_for_function("document.querySelector('.event-scene img').naturalWidth >= 900")
                assert image.evaluate("img => getComputedStyle(img).imageRendering === 'auto'")
                check_layout(page)
                if event_id not in seen:
                    screenshot(page, directory, 390, event_id)
                seen.add(event_id)
                if event_id == "ST008":
                    expect(page.locator(".milestone-context")).to_contain_text("役割と株式")
                    screenshot(page, directory, 390, "milestone-cofounder")
                if event_id in ("ST009", "ST010"):
                    expect(page.locator(".milestone-context, .experience-panel")).to_have_count(0)
                    expect(page.locator("#app")).not_to_contain_text("大手なら独立資金")
                    expect(page.locator("#app")).not_to_contain_text("進路の返事は")
                if event_id == "ST003" and current["flags"].get("paid_pilot"):
                    expect(page.locator(".event-content")).to_contain_text("初めての請求書")
                    expect(page.locator(".event-content")).not_to_contain_text("まだ顧客も売上もない")
                choice = choices.get(event_id, 1)
                page.locator(f'[data-choice="{event_id}-C{choice:02}"]').click()
                after = game_state(page)
                if event_id == "ST005" and choice == 1:
                    assert after["flags"]["internship"]
                if event_id == "ST007" and choice == 1:
                    expect(page.locator(".chip")).to_have_text("手元資金 +3万円")
                    expect(page.get_by_role("heading", name={"初めての請求、いくら？":"47枚目、送信","研究室で試作品が大流行":"最初の課金は教授"}.get(after["result"]["title"], "初めての売上"))).to_be_visible()
                if event_id == "ST002":
                    assert after["screen"] == "result" and after["pending"] != event_id
                    brief = page.locator(".turn-result")
                    expect(brief).to_contain_text(after["history"][-1]["text"])
                    expect(brief).to_contain_text("1カ月経過")
                    expect(brief.locator(".chip")).to_have_count(0)
                    expect(button(page, "次へ")).to_have_count(1)
                    page.evaluate("render()")
                    assert game_state(page) == after
                    expect(brief).to_be_visible()
                    screenshot(page, directory, 390, "brief-result")
                if event_id == "ST010":
                    expect(image).to_have_attribute("src", source)
                    expect(page.locator(".panel.event")).to_have_attribute("data-fork", "EMPLOYEE")
                elif after["career"] != "STUDENT":
                    name = "startup" if after.get("employer") == "スタートアップ" else "large"
                    if after["career"] == "FOUNDER":
                        name = "incorporated"
                    expect(image).to_have_attribute("src", f"assets/events/work/{name}-{after['avatar']}.webp")
                    expect(page.locator(".event-scene .founder-portrait")).to_have_count(0)
                else:
                    expect(image).to_have_attribute("src", source)
                expect(page.locator(".turn-result")).to_contain_text(after["history"][-1]["text"])
                if after["career"] != "STUDENT":
                    assert after["screen"] == "ending"
                    break
                button(page, "次へ").click()
            assert game_state(page)["screen"] == "ending"
        finally:
            page.close()
    assert seen == {f"ST{index:03}" for index in range(1, 12)}, seen
    print("OK 在学中の全11イベントの画像、起業時の切り替え、節目での過去の選択")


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
            screen = "ending" if after["career"] != "STUDENT" else "result"
            assert after["screen"] == screen
            expect(page.locator(".turn-result [data-continue]")).to_have_count(1)
            entry = after["history"][-1]
            assert entry["event"] == event_id
            assert entry["outcome"].startswith(choice_id + "-")
            if event_id == "ST010":
                branch = {"ST010-C01": "EMPLOYEE", "ST010-C02": "FOUNDER", "ST010-C03": None}[choice_id]
                assert page.locator(".panel.event").get_attribute("data-fork") == branch
                assert after["career"] == (branch or "STUDENT")
                page.wait_for_function("document.querySelector('.event-scene img').naturalWidth > 0")
                mask = page.locator(".event-scene").evaluate("el => getComputedStyle(el, '::after').clipPath")
                assert mask.startswith("polygon(") if branch else mask == "none"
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
        button(page, "在学中に事業を試す").click()
        for _ in range(10):
            if game_state(page)["screen"] == "result":
                button(page, "次へ").click()
            if game_state(page)["pending"] == "ST009":
                break
            page.locator("[data-choice]").first.click()
        expect(page.get_by_role("heading", name="事業の続け方")).to_be_visible()
        expect(button(page, "卒業後も事業を続ける")).to_be_visible()
        expect(button(page, "休学して事業を試す")).to_be_visible()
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
        button(page, "次へ").click()
        assert page.evaluate("phase2Event(state).group") == "large"
        print("OK 起業を選ぶと事業の続け方を提示し、明示的に方針変更できる")
    finally:
        page.close()


def check_missing_art(browser, url):
    for missing_fallback in (False, True):
        page = browser.new_page()
        try:
            page.add_init_script("crypto.getRandomValues = x => { x[0] = 2; return x; };")
            page.route("**/assets/events/student/ST001-*.webp", lambda route: route.abort())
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
        expect(button(page, "つづきから")).to_have_count(0)
        page.evaluate("""() => localStorage.setItem('startup-life-phase1-v1', JSON.stringify({...state, version:1}))""")
        page.reload()
        expect(button(page, "はじめる")).to_be_visible()
        expect(button(page, "つづきから")).to_have_count(0)
        assert game_state(page) is None
        print("OK 旧データがあっても再読み込みで必ずタイトルに戻る")
    finally:
        page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chromium")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    with local_site() as url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.chromium)
        try:
            for width in (320, 390, 480, 1280):
                check_screens(browser, url, width, args.screenshots)
            check_background_switch(browser, url)
            check_character_profile(browser, url)
            check_avatar_art(browser, url, args.screenshots)
            check_event_artwork(browser, url, args.screenshots)
            check_all_choices(browser, url)
            check_startup_direction(browser, url)
            check_missing_art(browser, url)
            check_session_only(browser, url)
        finally:
            browser.close()
