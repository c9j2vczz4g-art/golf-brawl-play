/* Penny Quest content */
const UNITS=[
 {t:'Money basics',d:'What investing actually is.',col:'#19b37d',lessons:[
  {id:'b1',t:'What is investing?',e:'🌱',q:[
   ["What do you own when you buy one share of a company's stock?",["A tiny piece of the company","A loan the company must pay back","A job at the company","A coupon for its products"],0,"A share is a slice of ownership. If the company grows and earns more, your slice is usually worth more."],
   ["Your savings account pays 1% a year, but prices go up 3% a year. What happens to your money?",["It buys less stuff each year","It buys more stuff each year","Nothing changes","It doubles"],0,"That's inflation. Money sitting still slowly loses buying power, which is one big reason people invest."],
   ["What does \"compound interest\" mean?",["Earning returns on your past returns too","Paying interest twice","A bank fee","Interest only on the first deposit"],0,"Your gains start earning their own gains. It's slow at first, then snowballs."],
   ["$1,000 grows 10% a year for 2 years. About how much do you have?",["$1,210","$1,200","$1,100","$2,000"],0,"Year 1: $1,000 → $1,100. Year 2: 10% of $1,100 is $110, so $1,210. That extra $10 is compounding."]]},
  {id:'b2',t:'Stocks, bonds and funds',e:'🧺',q:[
   ["What is a bond?",["A loan to a company or government that pays you interest","A share of ownership","A type of cryptocurrency","A savings account"],0,"With a bond you're the lender. You get interest and your money back at the end, if the borrower doesn't default."],
   ["What does an S&P 500 index fund do?",["Buys the 500 big US companies in the index for you","Picks the 5 best stocks","Guarantees a profit","Only buys tech stocks"],0,"One purchase spreads your money across hundreds of companies. That's why it's a favorite for beginners."],
   ["Why do investors diversify?",["So one bad pick can't sink everything","To pay more fees","To make the account harder to track","It's required by law"],0,"Spreading money out means a single company going bust only hurts a little."],
   ["Which usually swings more in the short run?",["Stocks","Government bonds","A savings account","Cash under your bed"],0,"Stocks have historically grown more over long periods, but they bounce around a lot more along the way."]]}]},
 {t:'Long-term investing',d:'The slow, boring way that actually works.',col:'#4b8df8',lessons:[
  {id:'l1',t:'Time is your superpower',e:'⏳',q:[
   ["Why does starting to invest young matter so much?",["More years for compounding to work","Young people get better prices","Stocks only go up for teens","Banks give young people bonuses"],0,"Every extra year lets your gains earn more gains. Time does most of the heavy lifting."],
   ["What is dollar-cost averaging?",["Investing the same amount on a schedule, no matter the price","Buying only when prices are low","Selling a little each month","Converting dollars to another currency"],0,"Putting in, say, $50 every month means you automatically buy more shares when prices are low."],
   ["The market drops 20%. For a long-term index investor, what has usually worked best historically?",["Keep investing as planned","Sell everything","Stop investing forever","Move it all into one hot stock"],0,"Big drops have always eventually recovered for broad markets so far, and people who sold near the bottom locked in their losses. No guarantee, but history is on the side of patience."],
   ["Over long periods, which has historically grown the most in the US?",["Stocks","Bonds","Cash","Gold coins in a safe"],0,"Over many decades US stocks have beaten bonds and cash, with plenty of scary drops along the way."]]},
  {id:'l2',t:'Fees and accounts',e:'🧾',q:[
   ["What is a fund's expense ratio?",["A yearly fee, as a percent of your money in the fund","The fund's profit","A one-time sign-up fee","The price of one share"],0,"A 0.03% fee costs $3 a year per $10,000. A 1% fee costs $100. Over decades, that difference gets huge."],
   ["Why can a 1% yearly fee hurt so much?",["It's charged every year and compounds against you","It's only charged once","It's actually a bonus","It doesn't matter at all"],0,"Fees come out of your money every year, and the money they take never gets to compound for you."],
   ["What's the big perk of a Roth IRA?",["Qualified withdrawals in retirement are tax-free","It guarantees returns","You can spend it anytime with no rules","It has no contribution limit"],0,"You put in money you've already paid tax on, and qualified growth comes out tax-free later. You need earned income from a job to contribute."],
   ["Your job offers a 401(k) match. What's usually smart?",["Put in at least enough to get the full match","Ignore it","Only use it after age 50","Put in exactly $1"],0,"A match is basically free money from your employer, an instant 50% or 100% return on what you put in."]]}]},
 {t:'Small budget, big start',d:'Making money work when you don\'t have much.',col:'#ff6f4f',lessons:[
  {id:'m1',t:'Start with what you have',e:'🐷',q:[
   ["You have a credit card charging 25% interest and $200 extra. Best move?",["Pay down the card","Invest it in stocks","Buy a lottery ticket","Keep it in your wallet"],0,"Paying off 25% interest is like a guaranteed 25% return. No investment reliably beats that."],
   ["What are fractional shares?",["Buying part of one share with a small amount","Shares that are broken","Shares only for rich people","A type of bond"],0,"Many brokerages let you invest $5 into a $500 stock. You don't need a lot to start."],
   ["What's an emergency fund for?",["Surprise costs, so you don't go into debt","Buying stocks on sale","Vacations","Lending to friends"],0,"A few months of expenses in savings keeps one bad week from turning into credit card debt."],
   ["In the 50/30/20 budget, what is the 20%?",["Savings and paying off debt","Fun stuff","Rent and food","Taxes"],0,"50% needs, 30% wants, 20% savings and debt payoff. It's a starting point, not a law."]]},
  {id:'m2',t:'Making more money',e:'💼',q:[
   ["Which side hustle needs almost no money to start?",["Tutoring, pet sitting or yard work","Opening a restaurant","Buying a rental house","Starting a car dealership"],0,"Selling your time and skills costs nothing to start. That first money can then go into savings and investing."],
   ["What does \"pay yourself first\" mean?",["Save a set amount before spending on anything else","Buy yourself a treat every payday","Pay your bills last","Never pay taxes"],0,"Automating savings right when money comes in means you never \"forget\" to save."],
   ["A video promises \"guaranteed 20% a month\" from a trading bot. What is it most likely?",["A scam","A smart investment","A bank account","A government program"],0,"20% a month would turn $100 into nearly $900 in a year. Real investments don't guarantee anything close to that."],
   ["What is \"lifestyle creep\"?",["Spending more every time you earn more","A slow-moving stock","A savings trick","A tax rule"],0,"If your spending rises as fast as your pay, you never get ahead. Raise your savings when you get a raise."]]}]},
 {t:'Finance jobs',d:'Who does what on Wall Street and beyond.',col:'#8b5cf6',lessons:[
  {id:'j1',t:'The classic roles',e:'🏦',q:[
   ["What does an investment banker mainly do?",["Helps companies raise money and buy or merge with other companies","Runs a local bank branch","Sets interest rates","Prints money"],0,"They advise on big deals like IPOs and mergers. Famous for long hours and high pay."],
   ["What does a financial analyst do?",["Studies companies and numbers to guide decisions","Handles cash at a bank","Writes tax laws","Designs credit cards"],0,"Analysts build spreadsheets, models and reports to answer: is this a good investment or decision?"],
   ["What does an actuary do?",["Uses math and statistics to price risk, often for insurance","Runs a stock exchange","Audits restaurants","Trades crypto"],0,"Actuaries figure out how likely things are, like car crashes, so insurers can set prices. Lots of math exams, very stable career."],
   ["What does a financial planner or advisor do?",["Helps people plan savings, investing and retirement","Predicts stock prices","Works only for the government","Collects taxes"],0,"They help regular people and families make a money plan. Good ones explain their fees clearly."]]},
  {id:'j2',t:'More paths into finance',e:'🧮',q:[
   ["What is a \"quant\"?",["Someone who builds math and computer models for investing","A type of bond","A bank teller","A tax form"],0,"Quants mix coding, statistics and finance. Lots of them studied math, physics or computer science."],
   ["What does a CPA (certified public accountant) do?",["Prepares and checks financial records and taxes","Trades stocks all day","Sets the price of gold","Runs a hedge fund"],0,"Every company needs accountants. It's one of the most dependable finance careers."],
   ["What does a portfolio manager do?",["Decides what a fund buys and sells","Designs bank logos","Manages a company's office space","Repairs ATMs"],0,"They're responsible for how a pool of money is invested, and they're judged against an index."],
   ["Which skill shows up in almost every finance job?",["Spreadsheets like Excel","Juggling","Graphic design","Cooking"],0,"Excel or Google Sheets, plus clear communication and comfort with numbers, open a lot of doors."]]}]},
 {t:'Reading the market',d:'Why prices move, and how to spot hype.',col:'#e5a300',lessons:[
  {id:'r1',t:'Why prices move',e:'📈',q:[
   ["What mostly moves a stock's price day to day?",["Buyers and sellers changing their expectations about the future","The CEO choosing a price","The government setting it","The company's logo"],0,"A price is just the last deal between a buyer and a seller. It moves when expectations about future profits change."],
   ["Interest rates rise. What usually happens to stocks?",["They often fall","They always double","Nothing ever","They stop trading"],0,"Higher rates make borrowing pricier and safe savings more attractive, so investors pay less for stocks."],
   ["What does \"priced in\" mean?",["Expected news is already reflected in the price","The price is on sale","The stock is free","The company raised prices"],0,"If everyone expected good news, the stock may not move when it arrives. Surprises move prices."],
   ["A company beats profit estimates but warns next year will be weak. The stock…",["Can easily fall","Must go up","Is frozen","Gets delisted"],0,"Investors care about the future more than the past. A weak outlook can outweigh a good quarter."]]},
  {id:'r2',t:'Hype and red flags',e:'🚩',q:[
   ["What is the P/E ratio?",["Share price divided by earnings per share","Profit plus expenses","Price of energy","Percent of employees"],0,"It shows how many dollars investors pay for $1 of yearly profit. Higher often means bigger growth hopes, or hype."],
   ["What's a bear market?",["Prices falling 20% or more from a high","A market for selling animals","A very good year","A holiday sale"],0,"Bull = rising, bear = falling 20%+. Both happen many times in a lifetime."],
   ["An influencer is hyping a tiny stock you've never heard of. Biggest risk?",["A pump and dump: they sell after you buy","It's definitely a hidden gem","Nothing, influencers are regulated advisors","You'll get free shares"],0,"In a pump and dump, promoters buy early, hype it, then sell to the people who rushed in."],
   ["What is FOMO in investing?",["Fear of missing out, buying because everyone else is","A type of fund","A bank rule","A stock exchange"],0,"FOMO makes people buy at the top. A plan beats a feeling."]]}]}
];
const NEWS=[
 ["Central bank raises interest rates by half a percent, more than expected","What do stocks usually do on news like this?",["Fall","Rise","Nothing"],0,"Higher rates make borrowing more expensive and safe savings more attractive. A bigger-than-expected hike is a surprise, and surprises move prices."],
 ["PhoneCo beats profit estimates and raises its forecast for the year","What likely happens to PhoneCo's stock?",["Rises","Falls","Gets halted"],0,"Beating expectations AND raising the outlook is the best combo. Investors care most about the future."],
 ["Oil-producing nations agree to cut how much oil they pump","What happens to airline stocks?",["They often fall","They soar","Nothing"],0,"Less oil supply pushes oil prices up. Jet fuel is a huge cost for airlines, so their profits get squeezed."],
 ["Report shows inflation cooled to its lowest level in two years","How do stocks usually react?",["Rise","Fall","Nothing"],0,"Cooler inflation raises hopes the central bank can cut rates, which tends to help stocks."],
 ["Big chipmaker warns that AI chip demand is slowing","What happens to other chip stocks?",["They often fall too","They jump","Only the chipmaker moves"],0,"When one company in an industry warns, investors assume rivals face the same problem. That's called contagion."],
 ["Retailer beats profit estimates but warns holiday sales will be weak","What can happen to the stock?",["It can fall","It must rise","It splits"],0,"Last quarter is the past. A weak outlook for the biggest shopping season matters more to investors."],
 ["Drug company's new medicine fails its final clinical trial","What usually happens to a small drug company's stock?",["Drops sharply","Rises","Nothing"],0,"A small drug company's value can depend on one medicine. A failed trial can wipe out half or more of the value in a day."],
 ["Hurricane shuts down several Gulf Coast oil refineries","What happens to gasoline prices?",["Likely rise","Likely fall","Nothing"],0,"Less refining means less gasoline supply while demand stays the same, so prices go up."],
 ["Tech giant announces a $50 billion stock buyback","What does the stock tend to do?",["Rise","Fall","Nothing"],0,"Buying back shares means fewer shares, so each remaining share owns a bigger slice. It also signals confidence."],
 ["Company says it is under investigation for accounting fraud","What happens to the stock?",["Falls hard","Rises","Nothing"],0,"If investors can't trust the numbers, they can't value the company. Fraud news often causes huge drops."],
 ["Unemployment unexpectedly jumps","How do stocks often react?",["Often fall on recession worries","Always soar","Never move"],0,"Fewer people working means less spending and lower profits. Sometimes hopes for rate cuts soften the drop, which is why markets can be confusing."],
 ["Streaming service loses subscribers for the first time ever","What likely happens to its stock?",["Falls","Rises","Nothing"],0,"Growth companies are priced on growth. When growth reverses, investors rethink what the company is worth."]
];

