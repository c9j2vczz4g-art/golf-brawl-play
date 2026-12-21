/* Penny Quest v10 content, part 2: college, Wall Street job, real estate, travel, business */
const CAREERS=[
 ['Investment banker','Helps companies raise money (like IPOs) and buy other companies. Long hours, big pay.','📈'],
 ['Sales & trading','Buys and sells stocks, bonds and more for big clients, all day, in real time.','📊'],
 ['Asset manager','Runs giant funds for pensions and regular people. Picks what to own.','🏦'],
 ['Hedge fund manager','Runs a private fund for rich clients, using bolder strategies.','🦔'],
 ['Private equity','Buys whole companies, fixes them up, sells them years later.','🏭'],
 ['Venture capitalist','Invests in tiny start-ups hoping one becomes huge.','🚀'],
 ['Equity research analyst','Studies companies and writes "buy" or "sell" reports.','🔍'],
 ['Financial advisor','Helps families plan retirement, college savings and taxes.','👪'],
 ['Corporate finance / CFO','Manages a company\'s own money: budgets, debt, cash.','💼'],
 ['Accountant / auditor','Keeps and checks the books so numbers are honest.','🧾'],
 ['Actuary','Uses math to price insurance risk. Loves statistics.','🎲'],
 ['Commercial banker','Lends money to businesses and families.','🏛️'],
 ['Real estate investor','Buys, rents and develops property.','🏠'],
 ['Quant','Writes math and code that trades automatically.','🤖'],
 ['Risk & compliance','Makes sure the firm follows the law and doesn\'t blow up.','🛡️'],
 ['Economist','Studies the whole economy: jobs, inflation, interest rates.','🌐'],
 ['Fintech founder','Builds new money apps: payments, budgeting, investing.','📱']];
const CAREER_Q=[
 ['Who helps companies go public with an IPO?',['Investment bankers','Actuaries','Auditors','Economists'],0,'Bankers organize and sell the new shares.'],
 ['Who buys whole companies, fixes them, and sells them later?',['Private equity','Commercial bankers','Economists','Actuaries'],0,'Buy, improve, sell.'],
 ['Who prices insurance risk with heavy math?',['Actuaries','Traders','VCs','CFOs'],0,'Probability pros.'],
 ['Who invests in tiny start-ups hoping one gets huge?',['Venture capitalists','Auditors','Bond traders','Advisors'],0,'High risk, home-run hunting.'],
 ['Who checks a company\'s books are honest?',['Auditors','Quants','Traders','Bankers'],0,'Independent checking.'],
 ['Who helps a family plan for retirement?',['Financial advisors','Hedge funds','Quants','Economists'],0,'Personal finance planning.'],
 ['Who writes code that trades automatically?',['Quants','Actuaries','Auditors','Realtors'],0,'Math + code.'],
 ['Who manages a company\'s own budget and cash?',['The CFO / corporate finance team','A VC','A trader','An economist'],0,'Chief Financial Officer.']];
