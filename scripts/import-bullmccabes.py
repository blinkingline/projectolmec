#!/usr/bin/env python3
"""One-off importer: Gee's Bull McCabe's trivia nights (2011-2013 Drive docs) -> data/questions/bull-mccabes.json.
Skipped on purpose: Round 2 (audio/visual/themed lists without question text), tiebreaker lists,
"what do the four answers have in common" Q10s, this-week-in-the-news and Durham-local questions,
and multi-part answers. Add more nights to N below and re-run."""
import json, os
R = lambda a, b: [str(n) for n in range(a, b + 1)]
N = {}

N["2012-05-23"] = [
 ["Within 5, how many US gallons are in a barrel of oil?", *R(37, 47)],
 ["What was the nickname of the atomic bomb dropped on Nagasaki in August 1945?", "Fat Man"],
 ["Pablo Picasso is well known for co-founding what artistic movement?", "Cubism"],
 ["What is the name of the device used to measure the speed of a golf course putting green?", "Stimpmeter"],
 ["What was the name of the Congressional Act, named after the Chairman of the Senate Judiciary Committee and passed in 1919, which carried out Prohibition as authorized by the 18th Amendment?", "Volstead Act", "The Volstead Act", "Volstead"],
 ["What is the name of the small plastic or metal sheath on the end of a shoelace?", "Aglet"],
 ["What country is home to the headquarters of Airbus, the aircraft manufacturer responsible for over half of the world's jetliners?", "France"],
 ["This poem was accompanied by a note to the reader that identifies a \"person on business from Porlock\" interfering with its composition. Written in iambic tetrameter, it describes \"gardens bright with sinuous rills\" and imagines a \"stately pleasure-dome\" in Xanadu. Name this poem by Samuel Taylor Coleridge.", "Kubla Khan"],
 ["This event began when a wig-maker's apprentice named Garrick called out to a passing officer who had not paid his bill. Captain Thomas Preston and eight other men were arrested afterward, and all but two were acquitted on the basis of self-defense. It ended with the deaths of Samuel Maverick, James Caldwell, Patrick Carr, Samuel Gray, and Crispus Attucks. Name this event.", "Boston Massacre", "The Boston Massacre"],
 ["Name the American photographer best known for his fashion photography and still lifes for Vogue, and for the quotation \"Photographing a cake can be art.\"", "Irving Penn", "Penn"],
 ["What city is home to The Smith Tower, The Columbia Center, The Washington Mutual Tower, and the Science Fiction Museum and Hall of Fame?", "Seattle"],
 ["Name the series of novels by Cecily von Ziegesar centered on teenagers on Manhattan's Upper East Side who attend the elite Constance Billard School for Girls.", "Gossip Girl"],
 ["Generally considered not loud enough for large performances, what European stringed keyboard instrument was widely used as a practice instrument and an aid to composition from the late Medieval through the Classical eras? It produced sound by striking brass or iron strings with small metal blades called tangents.", "Clavichord"],
 ["This London site, the westernmost of the Whitechapel Murders and the only one within the City, was where Jack the Ripper murdered Catherine Eddowes on September 30, 1888.", "Mitre Square"],
 ["What term for a dockworker or longshoreman originated in Spain and entered English through sailors?", "Stevedore"],
 ["What 2005 romantic comedy starred Will Smith in the title role as a professional matchmaker who teaches men to woo women?", "Hitch"],
]