const STORY=[
 {id:'c1',t:'Special Delivery',e:'📦',bg:'#ffe9df',steps:[
  ['lines',[['narr',null,'PART SIX: PIP. The rescue.'],['narr',null,'📍 Pip\'s house. 7:02 AM.'],['bull','happy','Stocks only go UP, Bernie!','📈'],['bear','sad','Sock. Under. Rock.','🧦'],['narr',null,'DING DONG.'],['narr',null,'*A box. A note. One tiny peach leaf.*','📦'],['note',null,'We got the Peach. 500 coins by Sunday or she gets BAKED. – D.C.'],['pip','wow','LIL\' PEACHES?!'],['bear','sad','I knew it. I always know.'],['bun','ok','Breathe. Every right answer fills the Peach Fund.','🍑'],['bun','happy','Lesson one. Go.']]],
  ['lesson','b1'],
  ['lines',[['narr',null,'*Pip picks up the leaf. Something\'s written on the back.*','🍃'],['note',null,'"Pip, the rats are broke. Follow the money. — P"'],['pip','wow','She\'s ALIVE. And she\'s SMART.'],['narr',null,'📞 Phone rings. Heavy breathing.'],['boss','smug','Tick tock, bean.']]]]},
 {id:'c2',t:'CheddarCoin',e:'🪙',bg:'#e9f0ff',steps:[
  ['lines',[['squeak','smug','Psst. CheddarCoin. 1000% guaranteed.','🪙'],['bull','wow','Bro… that\'s like Moon Cheese.'],['squeak','smug','Act NOW! Four seconds left!']]],
  ['choice',{q:'Squeak wants the Peach Fund in CheddarCoin. What do you do?',o:[['All in! 1000%!',0,'It crashes 99%. Squeak was the seller. "Guaranteed" + "act now" = scam.'],['Ask who\'s selling it',1,'"Uh… my boss." That\'s a pump and dump.'],['Walk away',2,'It crashes 10 minutes later. Bruno high-fives you.']]}],
  ['lesson','m2'],
  ['lines',[['photo',null,'*A Polaroid drops from Squeak\'s pocket: Peaches tied to a wooden spoon. "TASTY."*'],['pip','angry','We\'re coming, Peaches.','🔥']]]]},
 {id:'c3',t:'The Golden Cheese Fund',e:'💼',bg:'#fff4d6',steps:[
  ['lines',[['gouda','smug','Golden Cheese Fund! Only 5% a year!','💼'],['bun','ok','My index fund: 0.05%.'],['bear','ok','My sock: 0%.']]],
  ['choice',{q:'Where should the Peach Fund grow?',o:[['Golden Cheese Fund',0,'The fee eats your growth. Gouda buys a gold cheese grater.'],['Bernie\'s sock',1,'Safe from crashes. Not from inflation. Or floods.'],['Cheap index fund',2,'Tiny fees. Hundreds of companies. Boring wins.']]}],
  ['lesson','l2'],
  ['check',{need:250,bad:[['narr',null,'*The mailbox is warm. Why is it warm.*'],['photo',null,'*Peaches. A rolling pin. A pie dish.*'],['note',null,'Falling behind, bean. – D.C.'],['bear','wow','The oven mitt is WAVING, Pip.']],good:[['note',null,'Impressive, bean. Don\'t get cocky. – D.C.'],['bull','happy','He\'s SCARED!']]}]]},
 {id:'c4',t:'The Great Panic',e:'📉',bg:'#ffe3e3',steps:[
  ['lines',[['boss','smug','THE MARKET IS CRASHING! Sell to me! Cheap!','📢'],['bear','wow','SELL EVERYTHING!'],['bull','happy','BORROW AND BUY MORE!'],['bun','ok','Notice who\'s yelling "crash"?']]],
  ['choice',{q:'Prices are down 20%. What do you do?',o:[['Sell it all to Don',0,'He buys cheap. Prices recover. Don takes a fondue bath.'],['Borrow to buy more',0,'Another 10% drop. The loan comes due. Ouch.'],['Stay calm, keep the plan',2,'Broad markets have recovered from drops like this before. Don grinds his teeth.']]}],
  ['lesson','l1'],
  ['lines',[['pigeon','ok','Officer Coo. Nothing to see here. Move along.','🕊️'],['narr',null,'*Cheese crumbs on his badge.*'],['pip','wow','…Coo works for DON.']]]]},
 {id:'c5',t:'The Hustle',e:'🍋',bg:'#fffbd1',steps:[
  ['lines',[['pip','sad','We\'re still short.'],['bun','happy','Then we EARN it.'],['bull','happy','I walk dogs. Eight at once.','🐕'],['bear','ok','I guard things. Menacingly.'],['pip','happy','Lemonade stand. LET\'S GO.','🍋']]],
  ['choice',{q:'The crew earned 60 coins. Now what?',o:[['Giant celebration cake',0,'Delicious. Gone. Bernie ate most of it.'],['Save most, small treat',2,'Pay yourself first. That\'s how small money grows.'],['Lend it to Squeak',0,'He buys fedoras. Never seen again.']]}],
  ['lesson','m1'],
  ['lines',[['narr',null,'*An envelope in the mailbox. From… Ledger?*','✉️'],['bun','wow','The Don\'s BOOKS. Every scam. Every coin.'],['bun','happy','The Pigeon Chief will LOVE this.']]],
  ['check',{need:400,bad:[['photo',null,'*One photo: an oven dial. 350°.*'],['note',null,'Preheating. – D.C.'],['bull','sad','I don\'t like this game anymore.']],good:[['bun','happy','We\'re close. Tomorrow we end this.'],['pip','happy','Hold on, Peaches.']]}]]},
 {id:'c6',t:'The Cheese Factory',e:'🧀',bg:'#ece4ff',steps:[
  ['lines',[['narr',null,'📍 Midnight. The cheese factory. Smells like feet.'],['bun','ok','One last lesson. Spot the hype.']]],
  ['lesson','r2'],
  ['gate',{need:500,
   pass:[['lines',[['boss','smug','The bean brought the coins.','🪙'],['pip','ok','500. Let her go.'],['boss','smug','New price: ONE THOUSAND. Inflation, kid.'],['peach','sad','PIIIP!']]],
    ['choice',{q:'Don doubled the price. Coo is crooked. What now?',o:[['Promise 1,000',0,'"Next week it\'s 2,000." Paying cheaters teaches them to ask for more.'],['Call Officer Coo',0,'Coo helps Don count your money. Remember who he works for?'],['Signal Chief Feathers',2,'WOO-WOO! Pigeons EVERYWHERE. Bernie bursts out of a cheese barrel!']]}],
    ['lines',[['chief','ok','Don Cheddar: kidnapping, fraud, and 40 years of unpaid TAXES.','🧾'],['boss','angry','THE BUNNY AND HER RECEIPTS!'],['ledger','ok','Sorry, sir. I kept good books.','📒'],['peach','happy','PIP!!!'],['bull','sad','*ugly crying* I\'m not crying.'],['bear','happy','Something went RIGHT. For once.'],['pip','wow','New house? New TOWN?'],['narr',null,'THE END… for now. 🏘️ Town unlocked.']]],['end','win']],
   fail:[['lines',[['narr',null,'*The factory is empty. One oven. Still warm.*'],['narr',null,'6:00 AM. DING DONG.'],['cobbler',null,'A peach cobbler.'],['note',null,'You ran out of time. – D.C.  P.S. Her twin is next.'],['bear','sad','…I hate that I always know.'],['bull','sad','Why does it smell AMAZING?!'],['pip','cry','…'],['bun','ok','We rewind. And we don\'t miss.']]],['end','fail']]}]]}
];

const BUILDINGS={
 house:{n:'Pip\'s New House',c:40,tip:'A home is the biggest purchase most people ever make. Saving for a down payment starts years ahead.'},
 nursery:{n:'Peaches\' Nursery',c:35,tip:'Parents can open accounts for kids. Money invested for a baby has 60+ years to grow.'},
 bank:{n:'Grandma Bun\'s Bank',c:70,tip:'Banks pay you a little interest on savings and charge more on loans. That gap is how they make money.'},
 lemon:{n:'Lemonade Stand',c:25,tip:'Profit = money in minus costs. Lemons, sugar and cups all come out of your sales.'},
 library:{n:'Money Library',c:50,tip:'Learning is the investment with the best returns: skills raise your income for life.'},
 park:{n:'Patience Park',c:30,tip:'Investing should be boring, like watching a tree grow. Exciting usually means risky.'},
 police:{n:'Pigeon Police HQ',c:60,tip:'Report scams! Real investments never pressure you to decide "right now".'},
 moneytree:{n:'The Money Tree',c:90,tip:'Money doesn\'t grow on trees, but it does grow with time, compounding and patience.'}
};
const TIPS=['Fun fact: money invested at 16 has about 50 years to grow before retirement.','An index fund lets you own hundreds of companies with one purchase!','If someone promises "guaranteed" big returns, run.','Paying off a credit card at 25% interest is like earning 25%, risk free.','Fees look tiny but compound over decades. Pick cheap funds!','The best investment when you\'re young is often your own skills.','Markets drop 10% pretty often. Long-term investors expect it.','Pay yourself first: save before you spend.','Diversify: don\'t put all your acorns in one tree.'];

