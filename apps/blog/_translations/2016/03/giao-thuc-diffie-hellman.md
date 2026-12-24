---
title: "The Diffie-Hellman (DH) Protocol"
description: "According to Engadget, the 2015 A.M. Turing Award, treated as the Nobel of IT, will go to Whitfield Diffie and Martin E. Hellman, authors of the data encryption work named \"Diffie-Hellman Protocol 1976\". A method said to be \"able to protect trillions of dollars\" was honored at the award often called the \"Nobel\" of information technology."
---

According to Engadget, the 2015 A.M. Turing Award, treated as the Nobel of IT, will go to Whitfield Diffie and Martin E. Hellman, authors of the data encryption work named "Diffie-Hellman Protocol 1976". A method said to be "able to protect trillions of dollars" was honored at the award often called the "Nobel" of information technology.

![](https://4.bp.blogspot.com/-POla3_QYnOA/Vt7RlL_z6hI/AAAAAAAAQtU/TGeI1cufIe0/s1600/anglerek_dh_02b.jpg)

This protocol lets two computers exchange information securely by creating a shared secret.

Say the two computers are A and B. First they agree on two numbers, p and g. p is a large prime (usually larger than 512 bits), and g is a primitive root modulo p. p and g do not have to be kept secret from other users. Then A and B each pick a large enough random number as a private key. Say A picks a and B picks b.

Now A computes A = g^a (mod p) and sends it to B. B computes g^b (mod p) and sends it back to A.
These two values are public. A and B compute the shared secret from the value they received.

A computes: K = B^a (mod p) = (g^b)^a (mod p)
and B: K = A^b (mod p) = (g^a)^b (mod p)

Now the two machines can use their shared key K to exchange data without worrying that someone is listening. An outsider cannot easily find a from A = g^a (mod p), or b from B = g^b (mod p). See the figure above.

References

- [http://mathworld.wolfram.com/Diffie-HellmanProtocol.html](http://mathworld.wolfram.com/Diffie-HellmanProtocol.html)
- [Diffie–Hellman key exchange](https://en.wikipedia.org/wiki/Diffie%E2%80%93Hellman_key_exchange) - Wikipedia
- [RSA Diffie-Hellman explained in 3 minutes](http://www.mat-d.com/site/rsa-diffie-hellman-explained-in-3-minutes/)
