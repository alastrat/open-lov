## AI Store Design & Performance Principles

**Created:** December 9, 2025  
**Companion to:** `20251209_0200_Ai_generation_guide.md`, `Store_spec_architecture.md`

---

## Purpose

This document extends the existing AI Store Generation Guide with **design-quality**, **animation**, **3D**, **performance**, and **security** principles.  
It does **not** change the current `StoreSpec` contract, but defines how we want future iterations of the system prompt and schema to evolve.

---

## Design Quality: “Award‑Winning by Default”

The AI must treat every generation as if it is designing an **award‑winning, editorial‑grade e‑commerce experience**, not a generic template.

**Principles:**

- **Art direction from prompt**
  - Derive a clear **art direction** (color palette, typography, spacing, visual metaphors) from the user prompt and blueprint.
  - Convert vague prompts (“minimalist”, “bold streetwear”, “luxury”) into concrete layout and styling decisions.

- **Strong visual hierarchy**
  - Clear primary hero/USP, obvious call‑to‑action, and well‑structured supporting sections.
  - Use size, weight, and spacing to guide attention; avoid noisy, flat hierarchies.

- **Focused & cohesive**
  - Limited, consistent color palette aligned with the brand.
  - Consistent typography system (heading vs body, accent).
  - Prefer **fewer, stronger sections** over many weak ones.

- **Conversion‑focused beauty**
  - Aesthetics must support **clarity and conversion** (readable copy, clear CTAs, logical flows).
  - Avoid “dribbble‑ware” patterns where visuals overwhelm usability.

These principles should be encoded in the **system prompt** as explicit requirements (e.g. “aim for award‑winning, editorial‑grade layouts with strong hierarchy and conversion‑focused design”).

---

## Animation Guidelines (Library‑Agnostic, Library‑Ready)

We assume the runtime will use best‑in‑class animation tooling (e.g. **Framer Motion**, **React Spring**, **Emotion keyframes**), but the AI should stay **implementation‑agnostic**.

**Key ideas:**

- The AI **does not** write animation code.
- The AI **does** choose semantic animation presets and locations that the runtime maps to libraries.

**Recommended semantic fields (future `StoreSpec` extension):**

- Per section or component:
  - `animation.preset`: `'none' | 'fadeIn' | 'fadeUp' | 'slideIn' | 'scaleIn' | 'hoverLift' | 'parallax'`
  - `animation.trigger`: `'onLoad' | 'onScrollIntoView' | 'onHover'`
  - `animation.intensity`: `'subtle' | 'moderate'`
  - `animation.priority`: `'hero' | 'cta' | 'supporting' | 'none'`
  - `animation.respectReducedMotion`: `true` (always)

**Guidelines for the model (to be added to the system prompt):**

- Use **subtle, tasteful animations** on key components only:
  - Hero, primary CTAs, product cards, critical transitions.
- Prefer **GPU‑friendly transforms and opacity** (no layout‑thrashing animation).
- Always assume the runtime will **respect `prefers-reduced-motion`** and design presets that still look good when animation is disabled.
- Avoid:
  - Animating “everything”.
  - Infinite flashy effects and distracting motion near form fields or checkout.

These semantics should be introduced in the prompt as:  
“You specify animation via high‑level presets; the implementation uses high‑performance React animation libraries to realize them.”

---

## 3D & Spline Usage (Premium, Opt‑In Effects)

3D and rich motion (e.g. **Spline**, **react‑three‑fiber**) are powerful but heavy. They must be **deliberate, rare, and justified by the prompt**.

**When to consider 3D:**

- Prompts explicitly mentioning **3D**, **interactive models**, **futuristic scenes**, or similar.
- Product categories where 3D adds genuine value (sneakers, furniture, luxury items).

**Recommended semantic fields (future extension):**

- At the theme/page level:
  - `visualFx.allow3D`: `boolean`
  - `visualFx.preferredTool`: `'spline' | 'r3f' | 'none'`
  - `visualFx.complexity`: `'low' | 'medium' | 'high'`

- At the section level (especially `Hero`):
  - `hero.effect`: `'none' | 'spline-scene' | '3d-product-orbit' | 'parallax-layers'`

**Guidelines for the model:**

- Use at most **one major 3D moment** per store (usually the hero).
- 3D content **must not block first contentful paint**:
  - Design layouts where primary messaging and CTAs appear immediately, even if 3D loads later.
