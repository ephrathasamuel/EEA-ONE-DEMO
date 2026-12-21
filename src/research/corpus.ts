// Local research corpus for the EEA Research Companion demo.
// Every figure here is illustrative demo data, labelled as such in the interface.

export type Lang = 'en' | 'am'
export type Bi = { en: string; am: string }
export type Section = { id: string; n: number; title: Bi; page: number; body: string[] }
export type Chart = { title: Bi; unit: string; source: string; period: string; labels: string[]; series: { name: string; values: number[] }[] }
export type Use = { who: string; what: string }
export type Publication = {
  id: string; code: string; series: string; title: Bi; authors: string; date: string; topic: string
  pages: number; cover: 'qmu' | 'outlook' | 'brief' | 'journal' | 'gender'
  lead: Bi; points: { en: string[]; am: string[] }; findings: string[]; limits: string[]
  sections: Section[]; chart: Chart; related: string[]
  impact: { reads: number; downloads: number; citations: number; trend: number[]; audience: [string, number][]; uses: Use[]; rating: number; reviews: number }
}

export const PUBLICATIONS: Publication[] = [
  {
    id: 'qmu', code: 'QMU', series: 'Quarterly Macroeconomic Update (sample issue)',
    title: { en: 'Quarterly Macroeconomic Update, Q1 2026/27', am: 'የሩብ ዓመት የማክሮ ኢኮኖሚ ዘገባ፣ 1ኛ ሩብ 2026/27' },
    authors: 'EEA Macroeconomy Team', date: 'November 2026', topic: 'Macro Economy', pages: 14, cover: 'qmu',
    lead: { en: 'Inflation eased for a second quarter, but food prices stayed high, so households felt little relief.', am: 'የዋጋ ግሽበት ለሁለተኛ ሩብ ዓመት ቀነሰ፤ የምግብ ዋጋ ግን ከፍ ብሎ በመቆየቱ ቤተሰቦች ብዙም እፎይታ አላገኙም።' },
    points: {
      en: ['Headline inflation fell to 17.8%, food inflation stayed at 21.4%.', 'The birr moved within a narrower band after the reform, and import costs settled.', 'Remittances and coffee exports carried the external balance; manufacturing stayed slow.'],
      am: ['አጠቃላይ የዋጋ ግሽበት ወደ 17.8% ወረደ፤ የምግብ ዋጋ ግሽበት 21.4% ላይ ቆየ።', 'ከማሻሻያው በኋላ ብር በጠባብ ክልል ውስጥ ተንቀሳቀሰ፤ የገቢ ዕቃ ወጪም ተረጋጋ።', 'ሐዋላና የቡና ኤክስፖርት የውጭ ሚዛኑን ደገፉ፤ ማኑፋክቸሪንግ ግን ቀርፋፋ ሆኖ ቆየ።'],
    },
    findings: ['Food inflation is now the main driver of the cost of living gap.', 'Exchange rate pass through to import prices has slowed since mid 2026.', 'The fiscal stance stayed tight; domestic borrowing fell for the third quarter.'],
    limits: ["Quarterly data are preliminary and may be revised.","Food price series cover urban markets better than rural ones."],
    sections: [
      { id: 'overview', n: 1, page: 2, title: { en: 'Overview', am: 'አጠቃላይ እይታ' }, body: ['This update covers July to September 2026. Growth indicators were steady, while price pressure eased slowly from its peak.', 'The main question for households remains food prices, which fell more slowly than other prices.'] },
      { id: 'prices', n: 2, page: 4, title: { en: 'Prices and inflation', am: 'ዋጋና የዋጋ ግሽበት' }, body: ['Headline inflation fell from 19.6% to 17.8% year on year. Non food inflation dropped faster, to 13.9%.', 'Food inflation stayed at 21.4%. Cereals and edible oil explain most of the gap, driven by transport costs and a weaker harvest in parts of the south.'] },
      { id: 'external', n: 3, page: 7, title: { en: 'Exchange rate and external sector', am: 'የውጭ ምንዛሪና የውጭ ዘርፍ' }, body: ['The birr traded within a narrower band than in the first months after the reform. Import prices in birr rose 6% in the quarter, against 15% two quarters earlier.', 'Remittance inflows rose through formal channels, and coffee export earnings reached a record for the season.'] },
      { id: 'fiscal', n: 4, page: 10, title: { en: 'Fiscal position', am: 'የፊስካል ሁኔታ' }, body: ['Government kept spending close to plan. Domestic borrowing fell for the third quarter, which eased pressure on bank credit to the private sector.'] },
      { id: 'outlook', n: 5, page: 12, title: { en: 'Outlook', am: 'የወደፊት እይታ' }, body: ['We expect headline inflation between 15% and 17% by June 2027 if the harvest is normal and the exchange rate stays within its recent band.', 'The main risks are a poor short rains season and higher fuel import costs.'] },
    ],
    chart: { title: { en: 'Inflation, year on year', am: 'የዋጋ ግሽበት፣ ከዓመት ዓመት' }, unit: '%', source: 'Illustrative figures for this demo, not EEA estimates', period: 'Q2 2025/26 to Q1 2026/27', labels: ['Q2 25/26', 'Q3 25/26', 'Q4 25/26', 'Q1 26/27'], series: [{ name: 'Headline', values: [23.1, 21.5, 19.6, 17.8] }, { name: 'Food', values: [26.4, 24.0, 22.7, 21.4] }] },
    related: ['food', 'fx', 'see'],
    impact: { reads: 4820, downloads: 1310, citations: 14, trend: [380, 520, 610, 700, 860, 900, 850], audience: [['Policy makers', 38], ['Universities', 27], ['Media', 18], ['Development partners', 17]], uses: [{ who: 'A federal ministry planning unit', what: 'Used the inflation outlook in its mid year budget review' }, { who: 'Two national newspapers', what: 'Quoted the food inflation figures in December coverage' }, { who: 'A university economics department', what: 'Added the update to its macroeconomics reading list' }], rating: 4.6, reviews: 23 },
  },
  {
    id: 'see', code: 'SEE', series: 'State of the Ethiopian Economy (sample edition)',
    title: { en: 'State of the Ethiopian Economy 2026/27', am: 'የኢትዮጵያ ኢኮኖሚ ሁኔታ 2026/27' },
    authors: 'EEA Research and Policy Analysis', date: 'November 2026', topic: 'Macro Economy', pages: 96, cover: 'outlook',
    lead: { en: 'Growth held up, led by services and construction, while debt service and jobs for young people are the main pressures.', am: 'ዕድገቱ በአገልግሎትና በግንባታ ተመርቶ ጸንቶ ቆይቷል፤ የዕዳ ክፍያና ለወጣቶች የሥራ ዕድል ዋና ጫናዎች ናቸው።' },
    points: {
      en: ['Growth held up, led by services and construction, while agriculture faced weather shocks.', 'Public debt service is the main fiscal pressure for the next two years.', 'Jobs for young people in towns remain the central policy question.'],
      am: ['ዕድገቱ በአገልግሎትና በግንባታ ተመርቶ ጸንቷል፤ ግብርና ግን የአየር ንብረት ድንጋጤ ገጥሞታል።', 'የመንግሥት የዕዳ ክፍያ ለሚቀጥሉት ሁለት ዓመታት ዋናው የፊስካል ጫና ነው።', 'በከተሞች ለወጣቶች የሥራ ዕድል መፍጠር ዋናው የፖሊሲ ጥያቄ ሆኖ ቀጥሏል።'],
    },
    findings: ['Services contributed more than half of growth for the second year.', 'External debt service will take about a quarter of export earnings in 2027.', 'Urban youth unemployment is close to one in four.'],
    limits: ["Sector estimates rely on provisional national accounts.","Youth unemployment comes from urban surveys only."],
    sections: [
      { id: 'growth', n: 2, page: 12, title: { en: 'Growth and its drivers', am: 'ዕድገትና መንስኤዎቹ' }, body: ['Real growth is estimated at 7.1%. Services contributed 3.9 points and industry 2.0 points, led by construction.', 'Agriculture grew 2.3%, held back by late rains in the east and south.'] },
      { id: 'debt', n: 3, page: 41, title: { en: 'Public debt and fiscal space', am: 'የመንግሥት ዕዳና የፊስካል አቅም' }, body: ['After the restructuring agreement, external debt service falls in 2028 but stays heavy until then, at about 24% of export earnings in 2027.', 'Domestic revenue at 8% of GDP is low by regional standards, which limits room for social spending.'] },
      { id: 'jobs', n: 4, page: 58, title: { en: 'Jobs and young people', am: 'የሥራ ዕድልና ወጣቶች' }, body: ['Urban youth unemployment is estimated at 23%. Most new jobs are informal and in services.', 'Firms in industrial parks report skills gaps in maintenance and supervision, more than in basic assembly.'] },
    ],
    chart: { title: { en: 'Contribution to growth by sector', am: 'የዘርፎች የዕድገት ድርሻ' }, unit: 'percentage points', source: 'Illustrative figures for this demo, not EEA estimates', period: '2023/24 to 2025/26', labels: ['2023/24', '2024/25', '2025/26'], series: [{ name: 'Services', values: [3.4, 3.7, 3.9] }, { name: 'Industry', values: [2.1, 1.8, 2.0] }, { name: 'Agriculture', values: [1.5, 1.4, 1.2] }] },
    related: ['qmu', 'credit', 'fx'],
    impact: { reads: 6950, downloads: 2240, citations: 31, trend: [900, 1200, 1050, 980, 1100, 940, 780], audience: [['Policy makers', 41], ['Universities', 24], ['Development partners', 21], ['Media', 14]], uses: [{ who: 'A parliamentary standing committee', what: 'Requested a briefing on the debt chapter' }, { who: 'A development partner country office', what: 'Cited the jobs chapter in its country strategy note' }, { who: 'Graduate students at three universities', what: 'Used the growth tables in their theses' }], rating: 4.8, reviews: 41 },
  },
  {
    id: 'food', code: 'Brief', series: 'Sample policy brief',
    title: { en: 'Food prices and household welfare', am: 'የምግብ ዋጋና የቤተሰብ ደኅንነት' },
    authors: 'Office of Welfare and Human Development', date: 'December 2026', topic: 'Welfare and Human Development', pages: 8, cover: 'brief',
    lead: { en: 'Who is hit hardest when staple prices rise, and what helps.', am: 'የዋና ምግቦች ዋጋ ሲጨምር በይበልጥ የሚጎዳው ማን ነው፣ ምንስ ይረዳል።' },
    points: {
      en: ['Poorer urban households spend over half their income on food, so price rises hit them first.', 'Targeted cash support helped more than general subsidies in the survey areas.', 'Local markets and storage cut the gap between farm gate and town prices.'],
      am: ['ድሃ የከተማ ቤተሰቦች ከገቢያቸው ከግማሽ በላይ ለምግብ ያወጣሉ፤ ስለዚህ የዋጋ ጭማሪ በመጀመሪያ እነሱን ይመታል።', 'በጥናቱ አካባቢዎች ያነጣጠረ የጥሬ ገንዘብ ድጋፍ ከአጠቃላይ ድጎማ የበለጠ ረድቷል።', 'የአካባቢ ገበያና ማከማቻ በእርሻ ቦታና በከተማ ዋጋ መካከል ያለውን ልዩነት ቀንሰዋል።'],
    },
    findings: ['The poorest fifth of urban households spend 58% of income on food.', 'A 10% rise in cereal prices cuts their real consumption by about 4%.', 'Cash transfers reached 71% of eligible households, subsidies mostly reached the middle class.'],
    limits: ["Survey rounds cover two cities, not the whole country.","Consumption effects are estimated, not observed directly."],
    sections: [
      { id: 'who', n: 2, page: 3, title: { en: 'Who is hit hardest', am: 'በይበልጥ የሚጎዳው ማን ነው' }, body: ['In the Hawassa and Addis Ababa survey rounds, the poorest fifth of urban households spent 58% of their income on food, against 31% for the richest fifth.', 'A 10% rise in cereal prices reduces their real consumption by about 4%, mostly by cutting meals and protein.'] },
      { id: 'helps', n: 3, page: 6, title: { en: 'What helps', am: 'ምን ይረዳል' }, body: ['Targeted cash transfers reached 71% of eligible households within two months. General fuel and wheat subsidies spread most of their value to middle income households.', 'Local storage and market days shortened supply chains and reduced the price gap between farm gate and town by up to 12%.'] },
    ],
    chart: { title: { en: 'Share of income spent on food, by income group', am: 'ለምግብ የሚውል የገቢ ድርሻ፣ በገቢ ቡድን' }, unit: '% of income', source: 'Illustrative survey figures for this demo', period: '2026', labels: ['Poorest', 'Second', 'Middle', 'Fourth', 'Richest'], series: [{ name: 'Urban households', values: [58, 49, 42, 37, 31] }] },
    related: ['qmu', 'credit'],
    impact: { reads: 3120, downloads: 870, citations: 6, trend: [120, 260, 410, 560, 640, 590, 540], audience: [['Policy makers', 34], ['NGOs and partners', 29], ['Media', 22], ['Universities', 15]], uses: [{ who: 'A regional social protection office', what: 'Used the targeting results to plan its next cash transfer round' }, { who: 'An NGO consortium', what: 'Shared the brief with field teams in three regions' }, { who: 'A radio programme', what: 'Discussed the findings in an Amharic segment' }], rating: 4.7, reviews: 17 },
  },
  {
    id: 'fx', code: 'Article', series: 'Sample journal article (illustrative)',
    title: { en: 'Exchange rate reform and import prices in Ethiopia', am: 'የውጭ ምንዛሪ ማሻሻያና የገቢ ዕቃ ዋጋ በኢትዮጵያ' },
    authors: 'Selamawit Abebe and Dawit Hailu', date: 'October 2026', topic: 'Macro Economy', pages: 24, cover: 'journal',
    lead: { en: 'How much of the birr\'s fall reached import and consumer prices, and how fast.', am: 'የብር ምንዛሪ መውረድ ምን ያህል ወደ ገቢ ዕቃና የሸማች ዋጋ እንደደረሰ፣ በምን ያህል ፍጥነት።' },
    points: {
      en: ['About 60% of the exchange rate change reached import prices within six months.', 'Pass through to consumer prices was smaller, about 25%, and concentrated in fuel and edible oil.', 'Pass through has slowed as the market rate settled.'],
      am: ['የምንዛሪ ለውጡ 60% ያህሉ በስድስት ወር ውስጥ ወደ ገቢ ዕቃ ዋጋ ደርሷል።', 'ወደ ሸማች ዋጋ የተላለፈው ያነሰ ነው፣ 25% ያህል፣ በተለይ በነዳጅና በምግብ ዘይት።', 'የገበያው ምንዛሪ ሲረጋጋ ሽግግሩ ቀንሷል።'],
    },
    findings: ['Import price pass through of about 0.6 after six months.', 'Consumer price pass through of about 0.25, highest for fuel.', 'Pass through declines once the parallel market premium closes.'],
    limits: ["Unit values mix price and quality changes.","The sample ends before the latest band adjustment."],
    sections: [
      { id: 'data', n: 2, page: 5, title: { en: 'Data and method', am: 'መረጃና ዘዴ' }, body: ['We use monthly import unit values for 42 product groups and CSA consumer prices from 2022 to 2026, with a local projection model of the response to exchange rate changes.'] },
      { id: 'results', n: 4, page: 14, title: { en: 'Results', am: 'ውጤቶች' }, body: ['Import prices absorb about 60% of an exchange rate change within six months. Consumer prices absorb about 25%, with the largest effects in fuel, edible oil and medicines.', 'Pass through falls by roughly a third once the gap between the official and parallel rates closes.'] },
      { id: 'policy', n: 5, page: 20, title: { en: 'Policy implications', am: 'የፖሊሲ አንድምታ' }, body: ['A credible and stable market rate limits second round effects. Targeted support for fuel dependent transport keeps the price shock from spreading to food.'] },
    ],
    chart: { title: { en: 'Share of the exchange rate change passed on', am: 'የተላለፈው የምንዛሪ ለውጥ ድርሻ' }, unit: '% after six months', source: 'Illustrative figures for this demo', period: '2022 to 2026', labels: ['Import prices', 'Fuel', 'Edible oil', 'Medicines', 'All consumer prices'], series: [{ name: 'Pass through', values: [60, 48, 41, 37, 25] }] },
    related: ['qmu', 'see'],
    impact: { reads: 1480, downloads: 690, citations: 9, trend: [60, 140, 210, 260, 300, 270, 240], audience: [['Universities', 46], ['Policy makers', 28], ['Development partners', 16], ['Media', 10]], uses: [{ who: 'A central bank research unit', what: 'Requested the replication files' }, { who: 'Two journal articles', what: 'Cited the pass through estimates' }], rating: 4.5, reviews: 9 },
  },
  {
    id: 'credit', code: 'Brief', series: 'Sample policy brief',
    title: { en: 'Women led enterprises and access to credit', am: 'በሴቶች የሚመሩ ድርጅቶችና የብድር ተደራሽነት' },
    authors: 'Gender and Women\'s Economic Empowerment Team', date: 'November 2026', topic: 'Gender and WEE', pages: 10, cover: 'gender',
    lead: { en: 'Why women owned firms borrow less, and which changes close the gap.', am: 'በሴቶች የተያዙ ድርጅቶች ለምን ያነሰ እንደሚበደሩ፣ ልዩነቱን የሚዘጉ ለውጦችም።' },
    points: {
      en: ['Women led small firms are half as likely to hold a bank loan.', 'Collateral rules, not repayment, explain most of the gap.', 'Movable asset registries and group guarantees raised approvals in pilot branches.'],
      am: ['በሴቶች የሚመሩ አነስተኛ ድርጅቶች የባንክ ብድር የማግኘት ዕድላቸው በግማሽ ያነሰ ነው።', 'ልዩነቱን በአብዛኛው የሚያብራራው የዋስትና ሕግ እንጂ የመክፈል አቅም አይደለም።', 'የተንቀሳቃሽ ንብረት ምዝገባና የቡድን ዋስትና በሙከራ ቅርንጫፎች ፈቃድን ጨምረዋል።'],
    },
    findings: ['14% of women led small firms hold a bank loan, against 29% of men led firms.', 'Repayment rates are the same or better for women led firms.', 'Approvals rose 18% in pilot branches using movable collateral.'],
    limits: ["The firm survey is not nationally representative.","Approval gains come from pilot branches that chose to take part."],
    sections: [
      { id: 'gap', n: 2, page: 4, title: { en: 'The credit gap', am: 'የብድር ልዩነቱ' }, body: ['In our survey of 1,200 small firms, 14% of women led firms held a bank loan against 29% of men led firms. Repayment rates were 94% and 91%.', 'Most rejected applications cited land or building collateral, which women own far less often.'] },
      { id: 'works', n: 3, page: 7, title: { en: 'What works', am: 'ምን ይሠራል' }, body: ['Branches that accepted movable assets registered on the national collateral registry approved 18% more loans to women led firms, with no rise in arrears.'] },
    ],
    chart: { title: { en: 'Small firms holding a bank loan', am: 'የባንክ ብድር ያላቸው አነስተኛ ድርጅቶች' }, unit: '% of firms', source: 'Illustrative survey figures for this demo', period: '2026', labels: ['Women led', 'Men led'], series: [{ name: 'Hold a loan', values: [14, 29] }, { name: 'Repay on time', values: [94, 91] }] },
    related: ['see', 'food'],
    impact: { reads: 2210, downloads: 640, citations: 4, trend: [90, 180, 260, 330, 370, 410, 430], audience: [['Banks and MFIs', 31], ['Policy makers', 29], ['NGOs and partners', 24], ['Media', 16]], uses: [{ who: 'A commercial bank SME unit', what: 'Invited the team to present to branch managers' }, { who: 'A women\'s business association', what: 'Used the findings in its policy dialogue' }], rating: 4.6, reviews: 12 },
  },
  {
    id: 'agri', code: 'Paper', series: 'Sample conference paper (illustrative)',
    title: { en: 'Fertilizer, extension and teff yields in the highlands', am: 'ማዳበሪያ፣ የግብርና ኤክስቴንሽንና የጤፍ ምርታማነት በደጋማ አካባቢዎች' },
    authors: 'Meron Tadesse and Yonas Bekele', date: 'October 2026', topic: 'Agriculture', pages: 22, cover: 'journal',
    lead: { en: 'Fertilizer raised teff yields only where it arrived on time and farmers had extension advice.', am: 'ማዳበሪያ የጤፍ ምርትን ያሳደገው በወቅቱ በደረሰበትና ገበሬዎች የኤክስቴንሽን ምክር ባገኙበት ብቻ ነው።' },
    points: {
      en: ['Timely fertilizer with extension visits raised teff yields by about 21%.', 'Late delivery wiped out most of the gain, even at the same dose.', 'Weather shocks explain more of the yield swings than input use.'],
      am: ['በወቅቱ የደረሰ ማዳበሪያ ከኤክስቴንሽን ጉብኝት ጋር የጤፍ ምርትን በ21% ያህል አሳድጓል።', 'ዘግይቶ መድረሱ በተመሳሳይ መጠንም ቢሆን አብዛኛውን ጥቅም አጥፍቷል።', 'የአየር ንብረት ድንጋጤዎች ከግብዓት አጠቃቀም በላይ የምርት መለዋወጥን ያብራራሉ።'],
    },
    findings: ['Timely fertilizer combined with extension visits raised teff yields by about 21%.', 'Fertilizer delivered after planting raised yields by only 4%.', 'Rainfall shocks explain about half of the year to year swing in yields.'],
    limits: ['Plots come from three highland zones, not lowland areas.', 'Yields are reported by farmers and may be overstated.'],
    sections: [
      { id: 'data', n: 2, page: 4, title: { en: 'Data and method', am: 'መረጃና ዘዴ' }, body: ['We follow 2,400 teff plots in three highland zones over four seasons, 2022 to 2025, and compare plots by fertilizer timing and extension contact using farm fixed effects.'] },
      { id: 'yields', n: 3, page: 9, title: { en: 'Yield results', am: 'የምርት ውጤቶች' }, body: ['Plots that received fertilizer before planting and had at least two extension visits yielded about 21% more teff than plots with neither.', 'Fertilizer delivered after planting raised yields by only 4%, even at the same dose, so timing matters more than quantity.'] },
      { id: 'weather', n: 4, page: 14, title: { en: 'Weather and risk', am: 'የአየር ንብረትና ስጋት' }, body: ['Rainfall shocks explain about half of the year to year swing in yields. In the 2024 drought season, input use made little difference to output.', 'Farmers who expect late rains buy less fertilizer, which deepens the fall in output in bad years.'] },
      { id: 'policy', n: 5, page: 18, title: { en: 'Policy implications', am: 'የፖሊሲ አንድምታዎች' }, body: ['Fixing the delivery calendar would raise output more cheaply than raising the fertilizer subsidy. Weather index insurance could keep farmers buying inputs in risky seasons.'] },
    ],
    chart: { title: { en: 'Teff yield by fertilizer timing', am: 'የጤፍ ምርት በማዳበሪያ ወቅት' }, unit: 'quintals per hectare', source: 'Illustrative figures for this demo, not EEA estimates', period: '2022 to 2025', labels: ['Neither', 'Late fertilizer', 'Timely fertilizer', 'Timely plus extension'], series: [{ name: 'Average yield', values: [14.2, 14.8, 16.1, 17.2] }] },
    related: ['food', 'see'],
    impact: { reads: 1840, downloads: 520, citations: 4, trend: [90, 140, 220, 260, 300, 340, 310], audience: [['Universities', 39], ['Policy makers', 28], ['Development partners', 22], ['Media', 11]], uses: [{ who: 'A regional agriculture bureau', what: 'Discussed moving the fertilizer delivery calendar earlier' }], rating: 4.5, reviews: 9 },
  },
  {
    id: 'subsidy', code: 'Working paper', series: 'Sample working paper (illustrative)',
    title: { en: 'Do wheat subsidies protect poor urban consumers?', am: 'የስንዴ ድጎማ ድሃ የከተማ ሸማቾችን ይጠብቃል?' },
    authors: 'Hanna Girma', date: 'September 2026', topic: 'Welfare and Human Development', pages: 18, cover: 'brief',
    lead: { en: 'The wheat subsidy held bread prices down in the short run, but most of its value went to better off households.', am: 'የስንዴ ድጎማ በአጭር ጊዜ የዳቦ ዋጋን ዝቅ አድርጎ ይዟል፤ ነገር ግን አብዛኛው ጥቅሙ ለተሻለ ገቢ ላላቸው ቤተሰቦች ሄዷል።' },
    points: {
      en: ['Subsidized wheat kept bread prices about 9% lower during the 2025 price spike.', 'Only 28% of the subsidy reached the poorest two fifths of households.', 'The subsidy worked fastest, cash transfers reached the poor better.'],
      am: ['የተደጎመ ስንዴ በ2025 የዋጋ ንረት ወቅት የዳቦ ዋጋን 9% ያህል ዝቅ አድርጎ አቆይቷል።', 'ከድጎማው 28% ብቻ ለድሃዎቹ ሁለት አምስተኛ ቤተሰቦች ደርሷል።', 'ድጎማው በፍጥነት ሠርቷል፣ የጥሬ ገንዘብ ዝውውር ግን ድሃዎችን በተሻለ ደርሷል።'],
    },
    findings: ['Subsidized wheat kept urban bread prices about 9% lower during the 2025 spike.', 'Only 28% of the subsidy value reached the poorest two fifths of households.', 'Price relief arrived within weeks, faster than new cash transfer enrolment.'],
    limits: ['Covers Addis Ababa and Adama only.', 'Leakage estimates rely on purchase records from licensed bakeries.'],
    sections: [
      { id: 'prices', n: 2, page: 5, title: { en: 'Effect on bread prices', am: 'በዳቦ ዋጋ ላይ ያለው ውጤት' }, body: ['During the 2025 price spike, subsidized wheat kept bread prices in Addis Ababa and Adama about 9% lower than in comparable towns without the scheme.', 'Price relief arrived within three weeks, faster than enrolling new households in cash transfer programmes.'] },
      { id: 'who', n: 3, page: 9, title: { en: 'Who benefits', am: 'ተጠቃሚው ማን ነው' }, body: ['Only 28% of the subsidy value reached the poorest two fifths of households, because better off households buy more bread and bakery products.'] },
      { id: 'compare', n: 4, page: 13, title: { en: 'Subsidies compared with cash transfers', am: 'ድጎማ ከጥሬ ገንዘብ ዝውውር ጋር ሲነጻጸር' }, body: ['A subsidy is a fast but leaky response to a sudden spike. Cash transfers reach the poor better but need registries that take months to expand.', 'A short subsidy while transfer lists are expanded is cheaper than either tool alone, in our cost comparison.'] },
    ],
    chart: { title: { en: 'Share of subsidy value by income group', am: 'የድጎማ ጥቅም ድርሻ በገቢ ቡድን' }, unit: '% of subsidy value', source: 'Illustrative figures for this demo, not EEA estimates', period: '2025', labels: ['Poorest', 'Second', 'Middle', 'Fourth', 'Richest'], series: [{ name: 'Share of value', values: [12, 16, 21, 24, 27] }] },
    related: ['food', 'qmu'],
    impact: { reads: 1210, downloads: 330, citations: 3, trend: [60, 110, 170, 210, 240, 230, 220], audience: [['Policy makers', 36], ['Universities', 30], ['Media', 20], ['NGOs and partners', 14]], uses: [{ who: 'A city trade bureau', what: 'Asked for the leakage estimates before renewing the scheme' }], rating: 4.4, reviews: 7 },
  },
]