/* ===== Part One: Peaches (money basics) ===== */
UNITS.unshift({t:'Part One with Peaches: Money basics',d:'What money is, budgets, inflation and compounding.',col:'#ff9466',lessons:[
 {id:'p1',t:'What is money?',e:'🪙',q:[
  ["What is barter?",["Trading goods directly, like fish for a basket","Borrowing money from a bank","Paying with a credit card","Saving coins in a jar"],0,"Before money, people swapped stuff directly. It works, but only when both people want what the other has."],
  ["Why did people invent money?",["So you can trade with anyone, even if they don't want your stuff","To make trading harder","Because barter was illegal","So banks could exist"],0,"Money is something everybody agrees to accept, so you never have to find someone who wants exactly your fish."],
  ["Which is NOT one of money's three jobs?",["Guaranteeing you get rich","Trading for things","Measuring prices","Saving for later"],0,"Money's three jobs: medium of exchange, unit of account, store of value. Making you rich isn't one of them!"],
  ["A coin made of cheap metal still has value because…",["People agree to accept it","The metal is secretly gold","Coins never lose value","Banks are required to love it"],0,"Modern money's value comes from trust and agreement, not from what it's made of."],
  ["You put $20 in a jar to spend next month. Which job of money is that?",["Store of value","Unit of account","Medium of exchange","Barter"],0,"Holding money now to use later is money acting as a store of value."]]},
 {id:'p2',t:'Income, expenses and net worth',e:'📒',q:[
  ["Your income is $300 a month and expenses are $250. How much is left to save?",["$50","$550","$250","$0"],0,"Income minus expenses: $300 − $250 = $50 left over."],
  ["Which of these is a NEED?",["Basic groceries","Concert tickets","Designer sneakers","A new game console"],0,"Needs are what you must have to live and work. The rest are wants, and wants are fine in their place."],
  ["Net worth equals…",["What you own minus what you owe","Your yearly paycheck","How much cash is in your wallet","Your credit card limit"],0,"Net worth = assets − debts. It's the real money scoreboard."],
  ["Someone owns a $40,000 car but owes $45,000 on the car loan. What does the car add to their net worth?",["−$5,000","$40,000","$45,000","$85,000"],0,"$40,000 owned − $45,000 owed = −$5,000. Looking rich and being rich are different things."],
  ["Gouda spends more than he earns every month. What happens over time?",["His debt keeps growing","His savings grow","Nothing changes","His income rises automatically"],0,"Spending more than you earn means borrowing the difference, and the hole gets deeper every month."]]},
 {id:'p3',t:'Budgets and paying yourself first',e:'🗂️',q:[
  ["In the 50/30/20 rule, the 20% goes to…",["Savings and paying off debt","Fun stuff","Rent and groceries","Taxes"],0,"50% needs, 30% wants, 20% savings and debt payoff. A starting point you can adjust."],
  ["What does \"pay yourself first\" mean?",["Move money into savings as soon as you get paid","Buy yourself a treat every payday","Pay your bills last","Never pay taxes"],0,"Save first, then spend what's left, instead of saving whatever happens to be left over (usually nothing)."],
  ["What is an emergency fund for?",["Unexpected costs, so you don't go into debt","Buying stocks on sale","Vacations","Lending to friends"],0,"A cushion for surprises like a broken phone or a job loss. Adults often aim for 3 to 6 months of expenses."],
  ["You earn $400 a month. Using 50/30/20, how much goes to wants?",["$120","$200","$80","$40"],0,"30% of $400 is $120. Needs get $200 and savings get $80."],
  ["Why does a budget help?",["It gives every dollar a job before you spend it","It makes you earn more automatically","It means you can never buy fun things","Banks require it"],0,"A budget is a plan, not a cage. It decides where money goes on purpose."]]},
 {id:'p4',t:'Inflation',e:'🎈',q:[
  ["What is inflation?",["Prices rising over time","Prices falling over time","A type of bank account","Your paycheck growing"],0,"Inflation means the general level of prices creeps up, so each dollar buys a bit less."],
  ["Prices rise 3% this year. What happened to the $100 in your jar?",["It buys a little less than before","It grew to $103","It disappeared","It buys more than before"],0,"The jar still says $100, but that $100 buys about 3% less stuff. That's lost purchasing power."],
  ["\"Purchasing power\" means…",["How much stuff your money can buy","How strong a store is","Your credit score","How fast you can spend"],0,"Same money, higher prices = less purchasing power."],
  ["Your savings earn 1% while inflation is 3%. In real terms you are…",["Losing about 2% a year","Gaining 4% a year","Breaking even","Gaining 1% a year"],0,"Real return ≈ interest earned − inflation: 1% − 3% = about −2%."],
  ["Which has historically beaten inflation over long periods?",["A broad mix of stocks","Cash under a mattress","A jar of coins","A checking account paying 0%"],0,"Over decades, broad stock markets have grown faster than prices, with plenty of ups and downs along the way."]]},
 {id:'p5',t:'Interest and compounding',e:'⛄',q:[
  ["Compound interest means…",["Earning interest on your interest","Paying interest twice","A bank fee","Interest only on what you first put in"],0,"Your gains start earning their own gains: the snowball effect."],
  ["Using the Rule of 72, money growing 8% a year doubles in about…",["9 years","72 years","8 years","20 years"],0,"72 ÷ 8 = 9 years to double."],
  ["$100 grows 10% a year, compounded. After 2 years you have…",["$121","$120","$110","$200"],0,"Year 1: $110. Year 2: $110 + 10% = $121. The extra $1 is compounding at work."],
  ["Two people save the same amount each month. Who likely ends up with more?",["The one who starts earlier","The one who starts later","They end up the same","Whoever has the nicer bank"],0,"More years means more rounds of compounding. Time is the secret ingredient."],
  ["Credit card debt at 24% interest. Using the Rule of 72, it doubles in about…",["3 years","24 years","10 years","72 years"],0,"72 ÷ 24 = 3. Compounding works against you when you're the one paying interest."]]}]});

const PEACHES=[
 {id:'pa1',t:'The Cheese Factory',e:'🧀',bg:'#f3e6ff',steps:[
  ['lines',[['narr',null,'📍 Somewhere smelly. Day 1.'],['peach','sad','…where am I?','💤'],['peach','wow','Why does it smell like FEET?!'],['squeak','smug','Morning, sunshine!','🧀'],['squeak','smug','Don\'t touch the walls.'],['peach','wow','Why?'],['squeak','smug','Nobody knows.'],['squeak','smug','Your bro pays 500 coins, you go home.','🪙'],['narr',null,'*Squeak trips on his own tail.*'],['ledger','ok','He failed rat school. Twice.','📒'],['peach','ok','Who are YOU?'],['ledger','ok','Ledger. I count the Don\'s money.'],['peach','wow','Why does everyone want COINS?'],['ledger','happy','Ooh. Good question.','✨']]],
  ['card',{who:'ledger',t:'What is money?',b:['Before money: trade stuff. 3 fish = 1 basket. (Barter.)','Problem: what if they hate fish? 🐟','Money = something EVERYONE accepts.'],ex:'Money does 3 jobs: buy stuff, price stuff, save for later.'}],
  ['lines',[['peach','ok','So coins turn into anything.'],['ledger','happy','Smartest one in this building.','🏆']]],
  ['lesson','p1'],
  ['lines',[['narr',null,'🌙 Night.'],['peach','ok','Ledger… do you LIKE the Don?'],['ledger','sad','…go to sleep, kid.'],['narr',null,'*He leaves the lamp on for her.* 💡']]]]},
 {id:'pa2',t:'Ledger\'s Books',e:'📒',bg:'#fff1d6',steps:[
  ['lines',[['narr',null,'📍 Day 2. Peaches named the lightbulb Gary.'],['gouda','smug','Ledger! I need 80 coins!','🎩'],['gouda','smug','New hat. It has a FEATHER.','🪶'],['ledger','ok','You made 200 this month.'],['ledger','ok','You spent 300. On hats.'],['peach','wow','That math… is bad.'],['ledger','happy','Very bad. Watch.','📉']]],
  ['card',{who:'ledger',t:'In vs. out',b:['<b>Income</b> = money coming IN 💰','<b>Expenses</b> = money going OUT 💸','In − Out = what you can save.'],ex:'Gouda: 200 − 300 = −100. Every. Month.'}],
  ['card',{who:'ledger',t:'Needs vs. wants',b:['<b>Need</b>: food, home, a coat.','<b>Want</b>: a coat with a gold zipper.','Wants are fine. Just not with rent money.'],ex:'Gouda does NOT need the feather.'}],
  ['lines',[['gouda','sad','I NEED the feather.','😭'],['ledger','ok','You don\'t.']]],
  ['card',{who:'ledger',t:'Net worth',b:['Stuff you OWN minus money you OWE.','It\'s the real scoreboard.'],ex:'Gouda: 400 of hats − 900 of debt = −500. 😬'}],
  ['lines',[['peach','happy','Gouda looks rich but he\'s BROKE.'],['gouda','wow','I need to sit down.','🪑']]],
  ['lesson','p2'],
  ['lines',[['narr',null,'*A cracker slides into the cage. With a napkin.*'],['peach','ok','A chart?'],['ledger','ok','The Don\'s books.','📒'],['ledger','sad','Someone should look closely.'],['narr',null,'*He glances at the door. Then away.*']]]]},
 {id:'pa3',t:'Squeak\'s Budget',e:'🗂️',bg:'#e6f4ff',steps:[
  ['lines',[['narr',null,'📍 Day 5.'],['squeak','sad','LEDGER! My rent money is GONE!','😭'],['peach','wow','What did you buy?'],['squeak','sad','A trampoline.','🤸'],['squeak','sad','It was on SALE.'],['ledger','ok','Sit. You\'re getting a budget.'],['squeak','wow','A budge-WHAT?']]],
  ['card',{who:'ledger',t:'Budget = a plan',b:['Tell every coin where to go BEFORE you spend.','Easy start: 50 / 30 / 20','50% needs · 30% wants · 20% savings'],ex:'Squeak earns 200: 100 needs, 60 fun, 40 saved.'}],
  ['lines',[['squeak','sad','Only 60 for fun?!'],['ledger','ok','Save for the trampoline. Not with rent.']]],
  ['card',{who:'ledger',t:'Pay yourself first',b:['Payday? Move savings out FIRST.','Then spend the rest.','Can\'t spend what you don\'t see. 🙈'],ex:'40 coins → savings jar. Then plan the 160.'}],
  ['card',{who:'ledger',t:'Emergency fund',b:['Savings ONLY for surprises. 🚨','Broken phone? Vet bill? Covered.','Adults aim for 3–6 months of costs.'],ex:'Squeak breaks his tail brace. Savings pays. No loan from the Don.'}],
  ['lines',[['peach','happy','You can do it, Squeak!','💪'],['squeak','sad','Nobody ever said that to me.','🥹']]],
  ['lesson','p3'],
  ['lines',[['narr',null,'*Squeak sneaks Peaches a blanket.* 🧣'],['narr',null,'🌙 Later. Yelling in the vents.'],['boss','angry','LEDGER! WHERE\'S MY MONEY?!','💢'],['ledger','ok','Gold bathtub, sir.','🛁'],['boss','smug','Then we RAISE the ransom.'],['peach','angry','…','😤']]]]},
 {id:'pa4',t:'The Cheese Vault',e:'🎈',bg:'#fff8cc',steps:[
  ['lines',[['narr',null,'📍 Week 2. Inventory day.'],['ledger','ok','I need small hands. Come.','🔑'],['narr',null,'*A cave of cheese. Sacks of coins.*'],['peach','wow','He keeps money in SACKS?'],['ledger','ok','Doesn\'t trust banks. Or birds.'],['ledger','happy','10 years ago: cheese = 10 coins.','🧀'],['ledger','happy','Today? 18.']]],
  ['card',{who:'ledger',t:'Inflation 🎈',b:['Prices slowly go UP over time.','Same coins buy LESS each year.','Normal amount: about 2% a year.'],ex:'3% inflation for 10 years: $100 in a sack buys about $74 of stuff.'}],
  ['lines',[['peach','wow','His sacks are SHRINKING?!'],['ledger','happy','Like cheese in the sun.','☀️']]],
  ['card',{who:'ledger',t:'Beat inflation',b:['Sack of cash: earns 0%. 😴','Savings account: earns a little.','Investments: historically more, with ups and downs.'],ex:'Earn 5% while prices rise 3% → you really grow ~2%.'}],
  ['lines',[['peach','ok','You\'re smart for a bad guy.'],['ledger','sad','I just stopped asking questions.']]],
  ['lesson','p4'],
  ['lines',[['narr',null,'*Peaches does math on the wall with a crumb.*'],['ledger','ok','Tomorrow: the most powerful idea in money.','⚡'],['ledger','ok','You\'ll need it.']]]]},
 {id:'pa5',t:'The Snowball',e:'⛄',bg:'#e3f6ee',steps:[
  ['lines',[['narr',null,'📍 Day 19. Rain. Two crackers today.'],['ledger','ok','Young me saved 100 coins at 7%.'],['ledger','ok','Then forgot about it.'],['peach','wow','You FORGOT money?!'],['ledger','happy','Best mistake ever.','⛄']]],
  ['card',{who:'ledger',t:'Interest',b:['Save → the bank pays YOU.','Borrow → YOU pay them.','Be on the getting side.'],ex:'100 coins at 7% = +7 coins in a year.'}],
  ['card',{who:'ledger',t:'Compounding ⛄',b:['Your interest earns interest.','A snowball that grows as it rolls.','Secret ingredient: TIME.'],ex:'100 coins at 7%: 197 → 387 → 761 after 10, 20, 30 years.'}],
  ['card',{who:'ledger',t:'Rule of 72',b:['72 ÷ growth rate = years to double.','7% → ~10 years. 12% → 6 years.','Works on debt too. 24% card debt doubles in 3. 😱'],ex:'Ledger\'s 100 → 200 → 400 → 800.'}],
  ['lines',[['peach','wow','Starting early = superpower!','🦸'],['ledger','happy','The only one everyone gets.']]],
  ['lesson','p5'],
  ['lines',[['narr',null,'🌙 Too quiet.'],['ledger','ok','Kid. Fast. I mail the ransom note tomorrow.','✉️'],['ledger','ok','Write something only Pip gets.','✏️'],['peach','ok','Why help me?'],['ledger','sad','Nobody asked ME questions at your age.'],['note',null,'"Pip — the rats are broke. Follow the money. — P"'],['narr',null,'*Tucked on the back of a peach leaf.* 🍃'],['narr',null,'Next morning: a box on Pip\'s doorstep.','📦'],['narr',null,'Nobody flips the leaf.'],['narr',null,'END OF PART ONE']]],
  ['end','part']]}
];

