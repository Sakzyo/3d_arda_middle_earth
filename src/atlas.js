// Each stop is a particular moment. The Downfall is a second view of the Second Age.
export const epochs = [
  {
    id: 'lamps', title: 'Years of the Lamps', date: 'The Spring of Arda', map: 'lamps',
    intro: 'Two great lamps light the world. Where their light mingles, the Valar make their first home on the island of Almaren.',
    events: [
      ['The first light', 'The Valar raise Illuin in the north and Ormal in the south. Under their light the first forests grow.', 'illuin'],
      ['The Great Lake', 'The Valar gather on Almaren in the middle of the lake, far from the cold of the north.', 'almaren'],
      ['The fall of the Lamps', 'Melkor strikes from Utumno. The pillars break, the seas flood the land, and the island vanishes.', 'utumno'],
    ],
    source: 'The Silmarillion, “Of the Beginning of Days”',
  },
  {
    id: 'trees', title: 'Years of the Trees', date: 'The awakening of the Elves', map: 'trees',
    intro: 'Across the sea, two trees bathe Valinor in silver and gold. Far to the east, the first Elves wake beneath the stars.',
    events: [
      ['A home in the West', 'The Valar settle behind the Pelóri in Aman. Yavanna brings forth Telperion and Laurelin near Valmar.', 'valmar'],
      ['The awakening', 'On the eastern shore of the inland Sea of Helcar the Elves first see the stars. Their awakening begins the First Age while the Trees still shine.', 'cuivienen'],
      ['The Battle of the Powers', 'The Valar capture Melkor at Utumno. In the early geography of the Ambarkanta, the upheaval opens the southern Sea of Ringil to the oceans and cuts off the Dark Land.', 'ringil'],
      ['The Great Journey', 'Many of the Elves travel west across Middle-earth to Beleriand. Some remain there, others cross the sea to Aman.', 'beleriand'],
      ['The Darkening', 'Melkor and Ungoliant destroy the Trees. The last flower of one and the last fruit of the other become the Moon and the Sun.', 'valinor'],
    ],
    source: 'The Silmarillion, “Of the Coming of the Elves” and “Of the Darkening of Valinor”. The Shaping of Middle-earth, “The Ambarkanta”, maps IV and V.',
  },
  {
    id: 'first', title: 'The First Age', date: 'Year 455 of the Sun', map: 'first',
    intro: 'Rivers of fire pour from Angband. In Beleriand, the northern plain turns to ash and the long siege of Morgoth ends.',
    events: [
      ['First sunrise', 'Men awaken in Hildórien. Far to the west, Fingolfin’s people have crossed the grinding ice into Middle-earth.', 'hildorien'],
      ['The Long Peace', 'Behind a ring of mountains, Turgon builds the hidden city of Gondolin. In the south, Finrod delves Nargothrond.', 'gondolin'],
      ['Year 455', 'In the Battle of Sudden Flame, fire sweeps across Ard-galen. The green plain before Angband becomes the Anfauglith.', 'angband'],
      ['The War of Wrath', 'The host of the West overthrows Morgoth. The sea covers most of Beleriand, leaving part of its eastern edge as Lindon.', 'beleriand'],
    ],
    source: 'The Silmarillion, “Of Men”, “Of the Ruin of Beleriand” and “Of the Voyage of Eärendil and the War of Wrath”',
  },
  {
    id: 'second', title: 'The Second Age', date: 'S.A. 1600', map: 'second',
    intro: 'The sea has swallowed Beleriand. Between Aman and the new western shore, the five headlands of Númenor rise from the waves.',
    events: [
      ['S.A. 1', 'The Grey Havens are founded on the Gulf of Lune, where the sea has broken through the Blue Mountains.', 'havens'],
      ['S.A. 32', 'The first ships of the Edain reach their island kingdom. Elros becomes its first king.', 'numenor'],
      ['About S.A. 1600', 'While the Elven smiths of Eregion make Rings of Power, Sauron forges the One Ring in the fire of Orodruin.', 'doom'],
      ['S.A. 3319', 'A fleet sails from Númenor to challenge the Ban of the Valar. The island is drowned and the world changes shape.', 'numenor'],
    ],
    source: 'The Silmarillion, “Akallabêth” and “Of the Rings of Power and the Third Age”',
  },
  {
    id: 'downfall', title: 'The Downfall', date: 'S.A. 3319 – 3320', map: 'round',
    intro: 'Númenor sinks and the world bends. Aman passes beyond the circles of the world. Nine ships carry the Faithful to Middle-earth.',
    events: [
      ['S.A. 3319', 'The seas close over Númenor. Ships that keep sailing west now return from the east. Only the Straight Road still leads to Aman.', 'belegaer'],
      ['S.A. 3320', 'Elendil establishes Arnor in the north. His sons Isildur and Anárion found Gondor in the south.', 'arnor'],
      ['S.A. 3429', 'Sauron takes Minas Ithil and attacks the kingdom of Gondor. The Last Alliance forms to oppose him.', 'gondor'],
      ['S.A. 3441', 'The siege of Barad-dûr ends. Sauron is overthrown and Isildur takes the One Ring. The Second Age closes.', 'barad-dur'],
    ],
    source: 'The Silmarillion, “Akallabêth” and The Lord of the Rings, Appendix B',
  },
  {
    id: 'third', title: 'The Third Age', date: 'T.A. 3018', map: 'round',
    intro: 'Arnor has fallen. Gondor guards the crossings of the Anduin, and in the east a shadow gathers once more over Mordor.',
    events: [
      ['About T.A. 1050', 'A shadow spreads from the southern end of Greenwood the Great. Travellers begin to call the forest Mirkwood.', 'mirkwood'],
      ['T.A. 1601', 'Hobbits cross the river Baranduin and settle the land that becomes the Shire.', 'shire'],
      ['T.A. 1974', 'The Witch-king takes Fornost. The last remnant of the North-kingdom falls, leaving scattered settlements across Eriador.', 'eriador'],
      ['T.A. 2510', 'After the Battle of the Field of Celebrant, Gondor grants Calenardhon to the riders of Eorl. It becomes Rohan.', 'rohan'],
      ['T.A. 3018', 'Travellers from distant lands gather at Rivendell. The Fellowship sets out in winter, bound for Mordor.', 'rivendell'],
      ['T.A. 3019', 'The One Ring is destroyed at Mount Doom. Barad-dûr falls and the crown returns to Minas Tirith.', 'doom'],
      ['T.A. 3021', 'The Ring-bearers sail from the Grey Havens into the West. Their departure marks the end of the age.', 'havens'],
    ],
    source: 'The Lord of the Rings, Appendices A and B, “The Tale of Years”',
  },
  {
    id: 'fourth', title: 'The Fourth Age', date: 'Fo.A. 15', map: 'round',
    intro: 'One crown unites the kingdoms of Arnor and Gondor. In the east, the forest once called Mirkwood has a new name.',
    events: [
      ['A new forest', 'With Dol Guldur overthrown, the great wood east of the Anduin becomes Eryn Lasgalen. Elves settle its southern reaches.', 'greenwood'],
      ['The King’s Peace', 'The King makes the Shire a Free Land under his protection. Its people continue to govern themselves.', 'shire'],
      ['Fo.A. 15', 'The King and Queen come north to Annúminas on Lake Evendim, once again a royal seat of Arnor.', 'annuminas'],
      ['Fo.A. 120', 'King Elessar dies. His son Eldarion succeeds him, and the surviving annals of the West grow sparse.', 'minas-tirith'],
    ],
    source: 'The Lord of the Rings, Appendices A and B, “Later Events Concerning the Members of the Fellowship”',
  },
]
epochs.forEach((epoch, phase) => { epoch.phase = phase })
export const ages = epochs.filter(e => e.id !== 'downfall')
export const defaultEpoch = epochs.find(e => e.id === 'third')