const CLASSES=[
 {yr:1,code:'FIN 101',t:'Careers in Finance',cards:'careers',q:CAREER_Q},
 {yr:2,code:'INV 201',t:'Valuing Companies',cards:['Revenue → minus costs → profit. Profit per share is EPS.','P/E = price ÷ EPS. High P/E means big expectations.','A great company at a crazy price can still be a bad buy.','Check the moat, the debt, and whether profits are growing.'],
  q:[['EPS stands for…',['Earnings per share','Every person\'s savings','Equity price sum','Extra profit share'],0,'Profit divided by number of shares.'],['Price $60, EPS $3. P/E?',['20','3','60','180'],0,'60 ÷ 3.'],['Two companies, same growth. One P/E 15, one P/E 60. Cheaper?',['P/E 15','P/E 60','Same','Can\'t know'],0,'You pay less per dollar of profit.'],['Strongest sign of a quality business?',['Growing profits plus a strong moat','A famous CEO','Lots of ads','A cool HQ'],0,'Durable earning power.'],['Debt-to-equity of 5 means…',['Lots of borrowing compared to what owners put in','No debt','Low risk','Big dividends'],0,'Highly leveraged.'],['"Margin of safety" means…',['Buying below what you think it\'s worth, in case you\'re wrong','Buying on margin','Safety deposit box','A fee'],0,'Room for error.']]},
 {yr:3,code:'TRD 301',t:'Trading & Risk',cards:['Traders use position sizing: never risk more than a small % on one trade.','A stop-loss is a preset exit if price drops to a level.','Most day traders lose money over time, mostly from fees and emotions.','Risk-reward: only take trades where the possible win is bigger than the possible loss.'],
  q:[['Position sizing means…',['Deciding how much to put in each trade','The size of your screen','Buying every stock','Leverage'],0,'Protects you from one bad trade.'],['A stop-loss is…',['An automatic sell if price falls to a set level','A bonus','A buy signal','A tax'],0,'Limits damage.'],['Risk $10 to maybe make $30. Risk-reward ratio?',['1:3','3:1','1:1','10:30 is bad'],0,'Win could be 3x the loss.'],['Most long-term research on day traders shows…',['Most lose money','Most get rich','All break even','It\'s guaranteed'],0,'It\'s really hard.'],['Short selling is…',['Betting a price will fall','Buying short companies','A quick buy','A dividend'],0,'Losses can be unlimited.'],['What is volatility?',['How much a price swings','A type of bond','A fee','Profit'],0,'Big swings = big volatility.']]},
 {yr:4,code:'PRT 401',t:'Building a Portfolio',cards:['Asset allocation: how much in stocks, bonds and cash.','Younger investors usually hold more stocks; they have time to recover.','Rebalance once a year to get back to your target mix.','Keep fees low. A 1% fee can eat about a quarter of your money over 30 years.'],
  q:[['Asset allocation is…',['Your mix of stocks, bonds and cash','Picking one stock','Your budget','A tax'],0,'The biggest driver of risk.'],['Why do young investors often hold more stocks?',['Decades to ride out crashes','Stocks never fall','Bonds are illegal','No reason'],0,'Time is the cushion.'],['Rebalancing means…',['Selling some winners and buying laggards to restore your target mix','Selling everything','Never touching it','Borrowing'],0,'Keeps risk steady.'],['Why do fees matter so much?',['They compound against you every year','They don\'t','They\'re refunded','They grow your money'],0,'Small fee, big bite.'],['A simple, strong beginner portfolio?',['Low-fee index funds','One meme stock','All crypto','All cash'],0,'Diversified and cheap.'],['Net worth =',['What you own minus what you owe','Your salary','Your bank balance','Your house'],0,'The real scoreboard.']]}];
const ROASTS=['"Did you study, or just vibe?" 😂','"Bro got a GPA like a stock in a bear market." 📉','"Even Professor Gloom predicted that grade." ☔','"You treated the final like a meme stock: all hype, no fundamentals." 🚀💥','"Your grade is a red candle, my guy." 🕯️','"Tilly\'s calculator scored higher than you." 🧮'];
const ESSAY=[{p:'Prompt 1: Why do you want to study finance?',o:[['Because I want to understand how money works and help my family build wealth.',3],['So I can get rich fast and buy a Lambo.',0],['My parents told me to.',1]]},
 {p:'Prompt 2: Tell us about a mistake you learned from.',o:[['I lost coins chasing a hot tip, so now I research before I buy.',3],['I don\'t make mistakes.',0],['I forgot my homework once.',1]]},
 {p:'Prompt 3: What would you do with $1,000?',o:[['Build an emergency fund, then invest the rest in a diversified index fund.',3],['Put it all on MoonCheese Coin.',0],['Spend it on sneakers.',1]]}];
const INTERVIEW=[{p:'Dean Redwood: "Hmm. Explain compound interest to me like I\'m five."',o:[['"Your money earns money, and then THAT money earns money too, like a snowball rolling downhill."',3],['"It\'s when interest is complicated."',0],['"Banks pay you sometimes."',1]]},
 {p:'Dean Redwood: "A friend begs you to put your savings into his crypto coin. What do you do?"',o:[['"I\'d ask what it actually does, and only risk money I could lose. Probably no."',3],['"All in! Friends don\'t lie."',0],['"Ask my mom."',1]]},
 {p:'Dean Redwood: "Why should Tree University pick YOU?"',o:[['"I work hard, I learn from mistakes, and I want to help my team win on the field AND in class."',3],['"Because I\'m the best. Obviously."',0],['"Idk."',0]]}];