const PARTS=[
 {id:'peaches',n:'Part One',who:'peach',t:'Peaches',col:'#ff9466',topic:'Money basics: what money is, budgets, inflation and compounding.',chapters:PEACHES},
 {id:'bernie',n:'Part Two',who:'bear',t:'Bernie',col:'#6b8f5a',topic:'Risk and safety: emergency funds, debt, credit scores, insurance, and why fear can cost you.',soon:'Bernie has kept his life savings in a sock under a rock for eleven years. This is the story of why.'},
 {id:'bruno',n:'Part Three',who:'bull',t:'Bruno',col:'#c47e4c',topic:'Investing and markets: stocks, bonds, index funds, risk vs. return, bubbles.',soon:'Bruno once turned 50 coins into 5,000 in a week. Then into 3. He\'s never told anyone the middle part.'},
 {id:'bun',n:'Part Four',who:'bun',t:'Grandma Bun',col:'#7c5cbf',topic:'Long-term wealth: retirement accounts, taxes, fees, how to split your investments.',soon:'Before she was Grandma, she was the youngest bunny ever to run a bank. Then she lost everything in one day.'},
 {id:'don',n:'Part Five',who:'boss',t:'Don Cheddar',col:'#3a3f52',topic:'Scams and money psychology: Ponzi schemes, hype, and the tricks your brain plays.',soon:'Every villain thinks he\'s the hero. The Don\'s side of this story is… something.'},
 {id:'pip',n:'Part Six',who:'pip',t:'Pip: The Rescue',col:'#ff6f4f',topic:'The finale. Raise 500 coins before the cheese factory. Scams, fees, crashes and hustle, with every part coming together.',chapters:STORY,fund:true}
];

/* ===== v6 content ===== */
UNITS.push(
 {t:'Credit and debt',d:'Credit cards, interest, credit scores and loans.',col:'#e5484d',lessons:[
  {id:'cd1',t:'Credit cards',e:'💳',q:[
   ["What is a credit card, really?",["A short-term loan you must pay back","Free money from the bank","A debit card with a nicer name","A savings account"],0,"Every swipe borrows the bank's money. Pay the full bill each month and you usually pay no interest."],
   ["You only pay the minimum on a credit card bill. What happens?",["The rest keeps growing with high interest","The bank forgives the rest","Nothing, it's fine","Your credit limit shrinks to zero"],0,"Interest is charged on the unpaid balance. Paying only the minimum can stretch a small purchase into years of payments."],
   ["Credit card interest rates are usually…",["Much higher than savings account rates","Lower than savings rates","Zero","The same as inflation"],0,"Cards often charge 20% or more a year, while savings accounts pay a few percent at most."],
   ["Best habit with a credit card?",["Pay the full balance every month","Max it out, then pay slowly","Use it for things you can't afford","Never check the bill"],0,"Treat it like a debit card: only spend what you already have, then pay it off in full."],
   ["What's an APR?",["The yearly interest rate on borrowed money","A type of bank account","Your monthly allowance","A tax"],0,"APR means annual percentage rate. Higher APR = borrowing costs more."]]},
  {id:'cd2',t:'Credit scores and loans',e:'📊',q:[
   ["What does a credit score show lenders?",["How reliably you've paid back borrowed money","How much money you earn","How many friends you have","Your savings balance"],0,"It's a grade for your borrowing history. Higher scores get better interest rates."],
   ["Which habit helps your credit score the most?",["Paying every bill on time","Opening lots of new cards at once","Using your whole credit limit","Ignoring old bills"],0,"On-time payment history is the biggest piece of most credit scores."],
   ["Why does a good credit score save money?",["You get lower interest rates on loans","Banks give you free cash","You pay no taxes","Stores give you discounts"],0,"On a car or home loan, a lower rate can save thousands of dollars over the life of the loan."],
   ["\"Good debt\" usually means borrowing for…",["Something that can grow your income or value, like education or a home","Vacations","The newest phone","Fancy dinners"],0,"Borrowing that builds future value can make sense. Borrowing for fun stuff that disappears usually doesn't."],
   ["A friend asks you to co-sign their loan. What does that mean?",["You're on the hook if they don't pay","You get half the money","Nothing, it's just a signature","The bank pays for both of you"],0,"Co-signing means the debt is yours too. Only do it if you could afford to pay it all."]]}]},
 {t:'Paychecks and taxes',d:'Where your paycheck actually goes.',col:'#4b8df8',lessons:[
  {id:'tx1',t:'Your first paycheck',e:'🧾',q:[
   ["Gross pay vs. net pay?",["Gross is before taxes, net is what you take home","They're the same","Net is before taxes","Gross is your tips only"],0,"Your take-home (net) pay is smaller because taxes and other things are withheld first."],
   ["Why is your first paycheck smaller than hours × wage?",["Taxes and other deductions are taken out","The boss keeps a fee","It's a mistake","Banks charge for deposits"],0,"Things like income tax and Social Security are withheld before you get paid."],
   ["What's a W-4 form for (in the US)?",["Telling your employer how much tax to withhold","Applying for a credit card","Opening a savings account","Buying stocks"],0,"You fill it out when you start a job so the right amount of tax comes out of each paycheck."],
   ["You get a tax refund. What does it mean?",["Too much tax was withheld, so you get the extra back","The government gave you a bonus","You owe more money","You got a raise"],0,"A refund is your own money coming back, not free money."],
   ["Social Security taxes pay for…",["Benefits for retirees and some people with disabilities","Your school lunches","Bank fees","Credit card interest"],0,"Workers pay in now, and it funds benefits for people who have retired or can't work."]]},
  {id:'tx2',t:'How taxes work',e:'🏛️',q:[
   ["What do income taxes mainly pay for?",["Public services like roads, schools and defense","Your boss's salary","Stock market fees","Credit card companies"],0,"Taxes fund shared public services and programs."],
   ["In a \"progressive\" tax system…",["Higher income is taxed at higher rates","Everyone pays the same dollar amount","Only businesses pay","Lower incomes pay higher rates"],0,"Income is taxed in brackets: each slice of income above a level gets a higher rate, not your whole income."],
   ["Moving into a higher tax bracket means…",["Only the income above that line is taxed at the higher rate","All your income is now taxed higher","You take home less than before the raise","You stop paying tax"],0,"A raise never lowers your take-home pay from brackets alone. Only the extra slice gets the higher rate."],
   ["What is sales tax?",["Tax added when you buy things","Tax on your paycheck","Tax on stocks","A tax refund"],0,"It's added at the register and varies by state and city."],
   ["What's a capital gain?",["Profit from selling an investment for more than you paid","Your hourly wage","A bank fee","A loan"],0,"Buy a stock at $50, sell at $80: that $30 profit is a capital gain, and it can be taxed."]]}]},
 {t:'Picking investments',d:'How to size up a company and build a mix. (We teach how, not what to buy.)',col:'#19b37d',lessons:[
  {id:'iv1',t:'Sizing up a company',e:'🔎',q:[
   ["Revenue vs. profit?",["Revenue is all the money coming in, profit is what's left after costs","They're the same","Profit is bigger than revenue","Revenue is only profit from stocks"],0,"A company can sell billions and still lose money if costs are higher."],
   ["A P/E ratio of 40 vs. 10 usually means investors…",["Expect much faster growth from the 40 company","Think the 40 company is cheaper","Know the 10 company will fail","Nothing at all"],0,"High P/E = paying more for each dollar of profit, usually because of growth hopes. That can be great or hype."],
   ["Why look at a company's debt?",["Lots of debt can sink a company when times get hard","Debt always means growth","Debt doesn't matter","It shows how many employees they have"],0,"Companies with heavy debt can struggle to pay it back in a slump."],
   ["\"Buy what you know\" is a decent starting point, but…",["You still have to check the numbers and price","It guarantees profits","You never need to diversify","Brands never fail"],0,"Loving a product isn't the same as the stock being a good price."],
   ["A stranger online says a stock is \"guaranteed to 10x\". Best move?",["Ignore it: nobody can guarantee that","Buy as much as you can","Borrow money to buy it","Tell everyone to buy"],0,"Guarantees are the biggest red flag in investing."]]},
  {id:'iv2',t:'Building your mix',e:'🧺',q:[
   ["What's \"risk tolerance\"?",["How much ups and downs you can handle without panicking","How fast you can trade","A type of insurance","Your credit score"],0,"Knowing it helps you pick a mix you'll actually stick with in a crash."],
   ["Someone investing for 40+ years usually can hold…",["More stocks, because they have time to recover from drops","Only cash","Only one stock","Nothing until age 50"],0,"Longer time horizons can ride out more ups and downs."],
   ["Why do many experts favor index funds for beginners?",["Low cost and instant diversification","They never go down","They're guaranteed","They only hold one company"],0,"One fund, hundreds of companies, tiny fees. Hard to beat for most people."],
   ["Putting all your money in one exciting stock is risky because…",["If that one company stumbles, you lose big","Exciting stocks never move","It's illegal","Index funds won't allow it"],0,"Diversification means no single company can wreck you."],
   ["What's rebalancing?",["Adjusting your mix back to your plan after prices move","Selling everything in a panic","Buying only winners","Checking your phone hourly"],0,"If stocks grow to more of your mix than planned, you trim back to stay at your chosen risk level."]]}]}
);

