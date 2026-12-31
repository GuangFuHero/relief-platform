# Share card fonts

The site's link-preview card (`src/app/(site)/share-card.png/route.tsx`) is drawn by Satori, which
reads TTF or OTF but not WOFF2, and has no CJK glyphs of its own. These two files are Noto Sans TC
from the design system, cut down to the characters the card draws: a few kilobytes instead of 5.9 MB
each. Noto Sans TC is under the SIL Open Font License;
the subset keeps the font's name table, which carries it, and `OFL.txt` beside the fonts holds the
full license text.

Change the card's `TITLE` or `SUBTITLE` and cut them again from the repository root, or the new
characters are drawn as empty boxes. Download `NotoSansTC-Bold.otf` and
`NotoSansTC-Regular.otf` from Google Fonts or the Noto CJK releases into a folder, set `tmp` to it, then:

```sh
uvx --from fonttools pyftsubset "$tmp/NotoSansTC-Bold.otf" \
  --text="<TITLE>" --name-IDs="*" --name-languages="*" \
  --output-file=Frontend/apps/demo/assets/share-card/NotoSansTC-Bold.subset.otf

uvx --from fonttools pyftsubset "$tmp/NotoSansTC-Regular.otf" \
  --text="<SUBTITLE>" --name-IDs="*" --name-languages="*" \
  --output-file=Frontend/apps/demo/assets/share-card/NotoSansTC-Regular.subset.otf
```

Then raise the version in `SITE_SHARE_CARD.url` (`libs/modules/src/point-share/share-card.ts`), as for any
change to the card, or LINE and Facebook go on showing the copy they kept.