const GB_PHONE=[{p:'HR: "Tell me about a time you worked on a team."',o:[['"In Tree U football I had to read defenses and trust my receivers. When we lost, I owned my mistakes and studied film."',3],['"I prefer working alone. Teams slow me down."',0],['"I was on a team once."',1]]},
 {p:'HR: "Why Goldbridge & Co.?"',o:[['"You\'re known for great training and I want to learn markets from the best."',3],['"The money."',1],['"My friend\'s dad works here."',0]]},
 {p:'HR: "What\'s your biggest weakness?"',o:[['"I used to rush decisions. Now I write down my reasoning before I act."',3],['"I work too hard."',1],['"I don\'t have any."',0]]}];
const GB_TECH=[
 ['If interest rates rise, what happens to bond prices?',['They fall','They rise','Nothing','They double'],0,'Inverse relationship.'],
 ['What are the three main financial statements?',['Income statement, balance sheet, cash flow statement','Bank, tax and receipt','Stock, bond and fund','Profit, loss and luck'],0,'The holy trinity of accounting.'],
 ['Revenue $100M, costs $80M. Profit margin?',['20%','80%','100%','8%'],0,'20 ÷ 100.'],
 ['A company has $50 share price and 10M shares. Market cap?',['$500 million','$50 million','$5 million','$5 billion'],0,'50 × 10M.'],
 ['What does a P/E of 10 vs 40 usually suggest?',['Market expects more growth from the P/E 40 company','The P/E 10 company is bigger','Nothing','P/E 40 is cheaper'],0,'Higher multiple = higher expectations.'],
 ['What is diversification?',['Spreading investments to reduce risk','Buying one stock','Using leverage','Day trading'],0,'Basic but essential.'],
 ['Why might a stock fall after GOOD earnings?',['Results were below what investors expected','Good earnings always drop stocks','Random rule','Taxes'],0,'Expectations matter.'],
 ['What is an IPO?',['A company\'s first sale of shares to the public','A bond','A tax','A bank loan'],0,'Initial public offering.']];
const GB_PITCH=[{p:'Superday: "Pitch me one stock in 30 seconds."',o:[['"Rail Runner: nobody can build new tracks, it raises prices every year, steady profits, fair P/E."',3],['"MoonCheese Coin. It\'s going to the moon."',0],['"GreenChip because everyone talks about it."',1]]},
 {p:'Superday: "What\'s the biggest risk to your pitch?"',o:[['"A recession would cut shipping volumes, and it has some debt."',3],['"There are no risks."',0],['"The CEO could get bored."',1]]},
 {p:'Superday: "The market drops 10% tomorrow. What do you tell a nervous client?"',o:[['"Stay calm, review the plan, and remember drops like this are normal over long periods."',3],['"Sell everything!"',0],['"Don\'t answer their calls."',0]]}];