const SCAMS=[
 {who:'squeak',pitch:'Psst. Send me 50 coins, I send back 500. Promise!',o:[['Send it!',0],['No way, that\'s a scam',2],['Send 10 to test it',0]],x:'"Send a little, get a lot" is the oldest scam. Even a "test" amount is gone forever.'},
 {who:'gouda',pitch:'URGENT! Your bank account is LOCKED. Tell me your password to fix it!',o:[['Give the password',0],['Ignore it and call the bank myself',2],['Click the link to check',0]],x:'Real banks never ask for your password. Contact them yourself using the number on your card.'},
 {who:'squeak',pitch:'You WON a free phone! Just pay 20 coins shipping.',o:[['Pay shipping',0],['If it\'s free, why do I pay? Nope.',2],['Give my address only',1]],x:'"Pay a small fee for your prize" is a classic. Real prizes don\'t charge you to claim them.'},
 {who:'gouda',pitch:'Job offer! 1000 coins a week! Just buy a 100-coin starter kit.',o:[['Buy the kit',0],['Real jobs don\'t charge you to start',2],['Negotiate the kit price',0]],x:'Legit employers pay YOU. If a job asks you to pay first, walk away.'},
 {who:'squeak',pitch:'New coin: RATCOIN! Up 5000% today! Buy before it\'s too late!',o:[['FOMO! Buy!',0],['Who\'s selling it to me, and why?',2],['Buy a little',1]],x:'When the person hyping a coin is the one selling it, that\'s a pump and dump. "Before it\'s too late" is pressure, not information.'},
 {who:'gouda',pitch:'Pay me in gift cards. It\'s faster. Trust me.',o:[['Buy gift cards',0],['Nobody legit asks for gift cards',2],['Pay half in gift cards',0]],x:'Gift cards are like cash: untraceable and gone. Scammers love them for that.'},
 {who:'squeak',pitch:'Join my team! Recruit 5 friends, they recruit 5… you get RICH!',o:[['Sign me up',0],['That\'s a pyramid scheme',2],['Recruit just my brother',0]],x:'If the money comes from recruiting people rather than selling something real, most people lose. Only the top wins.'},
 {who:'gouda',pitch:'My trading bot makes 30% a month. Guaranteed. 200 coins to join.',o:[['Join!',0],['Nobody can guarantee returns',2],['Ask for a free trial',1]],x:'30% a month would turn 100 into over 2,000 in a year. Real investing never guarantees anything close.'}
];
const HISTORY=[
 {d:'October 19, 1987',h:'Stocks tumble all morning as panic selling spreads from Asia to New York.',q:'How bad did it get by the closing bell?',o:['The Dow fell about 22% in ONE day','Stocks bounced back by lunch','Prices barely moved'],a:0,x:'"Black Monday" is still the biggest one-day percentage drop in Dow history. The market recovered over the next two years. Lesson: crashes can come out of nowhere, so never invest money you need next month.'},
 {d:'March 10, 2000',h:'Internet stocks hit record highs. Companies with no profits are worth billions.',q:'What happened next?',o:['The Nasdaq fell about 78% over the next two-plus years','Internet stocks kept doubling every year','Nothing, prices stayed flat'],a:0,x:'The dot-com bubble popped. Many hyped companies went to zero, while a few survivors like Amazon became giants. Lesson: hype isn\'t profit.'},
 {d:'December 2, 2001',h:'Energy giant Enron, once a Wall Street darling, files for bankruptcy after hiding debts.',q:'What happened to Enron\'s stock?',o:['It went from around $90 to under $1','It doubled','It stayed the same'],a:0,x:'Accounting fraud wiped out shareholders and many employees\' retirement savings. Lesson: don\'t put all your eggs in one company, especially your employer.'},
 {d:'January 9, 2007',h:'Apple unveils a phone that is also an iPod and an internet device.',q:'How did investors react?',o:['Apple stock jumped about 8% that day','Apple stock crashed','Nobody cared'],a:0,x:'The iPhone became Apple\'s biggest product ever. Lesson: big new products can reshape a company, but few launches are that big.'},
 {d:'September 15, 2008',h:'Investment bank Lehman Brothers files for the largest bankruptcy in US history.',q:'What happened to stocks?',o:['They plunged, and the financial crisis got worse','They rallied','Only Lehman\'s stock moved'],a:0,x:'The Dow dropped about 500 points that day. From its 2007 peak, the S&P 500 eventually fell over 50% before recovering. Lesson: too much borrowing can topple even giant banks.'},
 {d:'May 18, 2012',h:'Facebook goes public at $38 a share in one of the most hyped IPOs ever.',q:'What happened over the next few months?',o:['The stock lost about half its value','It tripled immediately','It was never traded'],a:0,x:'Facebook fell to under $20 by September 2012, then went on to become one of the most valuable companies years later. Lesson: hype at launch doesn\'t predict short-term returns.'},
 {d:'March 23, 2020',h:'COVID lockdowns spread worldwide. Stocks have fallen about a third in a month.',q:'What happened next?',o:['Stocks recovered to new records by August','Stocks kept falling for ten years','Markets closed for a year'],a:0,x:'Rate cuts and government relief helped spark one of the fastest recoveries ever. Lesson: panic-selling at the bottom locks in losses.'},
 {d:'January 27, 2021',h:'Reddit traders pile into struggling video game retailer GameStop.',q:'What happened to the stock?',o:['It spiked to over $400 (pre-split), then crashed within weeks','It went up slowly and steadily','Nothing'],a:0,x:'A short squeeze sent it soaring, then most of it vanished. Late buyers lost big. Lesson: prices driven by hype can reverse fast.'},
 {d:'February 3, 2022',h:'Meta (Facebook) reports its daily users fell for the first time ever.',q:'How did the stock react the next day?',o:['It fell about 26%, wiping out over $200 billion','It rose 10%','It didn\'t move'],a:0,x:'It was one of the biggest one-day value losses in market history at the time. Lesson: investors pay for growth, and punish it fast when growth stalls.'},
 {d:'2022 (all year)',h:'Inflation hits a 40-year high. The Federal Reserve raises interest rates again and again.',q:'How did the S&P 500 do that year?',o:['It fell about 19%','It rose 30%','It was flat'],a:0,x:'Higher rates make borrowing pricier and future profits worth less today. Lesson: interest rates move markets.'},
 {d:'March 10, 2023',h:'Silicon Valley Bank collapses after customers rush to pull out their money.',q:'What happened next?',o:['Other regional bank stocks dropped, and regulators stepped in to protect deposits','All banks closed forever','Nothing'],a:0,x:'A bank run happens when too many depositors want cash at once. Lesson: banks invest your deposits, and confidence matters.'},
 {d:'May 24, 2023',h:'NVIDIA forecasts sales far above expectations thanks to demand for AI chips.',q:'What did NVIDIA\'s stock do the next day?',o:['It jumped about 24%','It fell 24%','It stayed flat'],a:0,x:'A huge surprise in future sales sent the stock soaring. Lesson: markets react to surprises about the future, not just today\'s results.'}
];
const DETECTIVE=['hammer','hangingMan','star','invHammer','doji','engulfUp','engulfDn','morningStar','eveningStar','soldiers','crows','bart','bartInv','gapUp','gapDn','marubozuUp','marubozuDn','piercing','darkCloud','tweezerTop','tweezerBottom','harami'];
const PARTY={hammer:['🔨','BONK! Buyers hammered the bottom!'],hangingMan:['🪢','Uh oh, a warning at the top.'],star:['🌠','Whoosh! It shot up and fell back.'],invHammer:['🔨','Upside-down hammer: buyers tried!'],doji:['⚖️','Perfectly balanced. Nobody won.'],engulfUp:['🐋','The big green one ATE the red one!'],engulfDn:['🦈','The big red one ATE the green one!'],morningStar:['🌅','Good morning! The sun is rising.'],eveningStar:['🌙','Good night… the rally is sleepy.'],soldiers:['💂💂💂','March! March! March!'],crows:['🐦‍⬛🐦‍⬛🐦‍⬛','Caw! Caw! Caw! Sellers in charge.'],bart:['⚡','Spike up, flat top, spike down. The Bart!'],bartInv:['🙃','Upside-down Bart! Drop, flat, rocket.'],gapUp:['🦘','BOING! Jumped right over the gap.'],gapDn:['🕳️','Fell right through a hole.'],marubozuUp:['🚀','No wicks. Pure rocket.'],marubozuDn:['🧱','No wicks. Straight down.'],piercing:['🗡️','Buyers stabbed back halfway!'],darkCloud:['⛈️','A storm cloud rolls in.'],tweezerTop:['🥢','Same high twice: a ceiling!'],tweezerBottom:['🥢','Same low twice: a floor!'],harami:['🤰','Baby candle inside mama candle.']};
const CHALLENGES={
 fakes:{t:'Spot the Fake 🕵️',who:'weasel',intro:'Ciao, darling! Real designer bags, only 40 coins! Totally real. Probably.',q:[
  ["A designer bag usually costs 2,000. Count Fettuccine sells it for 40. Most likely?",["It's fake","It's a lucky deal","Designer prices crashed","It's from the future"],0,"If a luxury price looks impossible, it is. Counterfeits are everywhere in tourist spots."],
  ["Why do real luxury goods cost so much?",["Brand name, materials, craftsmanship and a big markup","They're made of gold","Taxes only","Shipping costs"],0,"Part of the price is quality, a lot of it is brand. You're paying for the name."],
  ["\"Opportunity cost\" of a 500-coin jacket means…",["What else that 500 could have done, like grow if invested","The jacket's price tag","The store's rent","The tax on the jacket"],0,"Every coin spent is a coin that can't grow. Doesn't mean never buy nice things, just know the trade."],
  ["Buying counterfeit goods in Italy can get you…",["Fined, even as a tourist","A free gelato","A discount on real goods","Nothing at all"],0,"Italy can fine buyers of fakes, not just sellers. Plus the money often funds shady operations."],
  ["A sign says 70% OFF! The smartest question is…",["Would I buy this if it weren't on sale?","How fast can I buy three?","Is the cashier nice?","Can I put it on a credit card?"],0,"A discount on something you don't need is still spending. Sales are designed to trigger FOMO."]]},
 cases:{t:'Money Mysteries 🔎',who:'pip',intro:'Elementary, my dear coin! Five cases. Find the hidden money trap in each.',q:[
  ["The Case of the Shrinking Savings: Mr. Pemberton's savings earn 0.1% while prices rise 4% a year. What's happening?",["He's losing buying power every year","His money is growing nicely","Nothing changes","He's getting rich"],0,"Real return ≈ 0.1% − 4% ≈ −3.9%. Inflation is the silent thief."],
  ["The Case of the Tiny Fee: Lady Ashworth's fund charges 2% a year instead of 0.1%. Over 30 years…",["The fee eats a huge chunk of her growth","It barely matters","She earns more","Fees only apply once"],0,"Fees compound against you. Over decades a 2% yearly fee can cost a large share of the final amount."],
  ["The Case of the Free Trial: Oliver signed up for a \"free\" streaming trial in January. In June he's still paying. Why?",["Free trials often auto-renew into paid plans","Streaming is always free","The bank made an error","He won a contest"],0,"Set a reminder to cancel, or check your statements for subscriptions you forgot."],
  ["The Case of the Four Easy Payments: Priya bought sneakers with \"buy now, pay later\". What's the catch?",["It's still debt, and missed payments can add fees","There is no catch ever","It's free money","It builds savings"],0,"Splitting a price doesn't make it cheaper. It makes it easier to overspend."],
  ["The Case of the Urgent Text: \"Your bank card is frozen! Reply with your PIN!\" Who sent it?",["A scammer","Your bank","The police","A friend"],0,"Banks never ask for your PIN. Call the number on the back of your card instead."]]},
 crow:{t:'Beat the Crypto Crow 🐦‍⬛',who:'crow',intro:'CAW! CrowCoin goes to the MOON! Answer my questions or hand over your coins!',q:[
  ["What is a blockchain?",["A shared record of transactions kept by many computers","A chain made of gold blocks","A bank vault","A type of stock"],0,"Instead of one bank keeping the ledger, many computers keep copies. Bitcoin runs on one."],
  ["Crypto prices are known for being…",["Very volatile: huge swings up and down","Perfectly stable","Guaranteed to rise","Set by the government"],0,"Swings of 50% or more have happened many times. Exciting and risky."],
  ["The Crypto Crow asks for your wallet's secret recovery phrase. You…",["Never share it with anyone","Share it, he seems nice","Post it online","Write it on your hand"],0,"Whoever has the phrase controls the money. Nobody legit will ever ask for it."],
  ["What's a \"rug pull\"?",["Creators hype a coin, then disappear with the money","A cleaning service","A type of blockchain","A stock split"],0,"New coins with anonymous creators and big promises are prime rug-pull territory."],
  ["A sensible way for a beginner to think about crypto?",["Only put in money you could afford to lose completely","Put all your savings in one coin","Borrow money to buy more","Buy whatever is trending"],0,"Many coins have gone to zero. Keep it a small slice, if any."]]},
 race:{t:'The Compound Race 🏎️',who:'bull',intro:'BRO! Dubai! Supercars! Let\'s see if your money brain is as fast as these cars.',q:[
  ["10,000 coins grow 10% a year, compounded. After 2 years you have…",["12,100","12,000","11,000","20,000"],0,"Year 1: 11,000. Year 2: 11,000 × 1.1 = 12,100."],
  ["Rule of 72: money growing 6% a year doubles in about…",["12 years","6 years","72 years","2 years"],0,"72 ÷ 6 = 12."],
  ["A new supercar loses about 20% of its value in year one. A 2,500-coin car is then worth about…",["2,000","2,500","3,000","500"],0,"Cars usually lose value fast. That's called depreciation."],
  ["3,000 coins invested at 7% for 10 years grows to about…",["5,900","3,210","30,000","3,000"],0,"It roughly doubles in 10 years (Rule of 72 says about 10.3). Compare that to a car worth less every year."],
  ["Which usually grows over time instead of losing value?",["A broad stock index fund, over long periods","A new car","A phone","Designer sneakers"],0,"Stuff usually depreciates. Ownership in businesses has historically grown over the long run, with bumps."]]},
 vip:{t:'Baron von Bankroll\'s Quiz 🎩',who:'baron',intro:'Ho ho! A peach in MY booth? Answer six questions, little fruit, and I\'ll lend you my racing suit.',q:[
  ["What does \"liquidity\" mean?",["How fast something can become cash without losing value","How wet money is","A company's profit","A type of bond"],0,"Cash is very liquid. A house or a yacht is not: selling takes time and can cost money."],
  ["Interest rates rise. Prices of existing bonds usually…",["Fall","Rise","Stay the same","Double"],0,"New bonds pay more, so older lower-paying bonds become less attractive and their prices drop."],
  ["What is a dividend?",["A share of company profits paid to shareholders","A tax","A loan","A stock split"],0,"Some companies pay cash to owners regularly. Others reinvest everything to grow."],
  ["Market capitalization means…",["Share price × number of shares","The CEO's salary","Yearly revenue","How many stores a company has"],0,"It's what the stock market says the whole company is worth."],
  ["Most billionaires' wealth is mostly…",["Shares of companies they own","Cash in the bank","Gold bars","Cars and yachts"],0,"Their net worth rises and falls with their company's stock price."],
  ["A yacht often costs about how much per year just to keep up?",["Around 10% of its price","Nothing","1 coin","It pays you"],0,"Crew, fuel, docking, repairs. Big toys come with big running costs."]]}
};
const PAT={
 hammer:{t:'Hammer',m:'After a drop, a long lower wick and a small body on top. Buyers pushed back hard. Can hint at a bottom.'},
 hangingMan:{t:'Hanging man',m:'Hammer shape, but after a rise. Sellers dragged it way down during the day: a warning sign at the top.'},
 star:{t:'Shooting star',m:'After a rise, a long upper wick and a small body at the bottom. Price shot up and got rejected.'},
 invHammer:{t:'Inverted hammer',m:'After a fall, a long upper wick. Buyers tried to push up. Weak signal by itself.'},
 doji:{t:'Doji',m:'Open and close almost equal. Buyers and sellers tied. It means indecision.'},
 engulfUp:{t:'Bullish engulfing',m:'A green body that completely covers the red body before it. Buyers took over.'},
 engulfDn:{t:'Bearish engulfing',m:'A red body that completely covers the green body before it. Sellers took over.'},
 morningStar:{t:'Morning star',m:'Big red, tiny pause, big green. A classic bottom signal after a decline.'},
 eveningStar:{t:'Evening star',m:'Big green, tiny pause, big red. A classic top signal after a rally.'},
 soldiers:{t:'Three white soldiers',m:'Three strong green candles in a row, each closing higher. Steady buying.'},
 crows:{t:'Three black crows',m:'Three strong red candles in a row, each closing lower. Steady selling.'},
 bart:{t:'Bart pattern',m:'Trader slang: a sharp jump, a flat top, then a sharp drop back. Fast moves with nothing behind them can vanish.'},
 bartInv:{t:'Upside-down Bart',m:'A sharp drop, a flat stretch, then a sharp jump back. Panic sellers got trapped.'},
 gapUp:{t:'Gap up',m:'It opened above the previous high, leaving empty space. Usually news.'},
 gapDn:{t:'Gap down',m:'It opened below the previous low. Stops can get skipped right past.'},
 marubozuUp:{t:'Green marubozu',m:'A big green candle with almost no wicks. Buyers controlled every minute.'},
 marubozuDn:{t:'Red marubozu',m:'A big red candle with almost no wicks. Sellers controlled every minute.'},
 piercing:{t:'Piercing line',m:'After a red day, it opens lower but closes past the middle of the red candle.'},
 darkCloud:{t:'Dark cloud cover',m:'After a green day, it opens higher but closes below the middle of the green candle.'},
 tweezerTop:{t:'Tweezer top',m:'Two candles hit the same high. A ceiling, called resistance.'},
 tweezerBottom:{t:'Tweezer bottom',m:'Two candles hit the same low. A floor, called support.'},
 harami:{t:'Harami',m:'A small candle inside the previous big body. The move paused.'}
};
UNITS.push({t:'Grown-up money: homes, insurance and debt',d:'Mortgages, renting vs. buying, insurance, and what happens when debt goes wrong.',col:'#8a5a3a',lessons:[
 {id:'gm1',t:'Mortgages 101',e:'🏠',q:[
  ["How do most people buy a home?",["With a mortgage: a big loan paid back over many years","They pay the full price in cash","The government gives it to them","They rent it forever"],0,"Very few people pay cash for a house. A mortgage lets you buy now and pay over 15 or 30 years, with interest."],
  ["What's a down payment?",["The part of the price you pay upfront in cash","The monthly payment","The interest rate","The house inspection"],0,"Down payments are often somewhere from about 3% to 20% of the price. Paying 20% on a typical loan avoids extra mortgage insurance."],
  ["A $400,000 mortgage at 7% for 30 years costs about $2,660 a month. Roughly how much interest is that in total?",["About $560,000","About $40,000","$0","About $28,000"],0,"$2,660 × 360 months ≈ $958,000 paid in total, so about $558,000 of it is interest. Rates and time matter a lot."],
  ["Why is the house called \"collateral\" for a mortgage?",["The bank can take it if you stop paying","It's decorated nicely","It's insured","It's in a good neighborhood"],0,"If payments stop, the lender can eventually take the home. That's called foreclosure."],
  ["What is \"home equity\"?",["The part of the home you truly own: its value minus what you still owe","The monthly payment","The property tax","The house's color"],0,"House worth $300k, loan balance $200k: your equity is $100k. It grows as you pay down the loan and if the value rises."]]},
 {id:'gm2',t:'Renting, insurance and big bills',e:'🧾',q:[
  ["A big advantage of renting?",["Flexibility, and the landlord usually pays for big repairs","You build equity","You can never be asked to move","It's always cheaper"],0,"Renting is easier to move from and has fewer surprise costs. Buying builds equity but comes with repairs and taxes."],
  ["Besides the mortgage, homeowners usually also pay…",["Property taxes, insurance and repairs","Nothing else","Only electricity","The previous owner's bills"],0,"A common rule of thumb is to budget for repairs every year on top of the mortgage."],
  ["What is an insurance premium?",["The regular price you pay for insurance","The money insurance pays you","A type of loan","A tax refund"],0,"You pay the premium monthly or yearly. In return, the insurer covers certain big losses."],
  ["What is a deductible?",["The amount you pay yourself before insurance kicks in","Your monthly premium","A discount","The insurance company's profit"],0,"With a $500 deductible, a $2,000 repair costs you $500 and insurance pays the rest."],
  ["Why do people buy insurance at all?",["To protect against costs too big to handle alone","Because it always makes money","It's a type of investment","To lower taxes"],0,"Insurance trades a small, certain cost for protection against a big, uncertain one."]]},
 {id:'gm3',t:'When debt goes wrong',e:'⚠️',q:[
  ["You stop paying your mortgage. What can eventually happen?",["Foreclosure: the lender takes the home","Nothing, they forget","The government pays it","Your rate goes down"],0,"Lenders usually send warnings first, and talking to them early can open options. But ignoring it can cost you the house."],
  ["What happens if you don't pay the taxes you owe?",["Penalties and interest grow, and the IRS can eventually take wages, bank money or property","Nothing","You get a refund","Your taxes are erased after a month"],0,"The IRS sends notices first and offers payment plans. Ignoring them can lead to liens and levies, which means seizing assets."],
  ["What's a debt in \"collections\"?",["An unpaid bill passed to a company that chases payment","A savings account","A type of investment","A paid-off loan"],0,"Collections hurt your credit score for years. Paying or setting up a plan early limits the damage."],
  ["What is bankruptcy?",["A legal process for people who can't pay their debts, with serious long-term credit damage","A free way to erase bills with no downside","A kind of bank account","A tax refund"],0,"It can give a fresh start, but it can stay on a credit report for up to 10 years."],
  ["Best first move if you're falling behind on bills?",["Contact the lender early and ask about options","Ignore the letters","Take out a payday loan","Hide the mail"],0,"Lenders and the IRS both have hardship and payment-plan options. Silence makes everything worse."]]}]});