export const pubById = (id: string) => PUBLICATIONS.find(p => p.id === id)

export type Cite = { pub: string; section: string }
export type Answer = { id: string; q: Bi; keys: string[]; simple: Bi; econ: Bi; cites: Cite[]; follow: string[]; table?: { head: string[]; rows: (string | number)[][] } }

export const ANSWERS: Answer[] = [
  {
    id: 'changed', q: { en: 'What changed since last quarter?', am: 'ካለፈው ሩብ ዓመት ወዲህ ምን ተቀየረ?' },
    keys: ['changed', 'change since', 'last quarter', 'compare', 'difference', 'ተቀየረ', 'ለውጥ', 'ካለፈው'],
    simple: { en: 'Prices are rising more slowly than last quarter, especially for non food goods. Food is still the problem: it eased only a little. Imports got cheaper to bring in because the birr was steadier.', am: 'ዋጋዎች ካለፈው ሩብ ዓመት በዝግታ እየጨመሩ ነው፣ በተለይ ከምግብ ውጭ ያሉ ዕቃዎች። ምግብ አሁንም ችግሩ ነው፤ የቀነሰው በጥቂቱ ብቻ ነው። ብር ስለተረጋጋ ዕቃ ማስገባት ርካሽ ሆኗል።' },
    econ: { en: 'Comparing Q4 2025/26 with Q1 2026/27: headline inflation fell 1.8 points to 17.8%, food inflation fell 1.3 points to 21.4%, and quarterly import price growth in birr halved. The food gap over headline widened slightly, from 3.1 to 3.6 points.', am: '4ኛ ሩብ 2025/26ን ከ1ኛ ሩብ 2026/27 ጋር ስናነጻጽር፦ አጠቃላይ የዋጋ ግሽበት በ1.8 ነጥብ ወደ 17.8% ወርዷል፣ የምግብ ዋጋ ግሽበት በ1.3 ነጥብ ወደ 21.4% ወርዷል፣ የገቢ ዕቃ ዋጋ ዕድገት በግማሽ ቀንሷል።' },
    table: { head: ['Indicator', 'Q4 25/26', 'Q1 26/27', 'Change'], rows: [['Headline inflation, %', 19.6, 17.8, '-1.8'], ['Food inflation, %', 22.7, 21.4, '-1.3'], ['Non food inflation, %', 15.9, 13.9, '-2.0'], ['Import prices in birr, % q/q', 12, 6, '-6']] },
    cites: [{ pub: 'qmu', section: 'prices' }, { pub: 'qmu', section: 'external' }], follow: ['inflation', 'fx'],
  },
  {
    id: 'foodhit', q: { en: 'How do rising food prices affect households?', am: 'የምግብ ዋጋ መጨመር ቤተሰቦችን እንዴት ይጎዳል?' },
    keys: ['food', 'household', 'staple', 'cereal', 'poor', 'welfare', 'ምግብ', 'ቤተሰ', 'ድሃ', 'ደኅንነት', 'እህል'],
    simple: { en: 'Poorer families in towns feel it first. They spend more than half of what they earn on food, so when cereal prices go up by 10%, they eat about 4% less, often by skipping meals or protein.', am: 'በከተማ ያሉ ድሃ ቤተሰቦች በመጀመሪያ ይጎዳሉ። ከሚያገኙት ከግማሽ በላይ ለምግብ ያወጣሉ፤ ስለዚህ የእህል ዋጋ በ10% ሲጨምር 4% ያህል ያነሰ ይመገባሉ፣ ብዙውን ጊዜ ምግብ በመዝለል ወይም ፕሮቲን በመቀነስ።' },
    econ: { en: 'Food budget shares fall from 58% for the poorest urban quintile to 31% for the richest. The estimated elasticity implies a 10% cereal price shock lowers real consumption of the bottom quintile by about 4%. Food inflation is still 21.4% against 17.8% headline, so the burden is regressive.', am: 'የምግብ ወጪ ድርሻ ለድሃው የከተማ አምስተኛ 58% ሲሆን ለሀብታሙ 31% ነው። የተገመተው ተለዋዋጭነት እንደሚያሳየው የ10% የእህል ዋጋ ድንጋጤ የታችኛውን አምስተኛ እውነተኛ ፍጆታ በ4% ያህል ይቀንሳል። የምግብ ዋጋ ግሽበት አሁንም 21.4% ሲሆን አጠቃላዩ 17.8% ነው፤ ስለዚህ ሸክሙ በድሆች ላይ ይበዛል።' },
    cites: [{ pub: 'food', section: 'who' }, { pub: 'qmu', section: 'prices' }], follow: ['foodhelp', 'inflation'],
  },
  {
    id: 'foodhelp', q: { en: 'What helps households most when food prices rise?', am: 'የምግብ ዋጋ ሲጨምር ቤተሰቦችን በይበልጥ የሚረዳው ምንድን ነው?' },
    keys: ['help', 'cash', 'transfer', 'subsid', 'support', 'policy', 'ድጋፍ', 'ድጎማ', 'ጥሬ ገንዘብ', 'ይረዳ'],
    simple: { en: 'Giving cash to the families who need it worked better than lowering prices for everyone. It reached 71% of eligible families within two months. Local storage and market days also brought town prices closer to farm prices.', am: 'ለሚያስፈልጋቸው ቤተሰቦች ጥሬ ገንዘብ መስጠት ለሁሉም ዋጋ ከመቀነስ የተሻለ ሠርቷል። 71% ብቁ ቤተሰቦችን በሁለት ወር ውስጥ ደርሷል። የአካባቢ ማከማቻና የገበያ ቀናትም የከተማውን ዋጋ ወደ እርሻው ዋጋ አቅርበዋል።' },
    econ: { en: 'Targeted transfers reached 71% of eligible households within two months, while general fuel and wheat subsidies leaked mainly to middle income groups. Shorter supply chains narrowed the farm gate to town price wedge by up to 12%.', am: 'ያነጣጠሩ ዝውውሮች 71% ብቁ ቤተሰቦችን በሁለት ወር ደርሰዋል፤ አጠቃላይ የነዳጅና የስንዴ ድጎማዎች ግን በአብዛኛው ወደ መካከለኛ ገቢ ቡድኖች ሄደዋል። አጭር የአቅርቦት ሰንሰለት የዋጋ ልዩነቱን እስከ 12% ቀንሷል።' },
    cites: [{ pub: 'food', section: 'helps' }], follow: ['foodhit', 'credit'],
  },
  {
    id: 'inflation', q: { en: 'What is the inflation outlook for 2027?', am: 'ለ2027 የዋጋ ግሽበት ትንበያው ምንድን ነው?' },
    keys: ['inflation', 'outlook', 'forecast', '2027', 'prices next', 'ግሽበት', 'ትንበያ', 'የወደፊት'],
    simple: { en: 'Prices are still rising, but more slowly. If the harvest is normal and the birr stays steady, overall inflation should fall to between 15% and 17% by June 2027. A poor rainy season or costlier fuel could push it back up.', am: 'ዋጋዎች አሁንም እየጨመሩ ነው፣ ግን በዝግታ። ምርቱ መደበኛ ከሆነና ብር ከተረጋጋ፣ አጠቃላይ የዋጋ ግሽበት እስከ ሰኔ 2027 ወደ 15% እና 17% መካከል ይወርዳል። ደካማ የዝናብ ወቅት ወይም የነዳጅ ዋጋ መጨመር መልሶ ሊያሳድገው ይችላል።' },
    econ: { en: 'Headline inflation fell from 19.6% to 17.8% year on year, with non food at 13.9%. Our baseline is 15 to 17% by June 2027, conditional on a normal harvest and the exchange rate holding its recent band. Risks are skewed up: short rains and fuel import costs.', am: 'አጠቃላይ የዋጋ ግሽበት ከ19.6% ወደ 17.8% ወርዷል፤ ከምግብ ውጭ ያለው 13.9% ነው። መሠረታዊ ትንበያችን እስከ ሰኔ 2027 15 እስከ 17% ነው፣ መደበኛ ምርትና የተረጋጋ ምንዛሪ ካለ። ስጋቶቹ ወደ ላይ ያጋደሉ ናቸው፦ የበልግ ዝናብና የነዳጅ ገቢ ወጪ።' },
    cites: [{ pub: 'qmu', section: 'outlook' }, { pub: 'qmu', section: 'prices' }], follow: ['fx', 'foodhit'],
  },
  {
    id: 'fx', q: { en: 'How did the exchange rate reform affect prices?', am: 'የውጭ ምንዛሪ ማሻሻያው ዋጋዎችን እንዴት ነካ?' },
    keys: ['exchange', 'birr', 'currency', 'reform', 'pass through', 'import', 'devalu', 'ምንዛሪ', 'ብር', 'ማሻሻያ', 'ገቢ ዕቃ'],
    simple: { en: 'When the birr fell, imported goods got more expensive quickly, but shop prices rose much less. Fuel and cooking oil were hit hardest. Now that the rate has settled, the effect is fading.', am: 'ብር ሲወርድ ከውጭ የሚገቡ ዕቃዎች በፍጥነት ተወደዱ፤ የሱቅ ዋጋ ግን በጣም ያነሰ ጨመረ። ነዳጅና የምግብ ዘይት በይበልጥ ተጎዱ። አሁን ምንዛሪው ስለተረጋጋ ተጽዕኖው እየቀነሰ ነው።' },
    econ: { en: 'Local projection estimates give pass through of about 0.6 to import prices and 0.25 to consumer prices after six months, highest for fuel, edible oil and medicines. Pass through falls by roughly a third once the parallel premium closes, and import prices rose 6% last quarter against 15% two quarters earlier.', am: 'የሎካል ፕሮጀክሽን ግምቶች ከስድስት ወር በኋላ ወደ ገቢ ዕቃ ዋጋ 0.6 ያህል፣ ወደ ሸማች ዋጋ 0.25 ያህል ሽግግር ያሳያሉ፤ ከፍተኛው በነዳጅ፣ በምግብ ዘይትና በመድኃኒት ነው። ትይዩው የገበያ ልዩነት ሲዘጋ ሽግግሩ በሦስተኛ ያህል ይቀንሳል።' },
    cites: [{ pub: 'fx', section: 'results' }, { pub: 'qmu', section: 'external' }], follow: ['inflation', 'debt'],
  },
  {
    id: 'debt', q: { en: 'How serious is Ethiopia\'s public debt pressure?', am: 'የኢትዮጵያ የመንግሥት ዕዳ ጫና ምን ያህል ከባድ ነው?' },
    keys: ['debt', 'fiscal', 'borrow', 'budget', 'revenue', 'ዕዳ', 'ብድር', 'ፊስካል', 'ገቢ'],
    simple: { en: 'Paying back foreign loans is the biggest money pressure on government for the next two years, taking about a quarter of what the country earns from exports in 2027. It eases from 2028. Tax income is low, which leaves little room for other spending.', am: 'የውጭ ብድር መክፈል ለሚቀጥሉት ሁለት ዓመታት በመንግሥት ላይ ትልቁ የገንዘብ ጫና ነው፤ በ2027 አገሪቱ ከኤክስፖርት ከምታገኘው ሩብ ያህሉን ይወስዳል። ከ2028 ጀምሮ ይቀላል። የግብር ገቢ ዝቅተኛ ስለሆነ ለሌላ ወጪ ብዙ ቦታ አይተውም።' },
    econ: { en: 'External debt service is projected at about 24% of export earnings in 2027 before the restructuring profile eases it in 2028. Domestic revenue at about 8% of GDP is low regionally and constrains social spending; domestic borrowing has fallen for three quarters.', am: 'የውጭ ዕዳ ክፍያ በ2027 ከኤክስፖርት ገቢ 24% ያህል እንደሚሆን ይገመታል፤ ከ2028 ጀምሮ በዕዳ ማሻሻያው ይቀላል። የአገር ውስጥ ገቢ ከአጠቃላይ ምርት 8% ያህል ሲሆን ማኅበራዊ ወጪን ይገድባል።' },
    cites: [{ pub: 'see', section: 'debt' }, { pub: 'qmu', section: 'fiscal' }], follow: ['growth', 'jobs'],
  },
  {
    id: 'jobs', q: { en: 'What does EEA research say about youth jobs?', am: 'የEEA ጥናት ስለ ወጣቶች የሥራ ዕድል ምን ይላል?' },
    keys: ['job', 'youth', 'young', 'unemploy', 'employ', 'skill', 'ሥራ', 'ወጣ', 'ክህሎት'],
    simple: { en: 'About one in four young people in towns cannot find work, and most new jobs are informal. Factories say they lack people with maintenance and supervision skills, so training for those roles would help.', am: 'በከተሞች ከአራት ወጣቶች አንዱ ያህል ሥራ አያገኝም፤ አብዛኞቹ አዳዲስ ሥራዎችም መደበኛ ያልሆኑ ናቸው። ፋብሪካዎች የጥገናና የቁጥጥር ክህሎት ያላቸው ሰዎች እንደሚጎድሏቸው ይናገራሉ።' },
    econ: { en: 'Urban youth unemployment is estimated at 23%, with net job creation concentrated in informal services. Industrial park firms report binding skills gaps in maintenance and supervision rather than assembly, pointing to targeted TVET rather than general hiring subsidies.', am: 'የከተማ ወጣቶች ሥራ አጥነት 23% እንደሆነ ይገመታል፤ አዲስ የሥራ ፈጠራ በአብዛኛው መደበኛ ባልሆኑ አገልግሎቶች ውስጥ ነው። የኢንዱስትሪ ፓርክ ድርጅቶች በጥገናና በቁጥጥር የክህሎት ክፍተት እንዳለ ይገልጻሉ።' },
    cites: [{ pub: 'see', section: 'jobs' }], follow: ['growth', 'credit'],
  },
  {
    id: 'growth', q: { en: 'What is driving Ethiopia\'s growth?', am: 'የኢትዮጵያን ዕድገት የሚመራው ምንድን ነው?' },
    keys: ['growth', 'gdp', 'sector', 'services', 'construction', 'agricultur', 'ዕድገት', 'ዘርፍ', 'ግብርና', 'ግንባታ'],
    simple: { en: 'The economy grew about 7%. Services like trade, transport and banking did most of the work, with construction close behind. Farming grew slowly because rains came late in the east and south.', am: 'ኢኮኖሚው 7% ያህል አድጓል። እንደ ንግድ፣ ትራንስፖርትና ባንክ ያሉ አገልግሎቶች ብዙውን ሥራ ሠርተዋል፤ ግንባታ ይከተላል። ዝናብ በምሥራቅና በደቡብ ስለዘገየ ግብርና በዝግታ አድጓል።' },
    econ: { en: 'Real GDP growth is estimated at 7.1%: services contributed 3.9 points and industry 2.0, led by construction, while agriculture grew 2.3% on late rains. Services have contributed over half of growth for two years running.', am: 'እውነተኛ የአጠቃላይ ምርት ዕድገት 7.1% እንደሆነ ይገመታል፦ አገልግሎት 3.9 ነጥብ፣ ኢንዱስትሪ 2.0 ነጥብ አበርክተዋል፤ ግብርና በዝናብ መዘግየት 2.3% አድጓል።' },
    cites: [{ pub: 'see', section: 'growth' }], follow: ['debt', 'jobs'],
  },
  {
    id: 'credit', q: { en: 'Why do women led businesses get less credit?', am: 'በሴቶች የሚመሩ ንግዶች ለምን ያነሰ ብድር ያገኛሉ?' },
    keys: ['women', 'woman', 'gender', 'credit', 'loan', 'female', 'collateral', 'enterprise', 'ሴቶች', 'ሴት', 'ብድር', 'ዋስትና', 'ጾታ'],
    simple: { en: 'Women who run small businesses are half as likely to have a bank loan, even though they repay just as well. Banks usually ask for land or a building as security, which women own less often. Accepting equipment and stock as security raised approvals by 18%.', am: 'አነስተኛ ንግድ የሚመሩ ሴቶች የባንክ ብድር የማግኘት ዕድላቸው በግማሽ ያነሰ ነው፣ ምንም እንኳ እኩል ቢከፍሉም። ባንኮች ብዙውን ጊዜ መሬት ወይም ሕንፃ እንደ ዋስትና ይጠይቃሉ፤ ሴቶች ይህን ያነሰ ይዘዋል። መሣሪያና ዕቃን እንደ ዋስትና መቀበል ፈቃድን በ18% ጨምሯል።' },
    econ: { en: '14% of women led small firms hold a bank loan against 29% of men led firms, while repayment is 94% versus 91%, so the gap reflects collateral constraints rather than credit risk. Branches using the movable collateral registry approved 18% more loans to women led firms with no rise in arrears.', am: 'በሴቶች ከሚመሩ አነስተኛ ድርጅቶች 14% የባንክ ብድር አላቸው፣ በወንዶች ከሚመሩት 29%፤ የመክፈል መጠን ግን 94% እና 91% ነው። ስለዚህ ልዩነቱ የዋስትና ገደብ እንጂ የብድር ስጋት አይደለም።' },
    cites: [{ pub: 'credit', section: 'gap' }, { pub: 'credit', section: 'works' }], follow: ['jobs', 'foodhelp'],
  },
]

