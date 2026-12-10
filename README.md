# Sarvesh Agarwal â€” Portfolio

Plain HTML/CSS/JS. No build step, no backend.

## Files
- `index.html` â€“ all content (search for `EDIT` comments)
- `style.css` â€“ design; colors at the top (`:root`)
- `script.js` â€“ theme toggle, menu, animations, form
- `assets/` â€“ put `resume.pdf`, `og-image.png` (1200Ã—630), project screenshots here

## What to edit (search `EDIT` / `YOUR-`)
1. LinkedIn URL: `https://www.linkedin.com/in/YOUR-LINKEDIN/` (appears several times â€“ use Find & Replace)
2. Email `you@example.com`, WhatsApp `wa.me/910000000000`, Telegram `YOUR_USERNAME`
3. Formspree ID: `YOUR_FORM_ID`
4. Real results in each case study (`[X] hrs/week`), blog links, skills list
5. Add `assets/resume.pdf` and `assets/og-image.png`
6. Replace `sarvesh0135.github.io` in `<head>` if your URL differs
7. To show a screenshot: replace the `<div class="shot">â€¦</div>` with `<div class="shot"><img src="assets/x.png" alt="â€¦" loading="lazy"></div>`

## Deploy free on GitHub Pages (URL: https://sarvesh0135.github.io)
1. On GitHub click **New repository**. Name it exactly `sarvesh0135.github.io`, set it Public, and create it.
2. Upload: **Add file â†’ Upload files**, drag in everything in this folder (keep the `assets` folder), then **Commit**. Or from a terminal in this folder:
   ```
   git init
   git add .
   git commit -m "Portfolio"
   git branch -M main
   git remote add origin https://github.com/sarvesh0135/sarvesh0135.github.io.git
   git push -u origin main
   ```
3. Go to **Settings â†’ Pages**. Under Source choose **Deploy from a branch**, then `main` / `/ (root)`, and Save.
4. Wait 1â€“2 minutes. Your site is live at `https://sarvesh0135.github.io`.
5. Updates: edit and commit; the site redeploys itself.

## Contact form (free)
- **Formspree:** sign up at formspree.io â†’ New form â†’ copy the ID (`https://formspree.io/f/abcdwxyz`) â†’ paste it into the `action` in `index.html`.
- **Netlify instead:** on the `<form>` remove `action`, add `data-netlify="true" name="contact"`.

## Alternative hosts
- **Netlify:** app.netlify.com/drop â†’ drag the folder in. Gives `name.netlify.app`.
- **Cloudflare Pages:** Create project â†’ connect repo â†’ build command empty, output dir `/`. Gives `name.pages.dev`.

## LinkedIn preview
After deploying, paste your URL into https://www.linkedin.com/post-inspector/ to refresh the cached preview card.

## Private blog: publish posts with photos and videos
Open `https://sarvesh0135.github.io/admin.html` (not linked anywhere on the site).
First time only: create a GitHub **fine-grained token** (Settings > Developer settings > Personal access tokens > Fine-grained) limited to this repo with **Contents: Read and write**, paste it into the Unlock box. It stays only in your browser.
Then write the post, attach photos/videos, click **Publish**. Files go to `assets/posts/` and the post is added to `posts.json`; the site updates in about a minute.
- Only the token holder can publish. Keep the token secret; delete it on GitHub if lost.
- Photos under ~10 MB and videos under ~25 MB work best. For long videos use YouTube (Unlisted) and paste the link.
- Admin only works on the live site (https), not when opened from a local file.
