---
title: Data in modern sports
description: "A look at data in modern sports. One answer to the question: what do information-systems people actually do?"
---

A look at data in modern sports. One answer to the question: what do information-systems people actually do? I read this piece from [Jackie Duong](http://www.ecoblader.com/2014/06/04/tim-hieu-ve-du-lieu-trong-the-thao-hien-dai/), about one use of data mining: analyzing sports.

[![](https://2.bp.blogspot.com/-o_snpmTzvwk/V3PXfZhLszI/AAAAAAAAYmY/htoLHqxBBPEJaFooDzx9zqa_9X0BzNJcwCK4B/s400/ecoblader-d%25E1%25BB%25AF-li%25E1%25BB%2587u-696x478.png)](https://blog.duyet.net/2016/06/tim-hieu-ve-du-lieu-trong-the-thao-hien-dai.html)

There are a thousand reasons not to watch Vietnamese football: the players are bad, the spirit is flat, the pitches are bad, the picture quality is junk, bla bla blah... In nearly 20 years of watching football on TV, I thought that way most of the time. The idea for this piece showed up almost 3 years ago, when I happened to catch a V-league match on TV (I do not watch the V-league much). Out of habit from the Premier League, I sat for 1-2 minutes waiting for the commentator to talk about how the match was going, the players worth watching... and there was nothing. Then I remembered the Possession boards, Goal Attempts, the offside-line replays, the shot-direction guesses... the way you see them in the Premier League, and I went oh. There is one enormous difference between Vietnamese football and European football: match data.

## A sketch of data in sports

Where do we usually see this data? Anyone who watches football on TV remembers the numbers: Barcelona's ball possession under Pep never under 60%, C. Ronaldo scored 42 goals across all competitions in the 07-08 season, Ricky Lambert converted every penalty in his professional career, Michael Carrick was one of the most effective defensive midfielders in England last season with X interceptions, Y dangerous passes to teammates of which Z led to a goal... Commentators say these numbers constantly during matches, in previews before a round, in morning, noon, afternoon, and evening bulletins. Online papers chew them over and spin a pile of tabloid stories out of them. The broadcaster (the match editors) puts up stacks of tables while the match is on so the viewer stays locked in.

A step up from that is sports games and betting. Professional bettors treat these numbers the way stock people treat financial reports. Sports games are also built on "ratings", a kind of digitized data for players. Football Manager, the best-known tactical football game, weights player ratings across versions heavily (I say weighted, because it is not the whole story) from last season's results for player A: Rooney scored 15 goals last season, 10 fewer than the season before, so Finishing in this edition drops from 18 to 15. Inside the game those ratings stand for a probability of an action: Heading 20/20 means about an 80% chance of winning a header if you ignore the other ratings (Jumping, Positioning, ...).

![](https://4.bp.blogspot.com/-Do2LG_8HDtk/V3PYEqEAKzI/AAAAAAAAYmg/GVXSQaQ6EBIhCdKWQ_MZappis4IsYTmPACK4B/s1600/ecoblader-d%25E1%25BB%25AF-li%25E1%25BB%2587u-c%25E1%25BA%25A7u-th%25E1%25BB%25A7.png)
Football Manager is a well-known tactical football game

At the ordinary level, the data you usually see in a match includes: Ball Possession, Goals, Fouls, Red-Yellow Cards, Goal Attempts, Offside, Tackles, Interception, Pass Accuracy, Shoot Accuracy... That is live data. The same numbers for a league, a stretch of a season, a team... are historical data. The range of ways people want to use this data asks for accuracy high enough to turn a match video into a data file, and the other way around: replay a data file as a simulated video of every action by every player on the pitch (more on that later).

As mentioned above, the people who use this data include:

- Television: put the data up next to the match pictures. Especially to support live commentators, and the bulletins and preview/review shows.
- The press: mostly online papers, using the numbers in articles and in widgets on their own sites.
- The public: consume it so they have something to talk about.
- Bettors: take the data and place bets.
- Clubs: analyze form of players in the squad, and judge potential transfers.
- Sports bodies and associations (FIFA, UEFA, ...): to help run competitions and hand out awards.
- Sports research at universities, freelance journalists, book authors...
- Game companies: build content for their products.

## Professional sports data companies

There is not yet a full, accurate literature on the sports data industry. From a few pieces I have read, though, this kind of stats work started at the clubs. The motive was simple. Management needed a way to judge how much a player (an employee) contributed, then split bonuses, or decide who to sign and who to let go. Later it grew into judging players at other clubs for transfers (professional football clubs have a scouting department for this), instead of the coach's gut feel as before. Then the media and the organizers started collecting too, each for their own purpose. Once video recording and storage existed, the same work got duplicated and wasted, and independent data-collection organizations appeared.

[![](https://4.bp.blogspot.com/-Nz1qo0KCOb8/V3PYupqgEoI/AAAAAAAAYms/cxlErCN_89kTfN7ykzQkNDzHut4y1Vu_QCK4B/s1600/ecoblader-d%25E1%25BB%25AF-li%25E1%25BB%2587u-b%25C3%25B3ng-%25C4%2591%25C3%25A1.jpg)](https://4.bp.blogspot.com/-Nz1qo0KCOb8/V3PYupqgEoI/AAAAAAAAYms/cxlErCN_89kTfN7ykzQkNDzHut4y1Vu_QCK4B/s1600/ecoblader-d%25E1%25BB%25AF-li%25E1%25BB%2587u-b%25C3%25B3ng-%25C4%2591%25C3%25A1.jpg)

Demand for data started at the clubs themselves

Today there are two main sources of sports data. One is associations and organizations such as the PFRA (Professional Football Researchers Associations). Two is professional sports data companies such as [OPTA](http://www.optasports.com/). Depending on the nature and the purpose, what they collect is very different. The PFRA mostly serves research and some FIFA and UEFA awards, while companies like OPTA simply collect data and sell it to whoever needs it. I will go deeper on the second kind.

Companies like OPTA exist to meet the data demand of the groups at the top of this piece: television, the press, betting, clubs, games, and so on. They sell packages such as data feeds and statistics to media, Broadcast Data Solutions to television, and reports and data to clubs, game companies, or betting firms that want them. OPTA's media partners include Kicker, Yahoo, AOL whoscored, L'equipe, Bild.de, Marca, The Sun, and more. Broadcast partners include ESPN, SkySport, Canal+, BBC, and more. Clubs using OPTA data include Arsenal, Barcelona, Chelsea, Manchester City, Bayern Munich, Roma, Dortmund, and more.

A few things about this business model are worth noting:

- First, collection has to be continuous. Over a long time, the company's value rises on its own.
- Second, scale does not grow as fast as revenue, because the same product packages can be sold again to many different customers without much extra production cost.

These are the things I like about this kind of company. The daily key activity is watching matches. Analysts enter data into the system, then sell that data (customized) to different customers.

## Turning sports pictures into digital data

The logic of the job is to build a multi-dimensional data space, then represent everything on it. That requires cataloging and classifying ALL of the standards, and the cases that happen in real life, and assigning a constant to each.

For example, a Preferred foot variable has exactly three constants: Left = 1, Right = 2, Both = 3. Or a Player position variable needs a secondary coordinate axis, a 105\*68m pitch, and the coordinates of a player about to score might be (10,22). Of course, the quality of this information system is the core difference between one company's data and another's.

Take a concrete case: Iniesta's historic goal for Spain in the 2010 World Cup final against the Netherlands. From a viewer's seat it is a miraculous moment. The sports data analysts at OPTA see it completely differently. In a case like this they need to store data such as:

- Game ID (which match): 318304;
- Event ID (which event in that match): 1196;
- Action ID (what kind of action): 16, a goal (about 80 kinds, for example 1 – Passing, 3 – Dribble, 13 – Off target, ... Every action that can happen on a pitch has already been encoded);
- Period ID (which half): 4, the second period of extra time;
- Period minute: 115/Period second: 54;
- Player ID (the player's id in the database): 12237, Andres Iniesta (I would bet typing this id also pulls his personal information);
- Team ID: 118, Spain;
- Kit ID: 16;
- Player coordinates: x:9, y:62.3, on an axis laid over the pitch;
- Goal coordinates: x:5.6, y:47.57, on an axis laid over the goalkeeper's goal;
- Goal information: (plus another string of qualifier IDs) such as 115 (Intentional Assists); 76 (Low left), 118 (One Bounce), 20 (Right foot), 108 (Volley), ...

[![](https://1.bp.blogspot.com/-bOVinKhwz6s/V3PZWeLiySI/AAAAAAAAYm4/wT682Z072PIitKSjbb2ucAPFS0fVROjMACK4B/s1600/ecoblader-t%25E1%25BB%258Da-%25C4%2591%25E1%25BB%2599-d%25E1%25BB%25AF-li%25E1%25BB%2587u-th%25E1%25BB%2583-thao.jpg)](https://1.bp.blogspot.com/-bOVinKhwz6s/V3PZWeLiySI/AAAAAAAAYm4/wT682Z072PIitKSjbb2ucAPFS0fVROjMACK4B/s1600/ecoblader-t%25E1%25BB%258Da-%25C4%2591%25E1%25BB%2599-d%25E1%25BB%25AF-li%25E1%25BB%2587u-th%25E1%25BB%2583-thao.jpg)

Data analysts watch football in a very... brain-hurting way

Once entered, that data becomes a digitized slice of the match. A normal match has about 16,000 situations like this in 90 minutes. A very large, very detailed amount of data, when you know the Premier League alone has 760 matches a season. These companies can describe clearly what happened, and how, at a given moment in a given situation. Cool huh?

The data that rides along is the fun part. Across 300 professional matches of one player, you can know his shot-on-target rate, which part of the goal he tends to hit, and against a given goalkeeper how often a shot from that spot gets saved. The people sitting there have probably found more football truths than anyone else. Not a joke.

## Questions still open

- Using data to evaluate players at clubs.
- Up-to-date data technology in live television.
- Football science at clubs such as Munich, Dortmund, and AC Milan.

## References

- [How Big Data and Analytics are Changing Soccer](https://www.linkedin.com/pulse/how-big-data-analytics-changing-soccer-bernard-marr)
- [How Big Data is Changing the World of Football](https://datafloq.com/read/how-big-data-is-changing-the-world-of-football/1796)
