/* ArtSpin content graph — a tour through The Met's open-access collection. v0.2.0
   Every work listed is in The Metropolitan Museum of Art's collection (to the best of background knowledge, mid-2026).
   Text is ArtSpin editorial (AI-drafted summaries) and should be fact-checked before publication.
   Images: until real Met open-access images are fetched (tools/fetch_met_images.py), screens show a labelled colour study.
   W(id, title, year, dateText, medium, place, country, palette[4], shape, frame, story, lookCloser, opts)
   shape: port | land | sea | obj | room      frame: gilt | dark | plain | none */
const ART = (() => {
  const W = (id, t, y, dt, m, pl, co, pal, sh, fr, s, lk, o = {}) => ({ id, kind: 'work', n: t, y, dt, m, pl, co, pal, sh, fr, s, lk, ...o });
  const A = (id, n, life, nat, ini, line, works) => ({ id, kind: 'artist', n, life, nat, ini, line, c: works });
  const M = (id, n, abbr, line, c) => ({ id, kind: 'move', n, abbr, line, c });
  const E = (id, n, ic, range, dept, line, c) => ({ id, kind: 'era', n, ic, range, dept, line, c });
  const STONE = ['#e6e1d6', '#c4bcae', '#8f8778', '#3a3631'], ALAB = ['#d8d0bf', '#a99f8b', '#6a6253', '#2e2b26'];

  const ERAS = [
    E('egypt', 'Ancient Egypt', 'pyramid', 'c. 2600 BCE – 100 CE', 'Egyptian Art', 'Tombs, gods and kings along the Nile.', [
      M('oldk', 'Old Kingdom', 'OK', 'The age of the pyramids.', [
        W('perneb', 'Mastaba Tomb of Perneb', -2350, 'c. 2381–2323 BCE', 'Limestone, paint', 'Saqqara', 'Egypt', ['#c9b28a', '#8a6f4a', '#3d6b6b', '#a6452f'], 'room', 'none',
          'A complete Old Kingdom tomb chapel, shipped from Saqqara and rebuilt inside the museum in 1916. Perneb was an official at the royal court.',
          'Step inside the chapel and look for the painted offering scenes: food, cattle and servants carried into the afterlife.')]),
      M('midk', 'Middle Kingdom', 'MK', 'Classic Egyptian art and literature.', [
        W('william', 'Hippopotamus ("William")', -1920, 'c. 1961–1878 BCE', 'Faience', 'Meir', 'Egypt', ['#2f8fb0', '#1a5d7a', '#0e2f3d', '#7fc7d9'], 'obj', 'none',
          'A small blue faience hippo from a tomb, nicknamed William and now the Met’s unofficial mascot.',
          'River plants are painted all over his body, so he carries his own marsh with him.'),
        W('khnum', 'Coffin of Khnumhotep', -1900, 'c. 1981–1802 BCE', 'Wood, paint', 'Meir', 'Egypt', ['#c79a52', '#2a3a6b', '#7a2c1f', '#e7d6a6'], 'obj', 'none',
          'A rectangular coffin painted with a false door and a pair of eyes, so the dead man could look out toward the rising sun.',
          'Find the two painted eyes on the side panel; they faced east inside the tomb.')]),
      M('newk', 'New Kingdom', 'NK', 'Empire, temples and pharaohs.', [
        W('hatshepsut', 'Seated Statue of Hatshepsut', -1470, 'c. 1479–1458 BCE', 'Indurated limestone, paint', 'Deir el-Bahri', 'Egypt', ['#e8dcc4', '#bfae8e', '#6d5d45', '#2a2620'], 'obj', 'none',
          'Hatshepsut ruled Egypt as king for about two decades. This life-size statue comes from her temple at Deir el-Bahri.',
          'She wears the king’s striped headcloth, yet her face and body are shown as a woman’s.')]),
      M('romegypt', 'Roman Egypt', 'RE', 'Egypt under Rome.', [
        W('dendur', 'Temple of Dendur', -10, 'c. 10 BCE', 'Aeolian sandstone', 'Dendur, Nubia', 'Egypt', ['#d8bd8c', '#b08d5a', '#6f5a3e', '#cfe3ea'], 'room', 'none',
          'Built under the Roman emperor Augustus, the temple was given to the United States by Egypt in 1965 when the Aswan High Dam threatened it, and rebuilt at the Met in 1978.',
          'Look for names carved into the stone by 19th-century travellers on the Nile.')])]),
    E('neareast', 'Ancient Near East', 'ziggurat', 'c. 2100 – 600 BCE', 'Ancient Near Eastern Art', 'Sumer, Assyria and the first cities.', [
      M('sumer', 'Sumer', 'SU', 'City-states of southern Mesopotamia.', [
        W('gudea', 'Seated statue of Gudea', -2090, 'c. 2090 BCE', 'Diorite', 'Girsu (Tello)', 'Iraq', ['#3b3e3d', '#5d6260', '#1f2120', '#8a8f8c'], 'obj', 'none',
          'Gudea ruled the Sumerian city-state of Lagash and set statues of himself in temples, carved from hard, dark diorite.',
          'His clasped hands are a gesture of prayer, held forever before the gods.')]),
      M('assyria', 'Assyria', 'AS', 'Palaces of the Assyrian kings.', [
        W('lamassu', 'Human-headed winged lion (lamassu)', -870, 'c. 883–859 BCE', 'Gypsum alabaster', 'Nimrud', 'Iraq', ALAB, 'obj', 'none',
          'One of a pair that guarded a doorway in the palace of King Ashurnasirpal II at Nimrud.',
          'Count the legs: there are five, so the guardian looks complete from the front and from the side.'),
        W('genie', 'Relief panel: winged genie', -870, 'c. 883–859 BCE', 'Gypsum alabaster', 'Nimrud', 'Iraq', ALAB, 'port', 'none',
          'Protective spirits like this lined the walls of Ashurnasirpal II’s palace, carved in low relief.',
          'He holds a cone and a small bucket, usually read as part of a purification ritual.')])]),
    E('greekroman', 'Greek & Roman', 'column', 'c. 600 BCE – 300 CE', 'Greek and Roman Art', 'Marble, bronze and painted rooms.', [
      M('archaic', 'Archaic Greece', 'AR', 'The first life-size marble figures.', [
        W('kouros', 'Marble statue of a kouros', -585, 'c. 590–580 BCE', 'Marble', 'Attica', 'Greece', STONE, 'obj', 'none',
          'One of the earliest Greek marble statues of a standing youth. The pose, left foot forward, echoes Egyptian statues.',
          'Look at the knees, carved as patterns, and the bead-like braids of hair.')]),
      M('hellenistic', 'Hellenistic', 'HE', 'Emotion and realism after Alexander.', [
        W('eros', 'Bronze statue of Eros sleeping', -200, '3rd–2nd century BCE', 'Bronze', 'Greece', 'Greece', ['#5a4a32', '#8a7350', '#2a2418', '#3f6b5a'], 'obj', 'none',
          'The god of love as a sleeping baby, one of very few bronze statues of its kind to survive from the Hellenistic world.',
          'His wings are still folded against the rock as he sprawls in sleep.')]),
      M('roman', 'Roman', 'RO', 'Villas, portraits and sarcophagi.', [
        W('boscoreale', 'Cubiculum from the Villa of P. Fannius Synistor at Boscoreale', -45, 'c. 50–40 BCE', 'Fresco', 'Boscoreale', 'Italy', ['#a8321f', '#3f6b8c', '#d9b678', '#2b2a28'], 'room', 'none',
          'A bedroom painted with architectural fantasies, buried by the eruption of Vesuvius in 79 CE and rebuilt at the Met.',
          'The walls pretend to open onto city views, gardens and shrines.'),
        W('sarco', 'Marble sarcophagus with the Triumph of Dionysus and the Seasons', 265, 'c. 260–270 CE', 'Marble', 'Rome', 'Italy', STONE, 'land', 'none',
          'Dionysus rides a panther at the centre, surrounded by his followers.',
          'The four standing young men represent Winter, Spring, Summer and Autumn.')])]),
    E('asia', 'Asian Art', 'pagoda', 'c. 750 – 1860', 'Asian Art', 'Scrolls, horses and the great wave.', [
      M('tang', 'Tang China', 'TA', 'A cosmopolitan golden age.', [
        A('hangan', 'Han Gan', 'active c. 742–756', 'Chinese', 'HG', 'Court painter famous for horses.', [
          W('nightwhite', 'Night-Shining White', 750, 'c. 750', 'Handscroll; ink on paper', 'Chang’an', 'China', ['#e8dcc0', '#2a2622', '#b98a52', '#c43a2a'], 'land', 'none',
            'The favourite horse of the Tang emperor Xuanzong, straining at its tether. Later owners covered the scroll with seals and poems.',
            'Every red seal around the horse is the mark of a collector who once owned it.')])]),
      M('song', 'Song China', 'SO', 'The great age of landscape.', [
        A('guoxi', 'Guo Xi', 'c. 1000–c. 1090', 'Chinese', 'GX', 'Court painter and theorist of landscape.', [
          W('oldtrees', 'Old Trees, Level Distance', 1080, 'c. 1080', 'Handscroll; ink and color on silk', 'Kaifeng', 'China', ['#d9ccb0', '#6b6253', '#2e2a24', '#a49a84'], 'land', 'none',
            'Guo Xi was court painter to Emperor Shenzong and wrote a famous essay on how to paint mountains and water.',
            'Two elderly scholars approach across a bridge while the hills dissolve into mist.')])]),
      M('edo', 'Edo Japan', 'ED', 'Woodblock prints of the floating world.', [
        A('hokusai', 'Katsushika Hokusai', '1760–1849', 'Japanese', 'KH', 'Printmaker of Thirty-six Views of Mount Fuji.', [
          W('greatwave', 'Under the Wave off Kanagawa (The Great Wave)', 1831, 'c. 1830–32', 'Woodblock print; ink and color on paper', 'Edo (Tokyo)', 'Japan', ['#1f3d73', '#e9e2cf', '#8aa6c4', '#2b2b2b'], 'sea', 'plain',
            'From the series Thirty-six Views of Mount Fuji. Thousands of impressions were printed; the Met holds several.',
            'Mount Fuji sits tiny beneath the claw of the wave.')]),
        A('hiroshige', 'Utagawa Hiroshige', '1797–1858', 'Japanese', 'UH', 'Master of travel and weather prints.', [
          W('shower', 'Sudden Shower over Shin-Ōhashi Bridge and Atake', 1857, '1857', 'Woodblock print; ink and color on paper', 'Edo (Tokyo)', 'Japan', ['#3a4b5c', '#c9c0a6', '#6e7f8a', '#1b2228'], 'land', 'plain',
            'From One Hundred Famous Views of Edo. Van Gogh copied this print in oil thirty years later.',
            'The rain is cut as fine diagonal lines in the woodblock.', { rel: ['vgstraw', 'irises'] })])])]),
    E('islamic', 'Arts of the Islamic World', 'star8', 'c. 1350 – 1710', 'Islamic Art', 'Tile, paper and painted rooms.', [
      M('persian', 'Persian Art', 'PE', 'Iran under the Injuids and Safavids.', [
        W('mihrab', 'Mihrab from the Madrasa Imami, Isfahan', 1355, 'c. 1354–55', 'Mosaic of glazed tiles', 'Isfahan', 'Iran', ['#1f5f8b', '#e8e2cf', '#c9a34a', '#1d3a2c'], 'port', 'none',
          'A prayer niche that showed worshippers the direction of Mecca, built from thousands of cut tile pieces.',
          'Each patch of colour is a separate tile, cut and fitted like a jigsaw.'),
        A('sultanm', 'Sultan Muhammad', 'active c. 1505–1545', 'Persian', 'SM', 'Leading painter of the Safavid court.', [
          W('sada', 'The Feast of Sada (Shahnama of Shah Tahmasp)', 1525, 'c. 1525', 'Opaque watercolor, ink, silver and gold on paper', 'Tabriz', 'Iran', ['#2d6a5a', '#d9b45a', '#a33b2b', '#e8dfc8'], 'port', 'plain',
            'A page from the Book of Kings made for Shah Tahmasp, telling how fire was discovered.',
            'Look for faces and animals hidden in the rocks.')])]),
      M('ottoman', 'Ottoman Syria', 'OT', 'Domestic splendour in Damascus.', [
        W('damascus', 'Damascus Room', 1707, '1707', 'Wood, gesso, paint, gold, marble', 'Damascus', 'Syria', ['#7a2a1f', '#c79a3a', '#2f4a3a', '#e2cfa0'], 'room', 'none',
          'A winter reception room from a wealthy house in Damascus, with painted and gilded wood panels.',
          'Lines of poetry run around the cornice.')])]),
    E('africa', 'Africa, Oceania & the Americas', 'mask', '16th – 19th century', 'Arts of Africa, Oceania, and the Americas', 'Court art and sculpture.', [
      M('benin', 'Kingdom of Benin', 'BE', 'Royal court art of the Edo people.', [
        W('iyoba', 'Queen Mother Pendant Mask: Iyoba', 1530, '16th century', 'Ivory, iron, copper', 'Benin City', 'Nigeria', ['#e9dcc2', '#b89a6a', '#5a4630', '#2a2018'], 'obj', 'none',
          'Made for Oba Esigie of Benin to honour his mother, Idia, and worn at the hip during ceremonies.',
          'The crown is a row of tiny Portuguese heads, a sign of trade with Europe.')]),
      M('dogon', 'Dogon', 'DO', 'Sculpture of the Bandiagara cliffs, Mali.', [
        W('couple', 'Seated Couple', 1700, '16th–19th century', 'Wood, metal', 'Bandiagara', 'Mali', ['#4a3a2a', '#2a2018', '#7a6248', '#a88f6a'], 'obj', 'none',
          'A man and woman sit side by side on a stool, his arm around her shoulder.',
          'Small figures under the stool hold up the seat.')])]),
    E('medieval', 'Medieval & The Cloisters', 'arch', 'c. 1150 – 1505', 'Medieval Art and The Cloisters', 'Ivory, gold and unicorns.', [
      M('romanesque', 'Romanesque', 'RM', 'Monasteries and carved ivory.', [
        W('cross', 'The Cloisters Cross', 1155, 'c. 1150–60', 'Walrus ivory', 'England', 'England', ['#e8dcc0', '#c4b08a', '#6a5a40', '#2a2418'], 'obj', 'none',
          'An altar cross carved from walrus ivory, crowded with tiny figures and inscriptions.',
          'Each arm holds prophets carrying scrolls of text.')]),
      M('protoren', 'Proto-Renaissance', 'PR', 'Gold grounds and new space.', [
        A('duccio', 'Duccio di Buoninsegna', 'c. 1255–1319', 'Italian', 'DB', 'Founder of the Sienese school.', [
          W('duccio_mc', 'Madonna and Child', 1295, 'c. 1290–1300', 'Tempera and gold on wood', 'Siena', 'Italy', ['#c9a34a', '#1f2f5a', '#8a2a2a', '#e8d9b0'], 'port', 'gilt',
            'A small devotional panel painted in Siena. The Met bought it in 2004 for a record price.',
            'The painted parapet at the bottom is an early step toward treating a picture as a window.')])]),
      M('lategothic', 'Late Gothic', 'LG', 'Tapestries and altarpieces of the north.', [
        W('unicorn', 'The Unicorn Rests in a Garden', 1500, 'c. 1495–1505', 'Wool, silk, silver and gilt wefts', 'South Netherlands', 'Belgium', ['#2a4a2a', '#d8d0b8', '#8a2a2a', '#c9a34a'], 'port', 'none',
          'The best-known of the Unicorn Tapestries at The Cloisters: the unicorn sits inside a little fence under a pomegranate tree.',
          'Dozens of the plants woven around him can be identified by botanists.'),
        A('campin', 'Workshop of Robert Campin', 'c. 1375–1444', 'Netherlandish', 'RC', 'Pioneer of early Netherlandish painting.', [
          W('merode', 'Annunciation Triptych (Merode Altarpiece)', 1430, 'c. 1427–32', 'Oil on oak', 'Tournai', 'Belgium', ['#8a2a2a', '#d9c9a8', '#3a4a3a', '#c9a34a'], 'land', 'gilt',
            'The Annunciation takes place in an ordinary Flemish living room.',
            'In the right wing, Joseph is busy making mousetraps.')])])]),
    E('renaissance', 'Renaissance', 'vitruvian', 'c. 1440 – 1570', 'European Paintings', 'Florence, Venice, Bruges and Nuremberg.', [
      M('earlyren', 'Early Renaissance', 'ER', 'Florence rediscovers the human figure.', [
        A('lippi', 'Fra Filippo Lippi', 'c. 1406–1469', 'Italian', 'FL', 'Florentine friar and painter.', [
          W('lippi_pw', 'Portrait of a Woman with a Man at a Casement', 1440, 'c. 1440', 'Tempera on wood', 'Florence', 'Italy', ['#3a4a6b', '#c9a34a', '#8a2a2a', '#e8dcc0'], 'port', 'gilt',
            'One of the earliest surviving double portraits in Italian painting.',
            'The man peers in through a window at the woman, who is shown in profile.')]),
        A('mantegna', 'Andrea Mantegna', 'c. 1431–1506', 'Italian', 'AM', 'Painter of stone-sharp detail.', [
          W('mantegna_ad', 'The Adoration of the Shepherds', 1451, 'c. 1450–51', 'Tempera on canvas, transferred from wood', 'Ferrara', 'Italy', ['#4a6b3a', '#c9b48a', '#2a3a5a', '#8a5a3a'], 'land', 'gilt',
            'Painted when Mantegna was about twenty, with a landscape detailed like Flemish painting.',
            'The shepherds have torn, patched clothes and dirty feet.')]),
        A('botticelli', 'Sandro Botticelli', 'c. 1445–1510', 'Italian', 'SB', 'Florentine painter of grace and line.', [
          W('jerome', 'The Last Communion of Saint Jerome', 1495, 'early 1490s', 'Tempera and gold on wood', 'Florence', 'Italy', ['#8a5a3a', '#c9a34a', '#3a4a3a', '#e8dcc0'], 'port', 'gilt',
            'A small panel painted for a Florentine merchant. The dying Jerome receives communion in a humble hut.',
            'The roof of the hut is woven from branches and leaves.')])]),
      M('highren', 'High Renaissance', 'HR', 'Rome and Venice at their peak.', [
        A('raphael', 'Raphael', '1483–1520', 'Italian', 'RA', 'The young genius of harmony.', [
          W('colonna', 'Madonna and Child Enthroned with Saints', 1504, 'c. 1504', 'Oil and gold on wood', 'Perugia', 'Italy', ['#8a2a2a', '#2a4a7a', '#c9a34a', '#e8dcc0'], 'port', 'gilt',
            'An altarpiece the young Raphael painted for a convent of nuns in Perugia.',
            'The Christ child is fully clothed, reportedly at the nuns’ request.')]),
        A('michelangelo', 'Michelangelo', '1475–1564', 'Italian', 'MB', 'Sculptor, painter and architect.', [
          W('sibyl', 'Studies for the Libyan Sibyl', 1511, 'c. 1510–11', 'Red chalk', 'Rome', 'Italy', ['#e8d4b8', '#b4553a', '#8a3a2a', '#f2e6d0'], 'port', 'plain',
            'Drawings for a figure on the Sistine Chapel ceiling. Michelangelo drew a male model for the female sibyl.',
            'He drew her big toe again and again in the lower corner.')]),
        A('titian', 'Titian', 'c. 1488–1576', 'Italian', 'TI', 'Venice’s master of colour.', [
          W('venusadonis', 'Venus and Adonis', 1555, '1550s', 'Oil on canvas', 'Venice', 'Italy', ['#c98a5a', '#2a3a4a', '#8a2a2a', '#d9c4a0'], 'land', 'gilt',
            'Adonis pulls away from Venus to go hunting, a moment Titian invented that is not in Ovid’s story.',
            'Cupid sleeps under the trees in the background.')])]),
      M('northren', 'Northern Renaissance', 'NR', 'Oil paint and microscopic detail.', [
        A('vaneyck', 'Jan van Eyck', 'c. 1390–1441', 'Netherlandish', 'JE', 'Perfected painting in oil.', [
          W('lastjudg', 'The Crucifixion; The Last Judgment', 1440, 'c. 1440–41', 'Oil on canvas, transferred from wood', 'Bruges', 'Belgium', ['#2a3a5a', '#c9a34a', '#8a2a2a', '#1a1a1a'], 'port', 'gilt',
            'Two tall panels packed with hundreds of tiny figures.',
            'In the Last Judgment, the damned tumble into hell beneath a skeleton of Death.')]),
        A('christus', 'Petrus Christus', 'c. 1410–1475/76', 'Netherlandish', 'PC', 'Bruges painter after van Eyck.', [
          W('carthusian', 'Portrait of a Carthusian', 1446, '1446', 'Oil on wood', 'Bruges', 'Belgium', ['#1a1f1c', '#d9c9a8', '#8a6a4a', '#c9a34a'], 'port', 'gilt',
            'A monk painted with startling realism.',
            'A painted fly appears to have landed on the frame.')]),
        A('memling', 'Hans Memling', 'c. 1430–1494', 'Netherlandish', 'HM', 'Serene portraitist of Bruges.', [
          W('portinari', 'Tommaso and Maria Portinari', 1470, 'c. 1470', 'Oil on wood', 'Bruges', 'Belgium', ['#1a1a1a', '#e2cfb0', '#8a2a2a', '#c9a34a'], 'port', 'gilt',
            'A Medici bank agent in Bruges and his young wife, painted as the wings of a small altarpiece.',
            'Maria wears a tall cone-shaped headdress and a heavy gold necklace.')]),
        A('durer', 'Albrecht Dürer', '1471–1528', 'German', 'AD', 'Printmaker and theorist from Nuremberg.', [
          W('adameve', 'Adam and Eve', 1504, '1504', 'Engraving', 'Nuremberg', 'Germany', ['#e8e2d4', '#2a2a2a', '#8a8478', '#c4bcae'], 'port', 'plain',
            'An engraving built on ideal proportions. Dürer signed it on a tablet hanging from a branch.',
            'The cat and mouse at their feet are about to act out the Fall.')]),
        A('bruegel', 'Pieter Bruegel the Elder', 'c. 1525–1569', 'Netherlandish', 'PB', 'Painter of peasants and seasons.', [
          W('harvesters', 'The Harvesters', 1565, '1565', 'Oil on wood', 'Antwerp', 'Belgium', ['#d9b44a', '#4a6b3a', '#8aa6b4', '#5a4a2a'], 'land', 'gilt',
            'One of six paintings of the times of year, of which five survive.',
            'Workers eat lunch under a pear tree while one man sleeps sprawled out.')])])]),
    E('baroque', 'Baroque', 'candle', 'c. 1595 – 1665', 'European Paintings', 'Light, drama and the Dutch Golden Age.', [
      M('dutch', 'Dutch Golden Age', 'NL', 'A merchant republic paints itself.', [
        A('rembrandt', 'Rembrandt van Rijn', '1606–1669', 'Dutch', 'RR', 'Master of light and the human face.', [
          W('aristotle', 'Aristotle with a Bust of Homer', 1653, '1653', 'Oil on canvas', 'Amsterdam', 'Netherlands', ['#1a1410', '#c9a34a', '#6a4a2a', '#e2cfa0'], 'port', 'gilt',
            'Painted for a Sicilian collector. The Met bought it in 1961 for a record auction price.',
            'Aristotle rests his hand on Homer’s head while wearing a chain with a medal of Alexander the Great.'),
          W('remself', 'Self-Portrait', 1660, '1660', 'Oil on canvas', 'Amsterdam', 'Netherlands', ['#1a1410', '#b4805a', '#4a3a2a', '#d9b48a'], 'port', 'gilt',
            'Rembrandt at fifty-four, painted with thick, rough strokes.',
            'Light falls on his face while his hands nearly disappear.'),
          W('flora', 'Flora', 1654, 'c. 1654', 'Oil on canvas', 'Amsterdam', 'Netherlands', ['#2a241a', '#e2d4b0', '#8a6a3a', '#c98a7a'], 'port', 'gilt',
            'The Roman goddess of spring, holding flowers gathered in her apron.',
            'She turns in profile, like a figure on an ancient coin.')]),
        A('vermeer', 'Johannes Vermeer', '1632–1675', 'Dutch', 'JV', 'Painter of quiet light in Delft.', [
          W('pitcher', 'Young Woman with a Water Pitcher', 1662, 'c. 1662', 'Oil on canvas', 'Delft', 'Netherlands', ['#9ab0c4', '#e8e4d8', '#2a4a7a', '#c9a34a'], 'port', 'dark',
            'Morning light from a window falls on a woman opening the casement.',
            'Look for the blues and greys hidden in her white headcloth.'),
          W('maid', 'A Maid Asleep', 1657, 'c. 1656–57', 'Oil on canvas', 'Delft', 'Netherlands', ['#8a2a2a', '#3a3a2a', '#c9a34a', '#e2d4b0'], 'land', 'dark',
            'An early interior. X-rays show Vermeer painted out a dog in the doorway and a man in the back room.',
            'A half-open door leads the eye into another room.'),
          W('studyyw', 'Study of a Young Woman', 1666, 'c. 1665–67', 'Oil on canvas', 'Delft', 'Netherlands', ['#1a1a1a', '#e8dcc4', '#9ab0c4', '#c9a34a'], 'port', 'dark',
            'A tronie: a study of a face and expression rather than a portrait of a known sitter.',
            'She glances over her shoulder in a simple shawl.')]),
        A('hals', 'Frans Hals', 'c. 1582–1666', 'Dutch', 'FH', 'Haarlem’s painter of laughter.', [
          W('merry', 'Merrymakers at Shrovetide', 1616, 'c. 1616–17', 'Oil on canvas', 'Haarlem', 'Netherlands', ['#8a2a2a', '#2a2a1a', '#c9a34a', '#e2cfb0'], 'land', 'gilt',
            'Carnival revellers crowded into one frame, an early showpiece by Hals.',
            'The sausages and pig’s trotters are carnival jokes.')])]),
      M('spanish', 'Spanish Golden Age', 'ES', 'Court painters and visionaries.', [
        A('elgreco', 'El Greco', '1541–1614', 'Greek-Spanish', 'EG', 'Visionary painter of Toledo.', [
          W('toledo', 'View of Toledo', 1600, 'c. 1599–1600', 'Oil on canvas', 'Toledo', 'Spain', ['#2a3a4a', '#4a7a4a', '#c4ccd4', '#1a1f24'], 'land', 'gilt',
            'One of the earliest landscapes in Spanish painting, the city under a stormy sky.',
            'The cathedral and the Alcázar have been moved to suit the composition.'),
          W('cardinal', 'Portrait of a Cardinal', 1600, 'c. 1600', 'Oil on canvas', 'Toledo', 'Spain', ['#a8221f', '#1a1a1a', '#e8dcc4', '#5a4a3a'], 'port', 'gilt',
            'Probably Cardinal Fernando Niño de Guevara, Grand Inquisitor of Spain.',
            'Behind round spectacles, his eyes slide to one side.')]),
        A('velazquez', 'Diego Velázquez', '1599–1660', 'Spanish', 'DV', 'Painter to King Philip IV.', [
          W('pareja', 'Juan de Pareja', 1650, '1650', 'Oil on canvas', 'Rome', 'Italy', ['#3a3a32', '#5a4a3a', '#d9c9a8', '#1a1a1a'], 'port', 'gilt',
            'Painted in Rome of Velázquez’s assistant, who was enslaved, later freed, and became a painter himself.',
            'The lace collar is just a few rapid strokes of paint.', { rel: ['pareja_p'] })])]),
      M('italianbaroque', 'Italian Baroque', 'IB', 'Caravaggio and his followers.', [
        A('caravaggio', 'Caravaggio', '1571–1610', 'Italian', 'MC', 'Revolutionary of light and shadow.', [
          W('musicians', 'The Musicians', 1597, '1597', 'Oil on canvas', 'Rome', 'Italy', ['#e2c4a0', '#8a2a2a', '#1a1410', '#e8e2d4'], 'land', 'gilt',
            'Painted for Cardinal del Monte. The young man behind may be Caravaggio himself.',
            'A violin and a score lie in front, as if offered to us.'),
          W('peter', 'The Denial of Saint Peter', 1610, '1610', 'Oil on canvas', 'Naples', 'Italy', ['#1a1410', '#c98a5a', '#5a3a2a', '#e2c4a0'], 'land', 'gilt',
            'One of Caravaggio’s last paintings, made months before his death.',
            'Two pointing fingers and three faces tell the whole story.')]),
        A('artemisia', 'Artemisia Gentileschi', '1593–after 1654', 'Italian', 'AG', 'The leading woman painter of her century.', [
          W('esther', 'Esther before Ahasuerus', 1629, 'c. 1628–30', 'Oil on canvas', 'Venice', 'Italy', ['#c9a34a', '#2a4a3a', '#e2d4b0', '#5a2a2a'], 'land', 'gilt',
            'Esther faints before the Persian king as she pleads for her people.',
            'Her attendants catch her as she collapses.')])]),
      M('flemish', 'Flemish Baroque', 'FB', 'Rubens and Antwerp.', [
        A('rubens', 'Peter Paul Rubens', '1577–1640', 'Flemish', 'PR', 'Painter-diplomat of Antwerp.', [
          W('rubensfam', 'Rubens, His Wife Helena Fourment, and Their Son Frans', 1635, 'c. 1635', 'Oil on wood', 'Antwerp', 'Belgium', ['#4a6b3a', '#c98a5a', '#1a1410', '#e2cfb0'], 'port', 'gilt',
            'A family portrait set in the garden of Rubens’s house in Antwerp.',
            'A parrot perches above the family.')])])]),
    E('c18', '18th Century', 'fan', 'c. 1715 – 1790', 'European Paintings', 'Rococo charm to revolutionary virtue.', [
      M('rococo', 'Rococo', 'RC', 'Pleasure, parks and love letters.', [
        A('watteau', 'Antoine Watteau', '1684–1721', 'French', 'AW', 'Inventor of the fête galante.', [
          W('mezzetin', 'Mezzetin', 1719, 'c. 1718–20', 'Oil on canvas', 'Paris', 'France', ['#3a4a3a', '#c9a35a', '#e2d4b0', '#5a3a4a'], 'port', 'gilt',
            'A stock character from Italian comedy sings a love song.',
            'A garden statue turns its back on him.')]),
        A('fragonard', 'Jean Honoré Fragonard', '1732–1806', 'French', 'JF', 'Painter of airy rococo romance.', [
          W('loveletter', 'The Love Letter', 1772, 'early 1770s', 'Oil on canvas', 'Paris', 'France', ['#c9a35a', '#e2c4a0', '#5a4a3a', '#8aa6b4'], 'port', 'gilt',
            'A young woman glances up from a bouquet that hides a letter.',
            'Her little dog sits on the chair beside her.')])]),
      M('portraits18', 'Women of the Academy', 'WA', 'Portraitists in pre-revolutionary Paris.', [
        A('labille', 'Adélaïde Labille-Guiard', '1749–1803', 'French', 'LG', 'Champion of women in the Academy.', [
          W('labille_sp', 'Self-Portrait with Two Pupils', 1785, '1785', 'Oil on canvas', 'Paris', 'France', ['#5a7aa0', '#e2d4c4', '#c9a35a', '#3a3a3a'], 'port', 'gilt',
            'She argued for more places for women in the French Academy and painted herself as a teacher.',
            'Her two pupils stand behind her easel.')]),
        A('vigee', 'Élisabeth Vigée Le Brun', '1755–1842', 'French', 'VL', 'Marie Antoinette’s favourite portraitist.', [
          W('mmegrand', 'Madame Grand', 1783, '1783', 'Oil on canvas', 'Paris', 'France', ['#9ab0c4', '#e8dcc4', '#c9a35a', '#3a4a5a'], 'port', 'gilt',
            'A fashionable sitter painted the year Vigée Le Brun entered the Academy.',
            'Her eyes roll upward in a pose borrowed from religious painting.')])]),
      M('neoclassic', 'Neoclassicism', 'NC', 'Virtue, reason and ancient Rome.', [
        A('david', 'Jacques Louis David', '1748–1825', 'French', 'JD', 'Painter of the Revolution.', [
          W('socrates', 'The Death of Socrates', 1787, '1787', 'Oil on canvas', 'Paris', 'France', ['#5a4a3a', '#c98a5a', '#e2d4c4', '#2a2a2a'], 'land', 'gilt',
            'Socrates reaches for the hemlock while still teaching his grieving students.',
            'Plato sits at the foot of the bed, turned away.')])]),
      M('goya', 'Spain', 'GO', 'Goya at the Spanish court.', [
        A('goya_a', 'Francisco de Goya', '1746–1828', 'Spanish', 'FG', 'Court painter and fierce observer.', [
          W('redboy', 'Manuel Osorio Manrique de Zúñiga', 1788, '1787–88', 'Oil on canvas', 'Madrid', 'Spain', ['#c8322a', '#3a3a32', '#e8dcc4', '#1a1a1a'], 'port', 'gilt',
            'A small boy in red with pet birds and cats.',
            'Three cats stare hungrily at the magpie on his string.')])])]),
    E('c19', '19th-Century Europe', 'palette', 'c. 1820 – 1913', 'European Paintings', 'From Romanticism to Van Gogh.', [
      M('romanticism', 'Romanticism', 'RT', 'Storm, feeling and the sublime.', [
        A('turner', 'J. M. W. Turner', '1775–1851', 'British', 'JT', 'Painter of light and weather.', [
          W('whalers', 'Whalers', 1845, 'c. 1845', 'Oil on canvas', 'London', 'England', ['#d9c9a0', '#8aa0a8', '#4a4a3a', '#e8dcb0'], 'sea', 'gilt',
            'One of four whaling pictures Turner painted late in life.',
            'The ship and the whale almost dissolve into spray and light.')]),
        A('delacroix', 'Eugène Delacroix', '1798–1863', 'French', 'ED', 'Leader of French Romanticism.', [
          W('natchez', 'The Natchez', 1835, '1823–24 and 1835', 'Oil on canvas', 'Paris', 'France', ['#4a5a3a', '#c98a5a', '#2a2a2a', '#d9c9a0'], 'land', 'gilt',
            'Inspired by a novel by Chateaubriand: a Native American couple in flight pause with their newborn child.',
            'Delacroix started it in his twenties and finished it more than ten years later.')]),
        A('ingres', 'Jean Auguste Dominique Ingres', '1780–1867', 'French', 'JI', 'Guardian of line and classical form.', [
          W('leblanc', 'Madame Jacques-Louis Leblanc', 1823, '1823', 'Oil on canvas', 'Florence', 'Italy', ['#1a1a1a', '#e8d4c0', '#c9a34a', '#5a4a6a'], 'port', 'gilt',
            'Painted in Florence for a French couple living there.',
            'Every link of her gold chain and watch is drawn precisely.')])]),
      M('realism', 'Realism', 'RE', 'Painting the world as it is.', [
        A('courbet', 'Gustave Courbet', '1819–1877', 'French', 'GC', 'Founder of Realism.', [
          W('parrot', 'Woman with a Parrot', 1866, '1866', 'Oil on canvas', 'Paris', 'France', ['#e2c4a8', '#3a2a1a', '#6a8a6a', '#c98a5a'], 'land', 'gilt',
            'Shown at the Salon of 1866 and attacked for its frankness.',
            'Her hair spills across the sheet like a waterfall.')]),
        A('bonheur', 'Rosa Bonheur', '1822–1899', 'French', 'RB', 'The great animal painter of her age.', [
          W('horsefair', 'The Horse Fair', 1855, '1852–55', 'Oil on canvas', 'Paris', 'France', ['#8a7a5a', '#e2d4b0', '#3a3a2a', '#9ab0c4'], 'land', 'gilt',
            'Bonheur sketched at the Paris horse market, wearing trousers under a police permit.',
            'She painted herself among the riders.')]),
        A('millet', 'Jean-François Millet', '1814–1875', 'French', 'JM', 'Painter of rural labour.', [
          W('haystacksm', 'Haystacks: Autumn', 1874, 'c. 1874', 'Oil on canvas', 'Barbizon', 'France', ['#c9a35a', '#5a6a4a', '#8a9aa8', '#3a3a2a'], 'land', 'gilt',
            'A quiet farm after harvest, painted in Millet’s last years.',
            'Sheep graze in the shadow of the stacks.')])]),
      M('impressionism', 'Impressionism', 'IM', 'Light, leisure and the open air.', [
        A('monet', 'Claude Monet', '1840–1926', 'French', 'CM', 'The heart of Impressionism.', [
          W('saintadresse', 'Garden at Sainte-Adresse', 1867, '1867', 'Oil on canvas', 'Sainte-Adresse', 'France', ['#5a8ab4', '#c83a2a', '#4a7a3a', '#e8dcc4'], 'land', 'gilt',
            'A seaside terrace near Le Havre; Monet’s father sits in the foreground.',
            'Two flags snap in the wind above the garden.'),
          W('grenouillere', 'La Grenouillère', 1869, '1869', 'Oil on canvas', 'Croissy-sur-Seine', 'France', ['#3a5a4a', '#8ab4c4', '#e2d4b0', '#1a2a2a'], 'land', 'gilt',
            'A floating café on the Seine, where Monet and Renoir painted side by side.',
            'The water is a field of separate dabs of colour.'),
          W('haystacks', 'Haystacks (Effect of Snow and Sun)', 1891, '1891', 'Oil on canvas', 'Giverny', 'France', ['#e8dcd4', '#9ab0d4', '#d98a6a', '#6a7aa0'], 'land', 'gilt',
            'From the series in which Monet painted the same stacks at different hours and seasons.',
            'The shadow on the snow is blue and violet, not grey.'),
          W('bridge', 'Bridge over a Pond of Water Lilies', 1899, '1899', 'Oil on canvas', 'Giverny', 'France', ['#4a7a4a', '#8ab48a', '#d9a4b4', '#2a4a3a'], 'land', 'gilt',
            'The Japanese footbridge in Monet’s garden at Giverny.',
            'Willow fronds fall like a curtain on the right.', { rel: ['greatwave'] }),
          W('parliament', 'The Houses of Parliament (Effect of Fog)', 1904, '1903–04', 'Oil on canvas', 'London', 'England', ['#8a6aa0', '#d98a5a', '#4a3a5a', '#e2b48a'], 'land', 'gilt',
            'Begun in London and finished from memory in Monet’s studio at Giverny.',
            'The sun is a smear of orange behind the fog.', { rel: ['whalers'] })]),
        A('renoir', 'Pierre-Auguste Renoir', '1841–1919', 'French', 'PR', 'Painter of pleasure and people.', [
          W('charpentier', 'Madame Georges Charpentier and Her Children', 1878, '1878', 'Oil on canvas', 'Paris', 'France', ['#1a1a1a', '#e8d4c4', '#c98a5a', '#4a6a8a'], 'land', 'gilt',
            'A publisher’s wife with her children. Its success at the Salon of 1879 made Renoir’s name.',
            'The family dog serves as a bench for the girl.'),
          W('seashore', 'By the Seashore', 1883, '1883', 'Oil on canvas', 'Guernsey', 'England', ['#4a6a8a', '#e8d4c4', '#2a2a3a', '#9ab0c4'], 'port', 'gilt',
            'Painted after a trip to Italy, with firmer outlines than before.',
            'The figure is crisp while the sea behind her stays loose.')]),
        A('degas', 'Edgar Degas', '1834–1917', 'French', 'ED', 'Painter of dancers and Paris life.', [
          W('danceclass', 'The Dance Class', 1874, '1874', 'Oil on canvas', 'Paris', 'France', ['#d9c4a0', '#e8e4dc', '#4a5a6a', '#c98a5a'], 'land', 'gilt',
            'The ballet master Jules Perrot leads a class at the Paris Opéra.',
            'A dancer in the background scratches her back.'),
          W('littledancer', 'The Little Fourteen-Year-Old Dancer', 1880, 'modeled 1878–81, cast 1922', 'Bronze, cotton skirt, satin ribbon', 'Paris', 'France', ['#5a4a32', '#8a7350', '#e8e4dc', '#2a2418'], 'obj', 'none',
            'When the wax original was shown in 1881, critics were shocked by its real hair and fabric tutu. Bronzes were cast after Degas died.',
            'She wears a real cotton skirt and satin hair ribbon.')]),
        A('manet', 'Édouard Manet', '1832–1883', 'French', 'EM', 'Bridge from Realism to Impressionism.', [
          W('boating', 'Boating', 1874, '1874', 'Oil on canvas', 'Argenteuil', 'France', ['#3a6aa0', '#e8e4dc', '#1a1a1a', '#c9a35a'], 'land', 'gilt',
            'Painted at Argenteuil the summer Manet worked beside Monet.',
            'No horizon: the blue water fills the whole background.'),
          W('spanishsinger', 'The Spanish Singer', 1860, '1860', 'Oil on canvas', 'Paris', 'France', ['#3a3a32', '#e8e4dc', '#8a6a4a', '#c9a35a'], 'port', 'gilt',
            'Manet’s first success at the Paris Salon.',
            'He plays a guitar strung for a right-hander, left-handed.')])]),
      M('postimp', 'Post-Impressionism', 'PI', 'Colour and structure after Impressionism.', [
        A('vangogh', 'Vincent van Gogh', '1853–1890', 'Dutch', 'VG', 'Colour and feeling, painted fast.', [
          W('cypresses', 'Wheat Field with Cypresses', 1889, '1889', 'Oil on canvas', 'Saint-Rémy-de-Provence', 'France', ['#2f5a9a', '#d9b44a', '#1d3a25', '#a9c3dd'], 'land', 'gilt',
            'Painted near the asylum at Saint-Rémy, where Van Gogh admitted himself in 1889.',
            'The cypresses rise like a dark flame against swirling clouds.', { rel: ['irises', 'montsv'] }),
          W('vgstraw', 'Self-Portrait with a Straw Hat', 1887, '1887', 'Oil on canvas', 'Paris', 'France', ['#d9c46a', '#5a8ab4', '#c98a4a', '#4a6a4a'], 'port', 'gilt',
            'Painted in Paris on the back of an earlier study of a woman peeling potatoes.',
            'Short strokes of complementary colour build the face.', { rel: ['shower'] }),
          W('irises', 'Irises', 1890, '1890', 'Oil on canvas', 'Saint-Rémy-de-Provence', 'France', ['#5a4ab4', '#e8e0d8', '#4a8a4a', '#d9b44a'], 'port', 'gilt',
            'Painted in his last weeks at Saint-Rémy. The pink background has faded to almost white.',
            'Each iris is outlined like the flowers in Japanese prints.', { rel: ['roses', 'shower'] }),
          W('roses', 'Roses', 1890, '1890', 'Oil on canvas', 'Saint-Rémy-de-Provence', 'France', ['#e8e0d8', '#6a9a6a', '#c4d4b4', '#d9a4a4'], 'land', 'gilt',
            'A companion to Irises. The roses were once pink; the pigment has faded.',
            'The tablecloth is painted with the same energy as the flowers.')]),
        A('cezanne', 'Paul Cézanne', '1839–1906', 'French', 'PC', 'Father of modern painting.', [
          W('cardplayers', 'The Card Players', 1891, '1890–92', 'Oil on canvas', 'Aix-en-Provence', 'France', ['#8a6a3a', '#4a5a6a', '#c98a4a', '#2a2a2a'], 'land', 'gilt',
            'One of five versions; the Met’s has three players and an onlooker.',
            'Nobody speaks: every figure is locked in concentration.'),
          W('montsv', 'Mont Sainte-Victoire', 1904, 'c. 1902–06', 'Oil on canvas', 'Aix-en-Provence', 'France', ['#6a8ab4', '#4a7a4a', '#c9a35a', '#8aa0c4'], 'land', 'gilt',
            'Cézanne painted the mountain near his home in Aix dozens of times.',
            'The landscape is built from blocks of colour like a mosaic.')]),
        A('seurat', 'Georges Seurat', '1859–1891', 'French', 'GS', 'Inventor of pointillism.', [
          W('parade', 'Circus Sideshow (Parade de cirque)', 1888, '1887–88', 'Oil on canvas', 'Paris', 'France', ['#4a5a8a', '#c9a35a', '#2a2a4a', '#e2c48a'], 'land', 'gilt',
            'Seurat’s first night scene, lit by gas lamps and built from tiny dots.',
            'The trombonist stands at the exact centre of a rigid grid.')]),
        A('gauguin', 'Paul Gauguin', '1848–1903', 'French', 'PG', 'Colour, symbol and Tahiti.', [
          W('iaorana', 'Ia Orana Maria (Hail Mary)', 1891, '1891', 'Oil on canvas', 'Tahiti', 'French Polynesia', ['#c83a2a', '#3a7a4a', '#d9b44a', '#6a4ab4'], 'port', 'gilt',
            'Painted in Tahiti: the Annunciation reimagined with Tahitian figures.',
            'An angel with yellow wings half hides among the flowers.'),
          W('twotahitian', 'Two Tahitian Women', 1899, '1899', 'Oil on canvas', 'Tahiti', 'French Polynesia', ['#c9854a', '#3a5a3a', '#d98a6a', '#e2c48a'], 'port', 'gilt',
            'Two women offer flowers and fruit, set against a flat green ground.',
            'Their faces echo sculpture more than portraiture.')])]),
      M('vienna', 'Vienna 1900', 'VI', 'Gold, pattern and the Secession.', [
        A('klimt', 'Gustav Klimt', '1862–1918', 'Austrian', 'GK', 'Leader of the Vienna Secession.', [
          W('mada', 'Mäda Primavesi', 1913, '1912–13', 'Oil on canvas', 'Vienna', 'Austria', ['#e8e2dc', '#d98aa4', '#6a9a6a', '#c9a35a'], 'port', 'gilt',
            'The nine-year-old daughter of a Klimt patron stands confidently in a white dress.',
            'The floor is a meadow of painted flowers.')])])]),
    E('american', 'The American Wing', 'star', 'c. 1836 – 1899', 'The American Wing', 'Wilderness, history and the Gilded Age.', [
      M('hudson', 'Hudson River School', 'HR', 'America’s first landscape movement.', [
        A('cole', 'Thomas Cole', '1801–1848', 'American', 'TC', 'Founder of the Hudson River School.', [
          W('oxbow', 'The Oxbow', 1836, '1836', 'Oil on canvas', 'Connecticut River, Massachusetts', 'United States', ['#4a6a4a', '#c9b48a', '#3a4a5a', '#8aa0b4'], 'land', 'gilt',
            'A storm divides wild forest from farmland along the Connecticut River.',
            'Cole painted himself at his easel in the lower foreground.')]),
        A('church', 'Frederic Edwin Church', '1826–1900', 'American', 'FC', 'Painter of epic panoramas.', [
          W('andes', 'Heart of the Andes', 1859, '1859', 'Oil on canvas', 'Ecuador', 'Ecuador', ['#3a6a4a', '#c4d4e0', '#d9c48a', '#2a3a2a'], 'land', 'gilt',
            'Crowds paid to see it in New York in 1859, some with opera glasses to study the details.',
            'A tiny cross and two figures stand by the path on the left.')]),
        A('bierstadt', 'Albert Bierstadt', '1830–1902', 'German-American', 'AB', 'Painter of the American West.', [
          W('landers', 'The Rocky Mountains, Lander’s Peak', 1863, '1863', 'Oil on canvas', 'Wyoming', 'United States', ['#8aa6c4', '#e8e2d4', '#4a6a4a', '#c9a35a'], 'land', 'gilt',
            'Based on sketches from an 1859 expedition west.',
            'A Shoshone encampment fills the foreground.')])]),
      M('history', 'History Painting', 'HP', 'The nation pictures its past.', [
        A('leutze', 'Emanuel Leutze', '1816–1868', 'German-American', 'EL', 'History painter of Düsseldorf.', [
          W('delaware', 'Washington Crossing the Delaware', 1851, '1851', 'Oil on canvas', 'Düsseldorf', 'Germany', ['#c98a5a', '#4a5a6a', '#e8dcc4', '#2a2a32'], 'land', 'gilt',
            'Painted in Düsseldorf, Germany. The icy river was modelled on the Rhine.',
            'The flag shown, the Stars and Stripes, did not yet exist in December 1776.')])]),
      M('gilded', 'Gilded Age', 'GA', 'Society portraits and expatriates.', [
        A('sargent', 'John Singer Sargent', '1856–1925', 'American', 'JS', 'Virtuoso society portraitist.', [
          W('madamex', 'Madame X (Madame Pierre Gautreau)', 1884, '1883–84', 'Oil on canvas', 'Paris', 'France', ['#1a1a1a', '#e8d8c8', '#8a6a4a', '#c9a35a'], 'port', 'gilt',
            'The scandal at the 1884 Salon pushed Sargent to move from Paris to London.',
            'He repainted the fallen shoulder strap after the outcry.')]),
        A('cassatt', 'Mary Cassatt', '1844–1926', 'American', 'MC', 'American Impressionist in Paris.', [
          W('teatable', 'Lady at the Tea Table', 1885, '1883–85', 'Oil on canvas', 'Paris', 'France', ['#1a1a2a', '#e8e4dc', '#3a5a9a', '#c9a35a'], 'port', 'gilt',
            'A cousin of Cassatt’s mother, serving tea from a blue-and-white set.',
            'The gold-rimmed china is painted in a few quick strokes.')])]),
      M('amrealism', 'American Realism', 'AR', 'Sea, sport and hard truth.', [
        A('homer', 'Winslow Homer', '1836–1910', 'American', 'WH', 'Painter of the sea and survival.', [
          W('gulfstream', 'The Gulf Stream', 1899, '1899', 'Oil on canvas', 'Prouts Neck, Maine', 'United States', ['#2a6a8a', '#8ab4c4', '#c83a2a', '#1a2a3a'], 'sea', 'gilt',
            'A sailor adrift in a dismasted boat, with sharks circling and a waterspout on the horizon.',
            'A ship sails on the far horizon, perhaps too far away to help.'),
          W('northeaster', 'Northeaster', 1895, '1895', 'Oil on canvas', 'Prouts Neck, Maine', 'United States', ['#5a7a8a', '#e8e4dc', '#3a3a32', '#8aa0a8'], 'sea', 'gilt',
            'A wave explodes against the rocks of the Maine coast near Homer’s studio.',
            'The spray is thick paint dragged across the canvas.')]),
        A('eakins', 'Thomas Eakins', '1844–1916', 'American', 'TE', 'Philadelphia’s uncompromising realist.', [
          W('schmitt', 'Max Schmitt in a Single Scull', 1871, '1871', 'Oil on canvas', 'Philadelphia', 'United States', ['#8aa6c4', '#c9b48a', '#4a5a4a', '#2a2a32'], 'land', 'gilt',
            'Eakins’s friend, a champion rower, rests on the Schuylkill River.',
            'Eakins painted himself rowing in the middle distance.')])])]),
    E('arms', 'Arms & Armor', 'shield', 'c. 1555 – 1585', 'Arms and Armor', 'Steel as sculpture.', [
      M('european', 'European Armor', 'EA', 'Parade and tournament steel.', [
        W('henry2', 'Armor of Henry II of France', 1555, 'c. 1555', 'Steel, gold, silver, leather, textile', 'Paris', 'France', ['#3a3a3a', '#c9a35a', '#8a8a8a', '#1a1a1a'], 'obj', 'none',
          'Parade armour for the French king, covered in embossed scrolling ornament.',
          'Gods, battles and grotesque masks are hammered into the steel.'),
        W('clifford', 'Armor of George Clifford, Third Earl of Cumberland', 1583, 'c. 1580–85', 'Steel, gold, leather', 'Greenwich', 'England', ['#2a3a5a', '#c9a35a', '#8a8a9a', '#1a1a1a'], 'obj', 'none',
          'Made in the royal workshops at Greenwich for Queen Elizabeth I’s champion.',
          'The blued steel is decorated with gilded roses and fleurs-de-lis.')])]),
    E('music', 'Musical Instruments', 'music', '1693 – 1720', 'Musical Instruments', 'Where art meets sound.', [
      M('keyboards', 'Keyboards', 'KB', 'The birth of the piano.', [
        W('cristofori', 'Grand Piano by Bartolomeo Cristofori', 1720, '1720', 'Cypress, boxwood, ebony and other woods', 'Florence', 'Italy', ['#8a5a32', '#e2c48a', '#1a1a1a', '#c9a35a'], 'obj', 'none',
          'The oldest surviving piano, built by the man who invented it.',
          'It could play soft and loud, the piano e forte that gave the instrument its name.', { rel: ['gould'] })]),
      M('strings', 'Strings', 'ST', 'The golden age of Cremona.', [
        W('gould', 'The "Gould" Violin by Antonio Stradivari', 1693, '1693', 'Spruce, maple, ebony', 'Cremona', 'Italy', ['#a85a2a', '#e2a45a', '#3a1a0a', '#c98a4a'], 'obj', 'none',
          'Like most Stradivari violins, it was later converted to a modern setup.',
          'The varnish glows from deep orange to brown.', { rel: ['cristofori', 'musicians'] })])])
  ];
  return { ERAS, OPEN_ACCESS: '492,000+' };
})();