// First and last phase are inclusive. Earlier rows have priority when labels collide.
function place(id, name, lon, lat, first, last, kind, note, alias = '') {
  return { id, name, lon, lat, first, last, kind, note, alias }
}
export const places = [
  place('illuin','Illuin',0,32,0,0,'light','The northern Lamp stood on a pillar raised high above the land. After its fall, water filled the hollow and formed the Sea of Helcar.'),
  place('ormal','Ormal',0,-32,0,0,'light','The southern Lamp lit the lands far from the cold mountains of the north. Its fall helped break the symmetry of the first world.'),
  place('almaren','Almaren',0,0,0,0,'point','On this island in the Great Lake the Valar rested from their work. The ruin of the Lamps destroyed their first dwelling.'),
  place('utumno','Utumno',3,55,0,1,'point','Melkor delved his first fortress beneath the mountains of the north. The Valar broke its gates in the war that followed the awakening of the Elves.','Udûn'),
  place('great-lake','Great Lake',-11,2,0,0,'water','The lake around Almaren lay midway between the two Lamps. Its outline here is conjectural.'),
  place('valinor','Valinor',-128,19,1,3,'realm','Sheltered behind the Pelóri, Valinor is the home of the Valar in Aman. Before the first sunrise, its hours were measured by the flowering of the Two Trees.'),
  place('numenor','Númenor',-81,5,3,3,'point','Five long peninsulas give this island the shape of a star. At its heart rises Meneltarma, the sacred mountain. The sea covers the island in S.A. 3319.','Westernesse · Elenna'),
  place('beleriand','Beleriand',-49,36,1,2,'realm','The river Sirion flows south through this land west of the Blue Mountains. After the War of Wrath, only its eastern fringe and a few high islands remain.'),
  place('cuivienen','Cuiviénen',74,24,1,1,'point','The first Elves awoke beside this bay on the eastern shore of Helcar. The location follows an early account and cannot be placed precisely on later maps.','Water of Awakening'),
  place('angband','Angband',-52,52,2,2,'point','Beneath the peaks of Thangorodrim lay Morgoth’s stronghold. Its fires destroyed the plain to the south in the Battle of Sudden Flame.'),
  place('middle-earth','Middle-earth',2,23,1,6,'region','The central continent of Arda lies east of the Great Sea. Most of the surviving accounts describe its northwestern lands, between the ice of Forodwaith and the coasts of Harad.','Endor · The Hither Lands'),
  place('shire','The Shire',-20.5,34.4,5,6,'point','A patchwork of farms and wooded hills lies west of the Brandywine. In T.A. 3018 the journey of the Ring begins here in Hobbiton.','Hobbiton · Bag End'),
  place('rivendell','Rivendell',-5.6,35,4,6,'point','Elrond founded this refuge after the fall of Eregion in S.A. 1697. The valley of the Bruinen hides it just west of the Misty Mountains.','Imladris'),
  place('mordor','Mordor',21.5,7.5,3,6,'realm','The Ash Mountains and the Mountains of Shadow enclose this land on three sides. In the south, streams run down to the inland Sea of Núrnen.','The Black Land'),
  place('gondor','Gondor',2,3.6,4,6,'realm','The southern kingdom of the Dúnedain stretches from the White Mountains to the Bay of Belfalas. The lower Anduin links its inland cities to the sea.'),
  place('erebor','Erebor',17,41,5,6,'point','The Lonely Mountain stands apart from the Grey Mountains, above the headwaters of the River Running. The Dwarves reclaim their kingdom here in T.A. 2941.','The Lonely Mountain'),
  place('rohan','Rohan',1,13.8,5,6,'realm','The grasslands between the White Mountains and the Anduin were once Calenardhon. The riders of Eorl made their home here in T.A. 2510.','The Riddermark'),
  place('belegaer','Belegaer',-37,5,1,6,'water','The Great Sea once separated Aman from Middle-earth. After the Downfall, ships following the curved sea can no longer reach the Undying Lands.','The Great Sea'),
  place('rhun','Rhûn',42,30,3,6,'realm','The name means East. Beyond the inland sea, Tolkien’s accounts give few fixed landmarks. The farther shores and ranges here are illustrative.'),
  place('harad','Harad',20,-15,3,6,'realm','South of the river Harnen lie the lands Gondor calls Harad. Their coasts extend far beyond the country described in the northern annals.','Haradwaith'),
  place('eriador','Eriador',-20,43,3,6,'realm','Between the Blue Mountains and the Misty Mountains lie the lands of Eriador. The old North Road and the Great East Road meet at Bree.'),
  place('arnor','Arnor',-13,43,4,6,'realm','Elendil founded the North-kingdom in Eriador after escaping Númenor. Its first capital stood beside Lake Evendim.'),
  place('annuminas','Annúminas',-20,38.7,4,6,'point','The ancient seat of the northern kings lay beside Lake Evendim. Long a ruin, it became a royal residence again in the Fourth Age.'),
  place('greenwood','Eryn Lasgalen',11,31,6,6,'point','The Wood of Greenleaves is the new name given to Mirkwood after the overthrow of Dol Guldur. Thranduil’s realm occupies its northern reaches.','Wood of Greenleaves'),
  place('lindon','Lindon',-34,39,3,6,'realm','The surviving western slopes of the Blue Mountains look out on the sea. The Gulf of Lune divides the land into Forlindon and Harlindon.'),
  place('aman','Aman',-131,-9,1,3,'region','The western continent holds Valinor and the high Pelóri. After the Change of the World, Aman is beyond the reach of ordinary seafarers.','The Undying Lands'),
  place('helcar','Sea of Helcar',48,24,1,2,'water','An inland sea formed where the northern Lamp had stood. The early sketches and the later maps do not give a single, continuous history of its shores.'),
  place('ringil','Sea of Ringil',59,-32,1,1,'water','The fall of the southern Lamp leaves a hollow that fills with water. In the Ambarkanta, this inland sea widens until the oceans on either side meet.'),
  place('dark-land','Dark Land',72,-53,2,6,'realm','The rising waters of Ringil separate this southern land from Middle-earth in an early map. Its survival after the Downfall is conjectural.','South Land'),
  place('east-sea','East Sea',128,-16,1,6,'water','On the early maps this sea divides Middle-earth from the Land of the Sun. No detailed account survives of these shores after the world becomes round.','Eastern Sea'),
  place('land-of-the-sun','Land of the Sun',151,5,1,3,'realm','In the Ambarkanta, this eastern continent mirrors Aman in the west. A long mountain chain called the Walls of the Sun curves along its length.','Easterness'),
  place('hildorien','Hildórien',107,20,2,2,'point','In The Silmarillion, the first Men awaken here at sunrise. Early sketches suggest a site near the eastern ocean. Its exact position is uncertain.'),
  place('iron','Iron Mountains',-23,55,0,2,'realm','Melkor raised a barrier across the north of Middle-earth. Much of the range disappeared in the upheaval that ended the First Age.','Ered Engrin'),
  place('helcaraxe','Helcaraxë',-91,68,1,2,'point','Grinding fields of ice span the narrow northern crossing between Aman and Middle-earth. Fingolfin’s people crossed the ice on their return to Beleriand.','The Grinding Ice'),
  place('valmar','Valmar',-125,16,1,3,'point','The city of the Valar stands on the plain of Valinor. The green mound of Ezellohar, on which the Two Trees grew, lies outside its gates.','Valimar · Two Trees'),
  place('taniquetil','Taniquetil',-117,11,1,3,'point','The highest of the Pelóri looks east over the sea. Manwë and Varda dwell on its summit.','Oiolossë'),
  place('tirion','Tirion',-115,16,2,3,'point','The Elves built this city on the hill of Túna in the Calacirya, the pass through the Pelóri that opens Valinor to the sea.','Túna'),
  place('tol-eressea','Tol Eressëa',-105,13,2,3,'point','Once used to ferry the Eldar across the Great Sea, the Lonely Isle came to rest in the Bay of Eldamar off the shores of Aman.','The Lonely Isle'),
  place('gondolin','Gondolin',-49.5,44,2,2,'point','A circle of mountains encloses the vale of Tumladen. Turgon built his hidden city on the hill at its centre.'),
  place('doriath','Doriath',-46,39,2,2,'realm','The forests of Doriath form the heart of Thingol’s kingdom. The halls of Menegroth lie beside the river Esgalduin.'),
  place('nargothrond','Nargothrond',-57,35,2,2,'point','Finrod carved his halls above the Narog. A bridge later spanned the river and gave the dragon Glaurung a way into the city.'),
  place('orocarni','Orocarni',83,29,1,6,'realm','In Tolkien’s early geography the Red Mountains rise east of the Sea of Helcar. The course of the range in later ages is conjectural.','Red Mountains'),
  place('eregion','Eregion',-6,26,3,3,'point','The smiths of this Elven land worked near the western gate of Khazad-dûm. They made the Three Rings here before Sauron destroyed their realm.','Hollin'),
  place('armenelos','Armenelos',-78,5,3,3,'point','The royal city of Númenor stands east of Meneltarma on the road to the harbour of Rómenna.'),
  place('havens','Grey Havens',-26.3,34.6,3,6,'point','At the head of the Gulf of Lune, Círdan’s shipwrights build vessels for the journey into the West. The Ring-bearers sail from here in T.A. 3021.','Mithlond'),
  place('forochel','Forochel',-31,54,3,6,'water','Ice gathers in this great northern bay. On its shores the Lossoth once sheltered Arvedui, the last king of Arthedain.','Icebay of Forochel'),
  place('forodwaith','Forodwaith',4,59,3,6,'realm','Cold lingers in this northern wilderness long after the fall of Morgoth. To the west, the Lossoth live along the shores of Forochel.','Northern Waste'),
  place('eryn-galen','Greenwood the Great',11,31,3,4,'realm','The woodland east of the Anduin shelters a realm of Silvan Elves. In the Third Age, a shadow from the south will give the forest a darker name.','Eryn Galen'),
  place('mirkwood','Mirkwood',11,31,5,5,'realm','The great forest east of the Anduin was once Greenwood the Great. The shadow from Dol Guldur gave it its darker name.'),
  place('dol-guldur','Dol Guldur',10,24,5,5,'point','A fortress on the hill of Amon Lanc casts a shadow over southern Mirkwood. After the War of the Ring the Elves tear down its walls.','Amon Lanc'),
  place('iron-hills','Iron Hills',29,39,2,6,'realm','These hills east of Erebor supply iron to the Dwarves. In T.A. 2941 Dáin leads his people west to the Battle of Five Armies.'),
  place('sea-of-rhun','Sea of Rhûn',30.5,24,3,6,'water','The River Running winds southeast from the Lonely Mountain to this inland sea. Dorwinion lies on its western side.','Inland Sea'),
  place('doom','Mount Doom',17,10,3,6,'point','Sauron forged the One Ring in the heart of this volcano. In T.A. 3019 the Ring returns to the fire and the power of the Dark Tower ends.','Orodruin · Amon Amarth'),
  place('minas-tirith','Minas Tirith',9,7,5,6,'point','Built against Mount Mindolluin, the White City watches the Anduin and the approaches to Mordor. Its earlier name was Minas Anor.','Minas Anor · White City'),
  place('isengard','Isengard',-5.9,14,5,6,'point','The tower of Orthanc rises at the southern end of the Misty Mountains, beside the upper Isen. After the War of the Ring, the Ents pull down its great ring of stone and plant the Treegarth.','Orthanc'),
  place('helms-deep','Helm’s Deep',-4,10.5,5,6,'point','A gorge cuts into the White Mountains in the Westfold of Rohan. At its mouth the Hornburg guards the approach to the caves beyond.','Hornburg'),
  place('fangorn','Fangorn',-1,17,5,6,'realm','This ancient forest at the foot of the Misty Mountains is home to the Ents. The Entwash flows out of the wood onto the plains of Rohan.','Fangorn Forest'),
  place('moria','Khazad-dûm',-1.6,25.2,2,6,'point','Dwarves tunnelled beneath the Misty Mountains, linking the valley of Dimrill Dale with the lands to the west. The deserted halls are known as Moria.','Moria'),
  place('lorien','Lothlórien',1,23.7,5,6,'point','The Golden Wood stands where the Silverlode meets the Anduin, just east of the mountains. Its mallorn trees shelter the city of Caras Galadhon.','Lórien'),
  place('barad-dur','Barad-dûr',21,10,3,5,'point','The Dark Tower stands east of Orodruin. The Last Alliance throws it down, but its foundations endure until the destruction of the Ring.','The Dark Tower'),
  place('edoras','Edoras',-.5,11,5,6,'point','The kings of Rohan hold court in the Golden Hall on a hill above the river Snowbourn, below the White Mountains.','Meduseld'),
  place('bree','Bree',-14.5,34.5,5,6,'point','Men and Hobbits share this village on the road from the Shire to Rivendell. The Greenway runs past its western gate.'),
  place('osgiliath','Osgiliath',10.22,8,4,6,'point','Gondor’s first capital straddles the Anduin. Its bridges and river crossings make it a strategic gateway to Minas Tirith.'),
  place('umbar','Umbar',6,-19,3,6,'point','A deep natural harbour south of Gondor gave Númenórean sailors a foothold on the mainland. In later years it sheltered the Corsairs.'),
  place('nurnen','Sea of Núrnen',22,3.6,3,6,'water','Rivers from Mordor’s mountain walls drain into a salt lake. The plains nearby are among the few fertile lands within Mordor.'),
  place('blue','Blue Mountains',-30,39,1,6,'realm','In the First Age these mountains marked the eastern edge of Beleriand. Where the sea later cut through them, the Gulf of Lune opened.','Ered Luin'),
  place('misty','Misty Mountains',-2,30,1,6,'realm','A long north–south range separates Eriador from the vale of Anduin. Travellers can cross by the high passes, beneath the mountains, or through the gap to the south.','Hithaeglir'),
  place('anduin','Anduin',8.4,16.7,3,6,'water','The Great River flows south between the Misty Mountains and the forest. Below the Falls of Rauros it runs past Gondor to the sea.','The Great River'),
  place('new-lands','New Lands',-126,21,4,6,'region','After the world becomes round, mariners encounter new lands beyond the old seas. Tolkien gives no survey of these shores. Their shapes here are conjectural.'),
]

// The continent and ocean labels sit farther east and west on the whole-world disc.
const flatLabels = {
  'middle-earth': { lon: 56, lat: 1 },
  belegaer: { lon: -60, lat: -18 },
}
export function coordinates(place, sphere) {
  return sphere ? place : flatLabels[place.id] || place
}

export function placesAt(epoch) {
  return places.filter(p => p.first <= epoch.phase && p.last >= epoch.phase && !(p.id === 'arnor' && epoch.id === 'third'))
}

export const slug = (epoch, place) => '#' + epoch.id + (place ? '/' + place.id : '')
export function fromHash(hash) {
  const [id, target] = hash.slice(1).split('/')
  const epoch = epochs.find(e => e.id === id) || defaultEpoch
  return { epoch, place: placesAt(epoch).find(p => p.id === target) }
}
