export type Article = {
  name: string;
  city?: number;
  reflection?: string;
  citations?: number[];
  facts: string[];
  sources: { title: string; url: string; org: string }[];
};
export const reviewDate = "14 Dec 2026";
export const places: Article[] = [
  {
    name: "New York",
    facts: [
      "An immigrant’s sewing machine from Scotland made its way into the Ellis Island collection.",
      "A vest from Macedonia also survives at Ellis Island.",
      "As Ellis Island became a museum, former arrivals were invited to record oral histories.",
      "Families were asked to donate belongings they had carried through the immigration station.",
      "The former station now lets visitors explore migration through the possessions people chose to bring.",
    ],
    sources: [
      {
        title:
          "From Immigration Station to Museum - Ellis Island Part of Statue of Liberty National Monument (U.S. National Park Service)",
        url: "https://www.nps.gov/elis/learn/historyculture/from-immigration-station-to-museum.htm",
        org: "National Park Service",
      },
    ],
    city: 0,
    reflection:
      "In the museum, a sewing machine poses a question that a register of names cannot answer. What kind of work did its owner imagine doing after the crossing?",
  },
  {
    name: "Los Angeles",
    facts: [
      "The Hollywood sign once spelled out “Hollywoodland.”",
      "The hillside lettering went up in 1923.",
      "Griffith Observatory opened in 1935, twelve years after the sign appeared.",
      "The observatory’s teaching guide compares views of Los Angeles from 1896 and 2024.",
      "The city runs the public observatory in Griffith Park with free admission.",
    ],
    sources: [
      {
        title: "Griffith Observatory · Student Guide, Module 5",
        url: "https://griffithobservatory.org/wp-content/uploads/2024/12/Module5_Student_Guide.pdf#page=18",
        org: "Griffith Observatory",
      },
      {
        title: "Griffith Observatory · Request for proposals",
        url: "https://www.laparks.org/sites/default/files/pdf/commissioner/2025/oct02/25-161.pdf#page=65",
        org: "Los Angeles Recreation and Parks",
      },
    ],
    city: 1,
    reflection:
      "Compare the observatory’s old and new photographs. The most revealing changes lie below the famous lettering, where streets and buildings have filled the view.",
    citations: [0, 0, 0, 0, 1],
  },
  {
    name: "Chicago",
    facts: [
      "Land once associated with Fort Dearborn became part of Grant Park.",
      "In 1836 commissioners set aside lakefront land for public use.",
      "Chicago honored that promise of open space when it incorporated in 1837.",
      "Rubble from the Great Chicago Fire helped fill land at Lake Park.",
      "The lakefront park Chicago calls its front yard now spans 313 acres.",
    ],
    sources: [
      {
        title: "Chicago’s Front Yard ReImagined · Grant Park history",
        url: "https://www.chicagoparkdistrict.com/media/29956/download?inline=#page=1",
        org: "Chicago Park District",
      },
      {
        title: "Featured Capital Projects | Chicago Park District",
        url: "https://www.chicagoparkdistrict.com/featured-capital-projects",
        org: "Chicago Park District",
      },
    ],
    city: 2,
    reflection:
      "Look at the strip between Michigan Avenue and the lake. What feels like a natural edge to the city owes much of its shape to generations of decisions about fill and public access.",
    citations: [0, 0, 0, 0, 1],
  },
  {
    name: "Miami",
    facts: [
      "Eustace Edgecombe came to Miami from the Bahamas as a teenager.",
      "At Vizcaya, Edgecombe’s first job was carrying water.",
      "Edgecombe rose to become houseman at the Miami estate.",
      "Edgecombe worked at Vizcaya for 52 years.",
      "When the private estate became a museum, Edgecombe helped open that world to visitors.",
    ],
    sources: [
      {
        title: "Eustace Edgecombe: 52 Years at Vizcaya - Vizcaya",
        url: "https://vizcaya.org/pt/beyond-vizcaya/eustace-edgecombe/",
        org: "Vizcaya Museum and Gardens",
      },
    ],
    city: 3,
    reflection:
      "Consider what Edgecombe knew about a house after half a century of work there. For the people turning rooms into exhibits, his memory reached back into the daily routines of a private home.",
  },
  {
    name: "Las Vegas",
    facts: [
      "Las Vegas signs once retired to a yard run by the Young Electric Sign Company.",
      "About a quarter of the Neon Museum collection comes on loan from that yard.",
      "The city’s rescued signs now form an outdoor gallery called the Neon Boneyard.",
      "Museum guides tell the stories behind signs that once advertised local businesses.",
      "Restoring old neon has brought light back to signs that had gone dark.",
    ],
    sources: [
      {
        title: "About the Neon Museum | The Neon Museum",
        url: "https://neonmuseum.org/about-us/",
        org: "The Neon Museum",
      },
    ],
    city: 4,
    reflection:
      "A sign meant to catch a passing glance now rewards a slow walk. In the yard you can compare the lettering different owners chose to make a business stand out.",
  },
  {
    name: "Toronto",
    facts: [
      "In April 1904, firefighters raced to Toronto by train from Hamilton and Buffalo.",
      "Suburban crews brought equipment into downtown Toronto during the great fire.",
      "Firefighters made a stand just west of Yonge Street.",
      "On Wellington Street, wooden telegraph poles survived amid heaps of rubble.",
      "Toronto’s archive lets visitors compare views of Bay Street before and after the fire.",
    ],
    sources: [
      {
        title: "The Great Fire of 1904",
        url: "https://www.toronto.ca/explore-enjoy/history-art-culture/online-exhibits/web-exhibits/web-exhibits-significant-events/the-great-fire-of-1904/",
        org: "City of Toronto Archives",
      },
    ],
    city: 5,
    reflection:
      "Look closely at the archive’s Wellington Street photographs. The thin poles give a sense of the height of buildings that had vanished by the time the photographer arrived.",
  },
  {
    name: "Vancouver",
    facts: [
      "Work on Stanley Park’s seawall began in 1917.",
      "Master mason James Cunningham oversaw much of the seawall work for 35 years.",
      "The last paving on the Stanley Park loop linked Second and Third Beaches.",
      "The city declared the full waterfront circuit complete in September 1980.",
      "At English Bay, deeper foundations helped residents keep their promenade as tides eroded the shore.",
    ],
    sources: [
      {
        title: "Seawall in Vancouver | City of Vancouver",
        url: "https://vancouver.ca/parks-recreation-culture/seawall.aspx",
        org: "City of Vancouver",
      },
    ],
    city: 6,
    reflection:
      "Walk between the two beaches and you are on the link that made a circuit possible. The wall is also a record of patient maintenance, with some of the most important work hidden below the path.",
  },
  {
    name: "Mexico City",
    facts: [
      "Mexico City rose over the ruins of the Mexica capital.",
      "Older waterways shaped even the Spanish street plan.",
      "Indigenous builders adapted European designs in the colonial city.",
      "Visitors to Xochimilco can still see canals from a landscape organized around water.",
      "Artificial islands at Xochimilco show how people made space for cultivation on a lake.",
    ],
    sources: [
      {
        title: "Historic Centre of Mexico City and Xochimilco - UNESCO World Heritage Centre",
        url: "https://whc.unesco.org/en/list/412",
        org: "UNESCO World Heritage Centre",
      },
    ],
    city: 7,
    reflection:
      "Read the center and Xochimilco together. In one place water left a mark on the alignment of streets. In the other it still outlines the land people use.",
  },
  {
    name: "Bogotá",
    facts: [
      "A single gold object weighing 777.7 grams helped launch Bogotá’s Gold Museum.",
      "Colombia’s central bank bought that founding piece on 22 December 1939.",
      "The museum began as a way to preserve pre-Columbian metalwork.",
      "In 1968 the Gold Museum gained a modern building for its growing collection.",
      "Visitors can explore a collection that grew to include ceramics alongside the gold.",
    ],
    sources: [
      {
        title: "El Museo del Oro",
        url: "https://publicaciones.banrepcultural.org/index.php/boletin_cultural/article/view/975",
        org: "Banco de la República",
      },
      {
        title: "Historia del Museo del Oro",
        url: "https://publicaciones.banrepcultural.org/index.php/bmo/article/view/21057",
        org: "Banco de la República",
      },
    ],
    city: 8,
    reflection:
      "An early museum account describes three floors devoted to the collection. Try following one recurring shape between materials. A vessel made of clay invites a different kind of close looking from a gold one.",
    citations: [0, 0, 1, 1, 1],
  },
  {
    name: "Medellín",
    facts: [
      "Medellín’s Line K carried its first paying passengers on 7 August 2004.",
      "The Metrocable links Santo Domingo with Acevedo by air.",
      "At Acevedo, hillside passengers can transfer to the rest of the metro.",
      "Line K was designed to carry 3,000 people per hour in each direction.",
      "Look for four stations on the cable line above the valley.",
    ],
    sources: [
      {
        title: "Línea K del Metro de Medellín: Metrocable Santo Domingo",
        url: "https://www.metrodemedellin.gov.co/usuarios/sistema-integrado/linea-k",
        org: "Metro de Medellín",
      },
    ],
    city: 9,
    reflection:
      "Consider the trip from the point of view of someone changing lines at Acevedo. The distinctive part of the cable car is the view, but the transfer is what connects the hillside to a much larger city.",
  },
  {
    name: "Lima",
    facts: [
      "A 25-metre pyramid stands in Lima’s Miraflores district.",
      "In 1981 Isabel Flores Espinoza led a team in studying and restoring Huaca Pucllana.",
      "Local and national institutions joined forces to conserve the site.",
      "Northeast of the pyramid, visitors can trace courtyards and plazas.",
      "The site museum credits joint management with helping the monument support itself.",
    ],
    sources: [
      {
        title:
          "Historia y atractivos de Huaca Pucllana fueron difundidos durante seminario en Feria Turismo Perú 2022 - Municipalidad Distrital de MirafloresMunicipalidad Distrital de Miraflores",
        url: "https://www.miraflores.gob.pe/historia-y-atractivos-de-huaca-pucllana-fueron-difundidos-durante-seminario-en-feria-turismo-peru-2022/",
        org: "Municipality of Miraflores",
      },
    ],
    city: 10,
    reflection:
      "The plazas change the scale of the visit. From below, the pyramid dominates. Beside it, the open spaces invite a different question about where people gathered.",
  },
  {
    name: "São Paulo",
    facts: [
      "In 1947 Assis Chateaubriand founded São Paulo’s modern art museum.",
      "Pietro Maria Bardi became its director.",
      "Lina Bo Bardi designed both the museum architecture and the way people encountered the art.",
      "The museum moved to Avenida Paulista in 1968.",
      "Look up from the avenue to see how glass makes a massive concrete building seem to float.",
    ],
    sources: [
      {
        title: "About MASP",
        url: "https://www.masp.org.br/en/about",
        org: "MASP",
      },
    ],
    city: 11,
    reflection:
      "Look at the rough surfaces and transparent walls together. Bo Bardi had to decide both what the avenue would see of the museum and what a visitor would see once inside.",
  },
  {
    name: "Rio de Janeiro",
    facts: [
      "In 1811 construction began on Rio’s Valongo Wharf, where enslaved Africans were forced ashore.",
      "The wharf lay in what is now Jornal do Comércio Square.",
      "Archaeologists preserved the original stones without reconstructing the landing.",
      "Rediscovery gave communities a place to commemorate those forced through the port.",
      "The Washing of the Wharf brings religious observance to the archaeological site.",
    ],
    sources: [
      {
        title: "Valongo Wharf Archaeological Site - UNESCO World Heritage Centre",
        url: "https://whc.unesco.org/en/list/1548/",
        org: "UNESCO World Heritage Centre",
      },
    ],
    city: 12,
    reflection:
      "At the square the stones have two roles. They are physical evidence of forced migration and a place where people can gather to remember those who arrived here.",
  },
  {
    name: "Buenos Aires",
    facts: [
      "The first Teatro Colón opened in Buenos Aires in 1857.",
      "Audiences lost the first Colón when it closed in 1888 to make way for a new hall.",
      "The new theatre opened in May 1908, twenty years after the old one closed.",
      "Buenos Aires audiences heard Maria Callas at the Colón.",
      "The theatre’s roll of visiting tenors stretches from Enrico Caruso to Luciano Pavarotti.",
    ],
    sources: [
      {
        title: "El Teatro",
        url: "https://teatrocolon.org.ar/el-teatro/",
        org: "Teatro Colón",
      },
    ],
    city: 13,
    reflection:
      "The two opening dates belong to different buildings. That distinction explains how the institution could celebrate a history stretching further back than the hall audiences enter today.",
  },
  {
    name: "London",
    facts: [
      "In 1886 London began eight years of work on Tower Bridge.",
      "Five major contractors shared the project.",
      "Building the river crossing took 432 workers a day.",
      "Stonecutters shaped the granite visitors see on the bridge.",
      "The lifting sections, called bascules, let road traffic and river traffic share the crossing.",
    ],
    sources: [
      {
        title: "How was Tower Bridge built? - Tower Bridge",
        url: "https://www.towerbridge.org.uk/stories/how-was-tower-bridge-built",
        org: "Tower Bridge",
      },
    ],
    city: 14,
    reflection:
      "Study the join in the roadway. The challenge facing the workers was to make a crossing solid enough to carry people and capable of opening a passage for ships.",
  },
  {
    name: "Paris",
    facts: [
      "Paris planned a 300-metre tower for the 1889 World’s Fair.",
      "The Eiffel Tower design called for 18,038 metal parts.",
      "The workshop needed 5,300 drawings for the tower.",
      "In 1889 journalist Émile Goudeau watched workers hammering high above Paris.",
      "Goudeau compared the flying sparks to lightning, giving readers a glimpse of the work behind the skyline.",
    ],
    sources: [
      {
        title: "Eiffel Tower history, architecture, design & construction",
        url: "https://www.toureiffel.paris/en/the-monument/history",
        org: "Eiffel Tower",
      },
    ],
    city: 15,
    reflection:
      "From a distance the tower looks like a single outline. Up close, try to follow just one diagonal member to its neighbors and imagine the drawings needed to make the pieces meet.",
  },
  {
    name: "Amsterdam",
    facts: [
      "Seventeenth-century Amsterdam expanded in arcs around its old port.",
      "Engineers laid out canals west and south of the old town.",
      "The city shifted its fortified boundary to make room for expansion.",
      "Water management made new urban districts possible for a growing port.",
      "The canal ring visitors see today influenced city planning abroad into the nineteenth century.",
    ],
    sources: [
      {
        title:
          "Seventeenth-Century Canal Ring Area of Amsterdam inside the Singelgracht - UNESCO World Heritage Centre",
        url: "https://whc.unesco.org/en/list/1349/",
        org: "UNESCO World Heritage Centre",
      },
    ],
    city: 16,
    reflection:
      "A bridge offers two views of the plan. Look down a canal for the long sweep around the old town, then across it to see how narrow the individual blocks can be.",
  },
  {
    name: "Berlin",
    facts: [
      "On Bernauer Strasse the Cold War divided neighbors in Wedding and Mitte.",
      "The border ran along residential buildings, placing homes on the front line of division.",
      "Bernd Lünser died after jumping from the roof at number 44.",
      "The Berlin Wall Memorial preserves the street’s history at the site itself.",
      "The memorial’s digital tour lets visitors follow individual stories along the former border.",
    ],
    sources: [
      {
        title: "Bernauer Strasse | Berlin Wall Foundation",
        url: "https://www.stiftung-berliner-mauer.de/en/berlin-wall-memorial/historical-site/bernauer-strasse",
        org: "Berlin Wall Foundation",
      },
    ],
    city: 17,
    reflection:
      "At the memorial, follow the tour by street address. It brings a boundary usually drawn across a map down to the scale of one roof and one family’s windows.",
  },
  {
    name: "Madrid",
    facts: [
      "Juan de Villanueva designed the Prado building for a natural history collection.",
      "The building’s neoclassical design dates to the late eighteenth century.",
      "In 1819 the doors opened to a royal painting museum instead.",
      "The early museum was called the Museo Real de Pinturas.",
      "The galleries still serve as a place of study for artists, students and writers.",
    ],
    sources: [
      {
        title: "A Museum of Its Time",
        url: "https://servicios.museodelprado.es/doclinks/pdf/visita/plano/m/2025/plano_ing.pdf?v=20250314#page=7",
        org: "Museo Nacional del Prado",
      },
    ],
    city: 18,
    reflection:
      "Look at the building before the pictures. Villanueva had already imagined people moving through galleries of specimens long before the royal paintings arrived.",
  },
  {
    name: "Rome",
    facts: [
      "The Colosseum’s other name is the Flavian Amphitheatre.",
      "Rome’s amphitheatre grew to a scale unmatched by any other in the world.",
      "Complex machinery once transformed the stage for Roman audiences.",
      "The building included facilities for spectators as well as space for performances.",
      "A structure once celebrating imperial power is now an archaeological site open to the public.",
    ],
    sources: [
      {
        title: "The Colosseum - Parco archeologico del Colosseo",
        url: "https://colosseo.it/en/area/the-colosseum/",
        org: "Parco archeologico del Colosseo",
      },
    ],
    city: 19,
    reflection:
      "The size of the arena is striking, but the history of its audience is just as interesting. Try to imagine the movement of a crowd through the building while a performance changed below.",
  },
  {
    name: "Istanbul",
    facts: [
      "Theodosius’s walls enclosed Istanbul’s historic peninsula in the fifth century.",
      "Constantine’s Hippodrome recalls public spectacle in the imperial capital.",
      "Hagia Sophia’s history stretches back to the sixth century.",
      "The Süleymaniye Mosque marks a sixteenth-century chapter in the city’s life.",
      "Residents of successive Roman and Ottoman capitals shared the same narrow peninsula on the Bosphorus.",
    ],
    sources: [
      {
        title: "Historic Areas of Istanbul - UNESCO World Heritage Centre",
        url: "https://whc.unesco.org/en/list/356/",
        org: "UNESCO World Heritage Centre",
      },
    ],
    city: 20,
    reflection:
      "Use the three monuments as a walking timeline. The interval between Hagia Sophia and the Süleymaniye Mosque alone spans roughly a thousand years.",
  },
  {
    name: "Moscow",
    facts: [
      "The Kremlin took shape over four centuries, from the fourteenth through the seventeenth.",
      "Russian and foreign architects worked on Moscow’s fortified center.",
      "The Grand Prince made his home in the Kremlin.",
      "Worship and political life shared space inside the Kremlin.",
      "Across Red Square, visitors can see the brightly domed St Basil’s Cathedral.",
    ],
    sources: [
      {
        title: "Kremlin and Red Square, Moscow - UNESCO World Heritage Centre",
        url: "https://whc.unesco.org/en/list/545/",
        org: "UNESCO World Heritage Centre",
      },
    ],
    city: 21,
    reflection:
      "From the square, look at the contrast between the enclosure and the cathedral. A royal residence, a center of worship and a public gathering place occupy a remarkably small area.",
  },
  {
    name: "Tokyo",
    facts: [
      "The red brick of Tokyo Station’s restored Marunouchi building stands out against glass towers.",
      "The station connects the old city center of Edo with rail destinations across Japan.",
      "The Marunouchi exits take passengers west toward the Imperial Palace.",
      "The Yaesu side opens east toward the shopping streets of Nihonbashi.",
      "Nearby shopping floors recall an earlier building by recreating its exterior.",
    ],
    sources: [
      {
        title:
          "Tokyo Station & Marunouchi area travel guide | The Official Tokyo Travel Guide, GO TOKYO",
        url: "https://www.gotokyo.org/en/destinations/central-tokyo/tokyo-station-and-marunouchi/index.html",
        org: "GO TOKYO",
      },
    ],
    city: 22,
    reflection:
      "The choice of station exit doubles as a lesson in geography. The palace and the commercial districts are two quite different introductions to the same part of Tokyo.",
  },
  {
    name: "Seoul",
    facts: [
      "King Yeongjo oversaw a major overhaul of the stream now known as Cheonggyecheon.",
      "Water from the mountains around Seoul runs east toward Salgoji Bridge.",
      "Seoul restored 5.84 kilometres of the stream.",
      "The restoration gave residents a network of waterside trails.",
      "More than ten thousand lights were part of Seoul’s stream project.",
    ],
    sources: [
      {
        title: "1.Cheonggyecheon - Seoul Metropolitan Government",
        url: "https://english.seoul.go.kr/service/amusement/stream/1-cheonggyecheon/",
        org: "Seoul Metropolitan Government",
      },
    ],
    city: 23,
    reflection:
      "The city measures the project in kilometres of channel and kilometres of trails. One describes the watercourse. The other describes the space people gained to walk beside it.",
  },
  {
    name: "Hong Kong",
    facts: [
      "In 1880 a cook named Dorabjee Naorojee Mithaiwala turned to running ferries.",
      "An 1888 report describes a crossing from Pedders Wharf to Tsim Sha Tsui.",
      "Early passengers could spend an hour crossing the harbor.",
      "The newspaper reported that ferries ran at all hours.",
      "The clock tower at Central pier recalls an earlier waterfront building.",
    ],
    sources: [
      {
        title: "Company Information",
        url: "https://www.starferry.com.hk/en/theCompany",
        org: "Star Ferry",
      },
    ],
    city: 24,
    reflection:
      "Compare the reconstructed pier with the travel times recorded in 1888. Buildings recall the earlier harbor, while the newspaper brings back the experience of waiting and crossing.",
  },
  {
    name: "Bangkok",
    facts: [
      "At Wat Pho, scholars turned stone into a public library.",
      "The Bangkok temple holds 1,431 inscribed stones.",
      "The inscriptions were made between 1831 and 1841.",
      "King Rama III wanted people to be able to see the knowledge scholars preserved.",
      "The Thai texts at Wat Pho cover everyday learning as well as religion.",
    ],
    sources: [
      {
        title: "Epigraphic Archives of Wat Pho - Memory of the World",
        url: "https://www.unesco.org/en/memory-world/epigraphic-archives-wat-pho",
        org: "UNESCO Memory of the World",
      },
    ],
    city: 25,
    reflection:
      "The inscriptions turn the temple itself into part of the lesson. Knowledge that might otherwise have stayed with a small circle of scholars was set where many people could read it.",
  },
  {
    name: "Singapore",
    facts: [
      "A sandstone slab once stood at the mouth of the Singapore River.",
      "About fifty lines of ancient writing covered the Singapore Stone.",
      "In 1843 a settlement engineer ordered the stone destroyed.",
      "The loss made room for Fort Fullerton and its living quarters.",
      "Visitors to the National Museum can see a fragment that survived the destruction.",
    ],
    sources: [
      {
        title: "Bukit Larangan: Early Singapore in Maps, Texts, and Artifacts | National Library Board",
        url: "https://curiocity.nlb.gov.sg/digital-stories/fort-canning-hill/bukit-larangan/",
        org: "National Library Board Singapore",
      },
    ],
    city: 26,
    reflection:
      "The surviving piece tells two stories at once. Its writing belongs to an earlier Singapore, while its broken edges recall a very different idea of what the riverfront was for.",
  },
  {
    name: "Manila",
    facts: [
      "Rajah Soliman’s settlement at Maynila had a defense of logs and earth.",
      "In 1571 the Spanish built Fort Santiago on the earlier site.",
      "Britain held the fort from 1762 to 1764.",
      "Under Japanese occupation the fort became a military headquarters again.",
      "A wooden relief on the main gate preserves the Spanish image of Saint James.",
    ],
    sources: [
      {
        title: "Welcome to Fort Santiago! | Intramuros Administration",
        url: "https://intramuros.gov.ph/fs/",
        org: "Intramuros Administration",
      },
    ],
    city: 27,
    reflection:
      "Pause at the relief before entering. The image belongs to one period in a place that already had a local history when Spanish rule began.",
  },
  {
    name: "Mumbai",
    facts: [
      "Mumbai’s Oval Maidan puts two eras of architecture across a field from each other.",
      "As world trade grew, nineteenth-century Bombay built new public institutions.",
      "Victorian Gothic buildings line the east side of the Oval.",
      "The Backbay reclamation created room for a second wave of expansion.",
      "Look west across the field for the Art Deco side of twentieth-century Mumbai.",
    ],
    sources: [
      {
        title: "Victorian Gothic and Art Deco Ensembles of Mumbai - UNESCO World Heritage Centre",
        url: "https://whc.unesco.org/en/list/1480",
        org: "UNESCO World Heritage Centre",
      },
    ],
    city: 28,
    reflection:
      "Stand on the open ground and turn from east to west. The field gives both generations of buildings a shared foreground, making a change in architectural taste unusually easy to see.",
  },
  {
    name: "Shanghai",
    facts: [
      "The Bund grew along the Huangpu River in Shanghai’s Huangpu district.",
      "The city counts 52 surviving buildings in the Bund’s neoclassical ensemble.",
      "The waterfront helped make Shanghai a center for art publishing.",
      "The Bund played a part in the development of local film production.",
      "Photography exhibitions and commercial advertising shared the waterfront’s creative life.",
    ],
    sources: [
      {
        title: "The Bund-The Official Shanghai China Travel Website",
        url: "https://www.meet-in-shanghai.net/en/huangpu-district/the-bund-648313/",
        org: "Shanghai Municipal Tourism",
      },
    ],
    city: 29,
    reflection:
      "As you follow the facades, consider who shaped the way the city appeared in print and on screen. The waterfront was both a subject for pictures and a place where pictures were made.",
  },
  {
    name: "Dubai",
    facts: [
      "Al Fahidi preserves a glimpse of Dubai in the mid-nineteenth century.",
      "Look above the winding lanes for traditional wind towers.",
      "Builders used palm wood and teak alongside sandstone in the towers.",
      "The district preserves traces of life before the seven emirates united.",
      "Today local artists and visitors share the old neighborhood’s galleries and cultural events.",
    ],
    sources: [
      {
        title: "Al Fahidi Historical Neighbourhood",
        url: "https://www.visitdubai.com/en/places-to-visit/dubai-old-town/al-fahidi-historical-neighbourhood",
        org: "Visit Dubai",
      },
    ],
    city: 30,
    reflection:
      "Follow a lane from the towers to the galleries. The materials above the street preserve one history of craft, while the exhibitions below show what people are making now.",
  },
  {
    name: "Cairo",
    facts: [
      "Cairo’s Hanging Church housed the Coptic patriarchate from 1047 to 1320.",
      "In 1320 the seat of the Coptic community shifted to Harat Zuweila.",
      "The patriarchate moved again in 1660 to Harat al-Roum.",
      "Saint Mark’s in Azbakiya became the seat in 1799.",
      "Cairo’s Jewish community also moved its rabbinic headquarters from Fustat to the Fatimid city.",
    ],
    sources: [
      {
        title: "Historic Cairo - UNESCO World Heritage Centre",
        url: "https://whc.unesco.org/en/list/89/",
        org: "UNESCO World Heritage Centre",
      },
    ],
    city: 31,
    reflection:
      "Follow the sequence of churches across a map. Moving the patriarchate repeatedly shifted the center of institutional life while earlier places of worship remained part of the city.",
  },
  {
    name: "Johannesburg",
    facts: [
      "The Old Fort prison complex now houses a museum at Constitution Hill.",
      "The museum asks how colonial law criminalized Black residents.",
      "Exhibits trace the experience of imprisonment under apartheid.",
      "The former prison gives visitors a place to confront the conditions detainees endured.",
      "The museum connects the prison’s history to South Africa’s transition to democracy.",
    ],
    sources: [
      {
        title: "Explore – Constitution Hill",
        url: "https://www.constitutionhill.org.za/explore/",
        org: "Constitution Hill",
      },
    ],
    city: 32,
    reflection:
      "Entering a former prison as a museum visitor raises a question about public memory. Whose account of confinement gets to define a place once controlled by the people who ran it?",
  },
  {
    name: "Lagos",
    facts: [
      "Lagos built Freedom Park from the ruins of Broad Street Prison.",
      "Herbert Macaulay was once detained on the grounds of today’s park.",
      "The prison also held labor leader Michael Imoudu.",
      "A preservation campaign turned the former prison into a national memorial.",
      "Downtown residents now gather for art and recreation on the grounds of a colonial jail.",
    ],
    sources: [
      {
        title: "About Freedom Park Lagos · Freedom Park Lagos",
        url: "https://freedomparklagos.com/about.php",
        org: "Freedom Park Lagos",
      },
    ],
    city: 33,
    reflection:
      "In the park, the names of detainees and the sound of a public gathering tell different parts of the same story. Preserving the site made room for both.",
  },
  {
    name: "Nairobi",
    facts: [
      "In 1910 Nairobi naturalists needed somewhere to keep their specimens.",
      "In 1929 the colonial government reserved land on Museum Hill.",
      "The Coryndon Museum opened there in September 1930.",
      "The original name honored a former governor of Kenya.",
      "In June 2008 the doors reopened to the public as Nairobi National Museum.",
    ],
    sources: [
      {
        title: "Nairobi National Museum – National Museums of Kenya",
        url: "https://museums.or.ke/nairobi%20national%20museum/",
        org: "National Museums of Kenya",
      },
    ],
    city: 34,
    reflection:
      "A request for storage grew into a public institution. Museum Hill preserves the memory of the collection’s move as well as a very different era of government.",
  },
  {
    name: "Casablanca",
    facts: [
      "Twentieth-century Casablanca became a testing ground for urban planning.",
      "Moroccan and European design traditions met in the expanding city.",
      "American influences also reached Casablanca’s architects.",
      "The city retains a remarkable concentration of Art Deco buildings.",
      "Alongside ornamented facades, visitors can find buildings designed around everyday function.",
    ],
    sources: [
      {
        title:
          "Casablanca, Ville du XXème siècle, carrefour d’influences - UNESCO World Heritage Centre",
        url: "https://whc.unesco.org/en/tentativelists/5848",
        org: "UNESCO World Heritage Centre",
      },
    ],
    city: 35,
    reflection:
      "Look along a street for the transition from decorative detail to plain geometric surfaces. The city’s architectural experiments are often easiest to read side by side.",
  },
  {
    name: "Sydney",
    facts: [
      "An international competition in 1956 set the course for Sydney Opera House.",
      "Danish architect Jørn Utzon won the competition for Bennelong Point.",
      "Construction began in 1959 with an expected timeline of four years.",
      "Sydney’s new performance venue finally opened in October 1973.",
      "In 2007 the harbor landmark joined the World Heritage List.",
    ],
    sources: [
      {
        title: "Sydney Opera House | City of Sydney Archives",
        url: "https://archives.cityofsydney.nsw.gov.au/nodes/view/1724389",
        org: "City of Sydney Archives",
      },
    ],
    city: 36,
    reflection:
      "The opening came fourteen years after work began. The city archive’s views from the water show why the building became such a distinctive part of the harbor.",
  },
  {
    name: "Melbourne",
    facts: [
      "The 1880 international exhibition brought a new Great Hall to Melbourne.",
      "Carlton Gardens became the setting for the exhibition building.",
      "The hall was purpose-built to bring exhibits together under one roof.",
      "Melbourne’s exhibition hall survived to become a heritage landmark in its original gardens.",
      "In 2004 it became the first Australian building to receive World Heritage listing.",
    ],
    sources: [
      {
        title: "Royal Exhibition Building - What's On Melbourne",
        url: "https://whatson.melbourne.vic.gov.au/things-to-do/royal-exhibition-building",
        org: "City of Melbourne",
      },
    ],
    city: 37,
    reflection:
      "Approach through the gardens. The setting gives a sense of the scale of a gathering for which Melbourne once built an entire hall.",
  },
  {
    name: "Auckland",
    facts: [
      "Auckland’s museum dates to October 1852.",
      "Auckland War Memorial Museum opened in 1929.",
      "An extension in 1966 commemorated later wars.",
      "A 1996 law created a trust board to govern the museum.",
      "Today the museum institute shares research with residents through lectures and field trips.",
    ],
    sources: [
      {
        title: "History of the Auckland Museum Institute",
        url: "https://www.aucklandmuseum.com/get-involved/membership/about-the-institute/auckland-museum-institute-history",
        org: "Auckland Museum",
      },
    ],
    city: 38,
    reflection:
      "The dates on the museum’s timeline separate three purposes that now share a name. Collecting, public education and remembrance each have a history of their own here.",
  },
  {
    name: "Perth",
    facts: [
      "The Perth Mint opened its doors in 1899.",
      "Visitors can watch molten gold being poured inside the historic mint.",
      "The mint displays a gold coin weighing a tonne.",
      "The building on Hay Street now houses a public exhibition on gold.",
      "The mint began as a Western Australian branch of Britain’s Royal Mint.",
    ],
    sources: [
      {
        title: "The Perth Mint | Visit Perth",
        url: "https://www.visitperth.com/venues/the-perth-mint/",
        org: "City of Perth",
      },
      {
        title: "Gold Corp Annual Report 2015 Final",
        url: "https://www.perthmint.com/globalassets/assets/documents/annual-reports/the-perth-mint-annual-report-2014-15.pdf#page=5",
        org: "The Perth Mint",
      },
    ],
    city: 39,
    reflection:
      "Watch a pour before looking at the finished coin. The two displays let visitors compare a moment in the work of a mint with the immense scale of a single finished object.",
    citations: [0, 0, 0, 0, 1],
  },
];
export const substances: Article[] = [
  {
    name: "Cocaine",
    facts: [
      "What could a family learn from a medicine bottle in 1906? Under the new US Food and Drugs Act, manufacturers had to declare the amount of cocaine in medicines that contained it. That placed a question about ingredients directly in the hands of buyers. Heroin appeared on the same list.",
    ],
    sources: [
      {
        title: "Part I: The 1906 Food and Drugs Act and Its Enforcement | FDA",
        url: "https://www.fda.gov/about-fda/changes-science-law-and-regulatory-authorities/part-i-1906-food-and-drugs-act-and-its-enforcement",
        org: "US Food and Drug Administration",
      },
    ],
  },
  {
    name: "Crack cocaine",
    facts: [
      "In 2010 the Fair Sentencing Act ended the federal mandatory minimum for simple possession of crack cocaine. The change narrowed a disparity in how federal law treated different forms of cocaine. Five years later the Sentencing Commission returned to court records to assess the consequences for people sentenced under those laws.",
    ],
    sources: [
      {
        title:
          "2015 Report to the Congress: Impact of the Fair Sentencing Act of 2010 | United States Sentencing Commission",
        url: "https://www.ussc.gov/research/congressional-reports/2015-report-congress-impact-fair-sentencing-act-2010",
        org: "US Sentencing Commission",
      },
    ],
  },
  {
    name: "Methamphetamine",
    facts: [
      "Researchers looking back at Japan’s postwar experience identify several distinct waves of methamphetamine use. They date the first to 1951–57 and the start of another to 1970. The gap matters. A single story of continuous growth would miss how different the experience was for successive generations.",
    ],
    sources: [
      {
        title: "Current status of substance abuse and HIV infection in Japan",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4179209/",
        org: "US National Library of Medicine",
      },
    ],
  },
  {
    name: "Amphetamine",
    facts: [
      "Gordon Alles transferred his amphetamine patent rights to a pharmaceutical company in 1934. Within three years the American Medical Association had allowed advertising for Benzedrine sulfate. A history of the first US amphetamine epidemic traces how promotion to doctors helped shape what patients came to expect from a prescription.",
    ],
    sources: [
      {
        title:
          "America’s First Amphetamine Epidemic 1929–1971: A Quantitative and Qualitative Retrospective With Implications for the Present",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2377281/",
        org: "US National Library of Medicine",
      },
    ],
  },
  {
    name: "Heroin",
    facts: [
      "In the 1890s Bayer began promoting heroin as a supposedly safe substitute for morphine. That marketing claim proved dangerously wrong. In 1906 US lawmakers required manufacturers to disclose how much heroin a medicine contained, a change that gave purchasers information the brand name could obscure.",
    ],
    sources: [
      {
        title: "Heroin history",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5798987/",
        org: "Canadian Medical Association Journal",
      },
      {
        title: "Part I: The 1906 Food and Drugs Act and Its Enforcement | FDA",
        url: "https://www.fda.gov/about-fda/changes-science-law-and-regulatory-authorities/part-i-1906-food-and-drugs-act-and-its-enforcement",
        org: "US Food and Drug Administration",
      },
    ],
  },
  {
    name: "Fentanyl",
    facts: [
      "The story of fentanyl begins in pharmaceutical research by Paul Janssen’s team. European clinicians began using it in the 1960s. In 1968 a US product called Sublimaze entered anesthesia practice. That hospital history explains why later debates over control had to distinguish medical products from other substances appearing under related names.",
    ],
    sources: [
      {
        title: "Fentanyl‐related substance scheduling as an effective drug control strategy",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8360110/",
        org: "US National Library of Medicine",
      },
    ],
  },
  {
    name: "Oxycodone",
    facts: [
      "OxyContin, a brand of oxycodone, became the subject of a federal misbranding case. In 2007 a Purdue affiliate pleaded guilty. When the Justice Department later examined the role of outside consultants, the public record grew to include the way the company responded to falling sales after a 2010 reformulation.",
    ],
    sources: [
      {
        title:
          "District of Massachusetts | Justice Department Announces Resolution of Criminal and Civil Investigations into McKinsey & Company’s Work with Purdue Pharma L.P.; Former McKinsey Senior Partner Charged with Obstruction of Justice | United States Department of Justice",
        url: "https://www.justice.gov/usao-ma/pr/justice-department-announces-resolution-criminal-and-civil-investigations-mckinsey",
        org: "US Department of Justice",
      },
    ],
  },
  {
    name: "Nitazenes",
    facts: [
      "The name nitazenes covers a family of compounds. One example reviewed by the WHO, etonitazepine, dates to research on pain medicines in the late 1950s. Its developers never submitted it for approval. Decades later it came before an international committee through investigations of deaths, a very different route into public attention.",
    ],
    sources: [
      {
        title: "Etonitazepipne · 47th ECDD critical review",
        url: "https://cdn.who.int/media/docs/default-source/controlled-substances/47th-ecdd/etonitazepipne-47th-ecdd-critical-review-public-version.pdf#page=5",
        org: "World Health Organization",
      },
    ],
  },
  {
    name: "LSD",
    facts: [
      "In April 1943 Albert Hofmann recognized an unexpected effect of LSD. His account turned a laboratory observation into a subject of wider research. The date marks the recognition of its effects, a distinction often lost in retellings of the discovery.",
    ],
    sources: [
      {
        title: "Hallucinogenic effects of LSD discovered | April 16, 1943 | HISTORY",
        url: "https://www.history.com/this-day-in-history/april-16/hallucinogenic-effects-of-lsd-discovered",
        org: "HISTORY",
      },
    ],
  },
  {
    name: "Psilocybin",
    facts: [
      "In 1955 the Mazatec healer María Sabina led a ceremony attended by R. Gordon Wasson in Oaxaca. His account reached readers of Life in 1957. That magazine story was an introduction for outsiders. The communities whose knowledge drew their attention already had a long ceremonial history with these mushrooms.",
    ],
    sources: [
      {
        title:
          "Psilocybin, From Ancestral Use to Therapeutic Potential: A Multidimensional Review of Its Pharmacological Basis and Current Perspectives",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13542626/",
        org: "US National Library of Medicine",
      },
    ],
  },
  {
    name: "DMT",
    facts: [
      "Religious traditions involving plants that contain DMT predate the laboratory name for the compound. In the 1960s researchers began asking whether animal tissues could produce it. That question led to a separate line of research into the body’s own chemistry, far removed from the cultural meanings of the original ceremonies.",
    ],
    sources: [
      {
        title:
          "N, N-Dimethyltryptamine (DMT), an Endogenous Hallucinogen: Past, Present, and Future Research to Determine Its Role and Function",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6088236/",
        org: "US National Library of Medicine",
      },
    ],
  },
  {
    name: "MDMA",
    facts: [
      "MDMA appears in Merck patent applications from 1912. More than a century later, in 2017, US regulators gave a therapy being studied with MDMA a breakthrough designation. The two milestones concern very different questions, one about an invention and the other about the review of clinical research.",
    ],
    sources: [
      {
        title: "3,4-Methylenedioxymethamphetamine (MDMA)-Assisted Therapy in Hawaii: A Brief Review",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9337778/",
        org: "US National Library of Medicine",
      },
    ],
  },
  {
    name: "MDA",
    facts: [
      "German researchers first described MDA in 1910. A historical account dates the start of research into its pharmacological properties to 1939. That nearly thirty-year gap is easy to miss when the story is told alongside the closely named MDMA, which has its own patent and research history.",
    ],
    sources: [
      {
        title: "MDA",
        url: "https://www.tandfonline.com/doi/pdf/10.3109/15563657408988006#page=2",
        org: "Clinical Toxicology",
      },
    ],
  },
  {
    name: "Ketamine",
    facts: [
      "Ketamine entered US medical practice as an anesthetic in 1970. Decades later its history also appears in population surveys. A review records a rise in reported use in the Crime Survey for England and Wales in 2018. The approval record and household surveys describe different populations.",
    ],
    sources: [
      {
        title: "Ketalar · Prescribing information",
        url: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/016812s057lbl.pdf#page=1",
        org: "US Food and Drug Administration",
      },
      {
        title: "Ketamine – An Imperfect Wonder Drug?",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11578541/",
        org: "US National Library of Medicine",
      },
    ],
  },
  {
    name: "PCP",
    facts: [
      "Phencyclidine emerged from pharmaceutical research in 1956. Surgical trials followed in 1957 and 1958. Clinicians ultimately abandoned the idea of using PCP for routine human anesthesia. Its early trial history survives in accounts of the search for alternatives that led to ketamine.",
    ],
    sources: [
      {
        title:
          "Rapid‐acting antidepressant ketamine, its metabolites and other candidates: A historical overview and future perspective",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6851782/",
        org: "US National Library of Medicine",
      },
    ],
  },
  {
    name: "Alprazolam",
    facts: [
      "The US approval record for alprazolam begins in 1981. Under the brand name Xanax it became part of a wider debate over medicines for anxiety. A history of these medicines describes how British licensing and availability through the National Health Service followed different paths.",
    ],
    sources: [
      {
        title: "Xanax · Prescribing information",
        url: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2023/018276s059lbl.pdf#page=1",
        org: "US Food and Drug Administration",
      },
      {
        title: "Medicines for Anxiety: A Hundred Years of Tranquillity and More to Come?",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12921836/",
        org: "US National Library of Medicine",
      },
    ],
  },
  {
    name: "GHB",
    facts: [
      "The history of GHB includes a chapter in sleep medicine. In 2002 the US approved Xyrem, a prescription product containing sodium oxybate. Later clinical histories trace how pharmaceutical preparations changed the options studied for people with narcolepsy.",
    ],
    sources: [
      {
        title: "Xyrem · Approval package",
        url: "https://www.accessdata.fda.gov/drugsatfda_docs/nda/2012/021196Orig1s013.pdf#page=8",
        org: "US Food and Drug Administration",
      },
      {
        title:
          "Therapeutic Use of γ-Hydroxybutyrate: History and Clinical Utility of Oxybates and Considerations of Once- and Twice-Nightly Dosing in Narcolepsy",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11950157/",
        org: "US National Library of Medicine",
      },
    ],
  },
  {
    name: "Barbiturates",
    facts: [
      "One account links the name Veronal to the Italian city of Verona, where physician Josef von Mering learned of an early finding. Barbiturates became widely used sleep medicines. Within a year of the first product reaching the market, medical writers were already reporting dependence.",
    ],
    sources: [
      {
        title: "The history of barbiturates a century after their clinical introduction",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2424120/",
        org: "US National Library of Medicine",
      },
    ],
  },
  {
    name: "Cannabis",
    facts: [
      "On 17 October 2018 Canada introduced a new national framework for regulating cannabis access. Parliament built a review into the law. In March 2024 both houses received the expert panel’s findings, giving the public a way to compare the original aims with experience under the Act.",
    ],
    sources: [
      {
        title: "Cannabis Act legislative review - Canada.ca",
        url: "https://www.canada.ca/en/health-canada/services/drugs-medication/cannabis/laws-regulations/cannabis-act-legislative-review.html",
        org: "Health Canada",
      },
    ],
  },
  {
    name: "Hashish",
    facts: [
      "A Paris publication of 1843 discussed Louis Aubert-Roche’s claims about hashish during plague outbreaks in Egypt. The physician Jacques-Joseph Moreau later cited that work. These writings document how reports traveled between countries and shaped nineteenth-century medical debate. The historical claim supplies no evidence of a cure.",
    ],
    sources: [
      {
        title: "History of cannabis and the endocannabinoid system",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7605027/",
        org: "US National Library of Medicine",
      },
    ],
  },
  {
    name: "Synthetic cannabinoids",
    facts: [
      "For years products advertised as herbal mixtures circulated under names such as Spice. In 2008 laboratories in Austria and Germany identified a synthetic cannabinoid in one of them. The finding exposed a gap between what buyers could read on packaging and what investigators could establish by testing.",
    ],
    sources: [
      {
        title: "Synthetic cannabinoids in Europe | The European Union Drugs Agency (EUDA)",
        url: "https://www.euda.europa.eu/topics/pods/synthetic-cannabinoids_en",
        org: "European Union Drugs Agency",
      },
    ],
  },
  {
    name: "Synthetic cathinones",
    facts: [
      "European monitoring agencies began recording new synthetic cathinones in the mid-2000s. By 2010 mephedrone and methylone stood out in their reports. The changing names in these records show why public agencies began tracking a family of substances alongside individual compounds.",
    ],
    sources: [
      {
        title: "Synthetic cathinones drug profile | The European Union Drugs Agency (EUDA)",
        url: "https://www.euda.europa.eu/publications/drug-profiles/synthetic-cathinones_da",
        org: "European Union Drugs Agency",
      },
    ],
  },
  {
    name: "Xylazine",
    facts: [
      "The US approved xylazine for veterinary use in 1972. Half a century later, reports of its presence in the illicit drug supply brought a new public health concern. The FDA described its response in a public notice that also explained the continuing need for veterinary medicines.",
    ],
    sources: [
      {
        title: "What We’re Doing to Stop Illicit Xylazine from Getting into the U.S. | FDA",
        url: "https://www.fda.gov/animal-veterinary/news-events/what-were-doing-stop-illicit-xylazine-getting-us",
        org: "US Food and Drug Administration",
      },
    ],
  },
];
export const communities: Article[] = [
  {
    name: "Ghetto Brothers · The Bronx",
    facts: [
      "In an oral history, Benjamin Melendez recalled settling in the Bronx in 1964 and watching the Ghetto Brothers grow into a neighborhood political organization. In 1971 the killing of peace advocate Cornell Benjamin brought the South Bronx to a turning point. Benjamin Melendez of the Ghetto Brothers called rival groups together on Hoe Avenue. A period of relative calm followed. People who grew up there remember how much the ability to gather mattered to the emerging hip-hop scene. A later audio history pairs former members’ interviews with scenes performed by Bronx artists. The meeting is documented. The performances are reconstructions.",
    ],
    sources: [
      {
        title: '"Melendez, Benjamin" by Bronx African American History Project and Mark Naison',
        url: "https://research.library.fordham.edu/baahp_oralhist/60/",
        org: "Bronx African American History Project",
      },
      {
        title: "Fordham Grad Teams with Chuck D to Explore the Bronx Birth of Hip-Hop",
        url: "https://now.fordham.edu/fordham-magazine/fordham-grad-teams-with-chuck-d-to-explore-the-bronx-birth-of-hip-hop/",
        org: "Fordham University",
      },
    ],
    city: 0,
  },
  {
    name: "Capone’s Chicago organization",
    facts: [
      "During Prohibition, John Torrio and Al Capone rose to prominence amid violence in Chicago. Civic groups such as the Secret Six tried to organize a response. The best-known surviving courtroom document tells a narrower story than the headlines. The federal jury that convicted Capone in 1931 found him guilty of tax evasion. The National Archives preserves the verdict itself.",
    ],
    sources: [
      {
        title: "Al Capone",
        url: "https://www.fbi.gov/history/cases-and-criminals/al-capone",
        org: "FBI",
      },
      {
        title: "Al Capone’s Guilty Verdict | National Archives",
        url: "https://www.archives.gov/chicago/highlights/capone",
        org: "US National Archives",
      },
      {
        title: "LibGuides: True Crime: Specific Cases",
        url: "https://libguides.chicagohistory.org/truecrime/specificcases",
        org: "Chicago History Museum",
      },
    ],
    city: 2,
  },
  {
    name: "Bloods and Crips · Watts",
    facts: [
      "By the late 1970s the names Bloods and Crips had come to describe many local groups in Los Angeles. In 1992 people in Watts saw an unfamiliar sight as rivals gathered to celebrate peace. Participants told local reporters the initiative came from gang members themselves. Years later Daoud Sherrells, who helped with the truce, remembered the summits that followed and asked what had happened to the investment promised to the neighborhood.",
    ],
    sources: [
      {
        title: "Modern Gangs Have Roots in Racial Turmoil of '60s - Los Angeles Times",
        url: "https://www.latimes.com/archives/la-xpm-1988-06-26-mn-8461-story.html",
        org: "Los Angeles Times",
      },
      {
        title: "Hope Takes Hold as Bloods, Crips Say Truce Is for Real - Los Angeles Times",
        url: "https://www.latimes.com/archives/la-xpm-1992-05-21-mn-325-story.html",
        org: "Los Angeles Times",
      },
      {
        title: "Gangs of LA | US news",
        url: "https://www.theguardian.com/world/2003/apr/21/usa.duncancampbell",
        org: "The Guardian",
      },
    ],
    city: 1,
  },
  {
    name: "18th Street · Los Angeles and San Salvador",
    facts: [
      "18th Street emerged in Pico Union in the 1960s. War and migration later brought Central American families to Los Angeles. Deportations in the 1990s helped carry gang affiliations across borders. A PBS crew spent six months following the consequences in San Salvador. One mother built a cleaning business abroad and sent money home. Her family’s experience shows the limits of what a paycheck could change across that distance.",
    ],
    sources: [
      {
        title: "18 with a Bullet ~ Timeline: Gangs, El Salvador, and United States | Wide Angle | PBS",
        url: "https://www.pbs.org/wnet/wideangle/uncategorized/18-with-a-bullet-timeline-gangs-el-salvador-and-united-states/1517/",
        org: "PBS Wide Angle",
      },
      {
        title: "18 with a Bullet ~ Introduction | Wide Angle | PBS",
        url: "https://www.pbs.org/wnet/wideangle/episodes/by-geography/18-with-a-bullet-introduction/750/",
        org: "PBS Wide Angle",
      },
    ],
    city: 1,
  },
  {
    name: "MS-13 · Salvadoran diaspora",
    facts: [
      "The Salvadoran civil war displaced families to Los Angeles, where young arrivals faced hostility and violence. MS-13 took shape in that setting. Later deportations connected communities separated by national borders. On Long Island, Frontline documented the funeral of Javier Castillo, a Salvadoran teenager believed to have been killed by the gang. The film follows families trying to keep children safe amid both the violence and the wider crackdown.",
    ],
    sources: [
      {
        title: "18 with a Bullet ~ Timeline: Gangs, El Salvador, and United States | Wide Angle | PBS",
        url: "https://www.pbs.org/wnet/wideangle/uncategorized/18-with-a-bullet-timeline-gangs-el-salvador-and-united-states/1517/",
        org: "PBS Wide Angle",
      },
      {
        title: "The Gang Crackdown | FRONTLINE | PBS | Official Site | Documentary Series",
        url: "https://www.pbs.org/wgbh/frontline/documentary/the-gang-crackdown/",
        org: "PBS Frontline",
      },
    ],
    city: 1,
  },
  {
    name: "Peaky Blinders · Birmingham",
    facts: [
      "Birmingham’s turn-of-the-century street gangs left two histories. One survives in records of young men and the violence their neighbors faced. Another passed through families as stories about striking clothes and powerful local figures. Screenwriter Steven Knight drew on tales from his father when he created the Shelby family. Local historian Carl Chinn has worked to separate the real people from the much later television story.",
    ],
    sources: [
      {
        title: "Who Were the Real 'Peaky Blinders'?",
        url: "https://www.smithsonianmag.com/history/who-were-real-peaky-blinders-180973328/",
        org: "Smithsonian Magazine",
      },
    ],
    city: 14,
  },
  {
    name: "Calton Tongs and Glasgow youth gangs",
    facts: [
      "Names such as the Calton Tongs and Parkhead Rebels tied rival groups to particular Glasgow neighborhoods. One former participant recalled playing football at school with the very boys he faced as rivals after school. The city’s Community Initiative to Reduce Violence brought police and community projects into the same effort. Includem and the violence reduction unit tracked changes in offending. By 2011 residents were describing a city in which familiar gang names were beginning to fade.",
    ],
    sources: [
      {
        title: "Glasgow gangs fade away as anti-violence campaign takes hold | Scotland",
        url: "https://www.theguardian.com/uk/2011/aug/21/glasgow-gangs-fade-away-campaign",
        org: "The Guardian",
      },
    ],
    city: 14,
  },
  {
    name: "Camorra · Naples",
    facts: [
      "Accounts of the Camorra’s nineteenth-century beginnings mix literary images of a secret society with the political history of Naples. In the suburbs of Naples, young people described a world in which Camorra figures could appear to offer an example of material success. Residents challenged that image in public. Authorities proposed turning a confiscated mansion into a clinic. Alessandra Clemente, whose mother was killed, later ran for mayor with relatives of other victims. The campaign brought the experience of bereaved families into a debate about the city’s future.",
    ],
    sources: [
      {
        title:
          "The Imaginary of a Sect: Literature, Politics, and the Nineteenth-Century Origins of the Camorra",
        url: "https://www.cambridge.org/core/journals/annales-histoire-sciences-sociales-english-edition/article/abs/imaginary-of-a-sect-literature-politics-and-the-nineteenthcentury-origins-of-the-camorra/FCC3A419C8EC0C57B66D491371E252D3",
        org: "Cambridge University Press",
      },
      {
        title: "'Scarface mansion' to become clinic | World news",
        url: "https://www.theguardian.com/p/qcdm",
        org: "The Guardian",
      },
      {
        title: "The mafia killed her mother. Now she wants to take them on as mayor of Naples | Mafia",
        url: "https://www.theguardian.com/world/2021/oct/02/the-mafia-killed-alessandra-clemente-mother-now-she-wants-to-take-them-on-as-mayor-of-naples",
        org: "The Guardian",
      },
    ],
    city: 19,
  },
  {
    name: "Sicilian Mafia · Palermo",
    facts: [
      "Historians can trace demands on businesses to the second half of the nineteenth century. Whether that was the Mafia’s original purpose remains disputed. In Palermo the Mafia’s power became woven into the ordinary experience of running a shop. For a long time customers could see little of the pressure shopkeepers faced. In 2006 a small group of merchants publicly refused demands for protection money. Campaigners asked neighbors to support the businesses with their purchases. Publishing a list turned what had been a private fear into a decision that shoppers could share.",
    ],
    sources: [
      {
        title: "Origins of the Sicilian Mafia · The Market for Lemons",
        url: "https://www.cambridge.org/core/services/aop-cambridge-core/content/view/52B18A611BD8AE26B4FDE3814A4239F1/S002205071700078Xa.pdf/origins-of-the-sicilian-mafia-the-market-for-lemons.pdf#page=15",
        org: "Cambridge University Press",
      },
      {
        title: "Shopkeepers stand up to mafia | World news",
        url: "https://www.theguardian.com/world/2006/may/03/italy.mainsection1",
        org: "The Guardian",
      },
    ],
    city: 19,
  },
  {
    name: "’Ndrangheta · Calabria",
    facts: [
      "Court records from late nineteenth-century Calabria describe organized groups near population centers. A letter reached the prefect of Reggio Calabria in 1888. Those records are firmer ground than any single founding legend. Much later, women who spoke out faced isolation within their families. Prosecutor Alessandra Cerreti also encountered colleagues reluctant to listen. Their responses determined whose experiences could become part of the public record.",
    ],
    sources: [
      {
        title: "Move over, Cosa Nostra | Italy",
        url: "https://www.theguardian.com/world/2006/jun/08/italy.johnhooper",
        org: "The Guardian",
      },
      {
        title: "The Good Mothers review – women challenge the mafia | True crime books",
        url: "https://www.theguardian.com/books/2018/feb/13/the-good-mothers-alex-perry-mafia-women-break-free",
        org: "The Guardian",
      },
    ],
    city: 19,
  },
  {
    name: "Yamaguchi-gumi · Kobe",
    facts: [
      "A former fisherman founded the Yamaguchi-gumi in Kobe in 1915. A century later a split raised fears of renewed violence. In one neighborhood the dispute reached into an unlikely part of family life. Members had handed out Halloween sweets to children in most years since 2013. In 2020 police sought to stop the event. What looked like a seasonal tradition to some families had become a source of public concern.",
    ],
    sources: [
      {
        title: "Japanese gang war feared as largest yakuza syndicate splits | Japan",
        url: "https://www.theguardian.com/world/2015/sep/07/japan-yamaguchi-gumi-yakuza-split-fear-gang-war",
        org: "The Guardian",
      },
      {
        title: "Japan police seek to stop yakuza handing out Halloween sweets to children | Japan",
        url: "https://www.theguardian.com/world/2020/jul/17/japan-police-seek-to-stop-halloween-yakuza-handing-out-sweets-to-children",
        org: "The Guardian",
      },
    ],
    city: 22,
  },
  {
    name: "First Capital Command · São Paulo",
    facts: [
      "First Capital Command, or PCC, formed in August 1993 in Brazil’s prison system. The previous year, 111 prisoners had died when police stormed Carandiru in São Paulo. The killings drew attention to the harsh conditions in which the group emerged. The group’s appeals to solidarity stand in tension with the experience of families affected by subsequent prison violence. Interviewed years later, a member described the future he saw for himself as a choice between prison and death. His account offers a personal counterpoint to the group’s public claims.",
    ],
    sources: [
      {
        title: "How a Brazilian prison gang became an international criminal leviathan | Brazil",
        url: "https://www.theguardian.com/world/2023/nov/11/pcc-brazil-drug-trade-gang",
        org: "The Guardian",
      },
      {
        title: "Trail of slaughter in prisons shocks Brazilians as gang war explodes | Brazil",
        url: "https://www.theguardian.com/world/2017/jan/10/brazil-prisons-gang-violence-riots",
        org: "The Guardian",
      },
    ],
    city: 11,
  },
  {
    name: "Red Command · Rio de Janeiro",
    facts: [
      "Red Command emerged in an island prison in the 1970s. Accounts of the period credit contact with political prisoners as an influence. Decades later residents of Rio’s favelas bore the costs of the conflict with police. After a deadly raid, relatives and community leaders helped reporters reconstruct the day. A family friend remembered fourteen-year-old Michel Peçanha selling sweetcorn to visitors on Copacabana beach just months before he died.",
    ],
    sources: [
      {
        title: "Trail of slaughter in prisons shocks Brazilians as gang war explodes | Brazil",
        url: "https://www.theguardian.com/world/2017/jan/10/brazil-prisons-gang-violence-riots",
        org: "The Guardian",
      },
      {
        title: "Rio’s bloodiest day: the untold story of Brazil’s most deadly police raid | Brazil",
        url: "https://www.theguardian.com/world/2026/feb/11/rio-bloodiest-day-untold-story-brazil-most-deadly-police-raid",
        org: "The Guardian",
      },
    ],
    city: 12,
  },
  {
    name: "Hard Livings and Cape Flats gangs",
    facts: [
      "Apartheid forced about 150,000 people out of areas designated for white residents and onto the Cape Flats. Displacement broke up neighborhood ties as groups such as the Hard Livings became part of local life. In Hanover Park, community workers described the confusion families faced as groups split and new ones appeared. Volunteers have created places to gather for football and dance. In Manenberg, one of the football teams brings grandmothers together in a community hall.",
    ],
    sources: [
      {
        title:
          "‘Light in this darkness’: communities push back against Cape Town gang culture | South Africa",
        url: "https://www.theguardian.com/world/2026/mar/12/communities-push-back-against-gang-culture-of-cape-town",
        org: "The Guardian",
      },
    ],
    city: 32,
  },
  {
    name: "Mongrel Mob and Black Power · New Zealand",
    facts: [
      "Urban migration in the 1960s separated many Māori families from established support networks. Te Ara places the rise of gangs in that history, alongside the longer impact of colonization. The Mongrel Mob and Black Power became public rivals. Responses included help with housing and work trusts. Decades later people associated with the groups joined vaccination outreach. Harry Tam, involved with the Mob since his teens, also spent years working in social services and policy.",
    ],
    sources: [
      {
        title: "Māori gangs and Pacific youth gangs | Te Ara Encyclopedia of New Zealand",
        url: "https://teara.govt.nz/en/gangs/page-3",
        org: "Te Ara",
      },
      {
        title:
          "Thea Muldoon with Black Power members | Muldoon, Robert David | Dictionary of New Zealand Biography | Te Ara",
        url: "https://teara.govt.nz/en/photograph/28161/thea-muldoon-with-black-power-members",
        org: "Te Ara",
      },
      {
        title:
          "Unusual bedfellows: how gangs are pushing New Zealand’s Covid vaccination drive | New Zealand",
        url: "https://www.theguardian.com/world/2021/nov/21/unusual-bedfellows-how-gangs-are-pushing-new-zealands-covid-vaccination-drive",
        org: "The Guardian",
      },
    ],
    city: 38,
  },
];
