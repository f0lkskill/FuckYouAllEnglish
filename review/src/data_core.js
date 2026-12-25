/* ========== 4 天计划 ========== */
const PLAN = [
  {day:1, theme:"词汇日：替换/词形 + 选词填空", tasks:[
    "「词汇题」U1–U5 共 55 题过一遍：先做 U1–U3，再做 U4–U5 + Episode 2 补充",
    "「选词填空」五篇官方原题：先标空格词性，再选词，最后对答案",
    "错题抄成两栏：题干关键词 → 正确形式（注意 -ly、-ed、-ing、复数）",
    "睡前遮住答案，只看题干口答一遍"
  ]},
  {day:2, theme:"翻译日：汉译英 + 英译汉", tasks:[
    "汉译英：先背 ★ 重点题（U1 TA 2/4、U2 TA 3、U3 TA 4、U4 TA 3、U5 TA 1 等）",
    "再背各单元 Text A Translation 其余句子 + Unit test 的汉译英补充题",
    "英译汉：10 个指定段落，每段先划主干，再口头译，卡住看参考译文",
    "睡前遮住英文，把 ★ 汉译英默写一遍；遮住中文复述 10 段大意"
  ]},
  {day:3, theme:"阅读 + 写作日", tasks:[
    "「Text A」五篇课文：每篇用 3 句话写出主旨 + 段落大意",
    "「写作」重点看 Unit 2、3、4 三题，各列一个 4 句提纲",
    "背 U2/U3/U4 三篇参考范文的开头、结尾和 2 个万能句",
    "限时 30 分钟在草稿本写一篇 120–180 词作文"
  ]},
  {day:4, theme:"闭卷重做 + 错题日", tasks:[
    "上午：闭卷重做「词汇题」错题 + 五篇选词填空",
    "下午：闭卷默写汉译英 ★ 题 + 口译 10 个英译汉段落",
    "再写一遍作文，只看题目，不靠范文，检查词数 120–180",
    "晚上：过一遍五篇 Text A 主旨，确认所有错题都已销账，早睡"
  ]}
];

