---
title: "MongoDB: letting an app server connect to the MongoDB server"
description: "Usually we put the code and the database on the same server. For larger apps that need to be managed, we have to split them onto different servers. By default MongoDB does not allow remote connections, only local ones. I will show how to set it up so the app server (the server that holds the code) can connect to the MongoDB server (or a MongoDB cluster)."
---

Usually we put the code and the database on the same server. For larger apps that need to be managed, we have to split them onto different servers.
By default MongoDB does not allow remote connections, only local ones. I will show how to set it up so the app server (the server that holds the code) can connect to the MongoDB server (or a MongoDB cluster).

Configuration of the test environment:

1. MongoDB Server

- Private IP – 192.168.161.100
- Public IP – 45.56.65.100
- MongoDB 2.6.3, port 27017
- IpTables Firewall

2. Application Server (Same LAN network)

- Private IP – 192.168.161.200
- Public IP – irrelevant

3. Developers at home (Different LAN network, WAN)

- Public IP – 10.0.0.1

## 1. Bind IP

Open `/etc/mongod.conf` and find the `bind_ip` line:

```
$ vim /etc/mongod.conf

# /etc/mongod.conf

# Listen to local interface only. Comment out to listen on all interfaces.
bind_ip = 127.0.0.1
```

By default MongoDB only allows connections from localhost (127.0.0.1), so your job is to change that. A few cases:

### 1. listen on all interfaces

If you do not care about security at all, delete the line `bind_ip = 127.0.0.1`, or change it to `bind_ip = 0.0.0.0`:

```
# Listen to local interface only. Comment out to listen on all interfaces.
# bind_ip = 127.0.0.1
```

### 2. Only allow connections from the local network (LAN)

```
$ vim /etc/mongod.conf

# /etc/mongod.conf

# Listen to local and LAN interfaces.
bind_ip = 127.0.0.1,192.168.161.100
```

Remember to use the private IP, not the public IP of the app server.

### 3. Allow connections from any IP

The server sits at the office, and you want the machine at home to connect and use it. You can connect to MongoDB through the public IP 45.56.65.100:

```
$ vim /etc/mongod.conf

# /etc/mongod.conf

# Listen to local, LAN and Public interfaces.
bind_ip = 127.0.0.1,192.168.161.100,45.56.65.100
```

I recommend using a private VPN instead of this, so it stays more secure.

---

Restart MongoDB so the change takes effect:

```
$ sudo service mongod restart
[ ok ] Restarting database: mongod.
```

## 2. IpTables Firewall

If you have a firewall, set it so the firewall allows connections through MongoDB's port (27017 by default).

Here I use iptables to set up the connection on Ubuntu.

Allow every connection through port 27017:

```
iptables -A INPUT -p tcp --dport 27017 -j ACCEPT
```

Or only allow a connection from one specific IP (here, the app server's IP):

```
iptables -A INPUT -s IP_HERE -p tcp --destination-port 27017 -m state --state NEW,ESTABLISHED -j ACCEPT
iptables -A OUTPUT -d IP_HERE -p tcp --source-port 27017 -m state --state ESTABLISHED -j ACCEPT
```

```

iptables -A INPUT -s 192.168.161.200 -p tcp --destination-port 27017 -m state --state NEW,ESTABLISHED -j ACCEPT
iptables -A OUTPUT -d 192.168.161.200 -p tcp --source-port 27017 -m state --state ESTABLISHED -j ACCEPT
```

That's it. Good luck :))

Read more here: [MongoDB firewall documentation](http://docs.mongodb.org/manual/tutorial/configure-linux-iptables-firewall/)
