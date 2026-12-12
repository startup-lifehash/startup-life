"""Play from all five recruiting endings into Phase 2 in Chromium."""

import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from phase1 import local_site, reload_and_check, saved


def button(page, name):
    return page.get_by_role("button", name=name, exact=True)


def recruiting_ending(page, url, seed, choices):
    page.add_init_script(f"crypto.getRandomValues = x => {{ x[0] = {seed}; return x; }};")
    page.goto(url)
    button(page, "はじめる").click()
    button(page, "就活を始める").click()
    for _ in range(10):
        event = saved(page)["pending"]
        choice = choices.get(event, 1)
        page.locator(f'[data-choice="{event}-C{choice:02}"]').click()
        after = saved(page)
        if after["career"] != "STUDENT":
            button(page, "就活編を終える").click()
            return reload_and_check(page, "ending")
        if after["screen"] == "result":
            button(page, "次へ").click()
    raise AssertionError("Phase 1 did not reach an ending")


def enter_chapter(page, ending, route):
    button(page, "第2章へ進む（試遊）").click()
    begin = reload_and_check(page, "phase2-event")
    assert begin["phase2"] == {"route": route, "history": []}
    assert begin["stats"] == ending["stats"]
    assert begin["history"] == ending["history"]
    assert begin["flags"] == ending["flags"]
    assert begin["employer"] == ending["employer"]
    assert begin["studentStatus"] == ending["studentStatus"]
    assert begin["company"] is None
    if ending["studentStatus"] == "休学":
        assert begin["months"] == ending["months"]
    else:
        assert begin["months"] >= max(ending["months"], 9)
    return begin


def month(page, choice_id):
    before = saved(page)
    page.locator(f'[data-phase2-choice="{choice_id}"]').click()
    after = reload_and_check(page, "phase2-result")
    entries = after["phase2"]["history"]
    assert len(entries) == len(before["phase2"]["history"]) + 1
    assert after["months"] == before["months"] + 1
    assert after["history"] == before["history"]
    entry = entries[-1]
    assert entry["choiceId"] == choice_id
    assert entry["month"] == after["months"]
    person = entry["personal"]
    assert person["before"] == before["stats"]["cash"]
    assert after["stats"]["cash"] == person["after"]
    assert person["after"] == person["before"] + person["salary"] + person["income"] - (
        person["livingCost"] + person["expense"] + person["capital"]
    )
    if entry["company"]:
        company = entry["company"]
        assert company["before"] == (before["company"] or {"cash": 0})["cash"]
        assert company["after"] == company["before"] + company["capital"] + company["revenue"] - company["expense"]
        assert after["company"]["cash"] == company["after"]
        assert company["capital"] == person["capital"]
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    return entry


def employee(browser, url, seed, choices, employer, salary, side_business, screenshots):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True)
    try:
        ending = recruiting_ending(page, url, seed, choices)
        assert ending["employer"] == employer
        assert bool(ending["flags"].get("side_business")) == side_business
        enter_chapter(page, ending, "employee")
        expect(page.get_by_role("heading", name="初出勤、最初の一カ月")).to_be_visible()
        expect(page.locator(".chapter")).to_contain_text(employer)
        if side_business:
            expect(page.locator(".chapter")).to_contain_text("副業あり")
        first = month(page, "WK001-C01")
        assert first["personal"]["salary"] == salary
        assert first["personal"]["after"] - first["personal"]["before"] == salary - 12
        if screenshots and not side_business and salary == 26:
            page.screenshot(path=screenshots / "phase2-390-work.png", full_page=True)
        button(page, "翌月へ").click()
        month(page, "WK002-C02")
        assert saved(page)["flags"]["side_business"]
        button(page, "翌月へ").click()
        month(page, "WK002-C01")
        button(page, "試遊の結果を見る").click()
        reload_and_check(page, "phase2-complete")
        expect(page.get_by_text("3カ月の試遊を終えました。")).to_be_visible()
        print(f"OK 勤務: {employer}{'・副業' if side_business else ''}")
    finally:
        page.close()


def founder(browser, url, *, leave, screenshots):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True)
    try:
        ending = recruiting_ending(page, url, 2, {"ST001": 3, "ST009": 4 if leave else 3})
        assert (ending["studentStatus"] == "休学") == leave
        enter_chapter(page, ending, "founder")
        expect(page.get_by_role("heading", name="まだ法人のない事業")).to_be_visible()
        if leave:
            expect(page.locator(".chapter")).to_contain_text("休学")
        first = month(page, "FD001-C02")
        assert first["personal"]["income"] == 4 and first["personal"]["expense"] == 2
        assert first["company"] is None
        button(page, "翌月へ").click()
        if leave:
            second = month(page, "FD002-C03")
            assert second["company"] is None
            assert second["personal"]["after"] == second["personal"]["before"]
            button(page, "翌月へ").click()
            month(page, "FD002-C03")
        else:
            second = month(page, "FD002-C01")
            assert second["personal"]["capital"] == 10
            assert second["company"] == {"before": 0, "capital": 10, "revenue": 0, "expense": 2, "after": 8}
            expect(page.get_by_role("heading", name="法人の収支")).to_be_visible()
            if screenshots:
                page.screenshot(path=screenshots / "phase2-390-incorporation.png", full_page=True)
            button(page, "翌月へ").click()
            third = month(page, "FD003-C01")
            assert third["personal"]["income"] == 0 and third["company"]["after"] == 11
        button(page, "試遊の結果を見る").click()
        reload_and_check(page, "phase2-complete")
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
            assert saved(page) == ending
        else:
            ending = recruiting_ending(page, url, 1, {"ST001": 3, "ST009": 3})
        enter_chapter(page, ending, "founder")
        month(page, "FD001-C01")
        button(page, "翌月へ").click()
        expect(page.locator('[data-phase2-choice="FD002-C01"]')).to_be_disabled()
        before = saved(page)
        assert before["stats"]["cash"] == 0 and before["company"] is None
        month(page, "FD002-C03")
        assert saved(page)["stats"]["cash"] == 0
        print("OK 資金不足では出資を選べない。旧版の就活結果からも開始可能")
    finally:
        page.close()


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
            employee(browser, url, 42, {}, "大手・外資系企業", 26, False, args.screenshots)
            employee(browser, url, 42, {"ST009": 2}, "スタートアップ", 23, False, args.screenshots)
            employee(browser, url, 3, {"ST001": 3, "ST006": 2}, "大手・外資系企業", 26, True, args.screenshots)
            founder(browser, url, leave=False, screenshots=args.screenshots)
            founder(browser, url, leave=True, screenshots=args.screenshots)
            cash_limit_and_old_save(browser, url, args.legacy_html)
        finally:
            browser.close()