N["2012-07-25"] = [
 ["Barrow and Parker are the last names of what famous duo?", "Bonnie and Clyde", "Bonnie & Clyde", "Bonnie Parker and Clyde Barrow"],
 ["Where in the human body would you find the ossicles?", "Ear", "The ear", "Middle ear"],
 ["Identify the Charles Dickens character who apprenticed under the kind and generous Mr. Fezziwig.", "Ebenezer Scrooge", "Scrooge", "Ebeneezer Scrooge"],
 ["What author introduced the word \"mole\" to describe a spy who has penetrated an organization in his novel Tinker, Tailor, Soldier, Spy?", "John le Carre", "le Carre", "Le Carre"],
 ["Within 20, how many days passed between the launch of Apollo 11 and the launch of Apollo 12?", *R(102, 142)],
 ["Franz Ferdinand, Archduke of Austria-Este, was assassinated in June of 1914 in what city?", "Sarajevo"],
 ["Name the common medical condition, characterized by growth outside the uterus of tissue resembling the tissue that lines the uterine wall.", "Endometriosis"],
 ["Kent Couch and Fareed Lafta tried a tandem flight in lawn chairs lofted by helium party balloons. Lafta said he hoped to fulfill a childhood dream inspired by what 1980s cartoon show?", "Care Bears", "The Care Bears"],
 ["His father, Jedidiah, wrote the first geography book published in America. He himself studied art, painting portraits of Lafayette and William Cullen Bryant, but a Supreme Court decision of 1854 protected his most famous work. Name this inventor who, on hearing of the discovery of electromagnetism, invented the telegraph.", "Samuel Morse", "Morse", "Samuel F. B. Morse"],
 ["This group of colorless, odorless, nonflammable chlorofluorocarbons, engineered and trademarked by DuPont, was commonly found in aerosols as propellants and is used as a coolant in air conditioners and refrigerators. Name this type of gas.", "Freon", "Freons", "CFCs", "Chlorofluorocarbons", "Chlorofluorocarbon"],
 ["This celebrated author of \"The Dynamics of an Asteroid\" wrote a treatise on the binomial theorem at 21 and won a mathematical chair at a small English university. Forced to resign amid dark rumors, he moved to London to sit motionless like a spider in its web. Identify this Napoleon of crime.", "James Moriarty", "Moriarty", "Professor Moriarty"],
 ["Identify the Italian island and international resort in the Tyrrhenian Sea, on the south side of the Gulf of Naples.", "Capri"],
 ["Who played the best friend of Billy Crystal's characters in both When Harry Met Sally and City Slickers?", "Bruno Kirby"],
 ["This British soap opera, set in the fictional Mancunian town of Weatherfield, is one of the longest-running television shows in the UK, first broadcast in December 1960.", "Coronation Street"],
 ["Tony Kornheiser and Michael Wilbon, hosts of ESPN's Pardon the Interruption, also have what newspaper in common?", "Washington Post", "The Washington Post"],
 ["In March 1970, the United States supported a military coup led by General Lon Nol against what Cambodian leader?", "Norodom Sihanouk", "Sihanouk"],
 ["Name the New Zealand-born Australian country singer with number one US country singles \"But for the Grace of God,\" \"Only You Can Love Me This Way,\" and \"You Look Good in My Shirt.\"", "Keith Urban", "Urban"],
 ["What American actor, singer, and dancer was known for his roles in The Cotton Club, White Nights, and Running Scared?", "Gregory Hines", "Hines"],
 ["Name the inventor of the solid-body electric guitar.", "Les Paul", "Paul"],
 ["What author's last works published in his lifetime included Resurrection, The Kreutzer Sonata, and The Death of Ivan Ilyich?", "Leo Tolstoy", "Tolstoy"],
]

