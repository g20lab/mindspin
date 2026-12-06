/* ===== Endless shelves (preview). Every subject on a cartridge that isn't built yet now opens straight onto Wikipedia's live
   web of links, so nothing on a shelf is a dead end. BugSpin gets a real structure: the big groups of insects and spiders,
   each opening onto the animals people actually ask about, every one of which leads on without end. ===== */
(function endless() {
  const BUGS = [
    ['Beetles', 'Beetle', 'The biggest order of animals on Earth', ['Coccinella septempunctata', 'Firefly', 'Stag beetle', 'Dung beetle', 'Rhinoceros beetle', 'Goliath beetle', 'Scarab beetle', 'Weevil', 'Bombardier beetle', 'Japanese beetle']],
    ['Bees and wasps', 'Bee', 'Bees, wasps, hornets and their nests', ['Western honey bee', 'Bumblebee', 'Carpenter bee', 'Mason bee', 'Asian giant hornet', 'Yellowjacket', 'Paper wasp', 'Mud dauber', 'Beehive', 'Waggle dance']],
    ['Ants', 'Ant', 'Colonies, castes and the farmers of the insect world', ['Leafcutter ant', 'Army ant', 'Fire ant', 'Bullet ant', 'Weaver ant', 'Carpenter ant', 'Honeypot ant', 'Ant colony']],
    ['Butterflies and moths', 'Butterfly', 'Wings of scales, and the caterpillars before them', ['Monarch butterfly', 'Swallowtail butterfly', 'Morpho', 'Painted lady', 'Luna moth', 'Atlas moth', 'Hawk moth', 'Bombyx mori', 'Caterpillar', 'Monarch butterfly migration']],
    ['Spiders', 'Spider', 'Eight legs, silk and webs', ['Tarantula', 'Black widow', 'Jumping spider', 'Wolf spider', 'Orb-weaver spider', 'Brown recluse spider', 'Trapdoor spider', 'Peacock spider', 'Spider web', 'Spider silk']],
    ['Grasshoppers and crickets', 'Grasshopper', 'The jumpers and singers', ['Locust', 'Desert locust', 'Cricket (insect)', 'Katydid', 'Mole cricket', 'Stridulation']],
    ['Dragonflies', 'Dragonfly', 'Ancient hunters of the air', ['Damselfly', 'Emperor dragonfly', 'Meganeura', 'Globe skimmer', 'Nymph (biology)']],
    ['Flies and mosquitoes', 'Fly', 'Two wings and a world of trouble and help', ['Housefly', 'Mosquito', 'Fruit fly', 'Drosophila melanogaster', 'Hoverfly', 'Horsefly', 'Tsetse fly', 'Crane fly']],
    ['True bugs', 'Hemiptera', 'Insects that sip through a beak', ['Cicada', 'Periodical cicadas', 'Stink bug', 'Aphid', 'Water strider', 'Assassin bug', 'Bed bug', 'Shield bug']],
    ['Mantises and stick insects', 'Mantis', 'Masters of disguise and ambush', ['European mantis', 'Orchid mantis', 'Phasmatodea', 'Leaf insect', 'Giant prickly stick insect']],
    ['Scorpions and other arachnids', 'Arachnid', 'Spiders’ relatives: scorpions, ticks and mites', ['Scorpion', 'Emperor scorpion', 'Deathstalker', 'Tick', 'Mite', 'Harvestmen', 'Whip scorpion', 'Camel spider']],
    ['Cockroaches and termites', 'Cockroach', 'Survivors and builders', ['American cockroach', 'Madagascar hissing cockroach', 'Termite', 'Termite mound', 'Macrotermes']],
    ['Bugs and people', 'Entomology', 'Pollination, silk, honey, pests and the people who study them', ['Pollination', 'Honey', 'Sericulture', 'Beekeeping', 'Integrated pest management', 'Edible insects', 'Insect decline', 'Jean-Henri Fabre', 'E. O. Wilson']],
  ];
  const cart = NODES['cart-bugs'];
  if (cart) { const hue = cart.hue, kids = [];
    BUGS.forEach(([n, title, line, items], gi) => { const gid = 'bug-' + gi, gN = { id: gid, kind: 'group', n, hue, line, parent: cart.id, ic: null, c: [] }; NODES[gid] = gN;
      const lead = { id: gid + '.0', kind: 'wiki', title, n: title === n ? n : 'All about ' + n.toLowerCase(), parent: gid, ic: 'i:link' }; NODES[lead.id] = lead; gN.c.push(lead); applyMeta(lead);
      items.forEach((t, j) => { const w = { id: gid + '.' + (j + 1), kind: 'wiki', title: t, n: t.replace(/ \((insect|biology)\)$/, ''), parent: gid, ic: 'i:link' }; NODES[w.id] = w; gN.c.push(w); applyMeta(w); });
      kids.push(gN); });
    cart.c = kids; cart.line = 'Insects and spiders: thirteen great groups, a hundred animals, and every one leads on.'; }
  /* every other unbuilt subject (outside the Play shelf) becomes a live Wikipedia search, so it opens and leads on */
  Object.values(NODES).forEach(n => { if (n.kind !== 'note') return; const c = NODES[n.parent]; if (!c || /^cart-(quiz|story)$/.test(c.id)) return;
    n.kind = 'pick'; n.q = n.n; n.ctx = c.n.replace(/Spin$/, ''); });
})();
