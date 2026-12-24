---
title: Install OpenVPN on Debian, Ubuntu, and CentOS
description: "OpenVPN is a completely free open-source VPN, and it is treated as the best option for anyone who wants a secure connection between two networks. In this post I introduce the OpenVPN road warrior installer, a script that installs an OpenVPN server very simply and quickly."
---

OpenVPN is a completely free open-source VPN, and it is treated as the best option for anyone who wants a secure connection between two networks. In this post I introduce the OpenVPN road warrior installer, a script that installs an OpenVPN server very simply and quickly.

> **Note, 2025:** This post was written in 2015. OpenVPN is still a trustworthy VPN in 2025, but you should look at recent versions (2.4+, 2.5+, 2.6+) and newer options such as WireGuard. The script mentioned here may be out of date. Check an updated source before you use it.

## VPN (Virtual Private Network)

A VPN (Virtual Private Network) is a private network that uses the Internet to connect remote sites or users to a LAN. Instead of a real, fairly complicated link such as a leased digital line, a VPN builds virtual links sent over the Internet between an organization's private network and a remote site or user.

## Install OpenVPN on Debian, Ubuntu, and CentOS

To start the install, run:

```bash
wget git.io/vpn --no-check-certificate -O openvpn-install.sh; bash openvpn-install.sh
```

> **Warning:** The URL `git.io/vpn` may no longer work. Look for an updated script from [AndrewVos/openvpn-install](https://github.com/anandvos/openvpn-install) or [Nyr/openvpn-install](https://github.com/Nyr/openvpn-install) on GitHub if you want a current version.

The script installs itself. At the end you get a `clientname.ovpn` file in `/root` for connecting to the server.

To add another user, just run `bash openvpn-install.sh` again.

## Modern options (2025)

OpenVPN is still solid, but you should also look at:

- **WireGuard**: a modern VPN, lighter and faster than OpenVPN, already in the Linux kernel
- **OpenVPN 2.6+**: recent versions with better security and performance
- **OpenVPN 3 (OpenVPN Cloud)**: the enterprise version, with central management

Check the official OpenVPN docs for security, updates, and the configuration options that are actually worth using.