N["2012-10-17"] = [
 ["What famous antiquity will you find on Salisbury Plain?", "Stonehenge"],
 ["What actor played the villain in the James Bond movie Skyfall?", "Javier Bardem", "Bardem"],
 ["What was the first cable network in the United States, which began broadcasting in November 1972 and was the first TV network to continuously deliver signals via satellite, in 1975?", "HBO", "Home Box Office"],
 ["In what decade did the US federal minimum wage reach a dollar?", "1950s", "The 1950s", "1950's", "The 1950's", "Fifties", "The fifties"],
 ["In 2005, this submarine sandwich chain surpassed Blimpie as the second-largest restaurant chain of its kind in North America.", "Quiznos", "Quizno's"],
 ["What bird is traditionally believed to sing just before it dies?", "Swan", "The swan"],
 ["What radio drama began with the line, \"Who knows what evil lurks in the hearts of men?\"", "The Shadow", "Shadow"],
 ["This one-act play puts three dead characters in a Second Empire room: one cheated on his wife, another seduced a man's wife, the third drowned her baby. Garcin concludes, \"Hell is other people.\" Identify this most famous work of Jean-Paul Sartre.", "No Exit", "Huis Clos"],
 ["After the August Revolution, he became Premier, forced Bao Dai to abdicate, and was elected President in 1955. His body is on display in a mausoleum, though he wanted to be cremated. A city was named after him in 1976. Name this Communist North Vietnamese leader.", "Ho Chi Minh", "Ho Chi Minh"],
 ["Volume 1 was entitled \"My Father Bleeds History\"; Volume 2 was titled \"And Here My Troubles Began.\" Together they tell of Vladek Spiegelman's ordeal in the Polish ghettos and Auschwitz. Name this Pulitzer-winning anthropomorphic graphic novel.", "Maus"],
 ["What French painter and sculptor, famous for Houses at l'Estaque and Violin and Candlestick, developed cubism along with Pablo Picasso?", "Georges Braque", "Braque"],
 ["Name the stock character in mime and Commedia dell'Arte, usually a sad clown dressed in white, who pines for Columbine but always loses her to Harlequin.", "Pierrot"],
 ["This Oriental Orthodox church, a distinct body since the Council of Chalcedon in 451, is the largest Christian church in Egypt.", "Coptic", "Coptic Orthodox", "Coptic Orthodox Church"],
 ["This cheese, developed in 1874 at a factory in the Wisconsin town for which it is named, is similar to cheddar but skips the \"cheddaring\" process, making it softer, moister, and milder.", "Colby"],
 ["What film critic wrote Our Gang: The Life and Times of the Little Rascals and Of Mice and Magic: A History of American Animated Cartoons?", "Leonard Maltin", "Maltin"],
 ["What term was used for lurid serial stories of 19th-century Britain, printed in parts on cheap pulp paper and aimed primarily at working-class adolescents?", "Penny Dreadfuls", "Penny Dreadful", "Penny Dreadfuls"],
 ["Who played the young Gordie Lachance in the movie Stand By Me?", "Wil Wheaton", "Wheaton"],
]

N["2012-11-28"] = [
 ["What state is home to the arts and crafts facility called Tamarack?", "West Virginia"],
 ["Name the soft drink produced by the Carolina Beverage Corporation of Salisbury, North Carolina, since 1917.", "Cheerwine"],
 ["Water that contains a higher proportion than normal of the hydrogen isotope deuterium is known as what?", "Heavy water"],
 ["American investor Warren Buffett was born in, lives in, and is most closely associated with what city?", "Omaha", "Omaha, Nebraska", "Omaha Nebraska"],
 ["The Battle of Hampton Roads is famous as a contest between what two ironclads?", "Monitor and Merrimack", "Monitor and Virginia", "USS Monitor and CSS Virginia", "Monitor and CSS Virginia", "Monitor and Merrimac", "Merrimack and Monitor", "Virginia and Monitor"],
 ["The famous French phrase \"Qu'ils mangent de la brioche\" is typically translated into English as what?", "Let them eat cake"],
 ["What, specifically, is contained in an ossuary?", "Human skeletal remains", "Human bones", "Skeletal remains", "Bones", "Skeletons"],
 ["He hated life on his Turtle Bay farm, since his wife Mary insisted on a diet inspired by Sylvester Graham. A one-term Whig congressman, he signed Jefferson Davis's bail bond, ran for president in 1872 as a Liberal Republican, and founded The New York Tribune. Name this journalist, who never really urged a reader to \"Go west, young man.\"", "Horace Greeley", "Greeley", "Horace Greely"],
 ["In its second step a reversible isomerization moves the carbonyl oxygen from carbon 1 to carbon 2, its third step is regulated through phosphofructokinase, and other enzymes involved include aldolase and hexokinase. Name this process that produces two molecules of ATP from the breakdown of glucose.", "Glycolysis"],
 ["Name the television soap opera about a large Irish-American family in the Riverside district of New York City, which ran on ABC from July 1975 to January 1989.", "Ryan's Hope", "Ryans Hope"],
 ["What was the biggest news story in the United States on October 8-10, 1871?", "The Great Chicago Fire", "Great Chicago Fire", "Chicago Fire", "Chicago fire"],
 ["In music theory, what term refers to the relative volume of a sound or note? Its two basic indications are piano and forte.", "Dynamics"],
 ["The French author Charles Perrault was a pioneer in what literary genre, creating Little Red Riding Hood, Cinderella, and Puss in Boots?", "Fairy tales", "Fairy tale", "Fairytales"],
 ["What cocktail is made (according to the IBA) with 3 parts gin, 2 parts lemon juice, 1 part simple syrup, and 4 parts carbonated water?", "Tom Collins", "Collins"],
 ["In archery, what word, as a verb, means to place an arrow on the bowstring, and as a noun is the notch at the end of the arrow?", "Nock"],
 ["What English alternative rock musician and left-wing activist's debut album \"Life's a Riot with Spy vs. Spy\" was released in 1983?", "Billy Bragg", "Bragg"],
 ["What web server software became, in 2009, the first to surpass the 100 million website milestone?", "Apache", "Apache HTTP Server"],
]

