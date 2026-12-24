---
title: The Vietcombank incident, a technical view
description: "The original article was published on VnSecurity."
---

The original article was published on VnSecurity: www.vnsecurity.net/research/2016/08/13/Ve-su-vu-khach-hang-Vietcombank-bi-mat-tien.html

Update 16/08/2016: because of a misunderstanding in the exchange between the two sides, we did not receive a test account. It was not that Vietcombank did not want to send one. We keep our view that Smart OTP is a bad design and needs to be changed. Even so, we should say clearly that we have no reason to believe the flaw we found can still be exploited. Vietcombank's engineers responded very positively, professionally, and with an open mind. We have seen engineers in Silicon Valley design protocols much worse than Smart OTP, and not reply when we wrote to report the bug. A lack of dedicated information-security engineers is an old disease in Vietnam. Lately it has started to hurt the "patient", showing up as a run of security incidents. Talking with Vietcombank's engineering group, we found a team with real skill. We believe they can improve Smart OTP and keep Vietcombank and its customers safe.

For days, Vietnamese media have been running a series of stories about [a Vietcombank customer who had more than half a billion dong stolen](http://tuoitre.vn/tin/kinh-te/20160812/chu-the-vietcombank-bong-dung-mat-500-trieu-dong-do-dau/1153759.html) [1]. The news alarmed the public, especially people and organizations who use electronic banking (Internet Banking, Mobile Banking, and so on) to transact.

To add an independent voice on this, the VNSECURITY research group reviewed the transaction flow on Vietcombank's electronic banking. In this piece we lay out two ways the attacker stole the money. We judge phishing the most likely. We also found a flaw in the design of Smart OTP. We do not have strong evidence that this is the flaw the attacker used, but we hope that, through the technical analysis, Smart OTP and other Internet Banking products at Vietcombank and at other banks will be adjusted to be safer, and that users will understand the risks they take when they use Internet Banking products and services. In the next piece, we will talk about how to deploy a modern two-factor authentication system that resists phishing.

## Vietcombank's two-factor authentication

First, the basic steps an electronic money transfer has to follow:

1. The user signs in with a username and password.
2. Create the transaction.
3. Receive and confirm a one-time password (OTP, a password used once, also called a confirmation code).
4. Complete the transaction.

Vietcombank offers two OTP products: SMS and Smart OTP. Smart OTP is software that generates OTP codes. The customer downloads it and installs it on a mobile phone. To activate Smart OTP, the customer has to confirm once, with an SMS OTP.

As mentioned above, on the night of the 4th into the morning of the 5th, the victim had more than half a billion dong stolen, and never received an SMS OTP. Vietcombank and C50 believe the attacker somehow [successfully activated the victim's Smart OTP service](http://infonet.vn/da-tim-ra-nguyen-nhan-chu-the-vietcombank-mat-500-trieu-dong-post206166.info) [4].

## Attack path 1: phishing

This is the simplest path, and the easiest to carry out. At some point before the victim lost half a billion dong, the attacker:

1. Lured the victim onto a fake website to take the username and password.
2. Kept luring the victim on the fake site's UI to take the SMS OTP.
3. Used the SMS OTP to quietly activate Smart OTP.
4. Because Smart OTP can be used in parallel with SMS OTP, the victim had no idea the account was fully under someone else's control.

We judge this the most likely way the attacker stole the victim's money. There are other ways to attack, but attackers usually pick the simplest and easiest. We see no basis for an attack that exploits the flaw we found, or the long-known weaknesses of SMS OTP.

![](https://3.bp.blogspot.com/-5A7qKw_phn8/V7UXD6zsqHI/AAAAAAAAbs8/tlfCE3ExbbE6bwK-8Np0qudqLAOjNDSKQCK4B/s1600/sitegiamao.png)

An image provided by C50 shows the fake website asking the victim to enter the OTP.

## Attack path 2: exploiting a flaw in Smart OTP

Out of curiosity, we inspected the Smart OTP app and found a flaw. Using it, an attacker who only knows the victim's phone number can activate Smart OTP for customers who have not registered for Smart OTP. The attack goes like this:

1. Lure the victim onto a fake website to take the username and password.
2. Use the username and password to look up the victim's phone number on Vietcombank's Internet Banking site.
3. Exploit the flaw to activate Smart OTP.

For a clearer picture of Smart OTP activation and the attack, see the diagram below.

![](https://2.bp.blogspot.com/--Wj4VlOYaBk/V7UXTpoECXI/AAAAAAAAbtE/Fot8qk3hfAoUKSWu8KpESgCzNArxb5YyQCK4B/s1600/tancong.png)

Summary of Smart OTP registration:

1. The Smart OTP software sends the phone number and the phone's WiFi MAC address to VCB's server.
2. If the phone number is not registered, the VCB server does two things:

- Sends a confirmation code, call it N, to the phone number.
- Sends `Encrypt(key=MD5(MD5(N), Y))` back to the app, where Y is a string we did not have the chance to identify exactly. After talking with Vietcombank, they said Y is a random 16-byte string.

3. The Smart OTP software takes the confirmation code from the user and uses it to decrypt Y. The app then uses key Y to encrypt N and sends it back to the VCB server.
4. The server checks. If the information is correct, the server returns some information. The most important parameter is named XFACTOR.
5. Every OTP is generated from XFACTOR. Whoever has XFACTOR can create OTPs without going through the VCB server anymore.

The flaw is in step 2. To exploit it, the attacker can do this:

1. Send the victim's phone number and any MAC address to VCB's server.
2. The server then returns `R = Encrypt(key = MD5(MD5(N)), Y)`. Because N is a very short string, only 4 digits, the attacker can brute-force N.

- For each guessed value `N'`, the attacker computes `Y' = Decrypt(key=MD5(N’), data=R)`. Depending on the range of Y, this search can be done offline. If Y is a fully random string, the attacker can use Y' and N' to carry out step 3, and use the VCB server's response to find N' = N.
- The VCB server could block the use of Y' and N' to search for N, but we did not have the chance to verify that.

3. Once the attacker has N, they can continue with steps 3, 4, and 5.

An attack like this is a familiar one. We have described it before in [the analysis of BKAV's BTalk software](http://www.vnsecurity.net/news/2014/05/06/btalk-part-1.html) [3].

Vietcombank's representative confirmed that the protocol we describe above is accurate (at 14:30 on 15/8/2016, we saw that Vietcombank had changed the protocol, so the information above may no longer be accurate). Note that we identified this protocol by reverse engineering the Smart OTP software. We did not touch Vietcombank's servers at all. While reviewing Smart OTP, because we had no VCB account and because the Smart OTP system kept changing, we did not have the chance to test how dangerous the flaw we found actually is. Worried that this was the flaw the attacker used to steal money from Vietcombank customers, we sent the information to Vietcombank before a formal conclusion.

After we reached Vietcombank, the bank's representative gave us more information about the Smart OTP protocol. From that, the flaw we found may be hard to exploit.

Because

- we had no test account (Vietcombank promised to provide one, but we did not receive it),
- the Smart OTP system changed a lot after we sent the information to Vietcombank,
- we had no time to keep doing this volunteer work

we still cannot conclude precisely as we write these lines. We think that if the flaw is hard to exploit, that is luck, not the intent of the person who designed Smart OTP.

A deeper angle: why do we think a hard-to-exploit flaw was outside what the Smart OTP designer expected? Smart OTP uses TripleDES/ECB/ZeroBytePadding to encrypt data. This is an outdated and unsafe algorithm. In fact, if you swapped it for a more modern, safer algorithm (for example AES/CBC/PKCS5Padding), Smart OTP would collapse.

TripleDES/ECB/ZeroBytePadding is used to encrypt the string Y we describe above (see the diagram). To brute-force N, we have to know which value of Y is the correct one. The hardest case is Y as a fully random string whose length is a multiple of 8. After we sent the report, Vietcombank said Y is indeed a random string whose length is a multiple of 8. If Y fails either of those two conditions, a few seconds is enough to find N.

The crypto library Smart OTP uses does not append an extra block of zeros to the end of Y when Y's length is a multiple of 8. If Smart OTP used [Bouncy Castle](https://www.bouncycastle.org/) [6], a very common crypto library on Android, the end of Y would have a block of all zeros, and then a few seconds would be enough to find N.

We believe these two technical traits were not designed on purpose to prevent the attack we found. If they were, the designer was far too confident. Also, no matter how Y is created, depending on how the Smart OTP server performs step 4, the attacker can use it to brute-force N. Vietcombank says this search cannot be done, because the chance of guessing right is only 3/10,000. We find that assessment reasonable, but without an account to test directly we cannot confirm it.

The design of Smart OTP is very fragile. It has many hard-to-explain decisions that run against the basic principles of information security and modern cryptography. The design is both too much and too little. Too much, because some steps are unnecessary and also create flaws, for example the step that uses N to encrypt Y. Too little, because it does not meet the basic requirements of a security protocol. First, to protect the channel between the server and the software, Smart OTP uses TLS, but the software does not check the server's certificate at all. Second, TripleDES/ECB/ZeroBytePadding does not guarantee data integrity. Third, a modern design has to guarantee [forward-secrecy](https://en.wikipedia.org/wiki/Forward_secrecy) [5] of the data, and Smart OTP's design does not.

Designing a security protocol is work that should be left to experts. After it is designed, a protocol should be accepted and put into use only after independent review by other experts. Even protocols designed and reviewed by experts, such as SSL/TLS, still have many problems, so there is very little hope for amateur protocols. In practice, the problem Smart OTP wants to solve was solved by the rest of the world a long time ago. We do not understand why Vietcombank did not reuse those results and instead had to "reinvent the wheel."

Talking with us, Vietcombank's representative agreed that the protocol they are using is not a correct standard protocol, and said they would consider a replacement. We judge Vietcombank's representative (recently transferred back, it seems :) to be someone with good expertise, so we hope that soon Smart OTP will have a new design, safer and more trustworthy, and that this design will be independently reviewed by experts in the field.

In the next part of this series, we will talk about how to design a safe two-factor authentication system.

## Log of finding and reporting the flaw

Following international practice, we publish the full log of finding and reporting the flaw (times estimated in Vietnam time).

- 22:30, 12/8/2016: downloaded the Smart APK.
- 02:30, 13/8/2016: found the flaw by reverse engineering the app.
- 11:39, 13/8/2016: emailed the flaw report to webmaster@vietcombank.com.vn. This is the only email address VNSECURITY found on http://www.vietcombank.com.vn. The "Security" page on that site is "under construction."
- 11:40, 13/8/2016: got a notice that webmaster@vietcombank.com.vn does not exist.
- 11:55, 13/8/2016: asked for Vietcombank contact information on the Viet-InfoSec forum.
- 12:40, 13/8/2016: a Viet-InfoSec member provided the email of a staff member at Vietcombank's IT center.
- 12:48, 13/8/2016: sent the flaw report to Vietcombank.
- 14:30, 13/8/2016: Vietcombank replied that they had received the information, would discuss internally, and would get back soon. Vietcombank asked whether VNSECURITY had reverse engineered the Smart OTP software.
- 14:39, 13/8/2016: confirmed to Vietcombank that the flaw was found by reverse engineering.
- 17:04, 13/08/2016: published the first version of this piece. Details of the flaw were kept private.
- 19:15, 13/08/2016: received an indirect request from Vietcombank asking to take this piece down. Asked Vietcombank to contact us directly by email.
- 19:40, 13/08/2016: Vietcombank replied by email, thanked VNSECURITY, confirmed the described protocol is accurate, provided more information, and asked VNSECURITY to check again.
- 20:03, 13/08/2016: replied to Vietcombank, pointing out how fragile Smart OTP is, whether or not the flaw can be exploited. Asked Vietcombank for an account to test.
- 20:18, 13/08/2016: told Vietcombank more about how to design a safe OTP protocol.
- 21:30, 13/08/2016: Vietcombank promised that on Monday morning, 15/08/2016, they would provide a test account. By the time this piece is published, VNSECURITY still has not received a test account.
- 23:52, 13/08/2016: Vietcombank confirmed that the Smart OTP protocol is not up to standard and that they would consider a replacement. Vietcombank said putting forward a hypothesis about the flaw was a bit early.
- 00:22, 14/08/2016: Vietcombank provided more information about Y and about how many times a user can perform step 3 of the Smart OTP protocol.
- 00:28, 14/08/2016: another Vietcombank representative confirmed the information about Y and about how many times a user can perform step 3 of the Smart OTP protocol. Asked VNSECURITY for support "at this sensitive moment" (their words).
- 00:45, 14/08/2016: noticed the Smart OTP server had some changes, and asked Vietcombank for more information about the current state.
- 00:55, 14/08/2016: Vietcombank said they had changed the Smart OTP registration flow at the request of the state bank. Vietcombank confirmed again that they would provide a test account on Monday 15/08/2016.
- 00:57, 14/08/2016: updated this piece, noting that "exploiting the flaw against the current system is very unlikely to succeed."
- 15:36, 14/08/2016: Vietcombank confirmed once more that Smart OTP is still running, with only a small change to the registration and activation flow. Asked VNSECURITY for help against phishing.
- 14:30, 15/08/2016: found that Vietcombank had changed the Smart OTP protocol on the server, upgrading from version "22" to version "24". VNSECURITY was not told about these changes in advance.
- 01:30, 16/08/2016: told Vietcombank that VNSECURITY had stopped reviewing Smart OTP because there was not enough time to chase Vietcombank's unannounced changes. Thanked Vietcombank for a very open exchange, and said VNSECURITY planned to publish the flaw details in the next few days.
- 07:30, 16/08/2016: updated this piece with the details of the flaw.

tienpp, thaidn, Kha Nguyen - VNSecurity

[1] [http://tuoitre.vn/tin/kinh-te/20160812/chu-the-vietcombank-bong-dung-mat-500-trieu-dong-do-dau/1153759.html](http://tuoitre.vn/tin/kinh-te/20160812/chu-the-vietcombank-bong-dung-mat-500-trieu-dong-do-dau/1153759.html)

[2] [http://motthegioi.vn/kinh-te-c-67/thi-truong-kinh-doanh-c-97/tai-khoan-tai-vietcombank-bong-mat-500-trieu-trong-dem-40267.html](http://motthegioi.vn/kinh-te-c-67/thi-truong-kinh-doanh-c-97/tai-khoan-tai-vietcombank-bong-mat-500-trieu-trong-dem-40267.html)

[3] [http://www.vnsecurity.net/news/2014/05/06/btalk-part-1.html](http://www.vnsecurity.net/news/2014/05/06/btalk-part-1.html)

[4] [http://infonet.vn/da-tim-ra-nguyen-nhan-chu-the-vietcombank-mat-500-trieu-dong-post206166.info](http://infonet.vn/da-tim-ra-nguyen-nhan-chu-the-vietcombank-mat-500-trieu-dong-post206166.info)

[5] [https://en.wikipedia.org/wiki/Forward_secrecy](https://en.wikipedia.org/wiki/Forward_secrecy)

[6] [https://www.bouncycastle.org](https://www.bouncycastle.org/)
