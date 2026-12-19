// Explotar Mock Test 2 — original content written for Explotar IELTS Academy (see mock-test-1.mjs).

const G_L1 = "Questions 1–10. Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer.";
const G_L2A = "Questions 11–16: Choose the correct letter, A, B or C.";
const G_L2B = "Questions 17–20: Which place in the museum is described? Choose A–F.";
const MUSEUM = ["A. ground floor hall", "B. first-floor gallery", "C. basement", "D. rooftop terrace", "E. east wing", "F. shop"];
const G_L3A = "Questions 21–24: Choose TWO letters, A–E, for each pair of questions.";
const G_L3B = "Questions 25–30: Complete the sentences. Write NO MORE THAN TWO WORDS for each answer.";
const G_L4 = "Questions 31–40: Complete the notes. Write ONE WORD ONLY for each answer.";
const G_R1A = "Questions 1–7: Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.";
const G_R1B = "Questions 8–13: Complete the summary. Choose ONE WORD ONLY from the passage for each answer.";
const G_R2A = "Questions 14–18: Which paragraph contains the following information? Choose A–F.";
const PARAS = ["A", "B", "C", "D", "E", "F"].map((p) => `${p}. Paragraph ${p}`);
const G_R2B = "Questions 19–22: Choose the correct letter, A, B, C or D.";
const G_R2C = "Questions 23–26: Choose TWO letters, A–E.";
const G_R3A = "Questions 27–32: Do the following statements agree with the claims of the writer? Write YES, NO or NOT GIVEN.";
const G_R3B = "Questions 33–36: Complete each sentence with the correct ending, A–F.";
const ENDINGS = ["A. remember exact larger numbers of hidden objects.", "B. tell apart some shades of blue more quickly.", "C. think about colours at all.", "D. match sets of visible objects perfectly.", "E. know which direction they are facing.", "F. learn a second language faster."];
const G_R3C = "Questions 37–40: Choose the correct letter, A, B, C or D.";