N["2013-01-02"] = [
 ["The American author John Updike wrote a tetralogy of novels about a man named Harry Angstrom, known by what nickname?", "Rabbit"],
 ["The European Organization for Nuclear Research, on the Franco-Swiss border, is known by what four-letter acronym?", "CERN"],
 ["Governor Perdue issued a pardon of innocence to ten civil rights protesters accused of firebombing a grocery store in what North Carolina port city?", "Wilmington"],
 ["Name the small rectangular candies from Tootsie Roll Industries, with one mint-green layer between two chocolate-brown layers, wrapped in green foil.", "Andes mints", "Andes", "Andes mint"],
 ["Metalocalypse, Tim and Eric Awesome Show Great Job!, and Moral Orel are all shows on what American cable programming block?", "Adult Swim"],
 ["What auto manufacturer owns the trademarked term HEMI, though they didn't invent the hemispherical engine?", "Chrysler"],
 ["Identify the German phrase notorious for its placement at the entrances to a number of Nazi concentration camps.", "Arbeit Macht Frei"],
 ["Former band member Stuart Sutcliffe appears on the cover of one album by The Beatles. Which one?", "Sgt. Pepper's Lonely Hearts Club Band", "Sgt Pepper", "Sgt. Pepper", "Sergeant Pepper's Lonely Hearts Club Band", "Sgt Peppers Lonely Hearts Club Band"],
 ["This Pritzker Prize-winning American architect works with abstract form in stone, concrete, glass, and steel, and studied at Harvard under the founder of the Bauhaus. Name the architect of the Louvre Pyramid and the East Building of the National Gallery of Art.", "I. M. Pei", "Pei", "I.M. Pei", "IM Pei"],
 ["Although this man tried to develop a pigeon-guided missile and invented the air crib, he is best known for his eponymous box, which he created as a Harvard graduate student, and for books such as Beyond Freedom and Dignity and Verbal Behavior. Name this psychologist.", "B. F. Skinner", "Skinner", "B.F. Skinner", "BF Skinner"],
 ["The role of Joe in the Kern/Hammerstein musical Show Boat was written for what actor, who popularized it even though he did not originate it on Broadway?", "Paul Robeson", "Robeson"],
 ["Operation Just Cause was the codename for what U.S. military action?", "Invasion of Panama", "Panama", "Deposition of Manuel Noriega", "Removal of Noriega", "Overthrow of Noriega"],
 ["What term from macroeconomics is defined as the profit a government derives from issuing new currency?", "Seigniorage", "Seignorage"],
 ["What is the common French term that refers to the end of the 19th century?", "Fin de Siecle", "Fin-de-siecle"],
 ["What 1956 epic Western stars John Wayne as Ethan Edwards, a Civil War veteran who spends years searching for his niece, abducted in a Comanche raid?", "The Searchers", "Searchers"],
 ["What former US Senate Majority Leader was nominated as President Obama's Secretary of Health and Human Services but withdrew in February 2009 over unpaid taxes?", "Tom Daschle", "Daschle"],
 ["Loose, At Crooked Lake, and Left for Dead are albums by what rock band, best known for their association with Neil Young?", "Crazy Horse"],
 ["What actress plays Betty Draper on Mad Men?", "January Jones", "Jones"],
 ["Who is the only person to have hosted all three major NBC News programs: The Today Show, NBC Nightly News, and, briefly, Meet the Press?", "Tom Brokaw", "Brokaw"],
]