/* ===== Part Two: Bernie ===== */
UNITS.splice(1,0,{t:'Part Two with Bernie: Risk and safety',d:'Risk vs. reward, and why too much fear costs money too.',col:'#6b8f5a',lessons:[
 {id:'br1',t:'Risk and reward',e:'🎢',q:[
  ["In investing, higher possible returns usually come with…",["Higher risk","No risk","Guaranteed profits","Lower fees"],0,"Risk and reward travel together. Anything promising big returns with no risk is a red flag."],
  ["Bernie keeps all his money in a sock. What's his biggest risk?",["Inflation slowly shrinking what it buys","The stock market crashing","High fees","Too much growth"],0,"Cash feels safe, but it loses buying power every year. Playing it too safe is a risk too."],
  ["What's a \"bear market\"?",["Prices falling 20% or more from a recent high","A market selling bears","A great year for stocks","A type of bank"],0,"They happen every several years on average. Long-term investors expect them."],
  ["Which mix is usually LEAST risky?",["Hundreds of companies in a broad index fund","One hot stock","One crypto coin","A friend's startup"],0,"Diversification spreads risk across many companies, so one failure can't wreck you."],
  ["Bernie panic-sells everything every time prices drop. What usually happens?",["He sells low and misses the recovery","He always wins","Nothing","He pays no taxes"],0,"Selling in a panic locks in losses. Many of the market's best days come right after its worst."]]}]});

