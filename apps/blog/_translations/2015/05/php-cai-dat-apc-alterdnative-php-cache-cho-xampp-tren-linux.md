---
title: "PHP: install APC (Alternative PHP Cache) for XAMPP on Linux"
description: "How to install APC (Alternative PHP Cache) for XAMPP on Linux."
---

If you have not installed the XAMPP Developer build yet, download it here: [http://www.apachefriends.org/en/xampp-linux.html](http://www.apachefriends.org/en/xampp-linux.html)

## Installing APC

First, download and extract APC.

```bash
wget -O apc-latest.tar.gz http://pecl.php.net/get/APC
tar xvfz apc-latest.tar.gz
cd APC-*
```

Next, run phpize in the current APC directory.

```
/opt/lampp/bin/phpize
```

Configure it. If you are on 64-bit Linux, see the section below.

```
./configure --with-php-config=/opt/lampp/bin/php-config
```

Compile and install.

```
make
sudo make install
```

Finally, open php.ini, add `extension=apc.so`, and restart XAMPP:

```
sudo sh -c "echo 'extension=apc.so' >> /opt/lampp/etc/php.ini"
sudo /opt/lampp/lampp restart
```

## Linux/Ubuntu x64

XAMPP is built as 32-bit. On Linux/Ubuntu x64 you need to build APC as 32-bit.

First install the 32-bit development libraries.

```
sudo apt-get install libc6-dev-i386
```

Then change the configure command above to:

```
 ./configure --build=i686-pc-linux-gnu "CFLAGS=-m32" "CXXFLAGS=-m32" "LDFLAGS=-m32" --with-php-config=/opt/lampp/bin/php-config
```

After that, continue with the same steps as above. Good luck.