N["2013-02-27"] = [
 ["What is the main ingredient of the Indian dish known as dal?", "Lentils", "Lentil", "Pulses", "Legumes", "Beans", "Peas", "Split peas"],
 ["The first, and so far only, complete eradication of a human infectious disease is of what disease, stocks of which now exist only in two WHO reference laboratories?", "Smallpox"],
 ["What television show is hosted by Adam Savage and Jamie Hyneman?", "Mythbusters", "MythBusters"],
 ["The original Genus Edition of Trivial Pursuit was released in 1981. What was the name of the first supplemental edition?", "Silver Screen"],
 ["Who painted the famous picture of a pipe accompanied by the words \"Ceci n'est pas une pipe\"?", "Rene Magritte", "Magritte"],
 ["In a well-known nursery rhyme, who met a pieman going to the fair but couldn't have any wares because he had no penny?", "Simple Simon"],
 ["\"Kind Hearted Woman Blues,\" \"Cross Road Blues,\" \"Sweet Home Chicago,\" and \"Dust My Broom\" were all written and first recorded by what legendary Delta Blues musician?", "Robert Johnson", "Johnson"],
 ["The longest wavelengths of light discernible by the human eye evoke what color?", "Red"],
 ["He wrote a short story concerning an engineer in Iguape, Brazil, titled \"The Growing Stone.\" One of his novels sees Dr. Rieux investigate the deaths of thousands of rats in Oran, and another opens with the funeral of the protagonist Meursault's mother. Identify this French author of The Fall and The Stranger.", "Albert Camus", "Camus"],
 ["Designated in 1892, the largest state or national park in the U.S. outside Alaska is named for these mountains, which include the Upper and Lower Wolfjaw. Their name derives from a derisive term meaning \"eater of tree bark.\" Name this region of mountains in northern New York State.", "Adirondack Mountains", "Adirondacks", "The Adirondacks", "Adirondack"],
 ["This object, a relic of a boy's flight from Orchomenos, was consecrated to Ares by King Aeetes and guarded by an unsleeping dragon. Name this item, whose retrieval from Colchis was the task of Jason and the Argonauts.", "Golden Fleece", "The Golden Fleece"],
 ["Identify the actress who originated the role of Rizzo in Grease on Broadway.", "Adrienne Barbeau", "Barbeau"],
 ["The following are the famous last words of what novel: \"...and yes I said yes I will Yes.\"", "Ulysses"],
 ["Who was the manager of the Brooklyn Dodgers when they moved to Los Angeles in 1957?", "Walter Alston", "Alston"],
 ["Name the legendary Hollywood producer and stop-motion special effects pioneer who created the effects for Jason and the Argonauts.", "Ray Harryhausen", "Harryhausen"],
 ["Willemstad is the capital of what constituent country of the Kingdom of the Netherlands?", "Curacao"],
 ["King Juan Carlos I of Spain is a member of what European royal house, dating back to King Henri IV of France, grandfather of Louis XIV?", "Bourbon", "House of Bourbon"],
 ["What two-player card game was created in 1909 by Elwood T. Baker and his son C. Graham Baker?", "Gin rummy", "Gin"],
 ["What is the only number one song recorded by the 1970s band Looking Glass?", "Brandy", "Brandy (You're a Fine Girl)"],
]

seen = set(); items = []
for night, qs in sorted(N.items()):
    for it in qs:
        k = it[0].lower()
        if k in seen: continue
        seen.add(k); items.append(it)
os.makedirs("data/questions", exist_ok=True)
with open("data/questions/bull-mccabes.json", "w") as f:
    json.dump({"category": "Bull McCabe's Trivia", "questions": items}, f, ensure_ascii=False, indent=0)
print(len(items))
