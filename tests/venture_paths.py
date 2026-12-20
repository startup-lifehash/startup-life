"""Replay real student seeds, then tap all seven new venture decisions."""
from contextlib import nullcontext
import os
from playwright.sync_api import sync_playwright, expect
from phase1 import local_site

samples = {
    "BR001": 2654435761, "BR002": 1013904226, "BR003": 3668339987,
    "LY012": 147926525, "LY013": 1788458060, "LY014": 535203442, "LY015": 295853050,
}
url = os.getenv("STARTUP_TEST_PUBLIC")
with (nullcontext(url) if url else local_site()) as base, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium")
    page = browser.new_page(viewport={"width": 360, "height": 800},
                            has_touch=True, is_mobile=True, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(base)
    for event, seed in samples.items():
        choice, title, headline = page.evaluate("""([target,seed])=>{
          const s=profile(seed), rng={rng:seed^345267};
          nextEvent(s);
          while(s.career==='STUDENT'){
            choose(s,pick(rng,choicesFor(s.pending)).choice_id);
            nextEvent(s);
          }
          startPhase2(s);
          for(let step=0;step<80 && !phase2Finished(s);step++){
            const e=phase2Event(s);
            const allowed=e.choices.filter(c=>!phase2Statement(s,resolvedPhase2Choice(s,e,c)).reason);
            const ch=pick(rng,allowed);
            if(e.id===target){
              state=s;
              render();
              return [ch.id,e.title,resolvedPhase2Choice(s,e,ch).headline];
            }
            resolvePhase2Choice(s,ch.id);
            if(pendingInvestorMeeting(s)) finishInvestorMeeting(s,pick(rng,investorMeetingChoices(s)).id);
            nextPhase2(s);
          }
          throw Error(target+' not reached');
        }""", [event, seed])
        expect(page.locator(".phase2-event-content h2")).to_have_text(title)
        page.wait_for_function("document.querySelector('.event-scene img').naturalWidth>0")
        page.locator(f'[data-phase2-choice="{choice}"]').tap()
        expect(page.locator(".turn-result h2")).to_have_text(headline)
        assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
        assert page.evaluate("state.company.retentionConfirmed")
        print(event, title, headline)
    assert not errors, errors
    browser.close()