const BERNIE=[
 {id:'pb1',t:'The Sock',e:'🧦',bg:'#e3eedc',steps:[
  ['lines',[['narr',null,'PART TWO: BERNIE.'],['narr',null,'📍 Under a rock. Behind Pip\'s house. 6:00 AM.'],['bear','sad','Count it again. 412 coins.','🧦'],['bear','sad','Still 412. Good. Nothing bad happened overnight.'],['bull','happy','BERNIE! Invest! Stocks went UP yesterday!','📈'],['bear','angry','Stocks also went DOWN. WAY down. In 2008. I remember.'],['bull','wow','What happened in 2008?'],['bear','sad','The 2008 financial crisis. Real history, kid. Look it up.','📉💥']]],
  ['lines',[['narr',null,'⏪ FLASHBACK: 2007. Young Bernie puts ALL his money into ONE stock: Lehman Brothers, a giant 158-year-old Wall Street bank.'],['bear','happy','A bank this big can\'t fail!','🤑'],['narr',null,'*Banks had made huge bets on risky home loans. When people couldn\'t pay their mortgages, the bets blew up.*'],['narr',null,'📅 September 15, 2008: Lehman Brothers goes bankrupt. Its stock becomes almost worthless.'],['bear','cry','…all of it. Gone.','😭'],['narr',null,'*Meanwhile, the whole US stock market (the S&P 500) fell more than 50%… but it was back above its old high by 2013.*'],['narr',null,'⏩ Today.'],['bear','sad','Never again. Sock only.']]],
  ['card',{who:'bear',t:'Risk vs. reward',b:['Bigger possible gains = bigger possible losses.','All-in on ONE company = huge risk.','No investing at all = slow, quiet loss to inflation.'],ex:'Real 2008: people with everything in Lehman Brothers lost nearly 100%. People in a broad index fund fell about 50% for a while, then recovered by 2013. Old Bernie\'s sock? Inflation slowly shrinks it. Both extremes lose.'}],
  ['lines',[['bull','ok','So… you were wrong twice?'],['bear','angry','I\'m going back under my rock.','🪨']]],
  ['lesson','br1'],
  ['lines',[['narr',null,'🌙 That night. A letter slides under the rock.','✉️'],['note',null,'FINAL NOTICE: You owe 300 coins. – Cheddar & Sons Collections'],['bear','wow','I don\'t owe ANYONE anything!'],['narr',null,'*He doesn\'t notice the cheese stain on the stamp.*']]]]},
 {id:'pb2',t:'The Shiny Card',e:'💳',bg:'#ffe7e7',steps:[
  ['lines',[['narr',null,'📍 The mall. Bernie\'s first trip in 4 years.'],['gouda','smug','Sir! Free credit card! No money needed!','💳'],['bear','wow','…free?'],['gouda','smug','Totally free! Until the bill comes.'],['narr',null,'*Bernie buys 300 cans of beans. For "the end of the world."*','🥫'],['bear','happy','Now I\'m SAFE.']]],
  ['card',{who:'bun',t:'Credit cards',b:['A card is a loan. Every swipe borrows money.','Pay the full bill each month = usually no interest.','Pay only the minimum = interest snowballs at 20%+ a year.'],ex:'300 coins of beans at 24% APR, paying the minimum? It can take years and cost way more than 300.'}],
  ['lines',[['bear','sad','The beans cost 300. Why do I owe 372?'],['bun','ok','Interest, dear. On beans.'],['bear','cry','Beans with INTEREST.','🫘']]],
  ['lesson','cd1'],
  ['lines',[['narr',null,'*Bernie pays it off in full. Then cuts the card in half.*','✂️'],['bear','ok','Lesson learned. Mostly.']]]]},
 {id:'pb3',t:'The Score',e:'📊',bg:'#e6f0ff',steps:[
  ['lines',[['narr',null,'📍 The bank. Bernie wants a tiny loan. For a bigger sock.'],['bun','ok','Let\'s check your credit score.','📊'],['bear','wow','I have a SCORE?'],['bun','ok','Everyone who borrows does. Yours is… complicated.'],['bear','sad','Because of the beans?'],['bun','ok','Because of a debt sold to "Cheddar & Sons Collections."']]],
  ['card',{who:'bun',t:'Credit scores',b:['A grade for how you handle borrowed money.','Biggest factor: paying on time, every time.','Good score = cheaper loans. Bad score = pricey loans.'],ex:'A good score on a car loan can save thousands over the loan.'}],
  ['lines',[['bear','angry','But I never borrowed from them!'],['bun','wow','Then someone\'s scamming you. We\'ll dispute it.','🔍'],['bun','ok','You can check your credit reports for free and challenge mistakes.']]],
  ['lesson','cd2'],
  ['lines',[['narr',null,'*Grandma Bun circles the collection agency\'s address.*'],['bun','wow','Bernie. This is the old cheese factory.','🏭'],['bear','wow','…the one with no windows?']]]]},
 {id:'pb4',t:'The Flood',e:'🌊',bg:'#dff3ff',steps:[
  ['lines',[['narr',null,'📍 Thunderstorm. All night.','⛈️'],['narr',null,'*The rock floods.*'],['bear','cry','MY SOCK!!','🧦💧'],['narr',null,'*The sock floats down the river. 412 coins. Gone.*'],['bull','sad','Bro… I\'m so sorry.'],['bun','ok','Bernie. This is exactly what insurance is for.']]],
  ['card',{who:'bun',t:'Insurance',b:['You pay a small amount (a <b>premium</b>) regularly.','If something big goes wrong, insurance pays.','The <b>deductible</b> is what you pay first.'],ex:'Renters insurance can cost about the same as a few pizzas a month and can cover stolen or ruined stuff.'}],
  ['card',{who:'bun',t:'Where safe money lives',b:['Banks insure deposits (FDIC in the US) up to a limit.','A sock under a rock: insured by nobody.','Safe AND growing a little: a savings account.'],ex:'Bernie\'s 412 coins in an insured savings account would be safe from the flood.'}],
  ['lines',[['bear','sad','So the "safest" place… was the riskiest.'],['bull','happy','I\'ll lend you a sock. A NEW sock.','🧦']]],
  ['lesson','gm2'],
  ['lines',[['narr',null,'*Next morning, on the riverbank: the sock. Empty.*'],['narr',null,'*Tiny rat footprints lead away from it.*','🐾'],['bear','angry','RATS.']]]]},
 {id:'pb5',t:'The Collector',e:'🐀',bg:'#ece4ff',steps:[
  ['lines',[['narr',null,'📍 Cheddar & Sons "Collections." Bernie walks in.'],['squeak','smug','You\'re late on your 300! Plus fees! Plus fees on fees!','💸'],['bear','angry','I never borrowed anything.'],['squeak','wow','Uh… prove it!'],['bear','ok','I have my credit report. Disputed. In writing.','📄'],['squeak','sad','…nobody ever brings paperwork.']]],
  ['card',{who:'bun',t:'When debt goes wrong',b:['Real debts can go to collections and hurt your score.','Fake debts are a common scam. Ask for proof in writing.','Never pay a debt you don\'t recognize until it\'s verified.'],ex:'Bernie disputed the fake debt and got it removed from his report.'}],
  ['lesson','gm3'],
  ['lines',[['narr',null,'*Squeak runs. Bernie follows. Down. Down. Into the factory.*'],['narr',null,'*A cage made from a cheese grater. A light bulb named Gary.*','💡'],['peach','wow','…are you a BEAR?'],['bear','wow','…are you a PEACH?'],['peach','ok','Tell Pip: the rats are broke. They need his money.'],['bear','ok','I\'ll get you out. I promise.'],['narr',null,'*Footsteps. Bernie hides in a barrel of cheese.*','🧀'],['boss','smug','Something smells like… BEAR.'],['narr',null,'END OF PART TWO']]],
  ['end','part']]}
];
PARTS.find(p=>p.id==='bernie').chapters=BERNIE;delete PARTS.find(p=>p.id==='bernie').soon;PARTS.find(p=>p.id==='bernie').hero='bear';

/* ===== Part Three: Bruno ===== */
const BRUNO=[
 {id:'pc1',t:'The Lucky Week',e:'🍀',bg:'#fff1dc',steps:[
  ['lines',[['narr',null,'PART THREE: BRUNO.'],['narr',null,'📍 Bruno\'s room. 47 phone chargers. One phone.'],['bull','happy','Okay. I\'ll tell you the story.','📱'],['narr',null,'⏪ Two years ago.'],['bull','happy','I put 50 coins into MOONCHEESE coin.','🌕🧀'],['narr',null,'*Monday: 200. Wednesday: 1,000. Friday: 5,000.*'],['bull','wow','I\'M A GENIUS!','🤑'],['bear','sad','(from under a rock) That\'s luck, not genius.'],['bull','happy','Lucky people don\'t get 100x, Bernie.']]],
  ['card',{who:'bun',t:'Why prices move',b:['A price is just the last deal between a buyer and a seller.','Prices jump when people EXPECT the future to be better.','Hype can push prices way past what something is worth.'],ex:'Moon Cheese had no product. Just hype. Hype runs out.'}],
  ['lines',[['narr',null,'⏩ Today.'],['bear','ok','…so what happened next?'],['bull','sad','That\'s the middle part.']]],
  ['lesson','r1'],
  ['lines',[['narr',null,'*Bruno stares at an old screenshot. 5,000 coins.*'],['bull','sad','I never told anyone the middle part.']]]]},
 {id:'pc2',t:'The Middle Part',e:'📉',bg:'#ffe3e3',steps:[
  ['lines',[['narr',null,'⏪ Two years ago. Saturday.'],['squeak','smug','Big boy! Wanna turn 5,000 into 50,000?','📞'],['bull','wow','HOW?'],['squeak','smug','Borrow 10,000 more. Buy MORE Moon Cheese. Leverage, baby!'],['bull','happy','Leverage, BABY!'],['narr',null,'*Sunday: Moon Cheese drops 50%.*','📉'],['narr',null,'*Monday: 90%.*'],['bull','cry','I owe 10,000… and I have 3 coins.','😭']]],
  ['card',{who:'bun',t:'Hype and leverage',b:['<b>Leverage</b> = borrowing to invest more.','It makes wins bigger AND losses bigger.','If the price drops, you can lose more than you put in.'],ex:'Bruno\'s 5,000 + 10,000 borrowed → crashed 90% → 1,500 left, still owing 10,000.'}],
  ['card',{who:'bun',t:'Red flags',b:['"Guaranteed" returns.','"Act now!" pressure.','Someone hyping what they\'re secretly selling.'],ex:'Moon Cheese was a pump and dump. Guess who sold at the top? Squeak.'}],
  ['lines',[['bull','sad','Took me 18 months to pay it back. Walking dogs.','🐕'],['bear','ok','…I\'m sorry, Bruno.'],['bull','ok','The Moon Cheese wallet… was owned by "D. Cheddar."'],['bear','wow','THE DON?!']]],
  ['lesson','r2']]},
 {id:'pc3',t:'Reading a Company',e:'🔎',bg:'#e6f0ff',steps:[
  ['lines',[['narr',null,'📍 Grandma Bun\'s kitchen. Cookies. Spreadsheets.'],['bun','ok','Bruno, you love stocks. Let\'s learn to READ one.','📊'],['bull','happy','I just look if it goes up.'],['bun','ok','That\'s like picking a car by its color.']]],
  ['card',{who:'bun',t:'Sizing up a company',b:['<b>Revenue</b>: money coming in.','<b>Profit</b>: what\'s left after costs.','<b>Debt</b>: too much can sink it in hard times.'],ex:'Cheddar & Sons: big revenue, ZERO profit, huge debt. 🚩'}],
  ['card',{who:'bun',t:'The P/E ratio',b:['Price ÷ yearly profit per share.','High P/E = people expect big growth (or it\'s hype).','No profit = no P/E at all.'],ex:'P/E of 15: you pay 15 coins for every 1 coin of yearly profit.'}],
  ['lines',[['bull','wow','Wait. Cheddar & Sons has NO profit?'],['bun','ok','Then where do the Don\'s gold bathtubs come from?'],['bull','angry','Scams. And… RANSOMS.','💢']]],
  ['lesson','iv1']]},
 {id:'pc4',t:'The Boring Plan',e:'🧺',bg:'#e3f6ee',steps:[
  ['lines',[['bull','sad','So what do I do now? Never invest again?'],['bear','happy','Sock!'],['bun','ok','No sock. A boring plan.','📝'],['bull','wow','Boring?! I\'m a BULL.']]],
  ['card',{who:'bun',t:'The boring plan',b:['Cheap index fund = hundreds of companies.','Add money every month, no matter what.','Hold for years. Ignore the noise.'],ex:'Boring is how most long-term investors actually win.'}],
  ['card',{who:'bun',t:'Your risk mix',b:['Young + long time = can hold more stocks.','Need money soon? Keep it safer.','Rebalance once a year to stay on plan.'],ex:'Bruno: mostly index fund + a tiny "fun money" slice he can afford to lose.'}],
  ['lines',[['bull','happy','Okay. Boring… but with a TINY bit of fun.','😎'],['bun','happy','That\'s actually a pretty good plan.']]],
  ['lesson','iv2']]},
 {id:'pc5',t:'The Sting',e:'🎣',bg:'#ece4ff',steps:[
  ['lines',[['narr',null,'📍 Bernie\'s hideout. A plan.'],['bear','ok','The Don is broke. He needs that ransom.'],['bull','happy','And he LOVES hype. So… we give him hype.','📣'],['narr',null,'*Bruno posts online: "BULLCOIN launching tomorrow! 1000x!"*'],['boss','wow','(reading his phone) 1000x?! I MUST be first!','🤑'],['narr',null,'*The Don sends Squeak to the "launch party." Address: the old dock.*']]],
  ['lesson','b2'],
  ['lines',[['squeak','smug','I\'m here for Bullcoin! Where\'s the… wait.'],['bull','smug','No coin. Just questions.','😏'],['squeak','sad','I KNEW "1000x" was too good to be true!'],['bear','ok','Talk. Where\'s the Peach?'],['squeak','sad','Cheese factory. Basement. Behind the barrel of gouda.'],['squeak','wow','And… the Don\'s planning to raise the ransom on Pip. Again.'],['bull','angry','Not on my watch.','🔥'],['narr',null,'END OF PART THREE']]],
  ['end','part']]}
];
PARTS.find(p=>p.id==='bruno').chapters=BRUNO;delete PARTS.find(p=>p.id==='bruno').soon;PARTS.find(p=>p.id==='bruno').hero='bull';

/* ===== Parts Four & Five ===== */
UNITS.push({t:'Banks and your brain',d:'How banks work, and the mind tricks that cost people money.',col:'#7c5cbf',lessons:[
 {id:'bk1',t:'How banks work',e:'🏦',q:[
  ["How does a bank make money from your savings?",["It lends your deposits out at a higher interest rate than it pays you","It keeps your cash in a vault forever","It charges the government","It prints money"],0,"Banks pay savers a little interest and charge borrowers more. The gap is their profit."],
  ["What's a bank run?",["Lots of customers rushing to withdraw money at once","A bank's jogging club","A fast loan","A type of savings account"],0,"Banks lend out most deposits, so if everyone wants cash at once, even a healthy bank can struggle."],
  ["What does deposit insurance (like FDIC in the US) do?",["Protects your bank deposits up to a limit if the bank fails","Insures your car","Guarantees stock profits","Pays your taxes"],0,"In the US the standard limit is $250,000 per depositor, per insured bank, per ownership category."],
  ["Checking vs. savings account?",["Checking is for everyday spending, savings is for money you're setting aside","They're identical","Savings has a debit card, checking doesn't","Checking pays more interest"],0,"Many people keep bills money in checking and emergency money in a high-yield savings account."],
  ["When the central bank raises interest rates, savings accounts usually…",["Pay more interest","Pay less","Close","Stop working"],0,"Higher rates make borrowing pricier but saving more rewarding."]]},
 {id:'ps1',t:'Money mind tricks',e:'🧠',q:[
  ["Buying something because everyone else is buying it is called…",["Herd behavior (FOMO)","Diversification","Compounding","Budgeting"],0,"Crowds often pile in near the top. A plan beats following the herd."],
  ["\"I already lost 500 on this stock, so I can't sell now!\" That's the…",["Sunk cost trap","Rule of 72","Index effect","Bull market"],0,"Money already lost is gone either way. Decide based on what's best from here."],
  ["Losing $100 feels worse than winning $100 feels good. That's called…",["Loss aversion","Inflation","Leverage","Liquidity"],0,"It's why people panic-sell in drops and hold losers too long."],
  ["After three lucky wins, a trader thinks they can't lose. That's…",["Overconfidence","Diversification","Patience","Rebalancing"],0,"Short winning streaks are often luck. Overconfidence leads to bigger bets right before a loss."],
  ["A good defense against all these brain tricks?",["Write down a plan and follow it","Check prices every five minutes","Copy your friends","Trust your gut only"],0,"Rules decided when you're calm protect you from decisions made when you're excited or scared."]]}]});

