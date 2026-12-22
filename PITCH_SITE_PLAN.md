# Dine 3D: pitch story on the site (design brief, v5)

**Status:** Brief for confirmation. No code yet. Branch `plan/pitch-site`, 22 Dec 2026.
**v5 decisions (from you):**
- **Name:** the whole website is called **Dine 3D**. That replaces "AR on the Table" in the header, page titles, `index.html` meta and the pitch copy. The deck's "AR Menu" name is not used.
- **Reference menu:** the focal sequence opens on Coconut Grove's real printed menu (five lines with prices, supplied by the team) instead of a single dish name. The partner address is PECHS, Karachi, as printed on that menu.
- **No AR anywhere on the site,** not even as "planned" or "coming next". The site presents interactive 3D dishes in the browser as the complete product. Existing text that promises AR is removed, including the current partner paragraph's "placing them on your table in AR" line.
**Builds on:** `a5398d0`. The story keeps that section's place at `/#about` and the "How it works ↓" link, and replaces its content.
**Sources:**
- The team's pitch deck, `D:\Eman's AR menu\AR-MENU Pitchdesk.pdf` (10 slides).
- Visual authority from the existing site: COLOR_PALETTE.md, `design.css` and DESIGN_NOTES.md.
- Shaped with the impeccable skill's `shape` and `animate` playbooks.

**Changes in v4:**
- Adds the deck's survey data, customer journey, audience, business model, competition, go-to-market, team and ask.
- Still no technical details (file sizes, triangles, model files).

## 1. Job and audience

- **Who arrives:** investors, judges and restaurant owners, from a pitch link (`/#about`) or by scrolling down from the 3D menu. Mostly on a phone, sometimes on a projector.
- **Mode:** Persuade. Two asks:
  - **restaurants:** start a pilot;
  - **investors and partners:** support us (the deck's ask is funding and strategic support).

## 2. Outcome and proof

- **Success:** after about a minute, a first-time visitor can say what the problem is, what works today, who it's proven with, how the business makes money, and how to get involved.
- **Proof, in the order the deck tells it:**
  1. **Diners want it.** In a survey of 38 respondents, about 92% are open to the concept.
  2. **A restaurant has said yes.** Coconut Grove, Karachi, is the first partner, with four real dishes live on this site. The deck names restaurant adoption as "the next proof", and this is it.
- **Honesty line, kept from the deck:** "These are survey responses, not paid customers or completed sales." Coconut Grove is a partner, not a paying customer.

## 3. Direction: the guest's questions are the thread

**Thesis:** a menu gives you a name, a guest has questions, and Dine 3D answers them by letting the guest turn the real dish in their hand. Every answer is something that works today. The deck's headline opens the section:

> **See your food before you order it.**
> Scan. Explore. Visualize. Order with confidence.

**Focal sequence (the one authored moment)** is a pinned scene, about 2 screens tall on phones and 2.5 on desktop. Scroll drives each step:

1. **The name.** "Chicken Jalapeno Burger", set large in the serif, like a menu line. Underneath: *"Traditional menus leave too much to imagination."*
2. **The questions, each with its survey figure.** One question arrives per scroll step:
   - *How big is it?* · **65.8%** of diners worry about portion sizes.
   - *What does it look like? What's in it?* · **42.1%** lack clarity on presentation or ingredients.
   - *Why is this menu a PDF?* · **34.2%** find PDF menus annoying on phones.

   A small footnote reads: *Survey of 38 respondents.*
3. **The plate.** The name gives way and the real burger plate takes its place, turning with the scroll. The turn uses still frames, not a second 3D model.
4. **The answers.** Each question gets a tick as the plate turns. Every row is something the site does today:
   - *How big is it?* → **See the whole serving from every angle**: the plate, the sides, how much is on it.
   - *What does it look like?* → **The real dish**, photographed at Coconut Grove, not a stock photo.
   - *What comes with it?* → **Fries and dip**, the way Coconut Grove served it.
   - *Why a PDF?* → **Opens in your phone's browser**, with no app and no download.

The sequence ends with **"Turn it yourself ↑"**, which opens the burger in the live viewer.

The motion carries meaning because scrolling is the guest looking closer. The portion row says "see the whole serving", not "exact size", because the dishes haven't been measured.

**Supporting scenes.** These are quiet: text arrives once with opacity and a short rise, no longer than 300 ms. Lists stagger, capped at about 400 ms in total. No bounces, tilts, typing or count-up numbers.

| # | Scene | Content (from the deck) | Motion |
|---|---|---|---|
| S1 | **From curiosity to confirmation** (ivory) | **Scan** the QR code beside a dish → **Open** it in your phone's browser → **Explore** by rotating and inspecting the dish → **Order** with confidence. Plus *No app · No sign-in.* The deck's "Launch: AR opens in the browser" step becomes "Open". | A thin gold line draws through the four steps as the scene scrolls. This is the only other scroll-linked effect, because it shows the flow. |
| S2 | **Menus are digital. The dish is still static.** (green) | Two columns: **Today:** paper menus, QR PDFs, static photos. **With us:** a dish you can turn, browser-based, dish-specific QR codes. Closing line: *"We're not just digitizing menus. We're changing how guests experience them."* | The "Today" column dims as "With us" arrives. |
| S3 | **Our first partner: Coconut Grove** (Coconut Grove's green and gold, see Q1) | "We started on Tipu Sultan Road, Karachi, with Coconut Grove." The four real dishes in a row; tapping one opens it in the viewer above. Supporting fact: Tipu Sultan / Shahrah-e-Faisal was the area with the most interest in our survey (47.4%). | Posters arrive as a list. On hover, only the image inside the button moves. |
| S4 | **Built for restaurants** (ivory) | *Who it's for:* cafés, fast-casual chains, premium dining and hotels. *How it works:* a one-time setup to create your dish previews, then a monthly plan. Premium plans add more dishes, branches, QR codes and analytics. No prices. | Plain reveal. |
| S5 | **Where we're going** (green) | The four go-to-market stages: **Pilot** (Coconut Grove, *in progress*) → **Awareness** → **Customers** → **Expand** (more restaurants and areas of Karachi). These are business stages only. There is no product feature roadmap. | A progress line fills only up to "Pilot · in progress". Everything after it stays outlined. |
| S6 | **The team** (ivory) | "Built across business and technology." Eman Khalid, Roshanay Rasheed, Sarah Jawed and Khadija Sahel. Names only, no roles, until roles are confirmed, as the deck itself says. | Names arrive as a list. |
| S7 | **The ask** (green) | "Help us transform the restaurant experience." Two buttons: **Start a restaurant pilot** and **Partner or invest with us**. Vision line: *"Make interactive food visualization a new standard in dining, starting in Karachi."* | Heading rises in, buttons fade in last. |

## 4. Scope and boundaries

- **In scope:** the pitch section below the menu at `/#about`, in a new `src/PitchStory.tsx` and `src/pitch.css`. `MenuPage.tsx` only swaps its inline pitch `<section>` for `<PitchStory onPick={select}/>`, which keeps merges clean with the other agent's work.
- **Untouched:** the menu screen, the 3D viewer, dish routing and the staff area.
- **Anti-goals:**
  - a separate Coconut Grove or marketing site, video or an auto-playing tour;
  - technical metrics;
  - any number that isn't in the deck or measured;
  - calling Coconut Grove a paying customer;
  - any mention of AR, camera placement or "coming soon" features (deck lines about WebAR are reworded to the 3D browser experience);
  - the deck's AI-generated hero photos presented as real restaurant footage;
  - a different animation for every section.

## 5. States and ranges

- **Partner row:** four dishes today, laid out to handle 3–8 without code changes.
- **Team grid:** four names, laid out to handle 2–8.
- **Images and WebGL:** if the turn frames fail, one burger poster stands in. The pitch uses no 3D, so a WebGL failure doesn't affect it.
- **Direct links:** a `/#about` link lands at the focal sequence, with focus moved there. Back and the dish links keep the selected dish and table parameters.
- **Reduced motion:** no pinning and no turning. Each scene shows its final state, and text appears with opacity only.

## 6. Interaction and layout

- **Phone (360–430 px):** the pinned area is the full viewport height. The statistic sits under its question and never covers the plate. Tap targets are at least 44 px.
- **Desktop:** the plate is on the left and the questions, stats and answers on the right, read as a growing checklist.
- **Technique:**
  - CSS `position: sticky` and `animation-timeline: view()`. Browsers without it get one small `IntersectionObserver` that steps a `data-step` attribute.
  - No new dependencies.
- **Turn frames:** 8–12 stills captured once from the existing viewer into `public/assets/turn/`, lazy-loaded.
- **Screen readers:** the questions, statistics and answers are one real list in the HTML, in final order.
- **Survey figures:** each figure carries "survey of 38 respondents" nearby, not hidden in a tooltip.

## 7. Open decisions (the builder must not decide these)

1. **Dine 3D colours.** The name is settled: Dine 3D. The site's green and gold palette was taken from Coconut Grove's brand, so if it stays, the site still looks like a Coconut Grove site. **My recommendation:** give Dine 3D its own colours (the deck's blue and orange) for the page frame and the pitch. Coconut Grove's green and gold then appear only in the partnership scene, so the partnership reads as two brands working together. Is that split right? A new logo or wordmark for Dine 3D is also needed; the current table icon can stand in until then.
2. **Pilot and investor destinations:** an email, a form or a booking link for each button? Neither may go to Coconut Grove.
3. **Partner permission:** can we show Coconut Grove's logo, and is there a real quote from them?
4. **Team:** OK to publish the four full names on the public site? Do you want roles or photos?
5. **Business model detail:** keep it to "setup + monthly plan", or show indicative prices?

## 8. Verification

- Check 360, 390 and 1440 px.
- Capture the motion with normal and reduced motion and review the frames.
- Update `tests/browser/menu.spec.ts` and run axe.
- Test the pin and the turn on a real phone.
- Ask one first-time viewer the five Goal questions.
- Search the built site for "AR", "augmented" and "AR on the Table". Nothing should match.