export const MOCK_2 = {
  title: "Explotar Mock Test 2",
  slug: "explotar-mock-test-2",
  category: "Practice",
  level: "medium",
  sets: [
    /* ------------------------------ LISTENING ------------------------------ */
    {
      skill: "listening", part: 1, title: "Booking a holiday cottage", level: "easy", instructions: G_L1,
      transcript: `<p><b>Agent:</b> Lakeside Holiday Lets, Sophie speaking.</p>
<p><b>Caller:</b> Hello. I saw your advert for Willow Cottage and I'd like to book it for a week in August.</p>
<p><b>Agent:</b> Let me check. Which week were you thinking of?</p>
<p><b>Caller:</b> From Saturday the ninth.</p>
<p><b>Agent:</b> The ninth is free — you'd leave on the sixteenth. How many people?</p>
<p><b>Caller:</b> Four adults and one child.</p>
<p><b>Agent:</b> That's fine; the cottage sleeps six. The price for that week is six hundred and twenty-five pounds.</p>
<p><b>Caller:</b> Does that include everything?</p>
<p><b>Agent:</b> Electricity and towels are included. The only extra is if you bring a dog — that's fifteen pounds.</p>
<p><b>Caller:</b> No dog, luckily. Is there parking?</p>
<p><b>Agent:</b> Yes, there's space for two cars at the side of the house. And there's a garden with a barbecue.</p>
<p><b>Caller:</b> Great. Is the cottage near the lake?</p>
<p><b>Agent:</b> It's a ten-minute walk. You can hire boats from the jetty there, but you need to book them a day ahead.</p>
<p><b>Caller:</b> And the nearest shop?</p>
<p><b>Agent:</b> There's a small grocery in the village, which closes at six, and a supermarket in town, about four miles away.</p>
<p><b>Caller:</b> OK. How do I pay?</p>
<p><b>Agent:</b> We take a deposit of one hundred pounds now, and the rest four weeks before you arrive. Can I take your name?</p>
<p><b>Caller:</b> Yes, it's Helen Okafor — O-K-A-F-O-R.</p>
<p><b>Agent:</b> Thank you. Check-in is from four o'clock, and the key will be in a key box by the front door. I'll text you the code the day before.</p>`,
      questions: [
        [1, "blanks", "Arrival date: Saturday ______ August", null, "9|9th|ninth"],
        [2, "blanks", "Number of guests: 4 adults and 1 ______", null, "child"],
        [3, "blanks", "Price for the week: £ ______", null, "625"],
        [4, "blanks", "Extra charge only for bringing a ______", null, "dog"],
        [5, "blanks", "Parking for ______ cars", null, "2|two"],
        [6, "blanks", "Garden includes a ______", null, "barbecue|barbeque|BBQ"],
        [7, "blanks", "Boats must be booked one ______ ahead", null, "day"],
        [8, "blanks", "Village grocery closes at ______", null, "6|six|6 pm|6pm|six o'clock"],
        [9, "blanks", "Deposit: £ ______", null, "100|one hundred"],
        [10, "blanks", "Surname: Helen ______", null, "Okafor"],
      ],
    },
    {
      skill: "listening", part: 2, title: "Visiting the city museum", level: "medium",
      transcript: `<p>Good morning and welcome to the Harbour City Museum. Before you explore, here's some information to help you make the most of your visit.</p>
<p>The museum building was originally a customs house, where taxes were collected on goods arriving by ship. It became a museum in 1972, and last year it reopened after a two-year renovation, which added a lift and a new roof.</p>
<p>Entry to the permanent collection is free, but there's a charge for special exhibitions. Our current exhibition, about the history of tea, costs eight pounds, although students pay half price.</p>
<p>Photography is allowed in most areas, but please don't use a flash, as it can damage older objects.</p>
<p>Now, the layout. As you come in, you're in the ground floor hall, where you'll see the enormous model of the harbour as it looked in 1850 — children especially love it. Upstairs, the first-floor gallery has our paintings, including portraits of the merchants who built the city. If you go down to the basement, you'll find the old storerooms, which still have the original stone floor; this is where the tea exhibition is held. The east wing is home to our interactive science area, where you can try steering a ship on a simulator. And finally, if the weather's good, do go up to the rooftop terrace for a view across the whole bay — there's a small café up there too.</p>
<p>The museum shop is next to the main entrance and sells books, prints and some excellent local honey. We close at five today, and the last entry to the exhibition is at four-fifteen.</p>`,
      questions: [
        [11, "mcq_single", "What was the building used for originally?", ["A. a bank", "B. a customs house", "C. a warehouse"], ["B"], G_L2A],
        [12, "mcq_single", "What did the recent renovation add?", ["A. a lift and a new roof", "B. a café and a shop", "C. a new entrance"], ["A"], G_L2A],
        [13, "mcq_single", "How much do students pay for the tea exhibition?", ["A. nothing", "B. £4", "C. £8"], ["B"], G_L2A],
        [14, "mcq_single", "Visitors are asked not to", ["A. take photos.", "B. touch the paintings.", "C. use a flash."], ["C"], G_L2A],
        [15, "mcq_single", "What is special about the harbour model?", ["A. It shows the harbour in 1850.", "B. Visitors can move the ships.", "C. It was made by children."], ["A"], G_L2A],
        [16, "mcq_single", "When is the last entry to the exhibition today?", ["A. 4.00", "B. 4.15", "C. 5.00"], ["B"], G_L2A],
        [17, "matching", "portraits of merchants", MUSEUM, ["B"], G_L2B],
        [18, "matching", "the tea exhibition", MUSEUM, ["C"], G_L2B],
        [19, "matching", "a ship simulator", MUSEUM, ["E"], G_L2B],
        [20, "matching", "a view of the bay", MUSEUM, ["D"], G_L2B],
      ],
    },
    {
      skill: "listening", part: 3, title: "A survey on students' sleep", level: "medium",
      transcript: `<p><b>Kofi:</b> So, Priya, we need to decide what to include in our report on the sleep survey.</p>
<p><b>Priya:</b> Right. We had two hundred and twelve replies in the end, which is more than we hoped.</p>
<p><b>Kofi:</b> The most striking finding for me was how many students use their phones in bed — nearly eighty per cent.</p>
<p><b>Priya:</b> And how late people go to sleep before exams. But the thing I didn't expect was that first-year students slept less than final-year students.</p>
<p><b>Kofi:</b> True. I assumed it would be the other way round.</p>
<p><b>Priya:</b> What about the problems with our survey? I think we should admit that the questions about caffeine were confusing.</p>
<p><b>Kofi:</b> Agreed. And all our replies came from just one university, so we can't generalise much. I don't think the sample size is a problem, though.</p>
<p><b>Priya:</b> No. Now, for the report — the tutor said to keep the literature review short and put the effort into the analysis.</p>
<p><b>Kofi:</b> Fine. I'll write the methods section, since I designed the questionnaire.</p>
<p><b>Priya:</b> And I'll do the charts. I think a bar chart for sleep hours by year group would be clearest.</p>
<p><b>Kofi:</b> Good. For recommendations, I'd suggest the university runs workshops on sleep during freshers' week.</p>
<p><b>Priya:</b> And maybe the library shouldn't stay open all night during exams — it encourages people to stay up.</p>
<p><b>Kofi:</b> That might be unpopular, but let's mention it. When shall we meet next?</p>
<p><b>Priya:</b> Thursday afternoon, in the study room on the second floor.</p>`,
      questions: [
        [21, "mcq_multiple", "Questions 21–22: Which TWO findings surprised the students?", ["A. the number of replies", "B. phone use in bed", "C. first-years sleeping less than final-years", "D. late nights before exams", "E. the amount of coffee drunk"], ["A", "C"], G_L3A],
        [23, "mcq_multiple", "Questions 23–24: Which TWO weaknesses of the survey do they agree on?", ["A. too few replies", "B. confusing caffeine questions", "C. replies from only one university", "D. questions that were too personal", "E. the survey was too long"], ["B", "C"], G_L3A],
        [25, "sentence_completion", "The tutor advised keeping the ______ review short.", null, "literature", G_L3B],
        [26, "sentence_completion", "Kofi will write the ______ section.", null, "methods", G_L3B],
        [27, "sentence_completion", "Priya will use a ______ to show sleep hours by year group.", null, "bar chart", G_L3B],
        [28, "sentence_completion", "They will suggest sleep workshops during ______ week.", null, "freshers|freshers'|fresher's", G_L3B],
        [29, "sentence_completion", "They may recommend that the ______ does not stay open all night.", null, "library", G_L3B],
        [30, "sentence_completion", "They will meet next on ______ afternoon.", null, "Thursday", G_L3B],
      ],
    },
    {
      skill: "listening", part: 4, title: "Lecture: restoring coral reefs", level: "hard", instructions: G_L4,
      transcript: `<p>In today's lecture I'll look at coral reefs — why they matter, why they are in trouble, and what scientists are doing to restore them.</p>
<p>Although reefs cover less than one per cent of the ocean floor, they support around a quarter of all marine species. They also protect coastlines: a healthy reef can reduce the energy of waves by up to ninety-seven per cent, which matters greatly during storms.</p>
<p>The main threat is rising water temperature. When the water becomes too warm, corals expel the tiny algae that live inside them and give them both their colour and most of their food. The coral turns white — a process known as bleaching. If temperatures fall quickly, the coral can recover, but repeated bleaching often kills it. Other threats include pollution from farms, which encourages seaweed to grow over the coral, and damage from boat anchors.</p>
<p>So what can be done? One common method is coral gardening. Divers collect small fragments of healthy coral and grow them on frames, which look rather like underwater trees, in a nursery. After about a year, the fragments are large enough to be attached to the damaged reef.</p>
<p>A newer approach uses sound. Healthy reefs are noisy places, full of the clicks and grunts of fish and shrimps, and young fish use this noise to find somewhere to live. Researchers found that playing recordings of a healthy reef through underwater speakers attracted twice as many young fish to damaged areas.</p>
<p>Some scientists are also breeding corals that can tolerate heat. They select colonies that survived previous bleaching events and cross them in laboratories. It's promising, but it will be many years before these corals can be planted on a large scale.</p>
<p>Finally, it's important to remember that restoration is expensive and slow. Most experts agree that it can only work if the causes of damage — above all, climate change — are also reduced.</p>`,
      questions: [
        [31, "blanks", "Reefs support about a ______ of all marine species.", null, "quarter"],
        [32, "blanks", "A healthy reef reduces the energy of ______.", null, "waves"],
        [33, "blanks", "Warm water makes corals expel ______ that give them food.", null, "algae"],
        [34, "blanks", "The coral turns ______ (bleaching).", null, "white"],
        [35, "blanks", "Pollution from ______ helps seaweed grow over coral.", null, "farms"],
        [36, "blanks", "Damage is also caused by boat ______.", null, "anchors"],
        [37, "blanks", "Coral gardening: fragments grow on ______ in a nursery.", null, "frames"],
        [38, "blanks", "Recordings of a healthy reef attract young ______.", null, "fish"],
        [39, "blanks", "Scientists breed corals that can tolerate ______.", null, "heat"],
        [40, "blanks", "Restoration also needs action on climate ______.", null, "change"],
      ],
    },

    /* ------------------------------- READING ------------------------------- */
    {
      skill: "reading", part: 1, title: "The story of the pencil", level: "easy",
      passage: `<p>The pencil is so ordinary that few people stop to think about it. Yet its history involves a lucky discovery, a war and some clever engineering.</p>
<p>The story begins in the 1560s in Borrowdale, in the north of England, where a large deposit of unusually pure graphite was found. Local people first used it to mark their sheep. Because graphite is soft and breaks easily, users wrapped it in string or sheepskin. Later, carpenters began to insert sticks of it into hollowed-out pieces of wood, creating the first true pencils.</p>
<p>The Borrowdale graphite was so valuable that the mine was guarded, and at times it was only opened for a few weeks each year to keep prices high. England held a near monopoly on good pencils for two centuries.</p>
<p>That changed in 1795, when France was at war with Britain and could no longer import English graphite. A French officer and inventor, Nicolas-Jacques Conté, found a solution. He mixed powdered graphite of poorer quality with clay, shaped the mixture into thin rods, and baked them in a kiln. By changing the amount of clay, he could make the lead harder or softer — the basis of the grading system still used today, in which "H" pencils are hard and "B" pencils are black and soft.</p>
<p>In the nineteenth century, pencil making became an industry. Factories in Germany and the United States introduced machines that cut grooves into wooden boards, laid the leads inside, and glued a second board on top before cutting the "sandwich" into individual pencils. Cedar became the preferred wood because it is soft enough to sharpen easily and does not split.</p>
<p>The familiar yellow colour was originally a marketing idea. In the 1890s a company painted its finest pencils yellow, a colour associated with China, where the best graphite was then believed to come from. Customers came to link yellow with quality, and other manufacturers copied it.</p>
<p>Even in the digital age, billions of pencils are made each year. They work in conditions where pens fail — in very cold weather, underwater, and upside down — and their marks can easily be erased.</p>`,
      questions: [
        [1, "tfng", "The graphite found in Borrowdale was purer than most.", null, "TRUE", G_R1A],
        [2, "tfng", "The first people to use Borrowdale graphite were artists.", null, "FALSE", G_R1A],
        [3, "tfng", "The mine was sometimes closed to keep graphite expensive.", null, "TRUE", G_R1A],
        [4, "tfng", "Conté was paid by the French government for his invention.", null, "NOT GIVEN", G_R1A],
        [5, "tfng", "Conté was able to control how hard the lead was.", null, "TRUE", G_R1A],
        [6, "tfng", "Cedar is easy to sharpen and does not split.", null, "TRUE", G_R1A],
        [7, "tfng", "Yellow was chosen because it was the cheapest paint.", null, "FALSE", G_R1A],
        [8, "sentence_completion", "In the beginning, graphite was wrapped in string or ______.", null, "sheepskin", G_R1B],
        [9, "sentence_completion", "Carpenters put graphite into hollowed-out pieces of ______.", null, "wood", G_R1B],
        [10, "sentence_completion", "Conté baked rods of graphite and clay in a ______.", null, "kiln", G_R1B],
        [11, "sentence_completion", "Pencils marked “B” are soft and ______.", null, "black", G_R1B],
        [12, "sentence_completion", "Yellow was linked with ______, then thought to have the best graphite.", null, "China", G_R1B],
        [13, "sentence_completion", "Unlike pens, pencils can write when held ______.", null, "upside down|upside-down", G_R1B],
      ],
    },
    {
      skill: "reading", part: 2, title: "Farming upwards", level: "medium",
      passage: `<p><b>A</b> In a former warehouse on the edge of a city, lettuces grow in trays stacked ten levels high, lit by purple LED lamps. There is no soil and no sunlight. This is a vertical farm, one of hundreds that have opened around the world in the last decade.</p>
<p><b>B</b> Supporters argue that vertical farms use land far more efficiently than traditional fields. Because crops are grown in layers, a building can produce as much as a field many times its size. The plants are grown in water containing nutrients, a method called hydroponics, and the water is recycled, so a vertical farm may use up to ninety-five per cent less water than a conventional one.</p>
<p><b>C</b> Growing food indoors also removes many of the risks farmers face. There are no storms, droughts or frosts, and because insects are kept out, pesticides are rarely needed. Crops can be harvested all year round, and since farms can be built inside cities, vegetables can reach supermarkets within hours of being picked.</p>
<p><b>D</b> The biggest problem is energy. Sunlight is free; LED lamps are not. Lighting, heating and cooling a vertical farm can account for more than half its running costs, and if the electricity comes from fossil fuels, the environmental benefits may disappear. Several well-funded companies have closed in recent years because energy prices rose faster than they could raise their prices.</p>
<p><b>E</b> There is also a limit to what can be grown. Leafy greens and herbs are ideal: they grow quickly, are light, and sell for a high price per kilogram. Staple crops such as wheat or rice, however, need far more light and space and are cheap to buy, so producing them indoors makes little economic sense at present.</p>
<p><b>F</b> Even so, many experts believe vertical farming has a place. In countries with little fertile land or water, such as Singapore and parts of the Middle East, it can reduce dependence on imported food. Researchers are also developing lamps that use less power and robots that can plant and harvest. Vertical farms are unlikely to replace fields, they say, but they may become an important addition to them.</p>`,
      questions: [
        [14, "matching", "a reason why some companies have shut down", PARAS, ["D"], G_R2A],
        [15, "matching", "a description of the inside of a farm", PARAS, ["A"], G_R2A],
        [16, "matching", "types of crop that are unsuitable", PARAS, ["E"], G_R2A],
        [17, "matching", "countries where vertical farming is especially useful", PARAS, ["F"], G_R2A],
        [18, "matching", "the speed at which produce reaches shops", PARAS, ["C"], G_R2A],
        [19, "mcq_single", "Hydroponics means growing plants", ["A. under purple light.", "B. in water with nutrients.", "C. without any water.", "D. in recycled soil."], ["B"], G_R2B],
        [20, "mcq_single", "Why are pesticides rarely needed?", ["A. The plants are naturally resistant.", "B. Insects are kept out.", "C. Crops are harvested quickly.", "D. The water is recycled."], ["B"], G_R2B],
        [21, "mcq_single", "According to paragraph D, energy may cancel out environmental benefits if", ["A. lamps are left on all night.", "B. farms are too large.", "C. electricity comes from fossil fuels.", "D. prices fall."], ["C"], G_R2B],
        [22, "mcq_single", "Leafy greens suit vertical farms partly because they", ["A. need little water.", "B. sell for a high price per kilogram.", "C. can be stored for a long time.", "D. grow without light."], ["B"], G_R2B],
        [23, "mcq_multiple", "Questions 23–24: Which TWO advantages of vertical farms are mentioned?", ["A. They use less water.", "B. They need fewer workers.", "C. They are not affected by bad weather.", "D. They are cheap to build.", "E. They can grow any crop."], ["A", "C"], G_R2C],
        [25, "mcq_multiple", "Questions 25–26: Which TWO developments are researchers working on?", ["A. cheaper buildings", "B. lamps using less power", "C. new types of wheat", "D. robots for planting and harvesting", "E. outdoor vertical farms"], ["B", "D"], G_R2C],
      ],
    },
    {
      skill: "reading", part: 3, title: "Does language shape the way we think?", level: "hard",
      passage: `<p>Few questions in the study of language have caused as much argument as this: does the language we speak influence how we see the world? In the 1930s, the American linguist Benjamin Lee Whorf claimed that it did, and strongly. Speakers of different languages, he argued, live in different mental worlds. His most famous example — that the Hopi people of North America have no concept of time because their language lacks certain tense forms — was later shown to be based on a misunderstanding of the language. For several decades afterwards, most researchers rejected Whorf's ideas.</p>
<p>Since the 1990s, however, a more careful version of the theory has returned, supported by experiments rather than by examples. Nobody now claims that language prevents people from thinking certain thoughts. The question is whether it makes some ways of thinking easier or more habitual.</p>
<p>Colour has been one of the most productive areas of research. Russian has two separate basic words for light blue and dark blue, where English has only one. In one study, Russian speakers were faster than English speakers at telling apart two shades when the shades fell on either side of their language's boundary. Interestingly, this advantage disappeared when participants were asked to remember a string of numbers at the same time, suggesting that the effect really did depend on language.</p>
<p>Space provides an even more striking example. Some Aboriginal communities in Australia describe locations using compass points rather than words like "left" and "right": a speaker might say that a cup is to the north-east of a plate. Speakers of such languages are remarkably good at knowing which direction they are facing, even in unfamiliar buildings. When asked to arrange objects in the same order after turning around, they keep the absolute direction rather than the order relative to their own body.</p>
<p>Number is a third case. Members of certain small communities in the Amazon whose languages have no words for exact quantities above three can match sets of objects perfectly when the objects are side by side. When the objects are hidden, however, they find it hard to reproduce exact larger numbers, which suggests that number words act as a kind of tool for memory.</p>
<p>Critics point out that many of these effects are small and appear only in laboratory tasks. Culture, education and environment may also explain some of the differences, and it is not always easy to separate them from language. Still, the evidence has convinced many researchers that language does not imprison thought, as Whorf suggested, but gently directs it. In the words of one scientist, languages differ not in what they allow us to think, but in what they oblige us to notice.</p>`,
      questions: [
        [27, "ynng", "Whorf's example about the Hopi language was accurate.", null, "NO", G_R3A],
        [28, "ynng", "Most researchers ignored Whorf's ideas for some years.", null, "YES", G_R3A],
        [29, "ynng", "Modern researchers believe language stops people having some thoughts.", null, "NO", G_R3A],
        [30, "ynng", "The Russian colour study involved more participants than any similar study.", null, "NOT GIVEN", G_R3A],
        [31, "ynng", "Some differences between groups may be caused by culture rather than language.", null, "YES", G_R3A],
        [32, "ynng", "Laboratory tasks are the best way to study language and thought.", null, "NOT GIVEN", G_R3A],
        [33, "matching", "Compared with English speakers, Russian speakers can", ENDINGS, ["B"], G_R3B],
        [34, "matching", "Speakers of some Aboriginal languages usually", ENDINGS, ["E"], G_R3B],
        [35, "matching", "People whose languages lack exact number words find it hard to", ENDINGS, ["A"], G_R3B],
        [36, "matching", "The same people are still able to", ENDINGS, ["D"], G_R3B],
        [37, "mcq_single", "Why did the Russian speakers' advantage disappear in one condition?", ["A. The shades were too similar.", "B. They had to remember numbers at the same time.", "C. The test was done in English.", "D. They were given less time."], ["B"], G_R3C],
        [38, "mcq_single", "After turning around, speakers of compass-based languages arrange objects", ["A. randomly.", "B. relative to their own body.", "C. in the same absolute direction.", "D. in alphabetical order."], ["C"], G_R3C],
        [39, "mcq_single", "The writer suggests number words work as", ["A. a tool for memory.", "B. a sign of education.", "C. a barrier to learning.", "D. a way to communicate with outsiders."], ["A"], G_R3C],
        [40, "mcq_single", "Which statement best summarises the writer's conclusion?", ["A. Whorf was completely right.", "B. Language has no effect on thought.", "C. Language guides what we pay attention to.", "D. Culture is more important than language."], ["C"], G_R3C],
      ],
    },

    /* ------------------------------- WRITING ------------------------------- */
    {
      skill: "writing", part: 1, title: "Visitors to three attractions", level: "medium", min_words: 150, word_range: "150–200, aim for 170–190", time_limit_minutes: 20,
      image_url: "/mock/charts/mt2-task1.svg",
      prompt: `<p><b>You should spend about 20 minutes on this task.</b></p>
<p>The graph below shows the number of visitors to three tourist attractions in Kendal Bay between 2016 and 2024.</p>
<p>Summarise the information by selecting and reporting the main features, and make comparisons where relevant.</p>
<p>Write at least 150 words.</p>`,
      model_answer: `<p>The line graph shows how many people visited a science museum, a botanical garden and a castle in Kendal Bay between 2016 and 2024.</p>
<p>Overall, all three attractions suffered a sharp fall in 2020, but the science museum recovered most strongly and became the most popular attraction by the end of the period, while the castle never regained its original visitor numbers.</p>
<p>In 2016 the castle was the most visited site, with 150,000 visitors, compared with 120,000 for the museum and 90,000 for the garden. By 2018 the museum had risen to 135,000, while the castle had dropped slightly to 140,000. In 2020, visitor numbers collapsed, particularly at the castle, which fell to just 40,000; the museum fell to 60,000, and the garden was least affected at 80,000.</p>
<p>After this, all three recovered. The museum reached 150,000 in 2022 and 170,000 in 2024. The castle rose to 125,000, still below its 2016 level, and the garden peaked at 110,000 before falling slightly to 105,000.</p>`,
    },
    {
      skill: "writing", part: 2, title: "Free public transport", level: "medium", min_words: 250, word_range: "250–320, aim for 260–300", time_limit_minutes: 40,
      prompt: `<p><b>You should spend about 40 minutes on this task.</b></p>
<p>Write about the following topic:</p>
<p><i>Some people think that public transport in cities should be free for everyone, paid for by taxes.</i></p>
<p>To what extent do you agree or disagree?</p>
<p>Give reasons for your answer and include any relevant examples from your own knowledge or experience.</p>
<p>Write at least 250 words.</p>`,
    },

    /* ------------------------------- SPEAKING ------------------------------ */
    {
      skill: "speaking", part: 1, title: "Reading and weather", level: "easy",
      prompt: `<p>The examiner asks you about yourself and familiar topics.</p>`,
      questions: [
        [1, "speaking_question", "Do you work or are you a student?", null, ""],
        [2, "speaking_question", "Do you enjoy reading? What kind of things do you read?", null, ""],
        [3, "speaking_question", "Did you read more when you were a child than you do now?", null, ""],
        [4, "speaking_question", "What is the weather usually like where you live?", null, ""],
        [5, "speaking_question", "Does the weather affect your mood?", null, ""],
      ],
    },
    {
      skill: "speaking", part: 2, title: "Cue card: a memorable journey", level: "medium",
      prompt: `<p><b>Describe a journey you remember well.</b></p>
<p>You should say:</p>
<ul><li>where you went</li><li>how you travelled</li><li>who you were with</li></ul>
<p>and explain why you remember this journey.</p>
<p><i>You will have 1 minute to prepare and should speak for 1–2 minutes.</i></p>`,
      questions: [],
    },
    {
      skill: "speaking", part: 3, title: "Discussion: travel and tourism", level: "hard",
      prompt: `<p>The examiner asks you more general questions related to the topic in Part 2.</p>`,
      questions: [
        [1, "speaking_question", "Why do people enjoy travelling to new places?", null, ""],
        [2, "speaking_question", "How has tourism changed in your country in recent years?", null, ""],
        [3, "speaking_question", "What problems can large numbers of tourists cause?", null, ""],
        [4, "speaking_question", "Is it better to travel alone or with others?", null, ""],
        [5, "speaking_question", "Do you think people will travel more or less in the future? Why?", null, ""],
      ],
    },
  ],
};
