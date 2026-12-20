"""Reproduce the 175-person IPO and exercise both sides of the personal exit threshold."""
import os
from contextlib import nullcontext
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from phase1 import local_site


def check(page, width):
    result = page.evaluate("""() => {
        const s = profile(82);
        s.screen = 'ending';
        s.career = 'FOUNDER';
        startPhase2(s);
        s.months += 156;
        s.stats = {cash:1628, debt:0, happiness:87};
        Object.assign(s.company, {cash:1147706.91, employees:175, valuation:3625000, ownershipPct:35.31});
        s.phase2.history.push({eventId:'IP002', choiceId:'IP002-C01', month:s.months, elapsedMonths:1,
          company:{round:'ipo', raised:150000, after:s.company.cash}});
        finishLife(s,'ipo');
        const {company} = s.phase2.ending;
        const win = (valuation, share) => majorExit(s,{reason:'ipo',company:{...company,valuation,share}});
        if (win(2000000,49.99) || !win(2000000,50) || win(undefined,50)) throw Error('Threshold mismatch');
        const sale = clone(s);
        sale.phase2.ending.reason='sale';
        sale.phase2.history.at(-1).company={sale:{equityValue:5000000,proceeds:999999}};
        if (majorExit(sale,sale.phase2.ending)) throw Error('Used total price');
        sale.phase2.history.at(-1).company.sale.proceeds=1000000;
        if (majorExit(sale,sale.phase2.ending).label!=='本人の受取（税引前）') throw Error('Missed sale');
        if (majorExit(s,{reason:'bankruptcy',company})) throw Error('Wrong ending');
        for (const [signal,word] of [['partner','二人分'],['child','主役']]) {
          const t=clone(s);
          t.phase2.history.unshift({lifeSignal:signal});
          if (!endingCopy(t)[0].includes(word)) throw Error(signal);
        }
        const t=clone(s);
        t.stats.happiness=30;
        if (endingCopy(t)[0]===endingCopy(s)[0]) throw Error('Happiness ignored');
        state=s;
        const before=JSON.stringify(s);
        showScreen(render);
        if (JSON.stringify(s)!==before) throw Error('Rendering changed state');
        return JSON.parse(document.querySelector('[data-share-image]').dataset.shareImage);
    }""")
    expect(page.locator(".milestone-banner")).not_to_contain_text("大成功")
    expect(page.locator(".exit-value b")).to_have_text("約128億円")
    expect(page.locator(".ending-line")).to_contain_text("175人")
    expect(page.locator(".ending-title")).to_contain_text("モテ期")
    expect(page.locator(".retirement-company")).to_contain_text("127億9,987.5万円")
    expect(page.locator(".retirement-personal")).to_contain_text("1,628万円")
    assert result["highlight"] == "保有株の評価額 約128億円"
    assert result["label"] == "株式上場"
    assert result["highlight"] in page.locator("[data-share-result]").get_attribute("data-share-result")
    assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
    if width == 320:
        assert page.locator(".exit-stars").evaluate("el=>getComputedStyle(el).animationName") == "none"
    page.wait_for_function("document.querySelector('.ending-scene img').naturalWidth>0")
    if os.getenv("WIN_SHOTS"):
        out = Path(os.environ["WIN_SHOTS"])
        page.screenshot(path=str(out / f"win{width}.png"), animations="disabled")
        with page.expect_download() as image:
            page.locator("[data-share-image]").click()
        image.value.save_as(str(out / "share.png"))
    print("OK", width, "px 175人上場・保有株評価額・売却分配・家族・幸福度・共有")


if __name__ == "__main__":
    url = os.getenv("STARTUP_TEST_PUBLIC")
    with (nullcontext(url) if url else local_site()) as base, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path="/usr/bin/chromium")
        for width in (320, 390):
            page = browser.new_page(viewport={"width": width, "height": 850}, is_mobile=True, has_touch=True,
                                    reduced_motion="reduce" if width == 320 else "no-preference")
            errors = []
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.goto(base)
            check(page, width)
            assert not errors, errors
            page.close()
        browser.close()