const BUN=[
 {id:'pd1',t:'The Youngest Banker',e:'🏦',bg:'#efe8ff',steps:[
  ['lines',[['narr',null,'PART FOUR: GRANDMA BUN.'],['narr',null,'📍 A rocking chair. A cup of carrot tea.'],['bun','happy','You want to know why I hate rats? Pull up a cushion.','🫖'],['narr',null,'⏪ Forty years ago.'],['bun','happy','I was 24. The youngest bunny EVER to run a bank.','🐰'],['narr',null,'*Carrot Savings & Loan. Small. Honest. Everyone\'s savings.*'],['bun','ok','People saved with us. We lent to farmers. Everyone won.']]],
  ['card',{who:'bun',t:'How banks work',b:['You deposit money. The bank pays you a little interest.','The bank lends most of it out at a higher rate.','The difference pays the bank\'s bills.'],ex:'Savers get 2%. Farmers borrow at 6%. The bank keeps the gap.'}],
  ['lines',[['bun','ok','Then one day, a young rat in a tiny fedora walked in.','🐀'],['boss','smug','(young) I\'d like a loan. A BIG one. For "cheese stuff."'],['bun','angry','No business plan. No.'],['boss','angry','You\'ll regret that, bunny.']]],
  ['lesson','bk1']]},
 {id:'pd2',t:'The Rumor',e:'🗣️',bg:'#ffe7e7',steps:[
  ['lines',[['narr',null,'⏪ One week later.'],['squeak','smug','(young) Psst! Carrot Bank is BROKE! Get your money out!','📢'],['narr',null,'*It wasn\'t true. It didn\'t matter.*'],['narr',null,'*By noon, a line around the block.*'],['bun','wow','We had the money! It was just… lent out to farmers!'],['narr',null,'*By Friday, the bank had to close its doors.*'],['bun','sad','Everyone panicked at once. That\'s all it takes.']]],
  ['card',{who:'bun',t:'Bank runs',b:['Banks lend out most deposits. They don\'t keep it all as cash.','If EVERYONE withdraws at once, even a healthy bank can fail.','That\'s why deposit insurance exists today.'],ex:'In 2023, Silicon Valley Bank failed after a run that spread fast online.'}],
  ['card',{who:'bun',t:'Panic is expensive',b:['Panic spreads faster than facts.','Selling or withdrawing in a panic often locks in losses.','Check facts first. Breathe second. Act third.'],ex:'The rumor was fake. The damage was real.'}],
  ['lines',[['bear','sad','…that\'s why I don\'t trust banks.'],['bun','ok','No, Bernie. That\'s why I don\'t trust RATS.']]],
  ['lesson','l1']]},
 {id:'pd3',t:'Starting Over',e:'🌱',bg:'#e3f6ee',steps:[
  ['lines',[['narr',null,'⏪ The year after.'],['bun','sad','I had nothing. No bank. No savings.'],['bun','ok','So I started small. A job. A budget. And one boring account.','📒'],['bull','wow','Which account?'],['bun','happy','A retirement account. Tax perks. Tiny fees. Forty years of compounding.','⛄']]],
  ['card',{who:'bun',t:'Retirement accounts',b:['<b>401(k)</b>: through your job. Free money if they match.','<b>Roth IRA</b>: you pay tax now, qualified growth is tax-free later.','Both reward starting early and waiting.'],ex:'Grandma Bun put in a little every month for 40 years. Today? She\'s doing just fine.'}],
  ['card',{who:'bun',t:'Fees matter',b:['A 1% fee sounds tiny.','Over 40 years it can eat a big slice of your growth.','Pick low-cost funds.'],ex:'Same savings, 0.05% fee vs 1.5% fee: the cheap one can end up far bigger.'}],
  ['lines',[['peach','happy','(far away, in a cage) …Grandma would know what to do.']]],
  ['lesson','l2']]},
 {id:'pd4',t:'Follow the Money',e:'💸',bg:'#fff4d6',steps:[
  ['lines',[['narr',null,'📍 Today. Bun\'s kitchen. Bernie\'s fake-debt letters. Bruno\'s Moon Cheese wallet.'],['bun','wow','Gold bathtubs. Feathered hats. Zero profit.'],['bun','ok','Bernie, Bruno: has Don Cheddar EVER paid taxes?','🧾'],['bull','wow','…taxes?'],['bun','happy','The most famous gangster in history wasn\'t caught for crimes. He was caught for TAXES.']]],
  ['card',{who:'bun',t:'A true story',b:['In 1931, gangster Al Capone was convicted of… tax evasion.','Investigators followed the money he couldn\'t explain.','Hiding income from taxes is a serious crime.'],ex:'Big spending + no reported income = a red flag for tax investigators.'}],
  ['card',{who:'bun',t:'How taxes work',b:['Income is taxed in brackets: higher slices, higher rates.','A raise never shrinks take-home pay just from brackets.','Profits from selling investments can be taxed too.'],ex:'Only the slice above a bracket line is taxed at the higher rate.'}],
  ['lines',[['bear','happy','We don\'t need to fight rats.'],['bull','happy','We need ACCOUNTANTS.','🤓']]],
  ['lesson','tx2']]},
 {id:'pd5',t:'The Tax Pigeons',e:'🕊️',bg:'#e6f0ff',steps:[
  ['lines',[['narr',null,'📍 Pigeon HQ. Grandma Bun slams a folder on the desk.','📁'],['chief','ok','Chief Feathers. Make it quick.'],['bun','ok','Cheddar & Sons. Millions in spending. Zero taxes paid. Proof inside.'],['chief','wow','…Bun? From Carrot Savings?'],['bun','happy','Forty years, Feathers. Still keeping receipts.','🧾']]],
  ['card',{who:'chief',t:'Paychecks and taxes',b:['Jobs withhold income tax from each paycheck.','A refund = you overpaid during the year.','Ignoring taxes owed brings penalties, interest, and eventually seizure of property.'],ex:'Honest folks file every year. The Don never filed once.'}],
  ['lines',[['chief','ok','We raid the factory the night of the ransom.'],['bun','ok','One problem. Officer Coo works for the Don.'],['chief','angry','Then we don\'t tell Coo.','🤫'],['narr',null,'*Somewhere, a pigeon with cheese crumbs on his badge is listening at the door.*'],['narr',null,'END OF PART FOUR']]],
  ['lesson','tx1'],
  ['end','part']]}
];
const DON=[
 {id:'pe1',t:'Little Cheddar',e:'🧀',bg:'#2e3240',steps:[
  ['lines',[['narr',null,'PART FIVE: DON CHEDDAR.'],['boss','smug','Every villain is the hero of his own story. Here\'s mine.','🎩'],['narr',null,'⏪ A tiny rat. A tiny apartment. Zero cheese.'],['boss','sad','(young) Everyone else had cheese. I wanted cheese.'],['boss','smug','(young) So I sold "magic" pebbles. Five coins each.','🪨'],['narr',null,'*They weren\'t magic.*'],['boss','happy','But people BOUGHT them. Because their friends did.']]],
  ['card',{who:'bun',t:'Herd behavior',b:['People copy what everyone else is doing.','It feels safe. It often isn\'t.','Scammers use crowds as bait.'],ex:'"Everyone\'s buying it!" is not a reason to buy anything.'}],
  ['lines',[['boss','smug','Lesson one: people don\'t buy things. They buy FEELINGS.']]],
  ['lesson','ps1']]},
 {id:'pe2',t:'The Empire',e:'👑',bg:'#2e3240',steps:[
  ['lines',[['narr',null,'⏪ Twenty years of scams.'],['boss','smug','Moon Cheese coin. Fake debt letters. A "designer" bag shop for my cousin.','💼'],['boss','happy','The bathtub? Solid gold.','🛁'],['ledger','ok','(counting) Sir, we have zero profit and enormous debt.'],['boss','angry','We have STYLE, Ledger!'],['ledger','sad','Style doesn\'t pay rent, sir.']]],
  ['card',{who:'ledger',t:'Looking rich ≠ being rich',b:['Spending shows off. Saving and investing build wealth.','Huge debt can hide behind fancy stuff.','Net worth is the real scoreboard.'],ex:'The Don: gold bathtub, 900,000 coins of debt. Net worth: deeply negative.'}],
  ['lines',[['boss','smug','So I need ONE big score. A ransom.'],['ledger','sad','Sir, that\'s a crime.'],['boss','smug','So is my credit score, Ledger.','📉']]],
  ['lesson','m2']]},
 {id:'pe3',t:'The Doubling',e:'✖️',bg:'#2e3240',steps:[
  ['lines',[['narr',null,'📍 The factory. Night. Officer Coo slips in.'],['pigeon','ok','Boss. The Pigeons are raiding you. Ransom night.','🕊️'],['boss','wow','WHAT?!'],['pigeon','ok','Some bunny gave them your tax records.'],['boss','angry','THE BUNNY. FORTY YEARS AND SHE STILL HAS RECEIPTS?!','💢'],['boss','smug','…fine. Then we move the Peach. And double the price.']]],
  ['card',{who:'bun',t:'Sunk cost and greed',b:['The Don already "invested" weeks in this scheme.','Instead of quitting, he doubles down.','Doubling down on a bad plan just makes the loss bigger.'],ex:'The sunk cost trap: "I\'ve come this far, I can\'t stop now."'}],
  ['lesson','ps1']]},
 {id:'pe4',t:'Ledger\'s Choice',e:'📒',bg:'#3a2f3a',steps:[
  ['lines',[['narr',null,'📍 Ledger\'s desk. Midnight.'],['ledger','sad','Forty years of keeping his books.'],['ledger','ok','Every coin in. Every coin out. Every scam.','📒'],['narr',null,'*He looks at the cage. Peaches is asleep. The lamp is on.*'],['ledger','ok','…every page of evidence.'],['narr',null,'*He slips the ledger into an envelope addressed to Grandma Bun.*','✉️']]],
  ['card',{who:'ledger',t:'Keep records',b:['Save receipts, statements and contracts.','Records protect you in disputes and at tax time.','Honest records are boring. And powerful.'],ex:'Ledger\'s books are about to take down an empire.'}],
  ['lesson','bk1']]},
 {id:'pe5',t:'The Night Before',e:'🌙',bg:'#1d1820',steps:[
  ['lines',[['narr',null,'📍 The factory roof. The Don, alone. The city lights below.'],['boss','sad','Everyone thinks I\'m rich.','🎩'],['boss','sad','I\'ve never had savings. Not one coin. Ever.'],['boss','smug','…tomorrow, the bean pays. And everything is fixed.'],['narr',null,'*Below, Ledger\'s envelope sits in Grandma Bun\'s mailbox.*'],['narr',null,'*Across town, Pip counts the Peach Fund one more time.*','🍑'],['narr',null,'END OF PART FIVE. Next: Part Six, Pip: The Rescue.']]],
  ['end','part']]}
];
PARTS.find(p=>p.id==='bun').chapters=BUN;delete PARTS.find(p=>p.id==='bun').soon;PARTS.find(p=>p.id==='bun').hero='bun';
PARTS.find(p=>p.id==='don').chapters=DON;delete PARTS.find(p=>p.id==='don').soon;PARTS.find(p=>p.id==='don').hero='boss';