const RANKS=[{n:'Analyst',pay:120,days:0},{n:'Associate',pay:200,days:6},{n:'Vice President',pay:320,days:14},{n:'Director',pay:480,days:24},{n:'Managing Director',pay:750,days:36}];
const PROPS=[
 {k:'pv',n:'Palos Verdes cliffside villa',where:'California, USA',e:'🌊',p:32000,night:900,occ:.62,cost:.0006,city:null,d:'Ocean views from every room. Surfers wave at you.'},
 {k:'manh',n:'Manhattan penthouse',where:'New York, USA',e:'🗽',p:45000,night:1200,occ:.75,cost:.0007,city:'nyc',d:'Above the city lights. Doorman included.'},
 {k:'amalfi',n:'Amalfi Coast villa',where:'Amalfi, Italy',e:'🍋',p:28000,night:850,occ:.58,cost:.0006,city:'italy',d:'Lemon trees, sea views, a pastel staircase to the beach.'},
 {k:'dubai',n:'Dubai marina condo',where:'Dubai, UAE',e:'🏙️',p:22000,night:600,occ:.7,cost:.0005,city:'dubai',d:'Floor 60. The pool is in the sky.'},
 {k:'paris',n:'Paris apartment',where:'Paris, France',e:'🥐',p:18000,night:420,occ:.8,cost:.0005,city:'paris',d:'Tiny, charming, tower view from the balcony.'},
 {k:'chalet',n:'Swiss ski chalet',where:'Swiss Alps',e:'⛷️',p:20000,night:700,occ:.45,cost:.0006,city:'alps',d:'Packed in winter. Empty-ish in summer.'},
 {k:'maui',n:'Hawaii beach house',where:'Hawaii, USA',e:'🌺',p:26000,night:780,occ:.66,cost:.0006,city:'hawaii',d:'Steps from the sand. Sea turtles visit.'},
 {k:'sydney',n:'Sydney harbour flat',where:'Sydney, Australia',e:'🦘',p:16000,night:380,occ:.72,cost:.0005,city:'sydney',d:'Watch the ferries go by.'},
 {k:'tokyo',n:'Tokyo micro-apartment',where:'Tokyo, Japan',e:'🗼',p:6000,night:150,occ:.85,cost:.0004,city:'tokyo',d:'Tiny but always booked.'},
 {k:'london',n:'London townhouse',where:'London, England',e:'💂',p:24000,night:550,occ:.7,cost:.0006,city:'london',d:'Red door, black railings, very proper.'},
 {k:'ranch',n:'Texas ranch',where:'Texas, USA',e:'🤠',p:9000,night:260,occ:.5,cost:.0005,city:'texas',d:'500 acres, a barn, and Hank as a neighbor.'},
 {k:'cabin',n:'Iceland northern-lights cabin',where:'Iceland',e:'🌌',p:7000,night:240,occ:.6,cost:.0005,city:'iceland',d:'Glass roof. Aurora on the ceiling.'},
 {k:'rio',n:'Rio beachfront condo',where:'Rio de Janeiro, Brazil',e:'🏖️',p:8000,night:200,occ:.68,cost:.0005,city:'rio',d:'Samba below, ocean ahead.'},
 {k:'mumbai',n:'Mumbai sea-view flat',where:'Mumbai, India',e:'🌇',p:5000,night:120,occ:.78,cost:.0004,city:'mumbai',d:'Sunsets over the bay.'}];
