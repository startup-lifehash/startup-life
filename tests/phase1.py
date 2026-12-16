"""Play through Phase 1 in Chromium, locally or at a deployment URL."""

import argparse
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


@contextmanager
def local_site():
    root = Path(__file__).resolve().parents[1]

    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=root, **kwargs)

        def do_GET(self):
            if not self.path.startswith("/startup-life/"):
                self.send_error(404)
                return
            self.path = self.path.removeprefix("/startup-life")
            super().do_GET()

        def log_message(self, *_):
            pass

    with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/startup-life/"
        finally:
            server.shutdown()
            thread.join()


def game_state(page):
    return page.evaluate("state")


def after_happiness_migration(snapshot):
    stats = snapshot["stats"].copy()
    if "health" in stats:
        health = stats.pop("health")
        stats["happiness"] = (health + stats.get("happiness", health) + 1) // 2
    stats = {key: stats[key] for key in ("cash", "debt", "happiness")}
    return {**snapshot, "stats": stats}


def restore_game(page, snapshot):
    page.evaluate("snapshot => { state = snapshot; render(); }", snapshot)


def render_and_check(page, screen):
    before = game_state(page)
    assert before["screen"] == screen
    page.evaluate("render()")
    assert game_state(page) == before
    return before


def play(browser, url, seed, plan, ending, *, mobile=False):
    viewport = {"width": 360, "height": 800} if mobile else {"width": 1280, "height": 900}
    context = browser.new_context(
        viewport=viewport, is_mobile=mobile, has_touch=mobile,
        permissions=["clipboard-read", "clipboard-write"],
    )
    try:
        page = context.new_page()
        page.set_default_timeout(5000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.add_init_script(f"""
            let testSeed = {seed - 2};
            crypto.getRandomValues = values => {{ values[0] = ++testSeed; return values; }};
        """)
        response = page.goto(url)
        assert response and response.ok
        start = page.get_by_role("button", name="はじめる", exact=True)
        if mobile:
            start.tap()
        else:
            page.keyboard.press("Tab")
            expect(start).to_be_focused()
            page.keyboard.press("Enter")
        expect(page.get_by_role("heading", name="あなたのプロフィール")).to_be_visible()
        page.get_by_role("button", name="引き直す").click()
        assert game_state(page)["seed"] == seed
        render_and_check(page, "profile")
        page.get_by_role("button", name="この人物で始める").click()
        assert render_and_check(page, "event")["pending"] == "ST001"
        if mobile:
            assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
            expect(page.get_by_text("ステータス詳細", exact=True)).to_have_count(0)

        outcomes = {}
        seen = set()
        for _ in range(10):
            before = game_state(page)
            event = before["pending"]
            assert event not in seen
            seen.add(event)
            choice = plan.get(event, 1)
            option = page.locator(f'[data-choice="{event}-C{choice:02}"]')
            option.click()
            after = game_state(page)
            assert len(after["history"]) == len(before["history"]) + 1
            assert 0 <= before["months"] <= after["months"] <= 9
            result = after["history"][-1]
            assert result["event"] == event and result["month"] == before["months"]
            outcomes[event] = result["outcome"]
            if event == "ST005" and choice in (1, 2):
                assert result["elapsed"] == min(3, 9 - before["months"])
            if event == "ST001":
                assert after["months"] == 1 and after["stats"] == before["stats"]
                render_and_check(page, "event")
                expect(page.get_by_text("1カ月経過")).to_be_visible()
                page.locator(".history summary").click()
                expect(page.locator(".history .log")).to_be_visible()
            if after["screen"] == "event":
                assert after["pending"] != event
                expect(page.locator(".brief-result")).to_contain_text(result["text"])
                continue
            assert after["months"] - before["months"] == result["elapsed"]
            expect(page.locator(".milestone-banner h2")).to_be_visible()
            if after["career"] != "STUDENT":
                assert after["screen"] == "ending"
                action = "事業検証へ" if after["career"] == "FOUNDER" else "初出勤へ"
                expect(page.get_by_role("button", name=action)).to_be_visible()
                break
            assert after["screen"] == "result"
            page.get_by_role("button", name="次へ", exact=True).click()

        title = page.get_by_role("heading", name=ending, exact=True)
        expect(title).to_be_visible()
        render_and_check(page, "ending")
        expect(title).to_be_visible()
        page.get_by_role("button", name="結果をコピー").click()
        expect(page.get_by_role("button", name="コピーしました")).to_be_visible()
        copied = page.evaluate("navigator.clipboard.readText()")
        assert ending in copied and "手元資金" in copied and "幸福度" not in copied
        page.get_by_role("button", name="もう一度プレイ").click()
        expect(page.get_by_role("heading", name="あなたのプロフィール")).to_be_visible()
        page.once("dialog", lambda dialog: dialog.dismiss())
        page.get_by_role("button", name="最初から").click()
        expect(page.get_by_role("heading", name="あなたのプロフィール")).to_be_visible()
        page.once("dialog", lambda dialog: dialog.accept())
        page.get_by_role("button", name="最初から").click()
        expect(start).to_be_visible()
        assert game_state(page) is None
        assert not errors, errors
        print(f"OK {ending} ({len(seen)} 選択, {'360 px' if mobile else '1280 px'})")
        return outcomes
    finally:
        context.close()


def run(url, chromium):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=chromium)
        try:
            play(browser, url, 42, {"ST005": 2}, "就職という選択")
            play(browser, url, 42, {"ST009": 2}, "スタートアップに入社", mobile=True)
            pitch_a = play(browser, url, 1, {"ST001": 3, "ST009": 3}, "起業家への第一歩")
            pitch_b = play(browser, url, 2, {"ST001": 3, "ST009": 4}, "休学して起業へ")
            assert {pitch_a["ST004"], pitch_b["ST004"]} == {"ST004-C01-O01", "ST004-C01-O02"}
            side = play(browser, url, 3, {"ST001": 3, "ST006": 2}, "会社員と副業の二足のわらじ")
            assert side["ST010"] == "ST010-C01-O01"
        finally:
            browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", help="Test the deployed URL in place of local index.html.")
    parser.add_argument("--chromium", help="Path to a system Chromium executable.")
    args = parser.parse_args()
    if args.url:
        run(args.url, args.chromium)
    else:
        with local_site() as url:
            run(url, args.chromium)
