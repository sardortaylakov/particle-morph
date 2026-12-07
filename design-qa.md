# Scan exposure graph

The visual target is the [uploaded node reference](/var/folders/mm/0sxvjft10p1c511knbny58yw0000gp/T/codex-clipboard-c11d5a54-cb51-4959-8a92-1633c67835d7.png) at 459 × 307 pixels. The reference is a crop of the graph. The implementation also includes the existing scan controls and timeline.

I compared the complete graph against the reference in the in-app browser. The [wide preview](/Users/sardor.taylakov/.codex/visualizations/2026/12/06/01a24ced-d30c-72b0-9f3a-fd868f05159b/scan-node-graph.jpg) is 684 × 1103 pixels at a 684 × 1103 CSS viewport. The [mobile preview](/Users/sardor.taylakov/.codex/visualizations/2026/12/06/01a24ced-d30c-72b0-9f3a-fd868f05159b/scan-node-graph-mobile.jpg) is 355 × 673 pixels at a 355 × 673 CSS viewport. Both captures show the completed state at their native capture size.

## Findings and fixes

- The early wide preview spaced the graph too far apart and wrapped some compact labels. I tightened the graph height and widened the text columns. The completed preview shows three left/right pairs surrounding the bust and readable titles and values.
- The first mobile pass placed the bottom nodes and scan timeline below the viewport. I constrained the mobile grid to the viewport and reduced its row spacing. All six nodes and the timeline now fit at 355 × 673 without horizontal overflow.

## Verification

I checked the warm gold palette and dark background, glass icon rims, readable type, connecting lines and junctions, preserved rotating bust, and compact sample values. The live bust and the label details follow the existing demo. On mobile, the connected pairs sit beneath the bust to preserve reading space.

Replay cleared the graph. Two nodes remained visible through the first morph, four through the second, and six at completion. The timeline check confirmed all six reveal pulses. The browser reported no console errors, and the application type check passed.

final result: passed
