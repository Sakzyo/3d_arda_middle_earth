# Atlas of Arda

**[Open the atlas](https://sakzyo.github.io/3d_arda_middle_earth/)** in a modern browser.

For a copy that works offline, run `npm ci` and `npm run offline`. This writes `output/Atlas-of-Arda.html`, a single file with the Three.js scene, relief maps, fonts, and the chronicle.

## Reading the world

The atlas opens in T.A. 3018. Choose an age or press Play to start with the Two Lamps. The timeline steps through scenes at equal intervals. Their historical durations differ.

- Drag the globe to rotate. On the early flat world, drag to turn or tilt the disc. Zoom in to pan across it.
- Scroll, pinch, or use the zoom buttons. Select a place name or a gold marker to read about it. More names appear as you zoom.
- Select a building or use **Search places → 3D landmarks** to visit one of 25 modeled sites. Drag sideways to orbit and vertically to change the viewing angle. Scroll or pinch to inspect details. Zoom out to return to panning, or press Home to show the whole world.
- Try the seven tiers of [Minas Tirith](https://sakzyo.github.io/3d_arda_middle_earth/#third/minas-tirith), the lane up to Bag End in [the Shire](https://sakzyo.github.io/3d_arda_middle_earth/#third/shire), or the town of Dale below [Erebor](https://sakzyo.github.io/3d_arda_middle_earth/#third/erebor). [Gondolin](https://sakzyo.github.io/3d_arda_middle_earth/#first/gondolin) and [Armenelos](https://sakzyo.github.io/3d_arda_middle_earth/#second/armenelos) take you back to the flat world. [Mount Doom](https://sakzyo.github.io/3d_arda_middle_earth/#third/doom) has an orbitable crater.
- In **Layers**, switch off **3D structures** for a clear view of the land. Selecting a modeled site in search restores the buildings.
- While orbiting a site, change the age to compare it from the same angle. Try [Annúminas](https://sakzyo.github.io/3d_arda_middle_earth/#third/annuminas) from the Third to the Fourth Age or [Valmar](https://sakzyo.github.io/3d_arda_middle_earth/#trees/valmar) from the Years of the Trees to the First Age. If the site disappears or the world changes shape, the camera returns to the world view.
- Use **Search places** to find locations across time. For example, searching for Númenor from the Third Age opens the island before the Downfall.
- Choose **Second Age**, then **See the Downfall** to watch the transition to a round world.
- In **Layers**, enable **Lost lands** to compare drowned shores with the later map. The globe turns west to show Beleriand and Númenor. Select a gold name to visit its earlier age.
- The URL fragment identifies the scene and optional place. Examples include `#first/gondolin`, `#second/numenor`, and `#third/shire`.

Use the arrow keys to move the map, + and − to zoom, Home to recenter, / to search and Escape to close a selection. With a timeline stop focused, Left and Right change ages. The atlas respects reduced motion. The detailed view requires WebGL 2. Browsers without it show a shaded 2D map with the same timeline and place descriptions.

## Architecture and surface detail

All 25 sites switch from a lightweight silhouette to a detailed model on approach. In [Rivendell](https://sakzyo.github.io/3d_arda_middle_earth/#third/rivendell), follow the path down to the single arch of the bridge, then orbit the ravine to find the falls behind the house. At [the Grey Havens](https://sakzyo.github.io/3d_arda_middle_earth/#third/havens), white swan-ships lie along the jetties and others are already under sail. In [Lothlórien](https://sakzyo.github.io/3d_arda_middle_earth/#third/lorien), look between the golden crowns for the platforms and the white hall in the tallest tree.

Every site is modelled at believable scale. [Minas Tirith](https://sakzyo.github.io/3d_arda_middle_earth/#third/minas-tirith), [Edoras](https://sakzyo.github.io/3d_arda_middle_earth/#third/edoras) and Rivendell are in `src/realms.js`. Minas Tirith uses the figures in *The Lord of the Rings*: the Citadel stands 700 feet above the Gate and the White Tower rises 300 feet more. The width of the city, the plan of Rivendell and the houses of Edoras are conjectural. Minas Tirith faces east, Edoras faces north and Rivendell opens to the west, so each is first seen with its own mountains behind it. Their hills and cliffs take their colours from the map underneath. On the globe, simpler versions stand in for them.

Four strongholds in `src/fortresses.js` follow the same approach, and share its tools in `src/shapes.js`.

- [Helm’s Deep](https://sakzyo.github.io/3d_arda_middle_earth/#third/helms-deep) opens to the north-west, with the Hornburg on its rock, the Deeping Wall across the gorge and the horns of Thrihyrne behind. Helm’s Dike is drawn closer to the wall than the two furlongs in the book.
- [Isengard](https://sakzyo.github.io/3d_arda_middle_earth/#third/isengard) is a mile across. Orthanc is drawn about half as tall again as its 500 feet, so that its horns can be seen. In the [Fourth Age](https://sakzyo.github.io/3d_arda_middle_earth/#fourth/isengard) the ring is gone and the Treegarth grows around a lake.
- [Erebor](https://sakzyo.github.io/3d_arda_middle_earth/#third/erebor) is a single peak with six spurs, after Thrór’s map. The Front Gate and the town of Dale are enlarged.
- [Barad-dûr](https://sakzyo.github.io/3d_arda_middle_earth/#third/barad-dur) faces west across an iron bridge, towards Mount Doom. Tolkien gives no measurements for it, so its size is conjectural.

Four sites from the flat world are in `src/elderdays.js`.

- [Gondolin](https://sakzyo.github.io/3d_arda_middle_earth/#first/gondolin) covers the flat top of Amon Gwareth in the vale of Tumladen. The road from its great stair leads to the ravine of the seven gates, on the south-west. The southern mountains are drawn lower than the rest so that the city can be seen.
- [Tirion](https://sakzyo.github.io/3d_arda_middle_earth/#first/tirion) climbs the green hill of Túna in terraces, up to the Mindon and its silver lamp. It looks east over the bay.
- [Armenelos](https://sakzyo.github.io/3d_arda_middle_earth/#second/armenelos) is shown about S.A. 1600, long before Sauron’s temple. Its ring streets, aqueduct and farmland are conjectural. Meneltarma rises behind it.
- [Angband](https://sakzyo.github.io/3d_arda_middle_earth/#first/angband) opens to the south beneath the three peaks of Thangorodrim, with the rivers of fire of the year 455.

Three quieter places are in `src/homelands.js`.

- [The Shire](https://sakzyo.github.io/3d_arda_middle_earth/#third/shire) shows Hobbiton from the south, as in Tolkien’s painting: the Mill and the bridge over the Water, and the lane that climbs past Bagshot Row to Bag End. The doors and the Hill are enlarged, and the Brandywine is drawn much closer than it should be. In the [Fourth Age](https://sakzyo.github.io/3d_arda_middle_earth/#fourth/shire) a mallorn stands in the Party Field in place of the old tree.
- [Bree](https://sakzyo.github.io/3d_arda_middle_earth/#third/bree) lies on the western side of its hill, inside a dike and hedge with two gates. The Prancing Pony stands on the road, with its two wings running back into the slope.
- [The Grey Havens](https://sakzyo.github.io/3d_arda_middle_earth/#third/havens) line both shores where the Lune meets the gulf. The three White Towers stand on their hill to the east, closer than in the book.

Four places along the Great River and its mountains are in `src/anduin.js`.

- [Khazad-dûm](https://sakzyo.github.io/3d_arda_middle_earth/#third/moria) opens to the east over Dimrill Dale and the Mirrormere, below Caradhras, Celebdil and Fanuidhol. The Doors of Durin are cut into the cliff on the far side. Until the [Downfall](https://sakzyo.github.io/3d_arda_middle_earth/#second/moria) the halls are lit and the gates whole. Later they lie broken. The gates are enlarged.
- [Lothlórien](https://sakzyo.github.io/3d_arda_middle_earth/#third/lorien) shows Caras Galadhon on its hill, inside a fosse and a green wall. Cerin Amroth is drawn much closer than in the book.
- [Osgiliath](https://sakzyo.github.io/3d_arda_middle_earth/#downfall/osgiliath) stands on both banks of the Anduin, with the Dome of Stars beside its bridge. In the [Third Age](https://sakzyo.github.io/3d_arda_middle_earth/#third/osgiliath) the bridge is broken and the city in ruins. Its street plan is conjectural.
- [Dol Guldur](https://sakzyo.github.io/3d_arda_middle_earth/#third/dol-guldur) crowns a bare hill in the south of Mirkwood. Tolkien describes little of it, so the fortress is conjectural.

Four cities are in `src/cities.js`. Their plans are conjectural.

- [Umbar](https://sakzyo.github.io/3d_arda_middle_earth/#third/umbar) lies inside its cape, with a harbour between two moles. The sails of the fleet change with its rulers. The white pillar that marks the landing of Ar-Pharazôn stands after the [Downfall](https://sakzyo.github.io/3d_arda_middle_earth/#downfall/umbar) and lies fallen by the end of the Third Age.
- [Annúminas](https://sakzyo.github.io/3d_arda_middle_earth/#fourth/annuminas) climbs from the southern shore of Lake Evendim to the hall of the kings. In the [Third Age](https://sakzyo.github.io/3d_arda_middle_earth/#third/annuminas) it is deserted. The lake is drawn further south than on the map so that it meets the quays.
- [Valmar](https://sakzyo.github.io/3d_arda_middle_earth/#trees/valmar) is a round city of bell-towers and domes. The Ring of Doom and the Two Trees stand outside its western gate. In later ages the Trees are dead.
- [Eregion](https://sakzyo.github.io/3d_arda_middle_earth/#second/eregion) shows Ost-in-Edhil, with the House of the Mírdain at the top of its stair and forges along the stream.

The first works raised in Arda are in `src/lamps.js`. [Illuin](https://sakzyo.github.io/3d_arda_middle_earth/#lamps/illuin) and [Ormal](https://sakzyo.github.io/3d_arda_middle_earth/#lamps/ormal) are pillars several times the height of the hills around them. [Utumno](https://sakzyo.github.io/3d_arda_middle_earth/#lamps/utumno) is mostly underground: a gate in a cliff, a court with a shaft to the pits, and towers on the rock above. Snow covers it in the [Years of the Trees](https://sakzyo.github.io/3d_arda_middle_earth/#trees/utumno). All three designs are conjectural.

A worker (`src/builder.js`) builds each detailed model, starting with the best-known sites of an age and moving whichever one you visit to the front. The light version stands in until it is ready, usually within a second. The atlas keeps the eight models used most recently, or four on a small screen, and releases those of other ages, so memory stays level.

`src/structures.js` joins each site to its ground. Stonework, roof tiles, timber grain, foliage, weathering and recessed shadows are shaded in `src/masonry.js`. The terrain is levelled under each site, and the model’s own land takes its colours from the map at that spot. The table `grounds` lists the soil of each site, how far its wear reaches and how far the land is levelled. Each site is a single mesh. Zoom reaches 80× on the globe and 105× on the early disc.

The relief starts from the drawn ranges and is then worn down by simulated rainfall in `cartography/erosion.js`, which cuts branching valleys and leaves sharp divides. Rivers meander between their control points and widen downstream. Bare rock follows steep ground and snow settles on gentler slopes. Height maps store twelve bits, split between the red and green channels, so gentle slopes stay smooth. Close views light this relief per pixel with the same sun as the buildings.

The world map is 4,096 × 2,048 pixels. As the camera approaches, the terrain mesh concentrates its triangles near the centre of the view. The renderer loads the nearby regional colour and elevation maps and plants groups of trees on suitable ground. Each building is a three-dimensional mesh that casts shadows on the relief.

| Coverage | Surface colour | Elevation |
| --- | --- | --- |
| Western Middle-earth through Mordor, Second Age onward | 8,192 × 6,144 | 4,096 × 3,072 |
| Beleriand, Years of the Trees and First Age | 4,096 × 3,072 | 2,048 × 1,536 |
| Umbar and the coast of Harad, Second Age onward | 4,096 × 3,072 | 2,048 × 1,536 |
| Aman and the sea to its east, including Númenor when present | 4,096 × 2,048 | 2,048 × 1,024 |

Small screens and devices limited to 4,096-pixel textures use a 4,096 × 3,072 colour map for western Middle-earth. The rest of Arda uses the world map. The buildings are original interpretations enlarged to be visible on the map. A model can represent an entire region, as Hobbiton does for the Shire. The western landforms and field patterns are shared from the Second Age onward. The fields are illustrative.

## Geography and sources

These are original, interpretive maps. The flat-to-round history follows the published *Silmarillion*. Tolkien also considered other cosmologies. The First Age begins at the awakening of the Elves, within the Years of the Trees. Its separate view shows year 455 of the Sun.

The geography combines sketches and narratives from different stages of composition. The Blue Mountains connect Beleriand with the later map of the West. The northwest is enlarged for legibility. The far east, far south, New Lands, the inland seas and the position of the Lamps are schematic. Relief, light, vegetation, and cloud cover are illustrative. The grid uses local atlas coordinates and cannot support real distance measurements.

The lost-land outlines come from the First and Second Age height maps, restricted to the drowned western lands and the island of Númenor. Aman was removed from the world accessible to ordinary ships and is excluded from this overlay.

Two changes are easiest to follow by switching between nearby scenes. Look south on the Years of the Trees map to find the inland Sea of Ringil. In the First Age view it has opened to the oceans, separating the Dark Land. East of the Anduin, the same forest appears as Greenwood the Great in the Second Age, Mirkwood in the Third, and Eryn Lasgalen in the Fourth.

### Reading references

- J. R. R. Tolkien, *The Silmarillion*, edited by Christopher Tolkien. “Of the Beginning of Days”, “Of the Coming of the Elves and the Captivity of Melkor”, “Of Men”, “Of Beleriand and Its Realms”, “Of the Voyage of Eärendil and the War of Wrath”, and “Akallabêth”.
- *The Shaping of Middle-earth*, edited by Christopher Tolkien. “The Ambarkanta”, especially the diagrams of the old and round world and maps IV and V.
- *Unfinished Tales*, edited by Christopher Tolkien. “A Description of the Island of Númenor”.
- *The Hobbit*. The map of Wilderland and “The Clouds Burst”.
- *The Lord of the Rings*. The map of the West of Middle-earth, Appendices A and B, and the chronology at the end of “The Tale of Years”.

The early maps differ from the geography developed for the later books. [Tolkien Gateway’s Ambarkanta map notes](https://tolkiengateway.net/wiki/Ambarkanta_maps) summarize those drawings. The [Tolkien Estate’s introduction to The Children of Húrin](https://www.tolkienestate.com/writing/the-children-of-hurin/) places the earlier tales in the lands lost before the War of the Ring.

## Running the project

Use a current Node.js installation with npm. From this directory run the following commands.

```sh
npm ci
npm run dev
```

| Command | Result |
| --- | --- |
| `npm run build` | Website in `dist/` |
| `npm run offline` | Single-file edition in `output/` |
| `npm test` | Timeline, deep links, coastlines, 3D meshes and terrain alignment |
| `npm run test:browser` | Playwright checks against the local dev server on port 5173 |
| `npm run terrain` | Rebuild geographic textures from the original control points |
| `npm run terrain -- detail` | Rebuild only the high-resolution western region |
| `node cartography/sky.js` | Rebuild the seeded star field |

Each push to `main` runs the unit tests and then publishes the website through `.github/workflows/pages.yml`.

The browser checks use Playwright Chromium. Install it with `npx playwright install chromium` if needed. Pass a local URL after `npm run test:browser --` to test another build.

The relief maps are already included. To revise the geography, edit `cartography/land.js`, regenerate the terrain, and check the corresponding place coordinates in `src/atlas.js`. The same coordinates feed both projections. The renderer samples the height data for displacement and label placement. License texts for Three.js and the three typefaces are in [Third-party notices](public/THIRD-PARTY-NOTICES.txt).
