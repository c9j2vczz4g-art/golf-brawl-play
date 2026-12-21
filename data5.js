/* Penny Quest v12: The Peach Files, Season 2 (Parts 7-9). Ties story to the University Track. Lesson ids "c:<course>" pull college-level questions. */
const OLLIE=[
 {id:'s7a',t:'Freshman Panic',e:'🌲',bg:'#2f5a3a',steps:[
  ['lines',[['narr',null,'PART SEVEN: PROFESSOR OLLIE.'],['narr',null,'📍 Tree University. Lecture Hall B. 8:00 AM. Too early.'],['ollie','happy','Hoo! Welcome to Finance. I\'m Professor Ollie.','🦉'],['ollie','ok','Pop quiz. Would you rather have $100 today… or $100 in five years?'],['chad','happy','Bro, same money.'],['ollie','wow','HOO. Wrong. Sit down, Chad.']]],
  ['card',{who:'ollie',t:'Time value of money',b:['A dollar today can be invested, so it beats a dollar later.','Future value: FV = PV × (1 + r)ⁿ','Present value runs it backwards: divide by (1 + r)ⁿ.'],ex:'$100 at 8% for 5 years ≈ $147. Waiting costs you $47.'}],
  ['lines',[['tilly','happy','(whispers) I already did the math. It\'s $146.93.','🧮'],['chad','sad','Who even ARE you?'],['tilly','smug','Your roommate\'s roommate. Hi.']]],
  ['lesson','c:u1']]},
 {id:'s7b',t:'The Mystery Envelope',e:'✉️',bg:'#2f3a5a',steps:[
  ['lines',[['narr',null,'📍 Dorm room. Midnight. Rain.'],['narr',null,'*An envelope slides under the door. No name. Just a candle doodle.*','🕯️'],['tilly','wow','Is that… a red and a green candle?'],['narr',null,'Inside: a company\'s financial statements. "PEACH HOLDINGS INC."'],['tilly','ok','Revenue up 300%. Cash… down 90%?'],['ollie','ok','(next morning) Hoo. Profit without cash. A classic warning sign.']]],
  ['card',{who:'ollie',t:'Read all three statements',b:['Income statement: profit over a period.','Balance sheet: Assets = Liabilities + Equity.','Cash flow statement: where actual cash went.'],ex:'Profits can be "adjusted." Cash is much harder to fake.'}],
  ['choice',{q:'Someone sent you shady financials for "Peach Holdings." What do you do?',o:[['Buy the stock before anyone notices!',0,'That might be trading on stolen info. Also, the numbers look FAKE.'],['Ignore it',1,'Safe, but someone is clearly plotting something…'],['Take it to Professor Ollie',2,'Ollie squints. "These numbers were cooked by a chameleon." The plot thickens.']]}],
  ['lesson','c:u2']]},
 {id:'s7c',t:'The Bond Heist',e:'🛡️',bg:'#3a2f4a',steps:[
  ['lines',[['narr',null,'📍 Tree U library. Ollie\'s office.'],['ollie','sad','Someone sold the university\'s endowment bonds. At the worst possible time.','📉'],['dee','ok','Rates jumped 2%. Long bonds fell hard.'],['tilly','wow','So whoever bought them got a bargain?'],['ollie','ok','Exactly. And the buyer\'s name is… "G. Ator."','🐊'],['chad','wow','Who names their kid G?']]],
  ['card',{who:'dee',t:'Bonds and rates',b:['Bond prices move opposite to interest rates.','Longer bonds swing more. That\'s duration.','%Δ price ≈ −Duration × Δ yield'],ex:'Duration 10, rates +2% → bond price ≈ −20%.'}],
  ['lesson','c:u4']]},
 {id:'s7d',t:'Finals Week',e:'📝',bg:'#2f5a3a',steps:[
  ['lines',[['narr',null,'📍 Finals. The whole campus smells like coffee and fear.','☕'],['ollie','ok','Final exam: value a company. Peach Holdings, specifically.'],['tilly','happy','Discount the future cash flows. Easy.'],['narr',null,'*You run the numbers. The company is worth… almost nothing.*'],['ollie','wow','Hoo. Someone is pumping a worthless company. And I think I know who.'],['narr',null,'*A red and green flicker outside the window.*','🕯️'],['ollie','ok','To be continued. Go home. Sleep. Wall Street awaits.']]],
  ['card',{who:'ollie',t:'Valuation in one line',b:['A company is worth the present value of its future cash.','Gordon model: Value = D₁ ÷ (r − g)','Multiples like P/E are shortcuts, not truth.'],ex:'If the future cash is fake, the value is fake too.'}],
  ['lesson','c:u5'],
  ['end','part']]}
];
const SILVER=[
 {id:'s8a',t:'Day One',e:'🏙️',bg:'#2b3a55',steps:[
  ['lines',[['narr',null,'PART EIGHT: MS. SILVERBACK.'],['narr',null,'📍 Goldbridge & Co. Floor 52. 6:45 AM.'],['silverback','ok','You\'re the new analyst. Coffee is over there. Sleep is a myth.'],['brad','happy','Welcome, rookie! I just bought a third boat.','🛥️'],['silverback','smug','He leased it, Brad. And it\'s a paddleboat.'],['brad','sad','…it has a cupholder.']]],
  ['card',{who:'silverback',t:'Risk and return',b:['More expected return means taking more risk.','Volatility = how much returns swing.','Sharpe ratio = (Return − Risk-free) ÷ Volatility'],ex:'A great trader isn\'t the one who made the most. It\'s the one who made the most per unit of risk.'}],
  ['lesson','c:u7']]},
 {id:'s8b',t:'The Lemon Problem',e:'🍋',bg:'#3a3a20',steps:[
  ['lines',[['narr',null,'📍 The trading floor. Screens everywhere.'],['silverback','wow','Lemon Brothers just borrowed another $40 billion.'],['lemonbro','smug','(on TV) Everything\'s fine! We\'re only 30-to-1 leveraged!','📺'],['tiff','wow','Thirty to one? A 4% drop wipes them out.'],['silverback','ok','Pull our money out of Lemon Brothers. Today.'],['brad','sad','But their stock pays such a nice dividend…']]],
  ['card',{who:'silverback',t:'Leverage kills',b:['Leverage multiplies gains AND losses.','30-to-1 means a 3.3% loss wipes out all equity.','Real life: Lehman Brothers was about 30-to-1 in 2008.'],ex:'Diversify, size positions small, and never bet the firm.'}],
  ['choice',{q:'Brad wants to put the whole team bonus into Lemon Brothers stock. You say…',o:[['"Send it, Brad!"',0,'Two weeks later: −95%. Brad sells his paddleboat.'],['"Maybe half?"',1,'Half the bonus vanishes. Better than all of it.'],['"Diversify. And look at their leverage."',2,'Silverback nods. "Promote this one."']]}],
  ['lesson','c:u8']]},
 {id:'s8c',t:'The Squeeze',e:'💥',bg:'#401a1a',steps:[
  ['lines',[['narr',null,'📍 Monday. 9:31 AM.'],['narr',null,'🚨 LEMON BROTHERS FILES FOR BANKRUPTCY.','📉'],['panic','wow','SELL! SELL EVERYTHING! THE SKY IS FALLING!'],['silverback','ok','Breathe. Our clients are diversified. We rebalance. We don\'t panic.'],['narr',null,'*In the chaos, someone is buying every crashing stock. Cheap.*'],['silverback','wow','The buyer… "G. Ator Capital."','🐊']]],
  ['card',{who:'silverback',t:'Beta and the crash',b:['Beta measures how much a stock moves with the market.','High-beta stocks fall hardest in crashes.','CAPM: E(R) = Rf + β × (Rm − Rf)'],ex:'In a crash, β = 2 stocks fall about twice as much as the market.'}],
  ['lesson','c:u9']]},
 {id:'s8d',t:'The Paper Trail',e:'📑',bg:'#2b3a55',steps:[
  ['lines',[['narr',null,'📍 Late night. The office is empty.'],['ollie','ok','(on the phone) Hoo. Remember Peach Holdings? The fake company?'],['narr',null,'*Its biggest investor: G. Ator Capital. Its founders: the Candle Brothers.*','🕯️'],['rugsley','smug','(voicemail) You\'re too late, rookie. The boss already won.'],['greeny','smug','(voicemail) Space is so nice this time of year! Hehehe.'],['silverback','ok','Space? …The SpaceLift launch. Tomorrow.']]],
  ['card',{who:'ollie',t:'Capital budgeting: NPV',b:['NPV = present value of future cash − cost today.','Positive NPV creates value. Negative destroys it.','Dark Gator\'s plan has a hugely negative NPV… for everyone else.'],ex:'Good decisions are about future cash, not hype.'}],
  ['lesson','c:u6'],
  ['end','part']]}
];
const GATOR=[
 {id:'s9a',t:'Liftoff',e:'🚀',bg:'#0b1026',steps:[
  ['narr'],
  ['lines',[['narr',null,'PART NINE: DARK GATOR RISES.'],['narr',null,'📍 SpaceLift launch pad. T-minus 10 minutes.'],['otter','wow','Captain Otter here. I can get you on that rocket. Probably.','🧑‍✈️'],['narr',null,'*3… 2… 1…*','🔥'],['otter','happy','WE HAVE LIFTOFF! Also I\'ve never flown a rocket!'],['narr',null,'📍 The Space Station. Silence. Then… VVVMMMM.','🛰️']]],
  ['card',{who:'ziggy',t:'Options: the right, not the obligation',b:['A call = the right to buy at the strike price.','A put = the right to sell at the strike price.','Buyers can lose 100% of the premium.'],ex:'Dark Gator bought millions of puts. He\'s betting on a crash he plans to CAUSE.'}],
  ['lesson','c:u10']]},
 {id:'s9b',t:'The Dark Side of the Market',e:'🐊',bg:'#10142a',steps:[
  ['lines',[['darkgator','smug','So. You found me.','🐊'],['darkgator','smug','I funded the Candle Brothers. I bought Lemon Brothers\' bones. I own Don Cheddar\'s debts.'],['darkgator','angry','Tomorrow I flood the market with fake news. Panic. Crash. My puts pay BILLIONS.'],['darkgator','smug','Join me. Get rich QUICK.'],['narr',null,'*His laser sword hums. Red light everywhere.*','🔴']]],
  ['card',{who:'moss',t:'Why his plan can fail',b:['Panic only works if people panic.','Informed investors check facts before selling.','Long-term investors buy the dip instead of running.'],ex:'Herding, loss aversion, overconfidence: Dark Gator weaponizes every bias.'}],
  ['choice',{q:'Dark Gator offers you 10% of his billions to help. You…',o:[['Take the deal',0,'He laughs. "Fool. There is no 10%." Gator\'s plans never pay anyone but Gator.'],['Stall for time',1,'Smart. Behind you, Captain Otter quietly radios Earth.'],['"No. And I\'m telling everyone the truth."',2,'Master Moss\'s voice crackles on the radio: "Proud of you, I am."']]}],
  ['lesson','c:u11']]},
 {id:'s9c',t:'The Broadcast',e:'📡',bg:'#10142a',steps:[
  ['lines',[['narr',null,'📍 The station\'s broadcast room.'],['ziggy','happy','I patched us into every trading screen on Earth!','🦓'],['dee','ok','(on screen) Facts only. No fake news. Rates are steady. Earnings are fine.'],['silverback','ok','(on screen) Goldbridge clients: stay diversified. Do NOT panic-sell.'],['shelly','happy','(on screen) Dearies, I\'ve seen 9 crashes. Hold on to your shells.','🐢'],['narr',null,'*On Earth, the panic… fizzles.*']]],
  ['card',{who:'dee',t:'Macro and the yield curve',b:['Central banks steer rates to fight inflation or recessions.','An inverted yield curve has come before most US recessions.','Real news moves markets. Fake news gets corrected.'],ex:'Facts beat fear, eventually.'}],
  ['lesson','c:u12']]},
 {id:'s9d',t:'Margin Call',e:'💸',bg:'#0b1026',steps:[
  ['lines',[['darkgator','wow','The market… is going UP?!','📈'],['darkgator','angry','My puts! They\'re worthless! And I bought them with BORROWED money!'],['narr',null,'📞 RING RING. It\'s his broker.','☎️'],['darkgator','cry','A… margin call?! NOOOOO!'],['rugsley','cry','Boss, we\'re bankrupt AGAIN.'],['greeny','cry','I want my mom.'],['narr',null,'*The laser sword fizzles out. Dark Gator floats slowly toward the moon.*','🌙'],['darkgator','cry','I\'LL BE BAAAAACK!']]],
  ['card',{who:'moss',t:'What you mastered',b:['Time value of money, statements, ratios.','Bonds, valuation, NPV, risk, portfolios, CAPM.','Options, behavior, macro: and patience beats them all.'],ex:'Finish the University Track capstone to earn your Master certificate.'}],
  ['lesson','c:u15'],
  ['end','part']]}
];
/* remove stray 'narr' placeholder step if any engine doesn't support it */
GATOR[0].steps=GATOR[0].steps.filter(s=>s.length>1);
PARTS.push(
 {id:'ollie',n:'Part Seven',who:'ollie',t:'Professor Ollie',col:'#2f7a4a',topic:'Season 2 begins at Tree University: time value of money, financial statements, bonds and valuation. Who sent the candle envelope?',chapters:OLLIE},
 {id:'silver',n:'Part Eight',who:'silverback',t:'Ms. Silverback',col:'#2b3a55',topic:'Wall Street and the Lemon Squeeze: risk, leverage, portfolios, beta and NPV, inspired by the real 2008 crisis.',chapters:SILVER},
 {id:'gator',n:'Part Nine',who:'darkgator',t:'Dark Gator Rises',col:'#1d2240',topic:'The season finale in space: options, market psychology, macro, and the capstone. Can patience beat the Dark Side of the Market?',chapters:GATOR});
