"""Check the mobile layout, save compatibility and artwork fallbacks."""

import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from phase1 import local_site, saved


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
        button(page, "就活を始める").click()
        options = page.locator("[data-choice]")
        expect(options).to_have_count(3)
        assert len(set(options.evaluate_all(
            "buttons => buttons.map(button => getComputedStyle(button).backgroundColor)"
        ))) == 1
        event_image = page.locator(".event-scene img")
        expect(event_image).to_have_attribute("src", "assets/events/ST001.png")
        page.wait_for_function("document.querySelector('.event-scene img').naturalWidth > 0")
        check_layout(page)
        screenshot(page, directory, width, "event")
        before = saved(page)
        button(page, "タイトル").click()
        button(page, "つづきから").click()
        assert saved(page) == before
        options.first.click()
        expect(page.get_by_text("1カ月経過")).to_be_visible()
        expect(event_image).to_have_count(0)
        check_layout(page)
        screenshot(page, directory, width, "turn-result")
        button(page, "次へ").click()
        expect(event_image).to_have_attribute("src", f'assets/events/{saved(page)["pending"]}.png')
        for _ in range(9):
            options.first.click()
            after = saved(page)
            if after["career"] != "STUDENT":
                button(page, "就活編を終える").click()
                break
            if after["screen"] == "result":
                button(page, "次へ").click()
        expect(page.get_by_role("heading", name="就職という選択")).to_be_visible()
        expect(page.locator(".result-summary dd")).to_have_count(4)
        page.wait_for_function("document.querySelector('.ending-scene img').naturalWidth > 0")
        check_layout(page)
        screenshot(page, directory, width, "ending")
        assert not errors, errors
        print(f"OK 画面幅 {width} px")
    finally:
        context.close()


def check_opening_strength(browser, url, directory):
    profiles = (
        (1, "技術が得意", "skill.product", "ST001-C03", 9, "試作品のたたき台"),
        (2, "人脈が広い", "network", "ST001-C01", 4, "先輩から選考の流れ"),
        (3, "営業が得意", "skill.sales", "ST001-C02", 4, "自分の強みを短く伝える"),
        (2, "人脈が広い", "network", "ST001-C03", 0, ""),
    )
    for seed, title, field, choice_id, gain, result_text in profiles:
        first_seed = 2 if seed == 1 else 1
        page = browser.new_page(
            viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True,
        )
        try:
            page.add_init_script(f"""
                const rolls = [{first_seed}, {seed}];
                crypto.getRandomValues = x => {{ x[0] = rolls.shift(); return x; }};
            """)
            page.goto(url)
            button(page, "はじめる").click()
            label = page.locator(".profile-strength strong")
            assert label.inner_text() != title
            button(page, "再抽選").click()
            expect(label).to_have_text(title)
            assert saved(page)["seed"] == seed
            if seed == 1:
                screenshot(page, directory, 390, "strength-profile")
            button(page, "就活を始める").click()
            before = saved(page)
            page.reload()
            assert saved(page) == before
            expect(page.locator(".option")).to_have_count(3)
            expect(page.locator(".option-strength")).to_have_count(1)
            option = page.locator(f'[data-choice="{choice_id}"]')
            if result_text:
                expect(option.locator(".option-strength")).to_contain_text("+4")
            else:
                expect(option.locator(".option-strength")).to_have_count(0)
            if seed == 1:
                check_layout(page)
                screenshot(page, directory, 390, "strength-choice")
            option.click()
            after = saved(page)
            assert after["stats"][field] == before["stats"][field] + gain
            assert len(after["history"]) == 1
            if result_text:
                expect(page.get_by_text(result_text, exact=False).first).to_be_visible()
                assert result_text in after["result"]["text"]
            else:
                assert after["stats"]["skill.product"] == before["stats"]["skill.product"] + 5
                assert after["result"]["text"] == "まず顧客候補に話を聞くことにした。"
            if seed == 1:
                screenshot(page, directory, 390, "strength-result")
            page.reload()
            assert saved(page) == after
            button(page, "次へ").click()
            expect(page.locator(".option-strength")).to_have_count(0)
        finally:
            page.close()
    print("OK 3種類の強み、再抽選、強みを使う・使わない選択、再読込")