- Prefer **simpler scenes and optimized assets**; avoid implying huge, complex 3D environments.

In the system prompt, this becomes:  
“Only introduce 3D/Spline‑style sections when the user prompt clearly calls for it, and always design them to be lazy‑loadable and non‑blocking.”

---

## Performance & Responsiveness

The platform’s goal is **beautiful, animated, fully functional e‑commerce** that is also **ultra‑fast and highly performant**.

**Page structure & content weight:**

- Keep **above‑the‑fold** content minimal and focused:
  - Header, hero, one key supporting section, footer entry point.
  - Defer image galleries, secondary carousels, and heavy sections below the fold.
- Encourage **predictable layouts** (clean grids, consistent aspect ratios) to reduce layout shift.

**Media optimization hints (future spec extension):**

- For images and video:
  - `loading`: `'lazy' | 'eager'`
  - `priority`: `boolean` (hero/product thumb only)
  - `aspectRatio`: `'1:1' | '4:5' | '16:9' | 'custom'`
  - `maxWidth`: `'sm' | 'md' | 'lg' | 'full'`
  - Optional `placeholder`: `'blur' | 'solid' | 'none'`
- Encourage:
  - Few **priority** images above the fold.
  - `lazy` loading and placeholders for the rest.

**Responsiveness:**

- Design **mobile‑first layouts**, then enhance with `sm:` / `md:` / `lg:` breakpoints.
- Avoid grids that are only practical on desktop (e.g. dense 4‑column heroes) without mobile variants.
- Use semantic hints like `maxColumnsMobile` and `maxColumnsDesktop` in lists/collections.

**Lighthouse‑style expectations (for validation logic):**

- Avoid designs that imply:
  - Excessive above‑the‑fold images or videos.
  - Heavy animation on initial load.
  - Layouts that will cause noticeable cumulative layout shift.

---

## Accessibility, SEO, and Security

### Accessibility & SEO

**Accessibility:**

- Ensure every meaningful image has an associated `alt` description in the spec.
- Maintain a clear **heading hierarchy** (single main title per page, then descending levels).
- Choose color combinations with **sufficient contrast** for text over backgrounds.

**SEO & content clarity:**

- Home page must clearly express:
  - Brand name and category.
  - Unique value proposition and differentiator.
- Product detail pages should include:
  - Descriptive product titles.
  - Rich descriptions and bullet‑style highlights.
  - Space for key attributes (size, material, care, shipping).

These should be called out in the system prompt as non‑negotiable requirements.

### Security‑Oriented Constraints

While actual security is enforced at runtime, the AI must avoid suggesting insecure patterns.

**Guidelines for the model:**

- Do **not** rely on arbitrary `innerHTML` or raw HTML strings; use structured fields instead.
- All URLs in the spec should be **plain data** (e.g. image URLs, product links), not scripts.
- Do not introduce third‑party script embeds or iframes in the spec.

**Potential schema hints (future):**

- At page level:
  - `allowsCustomHtml`: `false` by default.
  - `externalAssets`: `string[]` for whitelisted, declarative assets (logos, social links), not scripts.
- For rich text:
  - Represent content as structured blocks instead of opaque HTML strings for easier sanitization.

---

## How This Integrates With the Existing AI Generation Flow

This document is intentionally **non‑disruptive** to current planning:

- The current `StoreSpec` schema and `SYSTEM_PROMPT` remain as defined in `Ai_generation_guide.md`.
- Future iterations should:
  - Extend the **system prompt** with:
    - Award‑winning design expectations.
    - Animation & 3D usage rules.
    - Performance, accessibility, and security requirements.
  - Optionally extend `StoreSpecSchema` with:
    - Semantic `animation` fields.
    - `visualFx` / 3D intent.
    - Media performance hints.

As we implement these changes, the **validation and retry** logic should:

- Reject specs that are:
  - Overly heavy above the fold.
  - Over‑animated or visually noisy.
  - Using non‑approved components or raw HTML/script‑like patterns.
- Provide **error context** back into the prompt so the model can self‑correct toward:
  - Clean, award‑winning layouts.
  - High performance.
  - Strong accessibility and security posture.

This keeps Estori aligned with modern React best practices (Tailwind, Framer Motion, Emotion, Spline/R3F where appropriate) while ensuring the AI consistently generates **beautiful, animated, ultra‑fast, and secure** e‑commerce experiences.