/* new destinations. o: spots [label, kind, data]. kinds: talk, villain, food, shop, prop, gossip, quiz, special */
const NEWDEST={
 paris:{n:'Paris, France',e:'🥐',p:500,lv:4,sky:'linear-gradient(#cfe0ff,#fbf4ea)',ground:'#cbb894',bg:'paris',
  spots:[['Iron Tower lookout','talk',['flamingo','wow','The famous iron tower was built for a world\'s fair in 1889 and was supposed to be temporary! Paris is home to big luxury brands. Luxury companies have strong pricing power: rich customers keep buying even when prices rise.']],['Professor Gloom\'s café','villain','gloom'],['Croissant bakery','food',['Croissant & cocoa','🥐',8,35]],['Boutique: trench coats','shop','paris'],['Apartment for sale','prop','paris']]},
 alps:{n:'Swiss Alps',e:'🏔️',p:600,lv:5,sky:'linear-gradient(#bfe0ff,#f4faff)',ground:'#f4f7fb',bg:'alps',
  spots:[['Swiss bank vault','talk',['dee','ok','Switzerland is famous for banking and for its own currency, the franc. Investors often buy francs as a "safe haven" in scary times, just like gold.']],['The Dino CEO\'s fax office','villain','dino'],['Fondue hut','food',['Cheese fondue','🫕',10,40]],['Ski chalet for sale','prop','chalet'],['Ski race (Fast Trader)','fast']]},
 singapore:{n:'Singapore',e:'🦁',p:650,lv:5,sky:'linear-gradient(#ffd9e6,#fff4f0)',ground:'#bcd9c4',bg:'singapore',
  spots:[['Port lookout','talk',['otter','wow','Singapore is one of the busiest shipping ports on Earth. When world trade slows, ports, shipping companies and railroads feel it first. They\'re like an early warning system for the economy.']],['Accounting tower','villain','chameleon'],['Trading floor','villain','octo'],['Hawker food stall','food',['Chicken rice','🍚',6,35]],['👂 Rooftop bar chatter','gossip']]},
 sydney:{n:'Sydney, Australia',e:'🦘',p:700,lv:6,sky:'linear-gradient(#bfe6ff,#effaff)',ground:'#e8d9b0',bg:'sydney',
  spots:[['Harbour (Competitor Kraken!)','villain','kraken'],['Mining company office','talk',['hank','ok','Australia digs up iron ore, coal and gold and sells it to the world. Countries rich in commodities see their economies swing with commodity prices.']],['Surf shop: scuba suits','shop','sydney'],['Harbour flat for sale','prop','sydney'],['Meat pie stand','food',['Meat pie','🥧',7,35]]]},
 rio:{n:'Rio de Janeiro, Brazil',e:'🏖️',p:650,lv:6,sky:'linear-gradient(#ffe0b8,#fff6e6)',ground:'#f2d79a',bg:'rio',
  spots:[['Beach (Sir Tips-a-Lot!)','villain','parrot'],['Currency stand','talk',['dee','ok','Brazil uses the real. Emerging-market currencies can swing a lot. If the real drops 20% vs the dollar, Brazilian stocks lose 20% for a US investor even if they didn\'t move locally! That\'s currency risk.']],['Pirate shop','shop','rio'],['Beachfront condo','prop','rio'],['Açaí bowl','food',['Açaí bowl','🫐',7,35]]]},
 cairo:{n:'Cairo, Egypt',e:'🐪',p:700,lv:7,sky:'linear-gradient(#ffe2a8,#fff7e0)',ground:'#e8c98a',bg:'cairo',
  spots:[['The Great Pyramids','talk',['moss','ok','Built about 4,500 years ago. Hmm. Patience, the builders had. Generations, it took. Like compounding, great things are.']],['Grand bazaar (Valuation Vulture!)','villain','vulture'],['Safari outfitter','shop','cairo'],['Falafel cart','food',['Falafel wrap','🧆',6,35]],['Suez shipping lesson','talk',['otter','wow','About 12% of world trade sails through the Suez Canal nearby. When it got blocked by a giant stuck ship in 2021, shipping costs jumped around the world.']]]},
 hawaii:{n:'Hawaii, USA',e:'🌺',p:550,lv:4,sky:'linear-gradient(#a8e6ff,#f0fbff)',ground:'#f2e2b0',bg:'hawaii',
  spots:[['Henrietta\'s farm','villain','hen'],['Lei shop: flower crowns','shop','hawaii'],['Beach house for sale','prop','maui'],['Shave ice stand','food',['Rainbow shave ice','🍧',6,30]],['Tourism lesson','talk',['otter','happy','Tourism is Hawaii\'s biggest industry. When the economy is strong, people travel. When it slows, hotels and airlines feel it fast.']]]},
 iceland:{n:'Iceland',e:'🌌',p:750,lv:7,sky:'linear-gradient(#1d2a4a,#5a6a9a)',ground:'#dfe6ee',bg:'iceland',dark:1,
  spots:[['Hot spring (Bubble Blower!)','villain','puffer'],['2008 bank collapse lesson','talk',['dee','sad','In 2008 Iceland\'s three biggest banks collapsed. They had borrowed about 10 times the size of the whole country\'s economy! The currency crashed. It\'s a famous lesson about leverage.']],['Viking shop','shop','iceland'],['Aurora cabin for sale','prop','cabin'],['Hot dog stand','food',['Icelandic hot dog','🌭',6,30]]]},
 mumbai:{n:'Mumbai, India',e:'🌇',p:600,lv:6,sky:'linear-gradient(#ffd2a8,#fff1e0)',ground:'#d9b88a',bg:'mumbai',
  spots:[['Print shop (Dilution Dodo!)','villain','dodo'],['Stock exchange','talk',['ziggy','wow','Mumbai has one of the oldest stock exchanges in Asia, opened in 1875. India is one of the fastest-growing big economies. Fast growth can mean big opportunity and big swings.']],['Sea-view flat for sale','prop','mumbai'],['Street food','food',['Vada pav','🍔',5,35]],['👂 Tea stall chatter','gossip']]},
 space:{n:'Space Station',e:'🛰️',p:3000,lv:12,st:2,sky:'#0b1026',ground:'#3a4357',bg:'space',dark:1,
  spots:[['🐊 DARK GATOR\'S LAIR','villain','gator'],['SpaceLift mission control','talk',['ziggy','wow','Space companies spend billions before earning anything. Investors buy them for future dreams. That makes them extremely volatile.']],['Space suit shop','shop','space'],['Freeze-dried ice cream','food',['Space ice cream','🍨',12,40]]]},
 texas:{n:'Texas Oil Country',e:'🤠',p:450,lv:3,sky:'linear-gradient(#ffd7a0,#fff2dc)',ground:'#d9a066',bg:'texas',
  spots:[['Hank\'s ranch','talk',['hank','happy','Howdy, partner! Out here, oil is everything. When oil\'s high, towns boom. When it crashes, everyone tightens their belt. Want to see the rig?']],['Gusher Oil rig tour','factory','energy'],['🚚 Escort the oil truck','chase'],['Oil field (Cyclical Crab!)','villain','crab'],['BBQ shack','food',['Brisket plate','🍖',9,45]],['Ranch outfitter','shop','texas'],['Ranch for sale','prop','ranch']]}
};
const BIZ=[{k:'lemon',n:'Lemonade cart',e:'🍋',p:500,rev:60},{k:'truck',n:'Taco food truck',e:'🌮',p:2000,rev:220},{k:'sneaker',n:'Sneaker resale shop',e:'👟',p:6000,rev:600},{k:'app',n:'Budgeting app start-up',e:'📱',p:12000,rev:1100}];
const BIZ_STAGES=[{n:'Tiny shop',need:0},{n:'Local favorite',need:3000},{n:'Regional chain',need:12000},{n:'Venture-backed',need:35000},{n:'Ready to go public',need:90000}];
const BIZ_EVENTS=[
 {t:'A customer asks if you\'ll hire their cousin.',o:[['Hire after a real interview',{growth:.04,morale:5},'Good hires grow businesses.'],['Hire without checking',{growth:-.03},'Bad hires are expensive.']]},
 {t:'Ingredient costs jump 20%.',o:[['Raise prices a little',{growth:.01,margin:.02},'Pricing power keeps margins healthy.'],['Shrink portions (shrinkflation)',{growth:-.05,margin:.03},'Customers notice. Brand takes a hit.'],['Eat the cost',{margin:-.05},'Profit margin shrinks.']]},
 {t:'An influencer offers a paid post.',o:[['Pay for it (spend 10% of cash)',{cash:-.1,growth:.08},'Marketing can work if your product is good.'],['Skip it',{},'Saving cash is valid too.']]},
 {t:'A rival opens across the street with lower prices.',o:[['Build a moat: loyalty card + better quality',{growth:.05,margin:-.01},'Moats protect you from price wars.'],['Cut prices in half',{growth:.02,margin:-.08},'Price wars hurt everyone.']]},
 {t:'A bank offers you a big loan to expand.',o:[['Borrow a moderate amount',{cash:.2,debt:.2,growth:.06},'Debt can fuel growth if returns beat interest.'],['Borrow the maximum!',{cash:.6,debt:.7,growth:.08},'Lord Leverage approves. Risky!'],['No debt',{},'Slower but safer.']]},
 {t:'Your best employee wants a raise.',o:[['Give it',{morale:10,margin:-.01},'Keeping great people is worth it.'],['Say no',{morale:-15,growth:-.02},'Turnover is costly.']]},
 {t:'A health inspector visits.',o:[['You kept everything clean',{growth:.02},'Compliance protects your brand.']]},
 {t:'A venture capitalist offers money for 20% of your company.',o:[['Accept',{cash:.5,equity:-.2,growth:.1},'You own less, but can grow faster.'],['Decline',{},'You keep 100% ownership.']]},
 {t:'An economic slowdown hits. Customers spend less.',o:[['Cut waste, keep quality',{growth:-.02},'Lean businesses survive recessions.'],['Panic and fire everyone',{growth:-.08,morale:-20},'Baron Von Panic would be proud. Not good.']]},
 {t:'You could open a second location.',o:[['Open it (spend 25% of cash)',{cash:-.25,growth:.12},'Expansion = growth, if demand is real.'],['Not yet',{},'Patience is fine.']]}];
const ORG=[['CEO','Chief Executive Officer: sets the strategy, answers to the board.'],['CFO','Chief Financial Officer: money, budgets, reporting to investors.'],['COO','Chief Operating Officer: runs day-to-day operations.'],['CTO','Chief Technology Officer: builds the tech.'],['CMO','Chief Marketing Officer: brand and customers.'],['Board of directors','Elected by shareholders to watch over the CEO.'],['Shareholders','The owners. That\'s you, once you buy shares!']];
