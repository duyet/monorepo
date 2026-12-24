---
title: How online advertising, and advertising systems, work
description: "Most of us really hate ads on the web and the internet. The biggest reason is probably that they get in the way of the service (they block the page, or the TV), and they show information we treat as leftover, unnecessary. Does that mean advertising is only bad, and does not deserve to exist?"
---

> **Note**: This post was written in 2015. The basic ideas still hold, but online advertising has changed a lot, with privacy advances (GDPR, cookie restrictions) and new platforms. Treat this as a historical document.

---

Most of us really hate ads on the web and the internet. The biggest reason is probably that they get in the way of the service (they block the page, or the TV), and they show information we treat as leftover, unnecessary. Does that mean advertising is only bad, and does not deserve to exist?

## What is advertising?

Advertising is paid communication that introduces a product, a service, a company, or an idea. It is indirect communication between people, where the person who wants to communicate pays mass media to carry a message that persuades or affects the person who receives it.

Advertising is the effort to change how consumers or customers buy, by delivering a sales message that makes a case for the seller's product or service.

## What advertising is good for

In this post I only look at online advertising, on the internet.

What advertising is good for:

- Advertising gives the people who make a product a chance to be known by customers. Without ads, unknown products have almost no chance to "climb" in the market.
- Advertising helps consumers run into useful products (even if it happens by accident).
- Advertising gives free websites, and developers of free phone apps, revenue so they can build useful products for us.

Looked at that way, advertising is not bad. Bad execution is what gives advertising a bad image.

In practice, ad systems have been changing every day to get smarter and to reach the right user. In this post I will sketch advertising on the internet in general: the ideas, and how the systems run.

From that you can see why Google can live on advertising alone, and why Facebook and Twitter are happy to give you the service for free. To start, the specialist terms used in an ad system.

## Pure advertising

This is probably the easiest form to understand. It showed up "a long time ago", and it is still fairly common. It works by direct contact between the "seller" and the "buyer" (the buyer here can be the advertiser, or an intermediary, an ad agency).

The form is usually time-limited, at a fixed price. Example: you want a banner on VnExpress for one day. You contact VnExpress directly and pay a fixed price, or you pay per impression (per view). This form is usually about the brand, so the customers are often large brands. They want people to know about a campaign, or they want the brand image stamped into the viewer's mind. Pros and cons:

- Pro: large media usually have a very large number of views, which helps brand promotion.
- Con: the price is high, and you cannot target users, so a large share of impressions is wasted on people who do not care.

## Search-engine advertising (listing advertisement)

This is the form that brings most of the revenue to common search engines such as Google or Bing. To picture it, look at the two Google screenshots I took below.

