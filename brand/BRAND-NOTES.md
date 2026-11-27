# Nue Valbonne Mobile Bars

## Use the approved neon sign

Hemal approved the glass-tube design in this pack on 27 November 2026 for the Nue Valbonne Mobile Bars website. Use the supplied image wherever the full logo appears. The lettering, tube joints, highlights and glow are part of the artwork. A script font, traced outline or CSS neon effect would change the approved design.

![Approved Nue Valbonne Mobile Bars logo](website/assets/nue-valbonne-720.png)

## Website implementation

1. Open `website/preview.html` in a browser to see the logo against the reference background. It works offline.
2. Copy the files in `website/assets/` into the site's public brand assets directory. Copy the logo styles and colour variables from `website/brand.css`. Adjust the image URLs to match that directory.
3. Use the responsive `<picture>` element in the preview as the implementation example. It includes four WebP widths and a transparent PNG fallback. Set its `sizes` to the actual rendered width in the website layout.
4. Preserve the 3:1 aspect ratio, show the entire image and give the glow space on every edge. External padding in the layout keeps the source canvas intact. Keep the image at its normal opacity and blending. The neon is already lit.
5. Use the accessible name **Nue Valbonne Mobile Bars** when the image stands alone. If the image is the only content of a home link, give that link the accessible name **Nue Valbonne Mobile Bars home**.

## Visual direction

The reference is a late-1990s Reading club sign seen through a shop window at night. Small, slanted blue **NUE** sits above the beginning of the pink **Valbonne** script. The tall looped letters, fine bright tube centres and the blue **MOBILE BARS** line underneath distinguish this design. Treat all three lines as one piece of artwork. The website identity draws on the original club's lettering and Hemal's recollection of the colours.

| Colour | Hex | Use |
| --- | --- | --- |
| Glass pink | `#FA1190` | The main script. Use sparingly as a website accent. |
| Electric blue | `#0669F9` | The upper and lower blue lettering. |
| Tube highlight | `#FDF8FA` | The brightest part of the tubing and a suitable light text colour. |
| Night background | `#090812` | Suggested dark backdrop for the transparent logo. |
| Raised surface | `#14121D` | Suggested background for panels next to the logo. |

The first three values are representative samples from the approved PNG. The artwork contains many intermediate colours across its glow. The dark surfaces, supporting type and spacing in the CSS are website implementation suggestions. Use a clean sans serif for navigation and body copy so the script remains distinctive.

## Which file to use

| File | Dimensions | Purpose |
| --- | --- | --- |
| `masters/nue-valbonne-approved-original.png` | 2,172 × 724 | Authoritative original, preserved byte-for-byte. Start future exports here. |
| `masters/nue-valbonne-large-8688.png` | 8,688 × 2,896 | Transparent, lossless PNG for large layouts. A 4× interpolation of the original in each dimension. |
| `website/assets/nue-valbonne-360.webp` | 360 × 120 | Small header or narrow placement. |
| `website/assets/nue-valbonne-720.webp` | 720 × 240 | Header on a high-density screen or a smaller hero. |
| `website/assets/nue-valbonne-1440.webp` | 1,440 × 480 | Large hero or high-density display. |
| `website/assets/nue-valbonne-2172.webp` | 2,172 × 724 | Full native resolution for a large high-density hero. |
| `website/assets/nue-valbonne-720.png` | 720 × 240 | Transparent PNG fallback. |

The four WebPs use lossless compression. The exports assume sRGB for the untagged source and embed an sRGB profile. Keep the large PNG with the design assets and serve the responsive web files to visitors.

**Approved original SHA-256**  
`0a633ad8101479fa09fa9c255afe3185c908ad8013b460a6281d0dd512ab4ca0`