export const answerById = (id: string) => ANSWERS.find(a => a.id === id)

const norm = (s: string) => s.toLowerCase().replace(/[?.!,;:፣።፤]/g, ' ').replace(/\s+/g, ' ').trim()
export const isAmharic = (s: string) => /[\u1200-\u137F]/.test(s)

// Deterministic retrieval: exact question match first, then keyword score. No network.
export function findAnswer(question: string, pubHint?: string): Answer | null {
  const q = norm(question)
  if (!q) return null
  const exact = ANSWERS.find(a => norm(a.q.en) === q || norm(a.q.am) === q)
  if (exact) return exact
  let best: Answer | null = null, bestScore = 0
  for (const a of ANSWERS) {
    let score = 0
    for (const k of a.keys) if (q.includes(k)) score += k.length > 4 ? 2 : 1
    if (pubHint && a.cites.some(c => c.pub === pubHint)) score += 0.5
    if (score > bestScore) { best = a; bestScore = score }
  }
  return bestScore >= 2 ? best : null
}

// A question outside the corpus, used to show the assistant refusing without a source.
export const OFF_CORPUS = { en: 'What will teff cost in Gondar next week?', am: 'በሚቀጥለው ሳምንት በጎንደር ጤፍ ስንት ይሆናል?' }

// EEA Statistical Database themes and counts as listed publicly on the EEA member platform (December 2026).
export const DATABASE = {
  total: 118, url: 'https://membership.eea-et.org/',
  themes: [
    { name: 'Macro', count: 51, sample: ['WDI 2016', 'WDI GDF'] },
    { name: 'Agriculture/Environment', count: 41, sample: ['agri env indicators', 'agr production', 'agr import export FAO'] },
    { name: 'Social', count: 10, sample: ['WB SOCIAL'] },
    { name: 'Population/Labor', count: 6, sample: [] as string[] },
    { name: 'Industry', count: 5, sample: [] as string[] },
    { name: 'Infrastructure/Technology/Power', count: 3, sample: [] as string[] },
  ],
}
