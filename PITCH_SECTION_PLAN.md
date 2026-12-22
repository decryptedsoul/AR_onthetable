# AR on the Table: the story behind the menu

**Recommendation:** Keep the dish viewer as the first screen. Add one section immediately below it, reachable from a visible “How it works” link and directly at `/#about`. Send that link to a pitch audience; keep the regular menu URL for diners. No splash screen, forced tour or separate marketing site.

## The pitch in one interaction

Start with the burger. Ask: **“Does the burger come with fries?”** Turn the plate to reveal the fries and dipping sauce. The scan answers a question about the pictured serving before anyone explains the technology. Avoid promising that every order includes the pictured sides.

## Interactive walkthrough (implemented locally)

1. Open the text menu and ask what comes with the burger. Select the burger to reveal the actual scan. Rotate and zoom, then switch between the four partner dishes.
2. Choose “How it works” to compare the original scan against the menu-ready version. Show how the partnership brought four real dishes online, reducing combined model size from 22.25 MB to 6.28 MB.
3. Return to the selected dish or open the burger directly. AR placement remains a future capability.

## Suggested presenter copy

**AR on the Table**

### See what’s on the plate before you order.

A menu might say “Chicken Jalapeno Burger.” But what comes with it? With AR on the Table, guests can turn the dish around, zoom in and see how it’s served, right in their phone’s browser.

**Try it:** [Explore the burger in 3D](https://ar-onthetable.vercel.app/menu?dish=cg-burgers-and-sandwiches-chicken-jalapeno-burger)

### What would this look like in your restaurant?

Choose a few dishes your guests often ask about. We turn scans of those dishes into interactive previews you can share through a link or a QR code on the table. Guests don’t need an app, an account or camera access to view them.

**In this demo:** Four real dish scans. **Next:** Place a dish on your table through the camera, once serving sizes have been measured and tested.

**Pilot invitation:** Want to try this with your own menu? **Discuss a restaurant pilot**

Connect to a verified startup contact or booking destination before publishing this button. Do not send inquiries to the demo restaurant.

## Layout and behavior

- **Brand:** Lead with AR on the Table on every public route. Present Coconut Grove as our restaurant partner, not a separate site or a claimed paying customer.
- **Phone:** Use the existing header’s right-hand area for “How it works ↓”. Below the dish selector, use a deep green background, ivory serif heading, and one wide burger image from the optimized poster. Stack the guest question, demo link, restaurant offer and pilot invitation. No additional WebGL canvas or video.
- **Desktop:** Pair the burger poster with the question and answer. Put the restaurant offer and pilot action below, with a clear “Back to menu ↑” link that preserves the selected dish.
- **Navigation:** On direct pitch links, focus the section after the app loads. The current route uses the URL for dish selection. Make “Explore the burger” select the burger and return focus to the viewer even when it is already selected. Preserve table parameters. Respect reduced motion and browser Back.
- **Presenter flow:** Start at the guest question, tap through to the burger, rotate it, then return to the restaurant pilot offer. Aim for a 30-second walkthrough.

## What to test in a pilot

Ask one restaurant to choose four dishes. Compare ordinary menu sessions with sessions offering the previews. Ask guests “Did the dish match what you expected?” and have staff count questions about pictured sides or presentation per order. Track preview use separately. Report results only after collecting them; no sales or satisfaction claims in the launch copy.

## Release checks

- At 360 and 390 px wide, the original viewer, controls and selector remain usable without dismissing anything. Check desktop, keyboard navigation, direct links, refresh, and return to the same dish.
- Pitch content remains readable if WebGL fails. No extra model requests for the section. Verify the pilot destination and make sure diners can distinguish on-screen 3D from planned AR.
- Ask a first-time viewer to explain who the product serves, what works today and how to request a pilot. Revise copy if any answer is unclear.

**Basis:** [Product goals](./PROJECT_REQUIREMENTS.md), [current public menu](./coconut-grove/frontend/src/MenuPage.tsx), [scan comparisons](./model-review/README.md) and [owner inputs](./OWNER_DELIVERABLES.md). No matching pitch deck was located. The pilot offer and wording are proposals, not existing commercial terms.