/* ========== 官方词汇题 ========== */
const VOCAB = [
  {unit:"Unit 1", src:"Text A · 替换划线词", bank:["accomplishment","ambitious","aptitude","collaborate","handle","intentional","mature","monitor"], items:[
    {q:`Do you have any easy way to <u>check</u> the progress of your schoolwork?`, ans:["monitor"], show:"monitor", exp:"monitor 作动词 = 检查、监控；monitor the progress of ... 监督……的进度。"},
    {q:`Do you think you are more <u>like an adult</u> now than when you were in high school?`, ans:["mature"], show:"mature", exp:"mature 形容词 = 成熟的；more mature 更成熟。"},
    {q:`What do you think your biggest <u>achievement</u> is in your life so far?`, ans:["accomplishment"], show:"accomplishment", exp:"accomplishment = 成就；biggest accomplishment 最大的成就。"},
    {q:`I am not angry with you, because I know that your mistake was not <u>made on purpose</u>.`, ans:["intentional"], show:"intentional", exp:"intentional = 故意的；was not intentional 不是故意的。"},
    {q:`What subjects did you show <u>a talent</u> for when you were younger?`, ans:["an aptitude"], show:"an aptitude", exp:"aptitude = 天赋；show an aptitude for ... 在……方面有天赋。注意 a 要改成 an。"},
    {q:`Do you prefer to work alone on projects, or do you like <u>working closely</u> with other people?`, ans:["collaborating"], show:"collaborating", exp:"collaborate with sb. = 与某人密切合作；like doing sth.，所以用 collaborating。"},
    {q:`If you failed an exam, do you think you'd be able to <u>deal with</u> the disappointment?`, ans:["handle"], show:"handle", exp:"handle = 处理、应对；be able to 后接动词原形。"},
    {q:`I think she will definitely do well, because she is so <u>determined to achieve great success</u>.`, ans:["ambitious"], show:"ambitious", exp:"ambitious = 有抱负的、有雄心的；so 后接形容词。"}
  ]},
  {unit:"Unit 1", src:"Episode 2 · 替换划线词", bank:["atmosphere","like-minded","networking","kick off","level up"], items:[
    {q:`The Internet is a great way to find <u>some people who are similar to you in tastes and interests</u> to make friends with.`, ans:["like-minded people"], show:"like-minded people", exp:"like-minded = 志趣相投的。替换后需补出 people：find some like-minded people to make friends with。"},
    {q:`I am trying to go to as many social events as possible to <u>get to know new people</u>.`, ans:["network"], show:"network（替换后：... to network）", exp:"networking 是名词/动名词；这里 to 后接动词原形 network，表示“拓展人脉、结识新人”。"},
    {q:`How about <u>beginning</u> the semester with a clubs and societies fair?`, ans:["kicking off"], show:"kicking off", exp:"kick off = 开始（活动）；How about 后接动名词，所以是 kicking off。"},
    {q:`I would say that I'm pretty good at the piano, but if I want to perform at the end-of-year party, I need to <u>improve</u> my skills.`, ans:["level up"], show:"level up", exp:"level up = 提升、升级；need to 后接动词原形。"},
    {q:`Think Café has great food and plays cool music, but the thing I like the most about it is the <u>feeling I get from the environment</u>.`, ans:["atmosphere"], show:"atmosphere", exp:"atmosphere = 氛围、气氛。"}
  ]},
  {unit:"Unit 2", src:"Text A · 替换划线词", bank:["alienate","anxiety","broaden","defeated","engage","impact","socialize"], items:[
    {q:`It's a good idea to be friendly and <u>hang out</u> with as many different people as possible when studying abroad, especially locals.`, ans:["socialize"], show:"socialize", exp:"socialize with sb. = 与某人交往、一起玩；hang out with 的同义替换。"},
    {q:`Important exams can cause <u>high levels of stress</u> in many students, so it's important to arrange time to relax in your schedule.`, ans:["anxiety"], show:"anxiety", exp:"anxiety = 焦虑；cause anxiety in sb. 引起某人的焦虑。"},
    {q:`Don't ignore the <u>effect</u> of a good rest before an exam.`, ans:["impact"], show:"impact", exp:"impact = 影响；the impact of ... on ...。"},
    {q:`Good learners remain <u>focused</u> throughout classes, and do not easily get distracted.`, ans:["engaged"], show:"engaged", exp:"engaged = 投入的、专注的；remain engaged 保持专注。"},
    {q:`The fast development of technology can leave many older people feeling <u>alone or without any support</u> in society.`, ans:["alienated"], show:"alienated", exp:"alienate = 使疏远、使孤立；feeling alienated 感到被疏离。"},
    {q:`Don't allow yourself to be <u>beaten</u> on the first try; always keep trying, and eventually you will succeed!`, ans:["defeated"], show:"defeated", exp:"defeated = 被击败的；be defeated 被打败。"},
    {q:`Studying abroad is a great chance to <u>expand</u> your perspectives and learn about the world.`, ans:["broaden"], show:"broaden", exp:"broaden one's perspectives = 开阔视野/拓宽看问题的角度。"}
  ]},
  {unit:"Unit 3", src:"Text A · 用所给词的正确形式填空", bank:["acceptable","decent","ideal","incredible","irritated","presence","rarely","sacred","universal"], items:[
    {q:`I have come up with a solution to the problem, and I hope that it is <span class="blank-mark">____</span> to you.`, ans:["acceptable"], show:"acceptable", exp:"acceptable = 可接受的；be acceptable to sb. 对某人来说可以接受。"},
    {q:`Though there are many differences in the values of different cultures, there are still many values, like the importance of family and friendship, that are <span class="blank-mark">____</span> shared.`, ans:["universally"], show:"universally", exp:"修饰过去分词 shared 要用副词：universally shared 普遍共有的。"},
    {q:`I get very <span class="blank-mark">____</span> when I see people drop litter, because I know it harms the environment.`, ans:["irritated"], show:"irritated", exp:"get very irritated = 变得很恼火；irritated 形容人感到恼火。"},
    {q:`The car accident was very serious; it is <span class="blank-mark">____</span> that she is still alive.`, ans:["incredible"], show:"incredible", exp:"It is incredible that ... 真是难以置信。"},
    {q:`Our soccer team is much better than the local rivals. When we play them, we <span class="blank-mark">____</span> lose.`, ans:["rarely"], show:"rarely", exp:"rarely = 很少，几乎从不；置于实义动词 lose 前。"},
    {q:`This place is very <span class="blank-mark">____</span> to people of a particular religion. It's really important to them.`, ans:["sacred"], show:"sacred", exp:"sacred = 神圣的；be sacred to sb. 对某人而言是神圣的。"},
    {q:`I like this restaurant, because it's not expensive, and the amount of food they give you is quite <span class="blank-mark">____</span>.`, ans:["decent"], show:"decent", exp:"decent = 像样的、相当不错的；quite decent 相当不错。"},
    {q:`You could use tofu to make this dish, but chicken would be <span class="blank-mark">____</span>, as it is more authentic.`, ans:["ideal"], show:"ideal", exp:"ideal = 理想的；would be ideal 会是最理想的。"},
    {q:`The boss doesn't need to say or do anything; her mere <span class="blank-mark">____</span> in the office makes her employees work harder.`, ans:["presence"], show:"presence", exp:"presence = 在场、出现；her mere presence 她只要在场。"}
  ]},
  {unit:"Unit 4", src:"Text A · 用所给词的正确形式填空", bank:["asset","historical","precious","radical","react","route"], items:[
    {q:`I was scared that she might not <span class="blank-mark">____</span> well to the bad news I was going to tell her.`, ans:["react"], show:"react", exp:"react well to sth. 对某事反应良好；might not 后接动词原形。"},
    {q:`Many people believe that time is more <span class="blank-mark">____</span> than money.`, ans:["precious"], show:"precious", exp:"precious = 宝贵的；more precious than ...。"},
    {q:`While traveling around the country, our <span class="blank-mark">____</span> was varied, to stop us from getting bored of visiting the same type of places again and again.`, ans:["route"], show:"route", exp:"route = 路线；our route was varied 我们的路线多种多样。"},
    {q:`Many parents believe their children are their most valuable <span class="blank-mark">____</span>.`, ans:["asset"], show:"asset", exp:"asset = 资产、宝贵的人/物；可数名词单数，与 their 对应可用 asset。"},
    {q:`There is a(n) <span class="blank-mark">____</span> change in the locals' attitudes to the millions of tourists coming each year.`, ans:["radical"], show:"radical", exp:"radical change = 根本性的变化、巨变；a(n) 提示填形容词。"},
    {q:`These issues have both complex <span class="blank-mark">____</span> background and many practical reasons.`, ans:["historical"], show:"historical", exp:"historical background = 历史背景。"}
  ]},
  {unit:"Unit 4", src:"Episode 2 · 替换划线词", bank:["blend","classic","resident","give … a go","light up"], items:[
    {q:`The movie is considered to be a <u>typical</u> example of romance movies that were very popular in the 1940s.`, ans:["classic"], show:"classic", exp:"classic example = 经典例子、典型例子。"},
    {q:`I know that some extreme sports look scary, but if you don't <u>have a try</u>, you'll never know how amazing the feeling really is.`, ans:["give it a go"], show:"give it a go", exp:"give it a go = 试一试；don't 后接动词原形，it 指代前面的极限运动。"},
    {q:`At the end of the festival, the night sky was <u>bright</u> with fireworks and people cheered.`, ans:["lit up"], show:"lit up", exp:"light up = 照亮；was lit up with fireworks 被烟花照亮（light 的过去分词是 lit）。"},
    {q:`The book is about aliens that try to destroy the Earth, and it <u>brings together</u> the genres of horror and science fiction.`, ans:["blends"], show:"blends", exp:"blend = 融合；主语 it 为第三人称单数，用 blends。blend A and B 把 A 和 B 融合。"},
    {q:`If you are a <u>citizen</u> of a city, you may need to have a form of identification to prove it.`, ans:["resident"], show:"resident", exp:"resident = 居民；a resident of a city 某城市的居民。"}
  ]},
  {unit:"Unit 5", src:"Text A · 替换划线词", bank:["approved","deny","gang","norm","come up with"], items:[
    {q:`If you show him clear evidence that proves him wrong, he cannot <u>say that it is not true</u>.`, ans:["deny it"], show:"deny it", exp:"deny = 否认；cannot deny it 无法否认这一点。替换后需要保留宾语 it。"},
    {q:`I remember how the neighborhood kids formed a little <u>group</u>, and we spent all our free time together.`, ans:["gang"], show:"gang", exp:"gang = 一伙人、小团体；a little gang 一个小团伙/小团体。"},
    {q:`He is always trying to be different to everybody else and go against all the common social <u>rules</u>.`, ans:["norms"], show:"norms", exp:"norm = 规范、准则；social norms 社会规范，通常用复数。"},
    {q:`He could always <u>think of</u> the best games, so we always put him in charge of family gatherings.`, ans:["come up with"], show:"come up with", exp:"come up with = 想出；could 后接动词原形。"},
    {q:`Our parents didn't <u>accept</u> some of the things we did, but we knew that they did the same things when they were younger.`, ans:["approve of"], show:"approve of", exp:"approve of sth. = 赞成、认可某事；比 accept 多了“认可”的意味。"}
  ]},
  {unit:"Unit 2", src:"Episode 2 · 用所给词的正确形式填空（补充）", bank:["demonstration","mostly","find one's way","pass the time","try out"], items:[
    {q:`The class is <span class="blank-mark">____</span> about the math and physics of designing safe buildings.`, ans:["mostly"], show:"mostly", exp:"mostly = 主要地、大部分是。"},
    {q:`If you would like to <span class="blank-mark">____</span> the violin, you can join my class after school tomorrow.`, ans:["try out"], show:"try out", exp:"try out = 试奏、测试；would like to 后接动词原形。"},
    {q:`I like being given the opportunity to <span class="blank-mark">____</span> that I have learned and understood what they taught me.`, ans:["demonstrate"], show:"demonstrate", exp:"demonstration 是名词，to 后需用动词原形 demonstrate，表示“证明、展示”。"},
    {q:`The buildings in the college campus all look the same! It is really hard for new students to <span class="blank-mark">____</span> their way.`, ans:["find"], show:"find", exp:"find one's way = 找到路、认得路；to 后接动词原形 find。"},
    {q:`I don't take music too seriously. I only see it as a fun way to <span class="blank-mark">____</span>.`, ans:["pass the time"], show:"pass the time", exp:"pass the time = 消磨时间、打发时间。"}
  ]},
  {unit:"Unit 3", src:"Episode 2 · 改写句子（补充）", kind:"rewrite", items:[
    {q:`In simple terms, a pizza is just a bread base with tomato sauce and cheese on top. (basically)`, ans:[`Basically, a pizza is just a bread base with tomato sauce and cheese on top.`], exp:"basically = 基本上、简单来说；放句首并用逗号隔开。"},
    {q:`Make the dough soft by pressing it with your fingers for about 10 minutes. (knead)`, ans:[`Knead the dough with your fingers for about 10 minutes to make it soft.`], exp:"knead = 揉（面团）；用 knead 替换“press ... to make it soft”的动作。"},
    {q:`Then, pull the dough with your hands to make it longer and wider. (stretch)`, ans:[`Then, stretch the dough with your hands to make it longer and wider.`], exp:"stretch = 拉伸、抻长；pull ... to make it longer and wider 即 stretch。"},
    {q:`It's important to use tomatoes from San Marzano in Italy, if you want the pizza to taste just like the original pizzas from Naples! (authentic)`, ans:[`It's important to use tomatoes from San Marzano in Italy if you want the pizza to taste authentic!`], exp:"authentic = 正宗的；taste authentic 尝起来正宗。"},
    {q:`Actually, a lot of Italian restaurants are not really authentic; they just say that they are to attract more customers. (pretend)`, ans:[`Actually, a lot of Italian restaurants pretend to be authentic; they just say that they are to attract more customers.`], exp:"pretend to be ... = 假装是……；用 pretend 改写“are not really authentic; they just say that they are”。"}
  ]}
];
