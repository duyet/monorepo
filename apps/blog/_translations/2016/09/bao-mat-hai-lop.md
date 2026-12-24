---
title: Two-factor security
description: "Two-factor security is an effective form of security, widely used and widely supported. Turn on 2-step verification (also called two-factor authentication) and you add an extra layer to the account: something you know (your password) and something you have (a code sent to your phone)."
---

Two-factor security is an effective form of security, widely used and widely supported.
Turn on 2-step verification (also called two-factor authentication) and you add an extra security layer to the account. You sign in with something you know (your password) and something you have (a code sent to your phone).

I recommend turning this on for important service accounts. Facebook, Google, Dropbox, and others all have it. After you turn it on, even if the password leaks, nobody else can get into the account without passing the second layer.

[![](https://3.bp.blogspot.com/-U90ziEzboCk/V8e8QNYdT_I/AAAAAAAAcq4/2utzWI8wLTsV5OLn9I2Hwevtb0FdbvwFgCK4B/s1600/FIDO-Yubico-YubiKeys-GfW-blog-845x321.png)](https://blog.duyet.net/2016/09/bao-mat-hai-lop.html)

## Google

1. Open the [2-step verification](http://accounts.google.com/SmsAuthConfig) page. You may have to sign in to your Google Account.
2. In the "2-step verification" box on the right, choose Start setup.
3. Follow the setup steps.

With Google accounts, every sign-in asks you to confirm on the phone. There are several forms: enter a code sent by SMS, enter a code from the Google Authenticator app, Google prompt (the phone asks, you just pick Yes), and more.

An example screen after sign-in:

![](https://2.bp.blogspot.com/-JHfezau6hDY/V8exn-J5a0I/AAAAAAAAcpU/o1Rr8W2NBrkqB3oBu1afSweCboipVIIzQCK4B/s1600/Screen%2BShot%2B2016-09-01%2Bat%2B11.32.03%2BAM.png)

Android then asks you to confirm the sign-in:

![](https://4.bp.blogspot.com/-Yg_ZM1xSMKA/V8e3zHqGy9I/AAAAAAAAcpw/pkjuXcXH1lkC3kzFz6nk0ZK59sitjc8pwCK4B/s640/Screenshot_2016-09-01-11-32-18-672_com.google.android.gms.png)

You can also use a Security Key device, a physical key, for a stronger guarantee.

[
](https://3.bp.blogspot.com/-U90ziEzboCk/V8e8QNYdT_I/AAAAAAAAcq4/2utzWI8wLTsV5OLn9I2Hwevtb0FdbvwFgCK4B/s1600/FIDO-Yubico-YubiKeys-GfW-blog-845x321.png)![](https://2.bp.blogspot.com/-2cvBm1URfuI/V8e4JUrL1zI/AAAAAAAAcp4/XRREvMQyFiMVnkQjP7BvceESkb8MIib_wCK4B/s1600/Screen%2BShot%2B2016-09-01%2Bat%2B12.09.44%2BPM.png)

## Facebook

Open Settings and set up two-factor security with the Google Authenticator app.

[![](https://2.bp.blogspot.com/-OJiN9gcTDUw/V8e5b8j9CAI/AAAAAAAAcqA/QiWGdyJePnUZPS93Yl1tQlfLLfxdxtA7wCK4B/s1600/Screen%2BShot%2B2016-09-01%2Bat%2B12.13.00%2BPM.png)](https://2.bp.blogspot.com/-OJiN9gcTDUw/V8e5b8j9CAI/AAAAAAAAcqA/QiWGdyJePnUZPS93Yl1tQlfLLfxdxtA7wCK4B/s1600/Screen%2BShot%2B2016-09-01%2Bat%2B12.13.00%2BPM.png)

After you sign in, Facebook asks for the code from the app:

![](https://3.bp.blogspot.com/-aYlf0-QB36k/V8e5mh6LheI/AAAAAAAAcqI/3c4nTgQCoxwp74CK8Ku-HkKlrKQayTHMQCK4B/s1600/Screen%2BShot%2B2016-09-01%2Bat%2B12.10.36%2BPM.png)

Enter the code from the app:

![](https://1.bp.blogspot.com/-5ubl9jHz5kM/V8e76c7Kp7I/AAAAAAAAcqs/Gn-QVu6fXoMhHfx8z3QseIx9AglO7T5TwCK4B/s640/Screenshot_2016-09-01-12-11-03-366_com.google.android.apps.authenticator2.png)

## Other

- You can also turn on a notice on every sign-in, by email or phone number.
- I recommend devices like FIDO U2F. [See a demo of signing in to Google with Yubico's U2F device](https://www.youtube.com/watch?annotation_id=annotation_1845157061&feature=iv&src_vid=BXN7-Wn1Hy4&v=LeTkw6kmlzg)
- If you work with circuits and electronics, you can build your own 2-step verification device for a stronger guarantee ([https://github.com/conorpp/u2f-zero](https://github.com/conorpp/u2f-zero))

[![](https://4.bp.blogspot.com/-ig8MqVNAnTw/V8e9Tb-NpwI/AAAAAAAAcrM/AkKDZQBQVj0U6Z4tgScGLyRJTYBWRWscwCK4B/s640/687474703a2f2f692e696d6775722e636f6d2f6451706f3977432e6a7067.jpeg)](https://4.bp.blogspot.com/-ig8MqVNAnTw/V8e9Tb-NpwI/AAAAAAAAcrM/AkKDZQBQVj0U6Z4tgScGLyRJTYBWRWscwCK4B/s1600/687474703a2f2f692e696d6775722e636f6d2f6451706f3977432e6a7067.jpeg)
