/* ========== 官方选词填空 ========== */
const CLOZE = [
  {
    id:"u1", unit:"Unit 1", title:"Text A · Banked cloze（P25）",
    passage:`Many people wonder whether there will always be a place in society for traditional universities. As online education platforms become more {{1}}, more and more people are seeking alternative forms of education.

However, for many, the question is not just about cost and convenience, but about what actually works. For them, attending a physical university helps {{2}} their lives. Having a fixed timetable, and knowing where you should go and what is expected of you can be {{3}} important at university age. Although some people may feel that they have always had the ability to be successful, for many others, it would have been a(n) {{4}} to achieve success if they hadn't attended any educational programs in a university.

The university environment gave me the push I needed to be more {{5}}. I was also given many opportunities to {{6}} with others and build up a valuable list of contacts. This has turned out to be very {{7}} for my professional success.

In conclusion, though university is not for everyone, for some of us, the experience is one for which there really is no other alternative.`,
    bank:["beneficial","critically","collaborate","participate","accessible","perspective","ambitious","directly","structure","struggle"],
    meaning:{beneficial:"有益的",critically:"极其；批判性地",collaborate:"合作",participate:"参与",accessible:"可获得的；可使用的",perspective:"视角",ambitious:"有抱负的",directly:"直接地",structure:"安排；组织（v.）",struggle:"难事；挣扎"},
    answers:["accessible","structure","critically","struggle","ambitious","collaborate","beneficial"]
  },
  {
    id:"u2", unit:"Unit 2", title:"Text A · Banked cloze（P55）",
    passage:`Many people, when they begin living in a new country for the first time, will experience something called "culture shock". This is the feeling of {{1}} you get when you find yourself in a culture very different to your own. Perhaps there are things about the culture that seem {{2}} to you, or maybe there are customs that make you feel inadequate. You may feel it is all too much for you to {{3}}, but all this is a totally normal part of culture shock, and a valuable part of the {{4}} of living abroad.

During this time, you may face {{5}}, but as you come to understand the culture, things will begin to fall into place. You will benefit greatly if you do your best to {{6}} the local culture, and make the effort to socialize with the locals. The culture will then start seeming less and less strange to you. You will {{7}} feel right at home.

Overcoming culture shock is a meaningful experience, and it can give you an important perspective not just on other cultures, but on yourself, too.`,
    bank:["anxiety","handle","mostly","expectations","weird","explore","adventure","eventually","crowded","challenges"],
    meaning:{anxiety:"焦虑",handle:"处理；应付",mostly:"主要地",expectations:"期望",weird:"奇怪的",explore:"探索",adventure:"冒险",eventually:"最终",crowded:"拥挤的",challenges:"挑战"},
    answers:["anxiety","weird","handle","adventure","challenges","explore","eventually"]
  },
  {
    id:"u3", unit:"Unit 3", title:"Text A · Banked cloze（P87）",
    passage:`One argument many people have more and more these days is whether it is OK to take something from another culture and change it to suit your own tastes.

Many chefs think it is important for their own countries' dishes to be as {{1}} as possible. The use of traditional ingredients is so important to some people that they even find the {{2}} of a foreign ingredient an insult to their cultural {{3}}. You don't want to be standing too close to a pizza-chef from Naples when he finds the wrong cheese on a Neapolitan pizza!

However, this feeling is not entirely {{4}}. There are a lot of chefs who have an appreciation for the way people {{5}} foreign ingredients and techniques with local ones to create new dishes. They believe that chefs should be less traditional and more {{6}}. It's recognized that many cuisines came to where they are now through the creative borrowing and lending of traditions. Pasta, for example, is Italy's traditional cuisine, but is believed to have {{7}} come from China.

Many argue that adapting things from other cultures should be celebrated as something that brings cultures together.`,
    bank:["universal","authentic","heritage","presence","combine","flexible","originally","decent","basically","stretch"],
    meaning:{universal:"普遍的；全体的",authentic:"正宗的；地道的",heritage:"遗产",presence:"出现；存在",combine:"结合；融合",flexible:"灵活的",originally:"最初；原来",decent:"像样的；相当不错的",basically:"基本上",stretch:"延伸；拉伸"},
    answers:["authentic","presence","heritage","universal","combine","flexible","originally"]
  },
  {
    id:"u4", unit:"Unit 4", title:"Text A · Banked cloze（P117）",
    passage:`Even in this age when there seems to be no place yet undiscovered on the Earth, the desire for {{1}} and adventure is still strong. People get very tired of seeing and experiencing the same things day in, day out, and feel that seeing photographs of an amazing building or {{2}} can't compare with the real thing. This dream of being able to venture out far into the unknown and beyond our home country, city, town or village, can {{3}} and inspire people to keep working through the {{4}} of their everyday lives.

Of course, traveling is more than just about sightseeing, taking guided tours around city centers, and staying in {{5}} hotels. The best type of travel is the type with {{6}} experiences that have to be felt to be understood. Trying a new way of life or experiencing an unfamiliar {{7}} are not the kinds of experiences that can be easily captured in a photograph. For millions of people, these are truly the aspects of world travel that make spending a week in an unfamiliar land worth it after working all year.`,
    bank:["routines","luxury","assets","react","landscape","exploration","beloved","motivate","atmosphere","intangible"],
    meaning:{routines:"日常惯例；常规",luxury:"豪华；奢侈",assets:"资产",react:"反应",landscape:"风景；地貌",exploration:"探索",beloved:"心爱的",motivate:"激励；激发",atmosphere:"氛围；气氛",intangible:"无形的"},
    answers:["exploration","landscape","motivate","routines","luxury","intangible","atmosphere"]
  },
  {
    id:"u5", unit:"Unit 5", title:"Text A · Banked cloze（P149）",
    passage:`Many young people dream about becoming a movie star. They long for the opportunity to be famous and be admired! But what is it that truly makes an actor?

For some, becoming a real actor is more than just being able to {{1}} to be someone else. It's even more than mastering the art of expressing love in a(n) {{2}} film, or perfecting the skill of getting laughs in a comedy. It's not even enough to make people cry with your performance in a TV {{3}}, or speak in 100 different regional dialects.

No, many believe that one can {{4}} call themselves an actor until they can do all of these things in a theatrical performance. On stage, an actor experiences many very different and strong {{5}}. There's a danger and excitement about live performance that makes even the most experienced actors {{6}}.

However, it is all worth it, because if you can get through the {{7}} and fear, you can connect directly with an audience in real time.

So, if you really want to become a movie star, remember one thing: A true actor must know their way on the stage and in front of a live audience!`,
    bank:["romantic","tragedy","resolve","moods","pretend","emotions","fearlessly","anxious","stress","barely"],
    meaning:{romantic:"浪漫的",tragedy:"悲剧",resolve:"决心（n.）；解决",moods:"情绪；心情",pretend:"假装",emotions:"情感；情绪",fearlessly:"无畏地",anxious:"焦虑的；紧张的",stress:"压力",barely:"几乎不；勉强"},
    answers:["pretend","romantic","tragedy","barely","emotions","anxious","stress"]
  }
];
