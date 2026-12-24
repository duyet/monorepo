---
title: Giao thức Diffie-Hellman (DH)
date: '2016-03-08'
author: Duyet
tags:
  - Security
modified_time: '2016-03-08T20:22:36.152+07:00'
thumbnail: https://4.bp.blogspot.com/-POla3_QYnOA/Vt7RlL_z6hI/AAAAAAAAQtU/TGeI1cufIe0/s1600/anglerek_dh_02b.jpg
slug: /2016/03/giao-thuc-diffie-hellman
category: Software Engineering
description: Theo trang công nghệ Engadget, giải thưởng AM Turing được coi như Nobel IT năm 2015 sẽ được trao cho hai nhà khoa học Whitfield Diffie và Martin E. Hellman, tác giả của đề tài mã hóa dữ liệu mang tên "Giao thức Diffie-Hellman 1976". Phương pháp mã hóa được cho là "có thể bảo vệ hàng nghìn tỷ USD" đã được vinh danh tại giải thường được coi là "giải Nobel" cho lĩnh vực công nghệ thông tin.
---

Theo trang công nghệ Engadget, giải thưởng AM Turing được coi như Nobel IT năm 2015 sẽ được trao cho hai nhà khoa học Whitfield Diffie và Martin E. Hellman, tác giả của đề tài mã hóa dữ liệu mang tên "Giao thức Diffie-Hellman 1976". Phương pháp mã hóa được cho là "có thể bảo vệ hàng nghìn tỷ USD" đã được vinh danh tại giải thường được coi là "giải Nobel" cho lĩnh vực công nghệ thông tin.

![](https://4.bp.blogspot.com/-POla3_QYnOA/Vt7RlL_z6hI/AAAAAAAAQtU/TGeI1cufIe0/s1600/anglerek_dh_02b.jpg)

Đây là giao thức giúp cho 2 máy tính trao đổi thông tin với nhau một cách bảo mật bằng cách tạo ra shared secret.

Giả sử 2 máy tính là A và B. Đầu tiên 2 máy thống nhất hai số p và g: p là số nguyên tố lớn (thường lớn hơn 512 bits) và g là primitive root modulo của p. p và g không cần giữ bí mật với các users khác. Khi đó, A và B tự chọn cho mình một số đủ lớn ngẫu nhiên làm private key, giả sử A chọn số a và B chọn số b.

Bây giờ A tính A = g^a (mod p) và gửi cho B, B tính số g^b (mod p) và gửi ngược lại cho A.
Hai giá trị này là public. A và B sẽ tính shared secret từ giá trị nhận được.

A tính: K = B^a (mod p) = (g^b)^a (mod p)
và B: K = A^b (mod p) = (g^a)^b (mod p)

Bây giờ 2 máy có thể sử dụng shared key K của mình để trao đổi dữ liệu mà không cần phải sợ dữ liệu bị nghe lén. Người ngoài không thể dễ dàng tìm a từ A = g^a (mod p), hay b từ B = g^b (mod p). Có thể tham khảo thêm ở hình minh họa ở trên.

Tham khảo

- [http://mathworld.wolfram.com/Diffie-HellmanProtocol.html](http://mathworld.wolfram.com/Diffie-HellmanProtocol.html)
- [Diffie–Hellman key exchange](https://en.wikipedia.org/wiki/Diffie%E2%80%93Hellman_key_exchange) - Wikipedia
- [RSA Diffie-Hellman explained in 3 minutes](http://www.mat-d.com/site/rsa-diffie-hellman-explained-in-3-minutes/)