![](https://3.bp.blogspot.com/-8ctF4AUoYWo/VVgQ3z4O7bI/AAAAAAAACfE/VdLrmObCXvo/s1600/xzpldgsgenijllpp.png)

When I search for a keyword related to laptops, Google puts ads related to that keyword at the top. To buy this kind of ad, the advertiser buys keywords. This is Google's famous AdWords system, which you have probably heard of.

Search-engine advertising, pros and cons:

- Pro: the user's "motivation" is very high, so the click rate is very good. (Once a user is actively searching, the chance they click a product they like is high.)
- Con: it depends on the keyword. Some common keywords are very expensive. Picking keywords well is also not easy.

## Display advertising (programmatic)

This is the most common and the most "ordinary" form. The main trait is that it "evolved" from pure advertising. Pure advertising has the downside that the "buyer" and the "seller" have to negotiate directly, and the seller is usually a large media property with an extremely high impression count. Those large properties are usually news sites (The NYTimes, VnExpress...) or portals (Yahoo News...).

So how do smaller media sell their inventory? Inventory is the "empty slots" on a page where an ad can go. That is the problem display advertising, programmatic, solves. It produced the ideas I mentioned in the previous post: ad network, ad exchange, DSP, SSP...

The largest ad network right now is the Google Display Network (GDN). GDN includes Google AdSense, which you may already know if you have placed AdSense ads. When you place AdSense, you (the media) have joined Google's network (GDN).

I will go into this model in more detail in a later post. The pros and cons, roughly:

- Pro: you can adjust the price by bidding, thanks to RTB (see the previous post for real-time bidding). In general the price is cheaper. Reach is wider thanks to the ad network. And because users are tracked, you can use retargeting to "pull" a user back to your service.
- Con: the advertiser does not know where the ad will be placed (RTB decides that in real time). Company X's ad can end up on... the website of X's competitor. Some third parties that score how trustworthy a media property is can deal with that. Another very large downside: RTB algorithms are often not smart enough to decide which user "should" see an ad and which "should not", so 90% of impressions fall into the category of ads that annoy people.

![](https://3.bp.blogspot.com/-3gn4U4nrm3U/VVgTheZUbgI/AAAAAAAACfY/iHv1bw4LZMg/s1600/mang-hien-thi-google.png)

## Other ad forms

Besides the forms above, there are many newer ones. Typical examples:

- Social ads (Facebook, Twitter): this form will probably dominate internet advertising in general. Networks such as Facebook and Twitter hold "a lot" of information about users, enough to target "who needs what" fairly precisely.
- Mobile ads (AdMob, Apple ads, ...): the pro is a very large impression count. The large con is that companies such as AdMob or Apple are still "fumbling" for a way to place ads that gets in the user's way as little as possible. Tracking a user across web and mobile is also not easy (cross-device tracking), so the accuracy of mobile ads is extremely low.

![](https://2.bp.blogspot.com/-NO7PouvQDtg/VVgTuviz6-I/AAAAAAAACfg/upDEQN-_efU/s1600/Facebook-Ads-Cover.jpg)

More: [Kipalog](http://kipalog.com/posts/upb9BdeqKagyEs4P2Ya1Zg) (note: this link is from 2015 and may no longer work)

## Shared terms

- Media (also called the publisher): a media property is a website (VnExpress, for example) or a mobile application. Media is where many users gather, and where ads are placed.
- Advertiser: the people who own the ad. Picture a business that wants its image in front of users: Coca-Cola, Samsung, ...
- Click: one of the units used to price an ad. When a user "clicks" an advertiser's banner, the advertiser pays for that click (who they pay is covered in the sections below).
- Impression: also a unit used to price an ad. One impression is simply one "view". When one user "sees" an ad, the advertiser who owns it pays.
- Conversion: the user sees the ad, clicks through to the advertiser's site, buys, or becomes a customer. That whole path is called a "conversion", so the conversion number (CV) is used for how effective the ad was.
- Conversion rate (CVR): conversions divided by the number of visits to the advertiser's website.
- Cost per click (CPC): you only pay when the user clicks. How much the advertiser spends to get 1 click from a user.
- Click-through rate (CTR): the clicks your ad receives divided by the number of times the ad was shown, as a percentage (clicks ÷ impressions = CTR). This number shows how "effective" one ad is.
- Cost-per-acquisition (CPA): also called CPL (cost per lead) or CPS (cost per sale). The money spent to "earn" one real customer (someone who pays, or who buys from the advertiser). You only pay when the user completes 1 conversion.
- Cost per mille, CPM (thousand impressions): cost based on 1,000 times the ad is shown.
- ROI (return on investment): the money used to judge how effective an advertising "campaign" was. An advertiser can run a campaign in many places, with many different banners. ROI is the money earned after the campaign divided by the money the advertiser put into it.

## Terms for the technical system

- Ad network: a "network" of media (websites or applications). Companies own these ad networks. What they do is run a strategy to "deliver" ads to the right media, to raise profit for themselves and for the media.
- Ad exchange: one of the big steps that made advertising smarter. An ad exchange sits between media and advertiser and "exchanges" ads among advertisers. Picture an ad exchange as a stock exchange, where the traders are the advertisers.
- Real-time bidding: the system that comes with an ad exchange, so the "exchange" and the "buying and selling" of ads happen in real time. Picture a moment when a beautiful woman, who bought something from LV two days ago (the ad system knows this through a cookie), opens site X. At the moment she requests X, X puts up one item for sale: this woman's impression. Advertisers from Nine West or H&M bid against each other for her impression (whoever is willing to spend more wins). The winner has the system "ship" their ad back to X, and they get her impression. The system that runs that auction is RTB.
- DSP (demand-side platform): a system used by advertisers. Picture the advertiser using a DSP as the door into the world of ad networks and ad exchanges. A DSP manages many ad networks and ad exchanges at once, unifies the same user across different media (through cookies), lets the advertiser use RTB, and does a lot of other smart things.
- SSP (supply-side platform): unlike a DSP, which sits "closer" to the advertiser, an SSP sits closer to the media. An SSP helps media manage many ad networks and ad exchanges, so the media can raise its own profit. Every time a user hits the media, the media uses the SSP to pick the ad worth the most money. Like a DSP, an SSP is the door that lets media step into the world of ad networks and ad exchanges.
- Retargeting: a technique used a lot in advertising. Suppose a beautiful woman visits LV's site, looks at a handbag, then leaves because she does not have the money :(. A few days later she opens news site Y and suddenly sees an ad for the bag she wanted. Luckily she just got paid. So she clicks the LV ad, and both sides gain. The technique that runs that process is called retargeting.

## End

In this post I introduced advertising in the most basic way: the forms it takes, and the media terms of an ad system.

**Update 2025**: Since this post was written in 2015, digital advertising has gone through large changes:

- **Privacy rules**: GDPR (2018) and other rules have limited how users are tracked
- **The end of third-party cookies**: Google Chrome and other browsers are dropping third-party cookies, which affects retargeting
- **New platforms**: programmatic video ads, TikTok ads, and social channels have grown a lot
- **AI and machine learning**: modern RTB systems use AI that is far beyond 2015

The basic ideas still apply. The toolkit and the technology have moved a lot.
