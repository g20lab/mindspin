/* MindSpin master wheel: the 12 launch portals, one per outer-ring detent (30° each), in a fixed order for muscle memory. FidgetSpin sits at 12 o'clock.
   ArtSpin carries the full v0.2.0 collection. FidgetSpin works fully. The rest show their sections and picks and open later.
   Every portal here uses sources that are free to use (public domain, CC0 or attribution licences) or original writing. */
const PORTALS = (() => {
  const P = (id, n, ic, hue, line, src, secs) => ({ id, kind: 'portal', n, ic: 'i:' + ic, hue, line, src,
    c: secs ? secs.map(([sn, picks]) => ({ id: id + '.' + sn.toLowerCase().replace(/[^a-z0-9]+/g, '-'), kind: 'sec', n: sn, ic: 'i:' + ic,
      c: picks.map(pn => ({ id: id + '.' + sn.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.' + pn.toLowerCase().replace(/[^a-z0-9]+/g, '-'), kind: 'pick', n: pn, ic: 'i:' + ic })) })) : [] });
  return [
    { id: 'fidget', kind: 'portal', n: 'FidgetSpin', ic: 'i:spinner', hue: '#8a9099', line: 'Spin it, drum it, loop it.', src: 'All sounds made in the app', fidget: true, c: [] },
    P('art', 'ArtSpin', 'palette', '#c8943e', 'Step inside a painting, then follow where it leads.', 'Museum open-access images (CC0)', null),
    P('music', 'MusicSpin', 'music', '#d0583a', 'Genres, instruments and the stories behind the sound.', 'Original stories · free recordings', [
      ['Jazz', ['Louis Armstrong', 'Duke Ellington', 'Billie Holiday', 'John Coltrane']],
      ['Classic rock', ['The Beatles', 'Jimi Hendrix', 'Led Zeppelin', 'Pink Floyd']],
      ['Classical', ['Bach', 'Mozart', 'Beethoven', 'Debussy']],
      ['Blues', ['Robert Johnson', 'Muddy Waters', 'B.B. King']],
      ['Instruments', ['Piano', 'Guitar', 'Saxophone', 'Violin', 'Drums']]]),
    P('history', 'HistorySpin', 'column', '#a07850', 'Civilisations, turning points and the people in them.', 'Library of Congress · National Archives', [
      ['Ancient worlds', ['Egypt', 'Greece', 'Rome', 'Han China']],
      ['Medieval', ['Byzantium', 'Vikings', 'Mali Empire', 'The Silk Road']],
      ['Exploration', ['Age of Sail', 'Polar expeditions', 'Mapping the world']],
      ['Revolutions', ['American', 'French', 'Industrial']],
      ['Inventions', ['Printing press', 'Steam engine', 'Telegraph', 'Flight']]]),
    P('nature', 'NatureSpin', 'leaf', '#4f9a5a', 'Animals, oceans, forests and natural wonders.', 'Smithsonian Open Access (CC0)', [
      ['Oceans', ['Coral reefs', 'The deep sea', 'Whales']],
      ['Forests', ['Rainforests', 'Redwoods', 'Fungi']],
      ['Animals', ['Big cats', 'Birds', 'Insects', 'Elephants']],
      ['Wonders', ['Volcanoes', 'Glaciers', 'Auroras']],
      ['Plants', ['Orchids', 'Cacti', 'Ancient trees']]]),
    P('travel', 'TravelSpin', 'plane', '#3f8fc4', 'Places, landscapes and how people live there.', 'Wikimedia Commons · OpenStreetMap', [
      ['Europe', ['Florence', 'Paris', 'Delft', 'Madrid']],
      ['Asia', ['Kyoto', 'Varanasi', 'Hanoi']],
      ['Americas', ['New York', 'Mexico City', 'Cusco']],
      ['Africa', ['Marrakesh', 'Cairo', 'Cape Town']],
      ['Islands', ['Iceland', 'Bali', 'Sicily']]]),
    P('food', 'FoodSpin', 'fork', '#d98a2b', 'What the world eats, and why.', 'Original writing · Wikimedia Commons', [
      ['Italy', ['Pasta', 'Pizza napoletana', 'Gelato']],
      ['Japan', ['Ramen', 'Sushi', 'Tea']],
      ['Mexico', ['Mole', 'Tacos', 'Chocolate']],
      ['Spices', ['Pepper', 'Saffron', 'Cinnamon']],
      ['Bread', ['Sourdough', 'Baguette', 'Naan']]]),
    P('astro', 'AstroSpin', 'rocket', '#6d6fd6', 'Planets, rockets and the edge of the universe.', 'NASA imagery', [
      ['Planets', ['Mars', 'Jupiter', 'Saturn', 'Neptune']],
      ['The Moon', ['Apollo 11', 'The far side', 'Tides']],
      ['Rockets', ['Saturn V', 'Space Shuttle', 'Reusable boosters']],
      ['Deep space', ['Galaxies', 'Nebulae', 'Black holes']],
      ['Telescopes', ['Hubble', 'James Webb']]]),
    P('lit', 'LitSpin', 'book', '#9b5b8f', 'Great stories, the people who wrote them and where.', 'Public-domain texts · LibriVox', [
      ['Epics', ['The Odyssey', 'Beowulf', 'Gilgamesh']],
      ['Novels', ['Don Quixote', 'Pride and Prejudice', 'Moby-Dick']],
      ['Poetry', ['Emily Dickinson', 'Walt Whitman', 'John Keats']],
      ['Myths', ['Greek myths', 'Norse myths']],
      ['Listen', ['LibriVox classics']]]),
    P('lingo', 'LingoSpin', 'chat', '#2fa3a0', 'Words, sounds and sayings from around the world.', 'Original writing', [
      ['Spanish', ['Greetings', 'At the table', 'Sayings']],
      ['Italian', ['Greetings', 'At the table', 'Gestures']],
      ['French', ['Greetings', 'At the café', 'Sayings']],
      ['Japanese', ['Greetings', 'Politeness', 'Seasons']],
      ['Word origins', ['Borrowed words', 'Odd etymologies']]]),
    P('wisdom', 'WisdomSpin', 'lamp', '#b9a03c', 'Old ideas that still work.', 'Public-domain quotations', [
      ['Stoics', ['Marcus Aurelius', 'Seneca', 'Epictetus']],
      ['East', ['Confucius', 'Laozi', 'The Buddha']],
      ['Greeks', ['Socrates', 'Plato', 'Aristotle']],
      ['Proverbs', ['Japanese', 'African', 'Spanish']],
      ['Big questions', ['Happiness', 'Time', 'Free will']]]),
    P('blown', 'MindBlown', 'burst', '#d04f86', 'Facts that rearrange your head.', 'Original writing', [
      ['Scale', ['The size of space', 'The tiny world']],
      ['Animals', ['Animal superpowers', 'Strange senses']],
      ['The body', ['Your brain', 'Your cells']],
      ['Numbers', ['Big numbers', 'Odd coincidences']]])];
})();
