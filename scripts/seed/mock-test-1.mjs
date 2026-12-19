// Explotar Mock Test 1 — original content written for Explotar IELTS Academy.
// Follows the IELTS Academic format (4 listening sections, 3 reading passages, 2 writing tasks,
// 3 speaking parts). All texts, conversations and questions are new; nothing is copied.
//
// Question lines: [number, type, prompt, options?, answers]
//   answers: string (variants with "|") or array of option ids.

export const MOCK_1 = {
  title: "Explotar Mock Test 1",
  slug: "explotar-mock-test-1",
  category: "Practice",
  level: "medium",
  sets: [
    /* ------------------------------ LISTENING ------------------------------ */
    {
      skill: "listening", part: 1, title: "Joining a sports centre", level: "easy",
      instructions: "Questions 1–10. Complete the form. Write ONE WORD AND/OR A NUMBER for each answer.",
      transcript: `<p><b>Receptionist:</b> Good morning, Riverside Sports Centre. How can I help?</p>
<p><b>Daniel:</b> Hi, I'd like to join the centre, please. Can I do that over the phone?</p>
<p><b>Receptionist:</b> Of course. I'll just fill in the form for you. Could I have your name first?</p>
<p><b>Daniel:</b> It's Daniel Price. That's P-R-I-C-E.</p>
<p><b>Receptionist:</b> Thank you, Mr Price. And your address?</p>
<p><b>Daniel:</b> Fourteen Hawthorn Road. Hawthorn is H-A-W-T-H-O-R-N.</p>
<p><b>Receptionist:</b> Lovely. And the postcode?</p>
<p><b>Daniel:</b> BR4 7KT.</p>
<p><b>Receptionist:</b> And a contact number?</p>
<p><b>Daniel:</b> My mobile is oh-seven-nine-four-five, three-one-eight, two-oh-six.</p>
<p><b>Receptionist:</b> So that's 07945 318206. Now, which type of membership were you thinking of? We have individual, couple and family.</p>
<p><b>Daniel:</b> Well, I was going to get an individual one, but my wife and two kids would like to come too, so I think the family membership makes more sense.</p>
<p><b>Receptionist:</b> Good choice. The family membership is forty-two pounds a month. It used to be forty-eight, but we've reduced it this year.</p>
<p><b>Daniel:</b> That's reasonable. Is there a joining fee?</p>
<p><b>Receptionist:</b> Normally it's twenty pounds, but we don't charge it if you pay by direct debit rather than by card each month.</p>
<p><b>Daniel:</b> Direct debit is fine. And are classes included?</p>
<p><b>Receptionist:</b> Most of them. Which ones are you interested in?</p>
<p><b>Daniel:</b> I've heard you run swimming lessons, but actually it's yoga I'd really like to try.</p>
<p><b>Receptionist:</b> Yoga's included. Before you start, every new member has a short induction with a trainer. We do them on Tuesdays and Thursdays.</p>
<p><b>Daniel:</b> Tuesday evenings are bad for me. Thursday, please.</p>
<p><b>Receptionist:</b> I'll put you down for Thursday. When you come in, please bring something that shows your address — a bank letter or a bill is fine — so we can make your membership card.</p>
<p><b>Daniel:</b> No problem. Thanks for your help.</p>`,
      questions: [
        [1, "blanks", "Name: Daniel ______", null, "Price"],
        [2, "blanks", "Address: 14 ______ Road", null, "Hawthorn"],
        [3, "blanks", "Postcode: ______", null, "BR4 7KT|BR47KT"],
        [4, "blanks", "Mobile: 07945 ______", null, "318206|318 206"],
        [5, "blanks", "Type of membership: ______", null, "family"],
        [6, "blanks", "Monthly fee: £ ______", null, "42|forty-two|forty two"],
        [7, "blanks", "No joining fee if paying by ______ debit", null, "direct"],
        [8, "blanks", "Class he wants to try: ______", null, "yoga"],
        [9, "blanks", "Induction day: ______", null, "Thursday"],
        [10, "blanks", "Bring proof of ______ for the membership card", null, "address"],
      ],
    },
    {
      skill: "listening", part: 2, title: "Greenfield Community Garden", level: "medium",
      transcript: `<p>Hello everyone and welcome to Greenfield Community Garden. I'm Maria, and I coordinate the volunteers here. Let me tell you a little about how we work.</p>
<p>The garden opened eight years ago on land that used to be a car park. The local council owns the land, but the garden is run entirely by volunteers — we don't have any paid staff at all. Most of our money comes from selling vegetables at the Saturday market, although we also receive a small grant from a local supermarket.</p>
<p>Now, what do we expect from volunteers? We don't ask you to come every week. What we do ask is that you tell us in advance when you're coming, using the sign-in sheet online, so we know how many people to plan for. You don't need any experience — we'll teach you everything — and we provide all the tools, so please don't bring your own. The one thing you must bring is sensible shoes, as the ground can be muddy.</p>
<p>Our biggest challenge at the moment is water. Last summer was very dry, and we spent far too much on the water bill, so this year we've installed tanks to collect rainwater from the roof of the shed.</p>
<p>Let me tell you about our regular activities. On Monday mornings we run a session for local schools, where children plant seeds and learn about insects. Wednesday is our composting day — that's when we turn the compost heaps, which is hard work but very satisfying. The cooking club meets on Friday evenings and uses whatever we've harvested that week. On Saturdays most volunteers are busy at the market stall, so that's when we need extra help with selling. And on Sunday afternoons we hold a quiet session for people who simply want to relax in the garden and do some gentle weeding.</p>`,
      questions: [
        [11, "mcq_single", "What was on the site before the garden?", ["A. a school", "B. a car park", "C. a market"], ["B"], "Questions 11–15: Choose the correct letter, A, B or C."],
        [12, "mcq_single", "Who runs the garden?", ["A. the local council", "B. paid gardeners", "C. volunteers"], ["C"], "Questions 11–15: Choose the correct letter, A, B or C."],
        [13, "mcq_single", "Most of the garden's money comes from", ["A. selling produce.", "B. a supermarket grant.", "C. membership fees."], ["A"], "Questions 11–15: Choose the correct letter, A, B or C."],
        [14, "mcq_single", "Volunteers are asked to", ["A. come every week.", "B. bring their own tools.", "C. say beforehand when they will come."], ["C"], "Questions 11–15: Choose the correct letter, A, B or C."],
        [15, "mcq_single", "What change has been made because of last summer?", ["A. Rainwater is now collected.", "B. Fewer vegetables are grown.", "C. The shed has a new roof."], ["A"], "Questions 11–15: Choose the correct letter, A, B or C."],
        [16, "matching", "school session", ["A. Monday", "B. Wednesday", "C. Friday", "D. Saturday", "E. Sunday"], ["A"], "Questions 16–20: On which day does each activity take place? Choose A–E."],
        [17, "matching", "turning the compost", ["A. Monday", "B. Wednesday", "C. Friday", "D. Saturday", "E. Sunday"], ["B"], "Questions 16–20: On which day does each activity take place? Choose A–E."],
        [18, "matching", "cooking club", ["A. Monday", "B. Wednesday", "C. Friday", "D. Saturday", "E. Sunday"], ["C"], "Questions 16–20: On which day does each activity take place? Choose A–E."],
        [19, "matching", "help needed with selling", ["A. Monday", "B. Wednesday", "C. Friday", "D. Saturday", "E. Sunday"], ["D"], "Questions 16–20: On which day does each activity take place? Choose A–E."],
        [20, "matching", "relaxing session with light weeding", ["A. Monday", "B. Wednesday", "C. Friday", "D. Saturday", "E. Sunday"], ["E"], "Questions 16–20: On which day does each activity take place? Choose A–E."],
      ],
    },
    {
      skill: "listening", part: 3, title: "A project on food packaging", level: "medium",
      transcript: `<p><b>Tutor:</b> So, Anna and Leo, how is your project on food packaging going?</p>
<p><b>Anna:</b> Quite well, I think. We decided to focus on supermarkets rather than restaurants, because there's more data available.</p>
<p><b>Leo:</b> We originally wanted to look at the whole country, but that was too much, so we're only comparing three supermarkets in our own city.</p>
<p><b>Tutor:</b> Sensible. How are you collecting your information?</p>
<p><b>Anna:</b> We started with an online questionnaire for shoppers, but very few people answered it. So now we're visiting the shops and counting the packaging on a fixed list of twenty products.</p>
<p><b>Tutor:</b> And what have you found so far?</p>
<p><b>Leo:</b> The biggest surprise was fruit. We expected it to be sold loose, but in two of the shops nearly all the apples were in plastic bags.</p>
<p><b>Anna:</b> Whereas bread was mostly in paper, which was better than we thought.</p>
<p><b>Tutor:</b> Interesting. What will you do about the shoppers' views, now that the questionnaire didn't work?</p>
<p><b>Leo:</b> We're going to interview a few shoppers at the entrance instead. The manager of one shop has agreed to that.</p>
<p><b>Tutor:</b> Good. Now, for your presentation, I'd suggest you open with a single striking figure rather than a long introduction.</p>
<p><b>Anna:</b> We could use the weight of packaging we collected from one basket of shopping — it was over six hundred grams.</p>
<p><b>Tutor:</b> Perfect. And your final section?</p>
<p><b>Leo:</b> We want to end with recommendations. The main one is that shops should offer refill stations for things like rice and pasta.</p>
<p><b>Anna:</b> And we'll suggest a small discount for customers who bring their own containers.</p>
<p><b>Tutor:</b> Make sure your graphs are clear. Last year's groups used too many colours. Keep it to two or three.</p>
<p><b>Leo:</b> We'll do that. The deadline is the twelfth of May, isn't it?</p>
<p><b>Tutor:</b> That's right — and submit the written report through the library website, not by email.</p>`,
      questions: [
        [21, "mcq_single", "Why did the students choose supermarkets?", ["A. They are easier to visit.", "B. More data is available.", "C. Their tutor suggested it."], ["B"], "Questions 21–25: Choose the correct letter, A, B or C."],
        [22, "mcq_single", "What is the scope of the project?", ["A. three supermarkets in one city", "B. supermarkets across the country", "C. one supermarket over a year"], ["A"], "Questions 21–25: Choose the correct letter, A, B or C."],
        [23, "mcq_single", "Why did they change their research method?", ["A. The questionnaire was too long.", "B. Few people replied to the questionnaire.", "C. The shops did not allow it."], ["B"], "Questions 21–25: Choose the correct letter, A, B or C."],
        [24, "mcq_single", "What surprised them most?", ["A. the packaging of fruit", "B. the packaging of bread", "C. the price of loose food"], ["A"], "Questions 21–25: Choose the correct letter, A, B or C."],
        [25, "mcq_single", "How will they now find out shoppers' views?", ["A. by email", "B. by interviewing them", "C. through the shop manager"], ["B"], "Questions 21–25: Choose the correct letter, A, B or C."],
        [26, "sentence_completion", "The presentation will begin with the ______ of packaging from one basket.", null, "weight", "Questions 26–30: Complete the sentences. Write ONE WORD AND/OR A NUMBER for each answer."],
        [27, "sentence_completion", "They will recommend ______ stations for rice and pasta.", null, "refill", "Questions 26–30: Complete the sentences. Write ONE WORD AND/OR A NUMBER for each answer."],
        [28, "sentence_completion", "Customers with their own containers could get a ______.", null, "discount", "Questions 26–30: Complete the sentences. Write ONE WORD AND/OR A NUMBER for each answer."],
        [29, "sentence_completion", "Graphs should use no more than two or three ______.", null, "colours|colors", "Questions 26–30: Complete the sentences. Write ONE WORD AND/OR A NUMBER for each answer."],
        [30, "sentence_completion", "The report must be submitted through the ______ website.", null, "library", "Questions 26–30: Complete the sentences. Write ONE WORD AND/OR A NUMBER for each answer."],
      ],
    },
    {
      skill: "listening", part: 4, title: "Lecture: the history of shared bicycles", level: "hard",
      transcript: `<p>Today I'm going to talk about public bicycle-sharing schemes, which you now see in hundreds of cities, and how they developed.</p>
<p>The first scheme appeared in Amsterdam in 1965. A group of activists painted fifty bicycles white and left them unlocked around the city for anyone to use. Unfortunately, the idea failed within weeks, mainly because of theft — and the police actually removed many of the bikes, saying they encouraged it.</p>
<p>The second generation arrived in the 1990s, most famously in Copenhagen. These bikes were released from special stands, and users had to insert a coin, rather like a supermarket trolley. The bikes were built with unusual parts so that they could not be sold. However, because users were anonymous, many bikes were still never returned.</p>
<p>The third generation solved this problem with technology. From the early 2000s, users needed a membership card, so the system always knew who had taken each bike. Paris introduced one of the largest schemes in 2007, with around twenty thousand bikes. Rides became cheap for short trips — often the first thirty minutes were free — which encouraged people to return bikes quickly.</p>
<p>The most recent development is the dockless bike. Instead of returning it to a station, users simply lock it anywhere using a phone app, and the bike's location is tracked by GPS. This is very convenient, but it has created a new problem: bikes left blocking pavements. Some cities now require users to park inside painted boxes, and they charge a fine if they don't.</p>
<p>So what are the benefits? Research suggests these schemes mostly replace short trips that would otherwise be made by bus or on foot, not by car, so the effect on traffic is smaller than people hoped. The clearest benefit is for health: regular users take more exercise. The main challenge for operators is cost — moving bikes from full stations to empty ones, called redistribution, can be the largest single expense.</p>`,
      questions: [
        [31, "blanks", "First scheme: Amsterdam, 1965 — fifty bikes painted ______", null, "white", "Questions 31–40: Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer."],
        [32, "blanks", "It failed mainly because of ______", null, "theft", "Questions 31–40: Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer."],
        [33, "blanks", "Second generation (Copenhagen): bikes released by inserting a ______", null, "coin", "Questions 31–40: Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer."],
        [34, "blanks", "Unusual ______ stopped the bikes being sold", null, "parts", "Questions 31–40: Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer."],
        [35, "blanks", "Third generation: users need a membership ______", null, "card", "Questions 31–40: Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer."],
        [36, "blanks", "Paris (2007): about ______ bikes", null, "20000|20,000|twenty thousand", "Questions 31–40: Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer."],
        [37, "blanks", "Dockless bikes: located by ______", null, "GPS", "Questions 31–40: Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer."],
        [38, "blanks", "Users who park outside painted boxes may pay a ______", null, "fine", "Questions 31–40: Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer."],
        [39, "blanks", "Clearest benefit: better ______", null, "health", "Questions 31–40: Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer."],
        [40, "blanks", "Biggest cost: moving bikes between stations, called ______", null, "redistribution", "Questions 31–40: Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer."],
      ],
    },

    /* ------------------------------- READING ------------------------------- */
    {
      skill: "reading", part: 1, title: "Bees on the rooftops", level: "easy",
      passage: `<p>Twenty years ago, few city dwellers would have imagined keeping bees. Today, hives can be found on the roofs of hotels, offices and even opera houses in cities from London to Tokyo. Urban beekeeping has grown so quickly that some ecologists have started to ask whether there are now too many bees in certain cities.</p>
<p>Part of the appeal is surprising: cities can be good places for bees. Parks, gardens, street trees and railway banks provide a wide variety of flowers that bloom at different times of year. In the countryside, by contrast, large farms often grow a single crop, so bees may find plenty of food for a few weeks and very little for the rest of the season. Pesticide use is also generally lower in urban areas. Several studies have found that hives in cities produce more honey than those on nearby farmland.</p>
<p>Businesses have been quick to see the benefits. A rooftop hive is a visible sign that a company cares about the environment, and staff often enjoy helping with the honey harvest. Some hotels serve honey from their own roofs at breakfast. Beekeeping courses in cities are frequently fully booked months in advance.</p>
<p>However, the honeybee is only one of many species that pollinate plants. In Britain alone there are around 270 species of wild bee, most of which live alone rather than in large colonies. These wild bees depend on the same flowers as honeybees. When too many hives are placed in a small area, honeybees — which forage in large numbers and can fly several kilometres — may take most of the available nectar and pollen. Researchers in Paris found that in districts with the highest number of hives, wild bees visited flowers less often.</p>
<p>Disease is another concern. Hives that are close together can pass infections to one another, and inexperienced keepers may not recognise the early signs of illness. Some city councils have responded by asking beekeepers to register their hives, so that outbreaks can be traced more easily.</p>
<p>Many experts now argue that people who want to help bees should start by planting flowers rather than buying a hive. Native plants that flower early in spring and late in autumn are especially valuable, because these are the times when food is scarce. Leaving small areas of bare soil and dead wood also provides nesting places for wild species. As one ecologist put it, "The best thing you can do for bees is often not to keep them."</p>`,
      questions: [
        [1, "tfng", "Urban beekeeping has become popular in many cities around the world.", null, "TRUE", "Questions 1–6: Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN."],
        [2, "tfng", "Flowers in cities are available over a longer period than on many farms.", null, "TRUE", "Questions 1–6: Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN."],
        [3, "tfng", "City honey usually tastes better than country honey.", null, "NOT GIVEN", "Questions 1–6: Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN."],
        [4, "tfng", "Most wild bee species in Britain live in large colonies.", null, "FALSE", "Questions 1–6: Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN."],
        [5, "tfng", "Research in Paris linked large numbers of hives with fewer visits by wild bees.", null, "TRUE", "Questions 1–6: Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN."],
        [6, "tfng", "Every city council now requires beekeepers to register their hives.", null, "FALSE", "Questions 1–6: Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN."],
        [7, "sentence_completion", "On large farms, bees may have food for only a few ______.", null, "weeks", "Questions 7–13: Complete the sentences. Choose NO MORE THAN TWO WORDS from the passage for each answer."],
        [8, "sentence_completion", "Cities generally use fewer ______ than the countryside.", null, "pesticides", "Questions 7–13: Complete the sentences. Choose NO MORE THAN TWO WORDS from the passage for each answer."],
        [9, "sentence_completion", "Some hotels offer honey from their roofs at ______.", null, "breakfast", "Questions 7–13: Complete the sentences. Choose NO MORE THAN TWO WORDS from the passage for each answer."],
        [10, "sentence_completion", "Honeybees can fly ______ to find food.", null, "several kilometres|several kilometers", "Questions 7–13: Complete the sentences. Choose NO MORE THAN TWO WORDS from the passage for each answer."],
        [11, "sentence_completion", "New keepers may miss the early signs of ______.", null, "illness", "Questions 7–13: Complete the sentences. Choose NO MORE THAN TWO WORDS from the passage for each answer."],
        [12, "sentence_completion", "Experts suggest planting flowers instead of buying a ______.", null, "hive", "Questions 7–13: Complete the sentences. Choose NO MORE THAN TWO WORDS from the passage for each answer."],
        [13, "sentence_completion", "Bare soil and ______ give wild bees places to nest.", null, "dead wood", "Questions 7–13: Complete the sentences. Choose NO MORE THAN TWO WORDS from the passage for each answer."],
      ],
    },
    {
      skill: "reading", part: 2, title: "The return of the night train", level: "medium",
      passage: `<p><b>A</b> For much of the twentieth century, sleeper trains were a normal way to travel across Europe. Passengers boarded in the evening, slept in a small cabin and woke up in another country. By the early 2000s, however, many of these services had disappeared. Cheap flights had made air travel faster and often less expensive, and railway companies found the trains costly to run.</p>
<p><b>B</b> The economics of night trains are difficult. A sleeper carriage carries far fewer passengers than an ordinary seated carriage, because beds take up more space. The trains also run only once a day in each direction, so expensive equipment stands unused for many hours. Staff must be paid for overnight work, and in some countries railways charge high fees for every train that uses their tracks, regardless of how many people are on board.</p>
<p><b>C</b> In the last decade, however, the night train has made a surprising comeback. Austria's national railway took over several routes that other operators had abandoned and expanded them into a network reaching Germany, Italy, Switzerland and the Netherlands. New companies have also appeared, some of them started by travellers who simply missed the old services.</p>
<p><b>D</b> The main reason for this revival is concern about the climate. A journey by train produces only a fraction of the emissions of the same journey by air, and many travellers now consider this when they plan a trip. Some governments have encouraged the change: France, for example, has banned certain short domestic flights where a train alternative of under two and a half hours exists.</p>
<p><b>E</b> Supporters also point to advantages that have nothing to do with the environment. A night train turns travel time into sleeping time, and it usually arrives in the city centre rather than at an airport far outside it. For business travellers, this can mean arriving fresh for a morning meeting without paying for a hotel.</p>
<p><b>F</b> Yet the future of the night train is far from certain. Tickets can be expensive, especially for a private cabin, and services are sometimes cancelled because of engineering work. Many of the carriages in use are old and uncomfortable, and new ones take years to build. Unless governments are willing to reduce track fees or support the trains in other ways, some observers fear that the current boom may not last.</p>`,
      questions: [
        [14, "heading_matching", "Paragraph A", ["i. Why the trains are expensive to operate", "ii. A decline after years of popularity", "iii. Comfort compared with flying", "iv. Benefits beyond the environment", "v. Growth led by one national railway", "vi. Doubts about what lies ahead", "vii. Environmental worries drive demand", "viii. A new generation of carriages"], ["ii"], "Questions 14–19: Choose the correct heading for each paragraph from the list of headings below."],
        [15, "heading_matching", "Paragraph B", ["i. Why the trains are expensive to operate", "ii. A decline after years of popularity", "iii. Comfort compared with flying", "iv. Benefits beyond the environment", "v. Growth led by one national railway", "vi. Doubts about what lies ahead", "vii. Environmental worries drive demand", "viii. A new generation of carriages"], ["i"], "Questions 14–19: Choose the correct heading for each paragraph from the list of headings below."],
        [16, "heading_matching", "Paragraph C", ["i. Why the trains are expensive to operate", "ii. A decline after years of popularity", "iii. Comfort compared with flying", "iv. Benefits beyond the environment", "v. Growth led by one national railway", "vi. Doubts about what lies ahead", "vii. Environmental worries drive demand", "viii. A new generation of carriages"], ["v"], "Questions 14–19: Choose the correct heading for each paragraph from the list of headings below."],
        [17, "heading_matching", "Paragraph D", ["i. Why the trains are expensive to operate", "ii. A decline after years of popularity", "iii. Comfort compared with flying", "iv. Benefits beyond the environment", "v. Growth led by one national railway", "vi. Doubts about what lies ahead", "vii. Environmental worries drive demand", "viii. A new generation of carriages"], ["vii"], "Questions 14–19: Choose the correct heading for each paragraph from the list of headings below."],
        [18, "heading_matching", "Paragraph E", ["i. Why the trains are expensive to operate", "ii. A decline after years of popularity", "iii. Comfort compared with flying", "iv. Benefits beyond the environment", "v. Growth led by one national railway", "vi. Doubts about what lies ahead", "vii. Environmental worries drive demand", "viii. A new generation of carriages"], ["iv"], "Questions 14–19: Choose the correct heading for each paragraph from the list of headings below."],
        [19, "heading_matching", "Paragraph F", ["i. Why the trains are expensive to operate", "ii. A decline after years of popularity", "iii. Comfort compared with flying", "iv. Benefits beyond the environment", "v. Growth led by one national railway", "vi. Doubts about what lies ahead", "vii. Environmental worries drive demand", "viii. A new generation of carriages"], ["vi"], "Questions 14–19: Choose the correct heading for each paragraph from the list of headings below."],
        [20, "mcq_single", "According to paragraph B, sleeper carriages", ["A. need more staff than seated carriages.", "B. hold fewer people than seated carriages.", "C. are used several times a day.", "D. are cheaper to build than seated carriages."], ["B"], "Questions 20–23: Choose the correct letter, A, B, C or D."],
        [21, "mcq_single", "Some new night train companies were started by", ["A. former airline staff.", "B. national governments.", "C. people who missed earlier services.", "D. hotel owners."], ["C"], "Questions 20–23: Choose the correct letter, A, B, C or D."],
        [22, "mcq_single", "France has banned some short flights when", ["A. a train journey of under 2.5 hours is available.", "B. the plane is less than half full.", "C. a night train runs on the same route.", "D. the flight produces high emissions."], ["A"], "Questions 20–23: Choose the correct letter, A, B, C or D."],
        [23, "mcq_single", "Business travellers may benefit because they", ["A. can work on the train.", "B. receive discounts.", "C. do not need to pay for a hotel.", "D. travel in private cabins."], ["C"], "Questions 20–23: Choose the correct letter, A, B, C or D."],
        [24, "short_answer", "What kind of travel had made flying cheaper and faster by the early 2000s?", null, "cheap flights", "Questions 24–26: Answer the questions. Choose NO MORE THAN TWO WORDS from the passage for each answer."],
        [25, "short_answer", "Where do night trains usually arrive, compared with airports?", null, "city centre|the city centre|city center", "Questions 24–26: Answer the questions. Choose NO MORE THAN TWO WORDS from the passage for each answer."],
        [26, "short_answer", "What sometimes causes services to be cancelled?", null, "engineering work", "Questions 24–26: Answer the questions. Choose NO MORE THAN TWO WORDS from the passage for each answer."],
      ],
    },
    {
      skill: "reading", part: 3, title: "Why waiting feels so long", level: "hard",
      passage: `<p>Most people have had the experience of choosing a queue at the supermarket, only to watch the one next to it move faster. Waiting is a common part of modern life, yet our experience of it depends far less on the actual time involved than on how that time feels. Over the past four decades, psychologists have tried to explain why some waits seem endless while others pass almost unnoticed.</p>
<p>One of the earliest contributions came from David Maister, a business researcher who in the 1980s proposed a set of principles about waiting. Among them was the idea that unoccupied time feels longer than occupied time. This explains why many hotels place mirrors beside lifts: guests who are looking at themselves complain less about slow lifts. Maister also argued that uncertain waits feel longer than known, finite ones — a person told that a train will arrive in twelve minutes is usually calmer than one given no information at all.</p>
<p>Later work by the psychologist Shirley Chen examined fairness. In her experiments, participants were far more annoyed by a short wait in which someone pushed in ahead of them than by a longer wait in which everyone was treated equally. A single line serving several counters, she found, is generally preferred to separate lines for each counter, even when the average waiting time is the same, because no one can be "unlucky" in their choice of queue.</p>
<p>A third line of research has focused on what happens at the end of a wait. Studies led by Marco Ruiz suggest that people's memory of an experience is shaped mainly by its final moments. A wait that ends with a pleasant surprise — such as being served earlier than expected — is remembered more positively than one with a shorter overall duration but a frustrating ending. For this reason, some companies deliberately overestimate waiting times, so that customers are pleased when the real wait turns out to be shorter.</p>
<p>Not all researchers accept this strategy. The economist Hannah Osei has warned that if estimates are always too high, customers quickly learn to ignore them, and trust in the organisation may suffer. She also points out that an exaggerated estimate can make some people leave the queue altogether, which may be bad for business.</p>
<p>Finally, some scientists have looked beyond psychology to physical comfort. Research by Tom Willis showed that people standing in uncomfortable conditions — such as heat or noise — consistently overestimated how long they had waited, while those who were seated in a quiet room gave estimates close to the real time. Willis concluded that improving the waiting environment may be cheaper than shortening the wait itself.</p>`,
      questions: [
        [27, "ynng", "The actual length of a wait is the most important factor in how people experience it.", null, "NO", "Questions 27–31: Do the following statements agree with the views of the writer? Write YES, NO or NOT GIVEN."],
        [28, "ynng", "Research into waiting has been carried out for about forty years.", null, "YES", "Questions 27–31: Do the following statements agree with the views of the writer? Write YES, NO or NOT GIVEN."],
        [29, "ynng", "Mirrors beside lifts make the lifts work faster.", null, "NO", "Questions 27–31: Do the following statements agree with the views of the writer? Write YES, NO or NOT GIVEN."],
        [30, "ynng", "Supermarkets lose more customers because of queues than any other type of shop.", null, "NOT GIVEN", "Questions 27–31: Do the following statements agree with the views of the writer? Write YES, NO or NOT GIVEN."],
        [31, "ynng", "People are usually calmer when they know how long a wait will last.", null, "YES", "Questions 27–31: Do the following statements agree with the views of the writer? Write YES, NO or NOT GIVEN."],
        [32, "matching", "Unfair treatment can be more upsetting than a long wait.", ["A. David Maister", "B. Shirley Chen", "C. Marco Ruiz", "D. Hannah Osei", "E. Tom Willis"], ["B"], "Questions 32–36: Match each finding with the correct researcher, A–E."],
        [33, "matching", "The way a wait ends affects how it is remembered.", ["A. David Maister", "B. Shirley Chen", "C. Marco Ruiz", "D. Hannah Osei", "E. Tom Willis"], ["C"], "Questions 32–36: Match each finding with the correct researcher, A–E."],
        [34, "matching", "Overestimated waiting times can damage trust.", ["A. David Maister", "B. Shirley Chen", "C. Marco Ruiz", "D. Hannah Osei", "E. Tom Willis"], ["D"], "Questions 32–36: Match each finding with the correct researcher, A–E."],
        [35, "matching", "Time with nothing to do seems longer.", ["A. David Maister", "B. Shirley Chen", "C. Marco Ruiz", "D. Hannah Osei", "E. Tom Willis"], ["A"], "Questions 32–36: Match each finding with the correct researcher, A–E."],
        [36, "matching", "Uncomfortable surroundings make waits seem longer.", ["A. David Maister", "B. Shirley Chen", "C. Marco Ruiz", "D. Hannah Osei", "E. Tom Willis"], ["E"], "Questions 32–36: Match each finding with the correct researcher, A–E."],
        [37, "mcq_single", "According to Chen, one line for several counters is preferred because", ["A. it is always faster.", "B. nobody can choose the wrong queue.", "C. it needs fewer staff.", "D. customers can talk to each other."], ["B"], "Questions 37–40: Choose the correct letter, A, B, C or D."],
        [38, "mcq_single", "Why do some companies overestimate waiting times?", ["A. to reduce the number of customers", "B. to make customers pleased when the wait is shorter", "C. to give staff more time", "D. because accurate estimates are impossible"], ["B"], "Questions 37–40: Choose the correct letter, A, B, C or D."],
        [39, "mcq_single", "Osei believes an exaggerated estimate may cause some people to", ["A. complain to managers.", "B. arrive earlier next time.", "C. leave the queue.", "D. stop trusting other shops."], ["C"], "Questions 37–40: Choose the correct letter, A, B, C or D."],
        [40, "mcq_single", "What is Willis's main conclusion?", ["A. Waits should always be shortened.", "B. Seated customers spend more money.", "C. A better waiting environment may cost less than a shorter wait.", "D. Noise has no effect on how long a wait feels."], ["C"], "Questions 37–40: Choose the correct letter, A, B, C or D."],
      ],
    },

    /* ------------------------------- WRITING ------------------------------- */
    {
      skill: "writing", part: 1, title: "Cycling to work", level: "medium", min_words: 150, word_range: "150–200, aim for 170–190", time_limit_minutes: 20,
      image_url: "/mock/charts/mt1-task1.svg",
      prompt: `<p><b>You should spend about 20 minutes on this task.</b></p>
<p>The chart below shows the percentage of workers who cycled to work in four cities in 2005 and 2025.</p>
<p>Summarise the information by selecting and reporting the main features, and make comparisons where relevant.</p>
<p>Write at least 150 words.</p>`,
      model_answer: `<p>The bar chart compares the proportion of employees who commuted by bicycle in four cities in 2005 and 2025.</p>
<p>Overall, cycling became more common in three of the four cities, with Northport showing by far the largest increase, while Westford was the only city where it declined.</p>
<p>In 2005, Eastvale had the highest share of cycling commuters at 14%, followed by Westford at 9% and Northport at 6%. Southbury had the lowest figure, with only 3% of workers travelling by bike.</p>
<p>Twenty years later, the picture had changed considerably. Northport tripled its figure to 18%, overtaking Eastvale, which rose only slightly to 15%. Southbury also saw substantial growth, reaching 11%. In contrast, the proportion of cyclists in Westford fell by more than half, from 9% to 4%, making it the city with the lowest rate in 2025.</p>`,
    },
    {
      skill: "writing", part: 2, title: "Working from home", level: "medium", min_words: 250, word_range: "250–320, aim for 260–300", time_limit_minutes: 40,
      prompt: `<p><b>You should spend about 40 minutes on this task.</b></p>
<p>Write about the following topic:</p>
<p><i>Many companies now allow employees to work from home for part or all of the week. Some people believe this is good for both workers and employers, while others think it causes more problems than it solves.</i></p>
<p>Discuss both these views and give your own opinion.</p>
<p>Give reasons for your answer and include any relevant examples from your own knowledge or experience.</p>
<p>Write at least 250 words.</p>`,
    },

    /* ------------------------------- SPEAKING ------------------------------ */
    {
      skill: "speaking", part: 1, title: "Home town and daily routine", level: "easy",
      prompt: `<p>The examiner asks you about yourself and familiar topics.</p>`,
      questions: [
        [1, "speaking_question", "Where is your home town, and what is it like?", null, ""],
        [2, "speaking_question", "What do you like most about living there?", null, ""],
        [3, "speaking_question", "How has your home town changed in recent years?", null, ""],
        [4, "speaking_question", "What does a typical weekday look like for you?", null, ""],
        [5, "speaking_question", "Do you prefer mornings or evenings? Why?", null, ""],
        [6, "speaking_question", "Is there anything you would like to change about your daily routine?", null, ""],
      ],
    },
    {
      skill: "speaking", part: 2, title: "Cue card: a useful skill", level: "medium",
      prompt: `<p><b>Describe a skill you learned that has been useful to you.</b></p>
<p>You should say:</p>
<ul><li>what the skill is</li><li>when and how you learned it</li><li>who helped you learn it</li></ul>
<p>and explain why this skill has been useful to you.</p>
<p><i>You will have 1 minute to prepare and should speak for 1–2 minutes.</i></p>`,
      questions: [],
    },
    {
      skill: "speaking", part: 3, title: "Discussion: learning skills", level: "hard",
      prompt: `<p>The examiner asks you more general questions related to the topic in Part 2.</p>`,
      questions: [
        [1, "speaking_question", "Which skills do you think young people need most today?", null, ""],
        [2, "speaking_question", "Is it better to learn a skill from a teacher or by yourself, for example online?", null, ""],
        [3, "speaking_question", "Why do some adults find it hard to learn new skills?", null, ""],
        [4, "speaking_question", "Should schools teach practical skills such as cooking or managing money?", null, ""],
        [5, "speaking_question", "How might technology change the skills people need in the future?", null, ""],
      ],
    },
  ],
};
