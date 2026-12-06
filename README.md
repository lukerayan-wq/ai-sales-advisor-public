# AI Sales Advisor — recruiter portfolio preview

This directory contains a **standalone, static portfolio showcase and interactive fictional demo**. It is not the installed WhatsApp AI Sales Advisor, and does not connect to WhatsApp, Ollama, Meta, Google Sheets or any private database.

## Files
- `showcase.html`: project overview and demonstration invitation.
- `demo.html`: guided, multi-turn decision lab with visibly changing eligibility rules.
- `portfolio.css`: shared styles; does not change existing `styles.css`.
- `demo-v2.js`: fictional inventory, multi-turn customer state, eligibility explanations and limited text recognition.
- `demo-v2.css`: dedicated demo styling.

## Preview locally
Open `showcase.html` in a browser, then select **Explore interactive demo**. No server or installation is needed.

## Safe deployment to existing GitHub Pages repository
1. **Preview and approve first.** Do not upload the real Python application, customer databases, secrets or logs.
2. In GitHub repository `lukerayan-wq/ai-sales-advisor-public`, upload the showcase, demo, and their referenced CSS/JS files to the repository root using **Add file > Upload files**.
3. Commit changes. This adds standalone pages, leaving existing `index.html`, `styles.css`, `privacy.html`, `data-deletion.html` unchanged.
4. Visit `https://lukerayan-wq.github.io/ai-sales-advisor-public/showcase.html` and `/demo.html` after GitHub Pages publishes the revision.
5. After confirming they work, a **separate, reviewed** change can add a `Project showcase` link to the existing homepage. Do not remove existing Meta-facing privacy or deletion links.

## Scope/limitations
This demo intentionally uses **invented** brand/model/price/stock combinations and limited language parsing. It does not reproduce Qwen behaviour. Live phone-number demonstrations are private, supervised and require appropriate authorization.

## Privacy & security
No user enquiry is sent to any server by these demo files; inputs stay in the page's memory and disappear when reloaded. No analytics, cookies, contact submission, external fonts or third-party scripts. The demo includes a pre-filled email link for requesting a private walkthrough, which uses the visitor's own email client.

## QA checklist
- Check showcase and demo desktop and phone views.
- Start the budget journey, then click “Anything besides Dell?” and confirm only HP EliteBook 840 is offered.
- Try `no refurbished laptops` and confirm no matching stock can be verified within the current RM1,000 budget.
- Click **Reset** and confirm prior messages disappear.
- Try **Take over** / **Return to AI** and confirm it is simulated and does not send any messages.
- Check existing GitHub Pages privacy and deletion links still work.

## v2 design decision
The demo no longer presents unrestricted chat as if it were Qwen. Three guided customer journeys expose eligibility decisions, stock and rejection reasons. Free-text input is only recognized for supported budgets, brands, stock, comparisons, greetings, and condition requests. Unsupported questions are explicitly identified instead of returning a generic product template.
