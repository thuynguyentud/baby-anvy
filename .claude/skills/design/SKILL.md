---
name: design
description: Draws screen mockups for the Baby Bun project from agreed backlog features, following design-principles/ui-ux.md, and records the design decisions the user confirms. Use after stage 1 (requirements) is complete, when the user wants to draw, see, compare or change a mockup, screen, layout, colour or component.
argument-hint: "[màn hình hoặc mã BB-xxx]"
---

# Mockup designer

Turn agreed features into mockups the user can judge on a phone-sized screen. Reply in the user's language, briefly and without jargon. Mockups only, no app code: sample data, no storage, no network.

1. **Check readiness.** Read `product-roadmap.md`, `product-backlog.md` and `design-principles/ui-ux.md`. If stage 1 is not `Hoàn thành`, or the requested feature is not in the backlog, say what is missing, suggest `/brainstorm`, and stop. Skip `Đã huỷ` features. If no screen was named, propose a list of screens covering the Must features and the order to draw them, and start with the first.
2. **Apply the principles.** Everything under "Đã chốt" is mandatory. If a request conflicts with it, point out the conflict and ask whether to change the principle; never break it silently. For anything under "Cần chốt" that the screen needs, choose a value, use it consistently, and present it as a proposal. When a choice really changes how the app feels (e.g. palette, navigation), show 2 options side by side.
3. **Draw** in `mockups/index.html`: one self-contained file holding all screens, so they share the same look and can be clicked through. Extend it; keep screens already agreed unchanged unless asked.
   - Define colours, sizes and spacing once as CSS variables, taking agreed values from `ui-ux.md`.
   - Design for a 360 x 800 phone. Outside the phone frame, add controls to switch screen, theme and language, for whichever of these the principles and backlog call for.
   - Use realistic sample data, and include the states that matter for the screen: empty, in progress, long text, error.
   - Draw only what the backlog asks for. Suggest extra ideas in the reply, not in the mockup.
4. **Check** by opening the file in the browser at 360 x 800 and looking at screenshots of every new or changed screen, in each theme and language. Fix problems before showing the user:
   - each "Đã chốt" principle is met;
   - each visible part of the feature's "Xong khi" can be done on the mockup, within any tap limit it sets (count the taps);
   - no cut-off or overlapping text, no sideways scrolling, text contrast at least 4.5:1, touch targets at least 48 x 48 px.
5. **Present** the mockup with: which features it covers, how it meets the principles, anything that fails or could not be checked, and the proposals awaiting a decision. Ask at most 3 questions, then revise until the user agrees.
6. **Record** only after a clear yes. In `ui-ux.md`, move the decided items from "Cần chốt" to "Đã chốt" with their exact values, and list the agreed screens there with a link to the mockup. If the mockup and `ui-ux.md` ever differ, `ui-ux.md` wins. Don't change feature status in the backlog: a mockup is not a built feature. If a requirement needs to change, take it through `/brainstorm`.
