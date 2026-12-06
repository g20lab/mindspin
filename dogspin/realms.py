"""DogSpin's realms beyond breeds (plan section 5). Each item is an English Wikipedia article title (verified to exist by
tools/realms_check.py) or 'breed:<name>' for a breed node, so every item has a source and the breed items are synapses.
Realm -> sections -> items. Order on the ring is the order here."""
REALMS = [
 ('origins', 'Origins', 'globe', 'Where dogs came from: wolves, the first dogs, and how breeds were made.', [
   ('Wolf to dog', ['Domestication of the dog', 'Wolf', 'Pleistocene wolf', 'Domestication', 'Domestication syndrome', 'Self-domestication', 'Wolfdog']),
   ('The first dogs', ['Bonn–Oberkassel dog', 'Goyet Caves', 'Paleolithic dog', 'ʿAin Mallaha', 'Koster Site', 'Dogs in ancient China', 'Tesem', 'Dingo']),
   ('Ancient breeds', ['breed:Basenji', 'breed:Saluki', 'breed:Afghan Hound', 'breed:Siberian Husky', 'breed:Alaskan Malamute', 'breed:Chow Chow', 'breed:Shiba Inu', 'breed:Akita', 'breed:Tibetan Mastiff', 'breed:Pharaoh Hound']),
   ('How breeds were made', ['Dog breeding', 'Selective breeding', 'Breed standard', 'Purebred dog', 'Dog show', 'Royal Kennel Club', 'American Kennel Club', 'Fédération Cynologique Internationale', 'Westminster Kennel Club Dog Show', 'Crufts']),
   ('The genome', ['Dog coat genetics', 'Merle (dog coat)', 'Inbreeding', 'Genetic diversity', 'Brachycephaly', 'Dog crossbreed', 'breed:Dachshund', 'breed:Basset Hound']),
   ('Dogs without breeds', ['Free-ranging dog', 'Pye-dog', 'Landrace', 'Mongrel', 'Carolina Dog', 'Indian pariah dog', 'New Guinea singing dog', 'Street dogs in Moscow'])]),
 ('wild', 'Wild cousins', 'paw', 'The rest of the dog family, from wolves to foxes.', [
   ('Wolves', ['Wolf', 'Eurasian wolf', 'Arctic wolf', 'Mexican wolf', 'Indian wolf', 'Ethiopian wolf', 'Red wolf', 'African wolf']),
   ('Coyotes and jackals', ['Coyote', 'Coywolf', 'Golden jackal', 'Black-backed jackal', 'Side-striped jackal', 'Eastern wolf']),
   ('Foxes', ['Red fox', 'Arctic fox', 'Fennec fox', 'Gray fox', 'Bat-eared fox', 'Corsac fox', 'Island fox', 'Domesticated silver fox']),
   ('Wild dogs of Africa and Asia', ['African wild dog', 'Dhole', 'Nyctereutes', 'Dingo', 'New Guinea singing dog']),
   ('South American canids', ['Maned wolf', 'Bush dog', 'Culpeo', 'Short-eared dog', 'Crab-eating fox', 'Falkland Islands wolf', 'Darwin\'s fox']),
   ('Lost and ancient canids', ['Dire wolf', 'Falkland Islands wolf', 'Japanese wolf', 'Hokkaido wolf', 'Epicyon', 'Hesperocyon', 'Canidae'])]),
 ('work', 'Working dogs', 'briefcase', 'The jobs dogs do, and the breeds made for them.', [
   ('Herding', ['Herding dog', 'Sheepdog trial', 'Cattle drive', 'breed:Border Collie', 'breed:Australian Cattle Dog', 'breed:Pembroke Welsh Corgi', 'breed:Australian Kelpie', 'breed:Puli']),
   ('Guarding livestock', ['Livestock guardian dog', 'breed:Great Pyrenees', 'breed:Anatolian Shepherd Dog', 'breed:Komondor', 'breed:Kuvasz', 'breed:Maremma Sheepdog', 'breed:Tibetan Mastiff', 'breed:Caucasian Shepherd Dog']),
   ('Sled dogs', ['Sled dog', 'Mushing', 'Iditarod Trail Sled Dog Race', 'Yukon Quest', '1925 serum run to Nome', 'breed:Siberian Husky', 'breed:Alaskan Malamute', 'breed:Greenland Dog']),
   ('Hunting and gundogs', ['Hunting dog', 'Gun dog', 'Pointing dog', 'Retriever', 'Scent hound', 'Sighthound', 'Coursing', 'Terrier']),
   ('Noses for hire', ['Detection dog', 'Sense of smell', 'Tracking (dog)', 'breed:Bloodhound', 'breed:Beagle', 'breed:Lagotto Romagnolo']),
   ('Search and rescue', ['Search and rescue dog', 'Barry (dog)', 'Water dog', 'breed:Newfoundland', 'breed:Saint Bernard', 'breed:Portuguese Water Dog']),
   ('Police and military', ['Police dog', 'Dogs in warfare', 'Dickin Medal', 'Sallie Ann Jarrett', 'Apollo (dog)', 'breed:German Shepherd Dog', 'breed:Belgian Malinois', 'breed:Dutch Shepherd']),
   ('Guides and helpers', ['Guide dog', 'Service dog', 'Assistance dog', 'Hearing dog', 'Therapy dog', 'Seizure response dog', 'Mobility assistance dog', 'The Seeing Eye'])]),
 ('body', 'Body and senses', 'eye', 'How a dog is built, and how it senses the world.', [
   ('The nose', ['Sense of smell', 'Nose', 'Vomeronasal organ', 'Dog odor', 'Scent hound']),
   ('Eyes and ears', ['Dog anatomy', 'Color blindness', 'Tapetum lucidum', 'Dog whistle']),
   ('Skeleton and movement', ['Dog anatomy', 'Canine gait', 'Dewclaw', 'Paw', 'breed:Greyhound', 'breed:Whippet']),
   ('Size extremes', ['breed:Chihuahua', 'breed:Yorkshire Terrier', 'breed:Great Dane', 'breed:Irish Wolfhound', 'breed:Mastiff', 'breed:Saint Bernard', 'Milly (dog)']),
   ('Coat and colour', ['Dog coat', 'Dog coat genetics', 'Merle (dog coat)', 'Brindle', 'Hairless dog', 'breed:Komondor', 'breed:Puli']),
   ('Teeth, tongue and voice', ['Canine tooth', 'Bark (sound)', 'Howling', 'Panting', 'breed:Basenji', 'breed:Chow Chow'])]),
 ('mind', 'The mind', 'bulb', 'How dogs think, feel, and read us.', [
   ('Thinking', ['Dog intelligence', 'Chaser (dog)', 'Rico (dog)', 'Object permanence', 'Problem solving']),
   ('Reading people', ['Human–canine bond', 'Pointing', 'Clever Hans', 'Dog communication', 'Oxytocin']),
   ('Feelings', ['Emotion in animals', 'Dog behavior', 'Play (activity)', 'Separation anxiety disorder', 'Tail wagging by dogs']),
   ('Learning', ['Dog training', 'Operant conditioning', 'Classical conditioning', 'Clicker training', 'Ivan Pavlov', 'Socialization']),
   ('Sleep and dreams', ['Sleep in animals', 'Rapid eye movement sleep', 'Dream'])]),
 ('health', 'Health and care', 'heart', 'Keeping dogs well, from puppyhood to old age.', [
   ('Life stages', ['Puppy', 'Canine reproduction', 'Aging in dogs', 'Canine cognitive dysfunction']),
   ('Food', ['Dog food', 'Raw feeding', 'Theobromine poisoning', 'Grape toxicity in dogs', 'Xylitol']),
   ('Common conditions', ['Canine hip dysplasia', 'Elbow dysplasia', 'Canine parvovirus', 'Rabies', 'Dirofilaria immitis', 'Lyme disease', 'Gastric dilatation volvulus']),
   ('Breed and health', ['Brachycephalic obstructive airway syndrome', 'Canine degenerative myelopathy', 'Progressive retinal atrophy', 'Von Willebrand disease', 'Genetic testing', 'Brachycephaly']),
   ('Care', ['Dog grooming', 'Veterinary medicine', 'Vaccination of dogs', 'Microchip implant (animal)', 'Neutering', 'Dog daycare'])]),
 ('sport', 'Training and sport', 'trophy', 'What dogs and people do together for fun and glory.', [
   ('Shows', ['Dog show', 'Westminster Kennel Club Dog Show', 'Crufts', 'World Dog Show', 'Best in Show']),
   ('Dog sports', ['Dog agility', 'Flyball', 'Dock jumping', 'Disc dog', 'Canicross', 'Musical canine freestyle', 'Obedience trial', 'Schutzhund']),
   ('Racing', ['Greyhound racing', 'Lure coursing', 'Sled dog racing', 'Iditarod Trail Sled Dog Race']),
   ('Herding and field trials', ['Sheepdog trial', 'Field trial', 'Hunt test', 'Earthdog trial'])]),
 ('famous', 'Famous dogs', 'star', 'Individual dogs people still talk about.', [
   ('Loyal dogs', ['Hachikō', 'Greyfriars Bobby', 'Old Shep', 'Ruswarp', "Hachi: A Dog's Tale"]),
   ('Heroes', ['Balto', 'Togo (dog)', 'Barry (dog)', 'Sergeant Stubby', 'Chips (dog)', 'Apollo (dog)', 'Trakr']),
   ('Explorers and space', ['Laika', 'Belka and Strelka', 'Soviet space dogs', 'Owney (dog)', 'Bummer and Lazarus', 'Seaman (dog)']),
   ('Royal and presidential', ['Royal corgis', 'Fala (dog)', 'Checkers speech', 'Bo (dog)', 'Millie (dog)', 'Laddie Boy', 'Nipper']),
   ('On screen', ['Rin Tin Tin', 'Pal (dog)', 'Terry (dog)', 'Uggie', 'Moose (dog)']),
   ('Record holders', ['Bluey (long-lived dog)', 'Bobi (dog)', 'Milly (dog)', 'Chaser (dog)'])]),
 ('history', 'Dogs in history', 'columns', 'Ten thousand years of dogs and people.', [
   ('Ancient worlds', ['Tesem', 'Molossian hound', 'Cave canem', 'Argos (dog)', 'Anubis', 'Xolotl']),
   ('Medieval and early modern', ['Turnspit dog', 'Talbot (dog breed)', 'Alaunt', 'Hunting dog']),
   ('At war', ['Dogs in warfare', 'Dickin Medal', 'Sallie Ann Jarrett', 'Sergeant Stubby']),
   ('Exploration', ['Laika', 'Roald Amundsen', 'Lewis and Clark Expedition', 'Seaman (dog)', 'Soviet space dogs']),
   ('Dogs and the law', ['Dog licence', 'Breed-specific legislation', 'Dangerous Dogs Act 1991', 'Leash law', 'Animal welfare'])]),
 ('art', 'Dogs in art', 'palette', 'Dogs painted, carved and sculpted through the ages.', [
   ('Ancient', ['Jennings Dog', 'Cave canem', 'Tesem']),
   ('Renaissance', ['Venus of Urbino', 'Arnolfini Portrait', 'Portrait of Federico II Gonzaga']),
   ('Baroque', ['Las Meninas']),
   ('18th and 19th century', ['George Stubbs', 'Edwin Landseer', 'The Old Shepherd\'s Chief Mourner', 'Dignity and Impudence', 'The Dog (Goya)', 'Rosa Bonheur']),
   ('Modern', ['Dogs Playing Poker', 'Franz Marc', 'Dynamism of a Dog on a Leash', 'Balloon Dog'])]),
 ('stories', 'Stories and words', 'book', 'Dogs in myth, books, film and language.', [
   ('Myth and legend', ['Cerberus', 'Argos (dog)', 'Anubis', 'Fenrir', 'Garmr', 'Black dog (folklore)', 'Xolotl', 'Hellhound']),
   ('Books', ['The Call of the Wild', 'White Fang', 'Lassie Come-Home', 'Old Yeller', 'Where the Red Fern Grows', 'Flush: A Biography', 'Because of Winn-Dixie', 'Shiloh (Naylor novel)']),
   ('Film and TV', ['Lassie', 'Rin Tin Tin', 'Hachi: A Dog\'s Tale', 'Old Yeller (film)', 'Beethoven (film)', 'Turner & Hooch', 'Marley & Me (film)']),
   ('Words and sayings', ['Dog days', 'Hair of the dog', 'Dog whistle (politics)', 'Cynicism (philosophy)']),
   ('The sky', ['Sirius', 'Canis Major', 'Canis Minor', 'Dog days', 'Procyon'])]),
 ('world', 'Dogs around the world', 'globe', 'How dogs live with people in different places.', [
   ('Street dogs', ['Free-ranging dog', 'Street dogs in Moscow', 'Indian pariah dog', 'Pye-dog']),
   ('Dog cultures', ['Dogs in religion', 'Dogs in Mesoamerican folklore and myth', 'Kukur Tihar', 'Dog meat', 'Animals in Islam']),
   ('Dogs in cities', ['Dog park', 'Dog walking', 'Pooper-scooper', 'Leash law']),
   ('Rescue and adoption', ['Animal shelter', 'Animal rescue group', 'No-kill shelter', 'Battersea Dogs & Cats Home', 'Pet adoption'])]),
]