def check_event_artwork(browser, url, directory):
    seen = set()
    for seed, choices in ((1, {"ST001": 3, "ST009": 3}), (3, {"ST001": 3, "ST006": 2})):
        page = browser.new_page(
            viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True,
        )
        try:
            page.add_init_script(f"crypto.getRandomValues = x => {{ x[0] = {seed}; return x; }};")
            page.goto(url)
            button(page, "はじめる").click()
            button(page, "就活を始める").click()
            image = page.locator(".event-scene img")
            for _ in range(10):
                event_id = saved(page)["pending"]
                source = f"assets/events/{event_id}.png"
                expect(image).to_have_attribute("src", source)
                page.wait_for_function("document.querySelector('.event-scene img').naturalWidth > 0")
                check_layout(page)
                if event_id not in seen:
                    screenshot(page, directory, 390, event_id)
                seen.add(event_id)
                if event_id == "ST008":
                    expect(page.locator(".milestone-context")).to_contain_text("役割と株式")
                    screenshot(page, directory, 390, "milestone-cofounder")
                if event_id == "ST010":
                    expect(page.locator(".milestone-context")).to_contain_text("有料の試験導入")
                    screenshot(page, directory, 390, "milestone-paid-pilot")
                if event_id == "ST009":
                    expect(page.locator(".milestone-context")).to_have_count(0)
                choice = choices.get(event_id, 1)
                page.locator(f'[data-choice="{event_id}-C{choice:02}"]').click()
                after = saved(page)
                if event_id == "ST002":
                    assert after["screen"] == "event" and after["pending"] != event_id
                    brief = page.locator(".brief-result")
                    expect(brief).to_contain_text("名刺交換が止まらない。")
                    expect(brief).to_contain_text("1カ月経過")
                    expect(brief).to_contain_text("人脈 +8")
                    expect(button(page, "次へ")).to_have_count(0)
                    page.reload()
                    assert saved(page) == after
                    expect(brief).to_be_visible()
                    screenshot(page, directory, 390, "brief-result")
                if after["screen"] == "event":
                    expect(page.locator(".brief-result")).to_contain_text(after["history"][-1]["text"])
                    continue
                expect(image).to_have_count(0)
                if after["career"] != "STUDENT":
                    button(page, "就活編を終える").click()
                    break
                button(page, "次へ").click()
            assert saved(page)["screen"] == "ending"
        finally:
            page.close()
    assert seen == {f"ST{index:03}" for index in range(1, 11)}, seen
    print("OK 全10イベントの画像、短い結果の保存復元、節目での過去の選択")


def check_all_choices(browser, url):
    page = browser.new_page()
    try:
        page.goto(url)
        choices = page.evaluate("DATA.Choices.map(c => [c.event_id, c.choice_id])")
        assert len(choices) == 31
        for event_id, choice_id in choices:
            page.evaluate("""eventId => {
                state = profile(123);
                state.pending = eventId;
                state.screen = 'event';
                render();
            }""", event_id)
            page.locator(f'[data-choice="{choice_id}"]').click()
            after = saved(page)
            assert len(after["history"]) == 1
            brief = event_id == "ST002" or choice_id in ("ST004-C03", "ST005-C03")
            assert after["screen"] == ("event" if brief else "result")
            entry = after["history"][-1]
            assert entry["event"] == event_id
            assert entry["outcome"].startswith(choice_id + "-")
        print("OK 全10イベント・31選択肢をクリック")
    finally:
        page.close()


def check_startup_direction(browser, url):
    page = browser.new_page()
    try:
        page.add_init_script("crypto.getRandomValues = x => { x[0] = 1; return x; };")
        page.goto(url)
        button(page, "はじめる").click()
        button(page, "就活を始める").click()
        button(page, "学生起業に向けて事業を検証する").click()
        for _ in range(10):
            if saved(page)["screen"] == "result":
                button(page, "次へ").click()
            if saved(page)["pending"] == "ST009":
                break
            page.locator("[data-choice]").first.click()
        expect(page.get_by_role("heading", name="事業の続け方")).to_be_visible()
        expect(button(page, "卒業後も事業を続ける")).to_be_visible()
        expect(button(page, "休学して事業検証に専念する")).to_be_visible()
        employment = page.locator('[data-choice="ST009-C01"]')
        expect(employment).to_be_hidden()
        page.reload()
        expect(button(page, "卒業後も事業を続ける")).to_be_visible()
        expect(employment).to_be_hidden()
        page.get_by_text("方針を変えて就職を考える", exact=True).click()
        employment.click()
        assert saved(page)["career"] == "EMPLOYEE"
        button(page, "就活編を終える").click()
        expect(page.get_by_role("heading", name="就職という選択")).to_be_visible()
        print("OK 起業を選ぶと事業の続け方を提示し、明示的に方針変更できる")
    finally:
        page.close()


def check_missing_art(browser, url):
    for missing_fallback in (False, True):
        page = browser.new_page()
        try:
            page.route("**/assets/events/ST001.png", lambda route: route.abort())
            if missing_fallback:
                page.route("**/assets/placeholders/career-desk.png", lambda route: route.abort())
            page.goto(url)
            button(page, "はじめる").click()
            button(page, "就活を始める").click()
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
        button(page, "就活を始める").click()
        page.locator("[data-choice]").first.click()
        before = saved(page)
        assert before["screen"] == "result"
        page.goto(url)
        expect(page.get_by_text("1カ月経過")).to_be_visible()
        assert saved(page) == before
        button(page, "次へ").click()
        assert saved(page)["history"] == before["history"]
        print("OK 公開版の保存を新UIで再開")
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
            check_opening_strength(browser, url, args.screenshots)
            check_event_artwork(browser, url, args.screenshots)
            check_all_choices(browser, url)
            check_startup_direction(browser, url)
            check_missing_art(browser, url)
            if args.legacy_html:
                check_legacy_save(browser, url, args.legacy_html)
        finally:
            browser.close()
