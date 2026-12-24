---
title: "OpenStack: App Catalog and Docker on DevStack"
description: "DevStack deploys an OpenStack setup for developers, and it can run on a single machine."
---

DevStack deploys an OpenStack setup for developers, and it can run on a single machine.  
This post walks through installing DevStack, with extra modules such as **Magnum [1]** (running containers on OpenStack), **Murano** [2] (application catalogs), and more.

[![](https://2.bp.blogspot.com/-8mDGZPymnKU/WBSIXCWaybI/AAAAAAAAfaM/pIubRdw6SrkJLB4Sm8oLQJ1D7quLU8rxwCEw/s1600/Screenshot%2Bfrom%2B2016-10-29%2B18-28-55.png)](https://blog.duyet.net/2016/10/devstack-maruno-magnum.html)

## Environment

DevStack needs to run on **Linux**. You can use **Ubuntu 14.04/16.04, Fedora 23/24, CentOS/RHEL 7, and also Debian and OpenSUSE.**  
Every example here is on **CentOS 7**. Other systems are similar.

Install git.

```bash
sudo yum install git
```

Install Git on Ubuntu.

```bash
sudo apt-get install git
```

Create the **stack** user (do not install **devstack** as root).

```bash
sudo su -
adduser stack
echo "stack ALL=(ALL) NOPASSWD: ALL" >> /etc/sudoers
exit
su stack
```

## Install DevStack with the Murano and Magnum modules

Murano is OpenStack's application catalog project. Developers can publish apps as cloud-ready, and users can deploy and install those apps **in a few clicks**.

An example of Murano:

[![](https://2.bp.blogspot.com/-PC036z2KBHQ/WBR70SPyJaI/AAAAAAAAfZg/AZsICBqFE0k1KjX2pgaYj0dG30IlyCZUwCK4B/s1600/murano1.png)](https://2.bp.blogspot.com/-PC036z2KBHQ/WBR70SPyJaI/AAAAAAAAfZg/AZsICBqFE0k1KjX2pgaYj0dG30IlyCZUwCK4B/s1600/murano1.png)

Download and configure DevStack.

```bash
cd ~
git clone https://git.openstack.org/openstack-dev/devstack
cd devstack
git checkout stable/mitaka
```

Create `local.conf` to configure the DevStack install. The `local.conf` content is explained piece by piece below. The complete file is further down:

```ini
[[local|localrc]]
# Credentials
ADMIN_PASSWORD=123456
DATABASE_PASSWORD=$ADMIN_PASSWORD
RABBIT_PASSWORD=$ADMIN_PASSWORD
SERVICE_PASSWORD=$ADMIN_PASSWORD
SERVICE_TOKEN=$ADMIN_PASSWORD
SWIFT_PASSWORD=$ADMIN_PASSWORD
enable_service rabbit
# Ensure we are using neutron networking rather than nova networking
disable_service n-net
enable_service q-svc
enable_service q-agt
enable_service q-dhcp
enable_service q-l3
enable_service q-meta
enable_service neutron
```

Start of the config file. Set the admin password and the other services to 123456 by default. Turn some default DevStack services on and off. Continue the file:

```ini
# Disable LBaaS(v1) service
disable_service q-lbaas
# Enable LBaaS(v2) services
enable_service q-lbaasv2
enable_service octavia
enable_service o-cw
enable_service o-hk
enable_service o-hm
enable_service o-api
```

Turn LBaaS v1 off and v2 on. Next:

```ini
# Enable heat plugin
enable_plugin heat https://git.openstack.org/openstack/heat
# Enable barbican services
enable_plugin barbican https://git.openstack.org/openstack/barbican
enable_plugin neutron-lbaas https://git.openstack.org/openstack/neutron-lbaas
enable_plugin octavia https://git.openstack.org/openstack/octavia
```

Magnum needs the Heat plugin. Barbican is a REST API service for managing secrets, encryption, and X.509 certificates.

```ini
enable_plugin murano git://git.openstack.org/openstack/murano
enable_service murano-cfapi
enable_plugin ceilometer git://git.openstack.org/openstack/ceilometer
# Enable magnum plugin after dependent plugins
enable_plugin magnum https://git.openstack.org/openstack/magnum
# Optional:  uncomment to enable the Magnum UI plugin in Horizon
enable_plugin magnum-ui https://github.com/openstack/magnum-ui
# enable swift in devstack for Docker 2.0
enable_service s-proxy
enable_service s-object
enable_service s-container
enable_service s-account
```

Turn on the Magnum, UI, and Murano modules. The finished `local.conf` looks like this [3]:

<script src="https://gist.github.com/duyet/1fe56d669bf5587f1cdc3bd8b7aabc07.js"></script>

Run the command below and wait while DevStack clones what is missing and configures the install itself. Go make one cup of coffee, or a few, and wait. Install usually takes 30 minutes to a few hours, depending on the server.

```bash
./stack.sh
```

## Done, and how to use it

Open http://localhost/dashboard and sign in as admin/123456.

[![](https://2.bp.blogspot.com/-Qlcm007QthA/WBSIWhGNn2I/AAAAAAAAfZ8/3zqB_AvN-Osu2kED5XIA_tHZwceYglWEQCLcB/s1600/Screenshot%2Bfrom%2B2016-10-29%2B18-25-58.png)](https://2.bp.blogspot.com/-Qlcm007QthA/WBSIWhGNn2I/AAAAAAAAfZ8/3zqB_AvN-Osu2kED5XIA_tHZwceYglWEQCLcB/s1600/Screenshot%2Bfrom%2B2016-10-29%2B18-25-58.png)

[![](https://1.bp.blogspot.com/-H5Y6oNV7cJA/WBSIWvFtlaI/AAAAAAAAfZ0/Pt4ZYk3icFs1tCAo0vaRPSJE4G_GKzzjQCLcB/s1600/Screenshot%2Bfrom%2B2016-10-29%2B18-26-32.png)](https://1.bp.blogspot.com/-H5Y6oNV7cJA/WBSIWvFtlaI/AAAAAAAAfZ0/Pt4ZYk3icFs1tCAo0vaRPSJE4G_GKzzjQCLcB/s1600/Screenshot%2Bfrom%2B2016-10-29%2B18-26-32.png)

[![](https://3.bp.blogspot.com/-WBKgs6w-hfk/WBSIWxa6U2I/AAAAAAAAfaA/6kw2R29TumUg9L2kSAj-NFBuyJTmz72YwCLcB/s1600/Screenshot%2Bfrom%2B2016-10-29%2B18-28-29.png)](https://3.bp.blogspot.com/-WBKgs6w-hfk/WBSIWxa6U2I/AAAAAAAAfaA/6kw2R29TumUg9L2kSAj-NFBuyJTmz72YwCLcB/s1600/Screenshot%2Bfrom%2B2016-10-29%2B18-28-29.png)

[![](https://1.bp.blogspot.com/-8mDGZPymnKU/WBSIXCWaybI/AAAAAAAAfaI/3qIRB7fMTVUc0k7qYdQ9D14Qe64aWsTSACLcB/s1600/Screenshot%2Bfrom%2B2016-10-29%2B18-28-55.png)](https://1.bp.blogspot.com/-8mDGZPymnKU/WBSIXCWaybI/AAAAAAAAfaI/3qIRB7fMTVUc0k7qYdQ9D14Qe64aWsTSACLcB/s1600/Screenshot%2Bfrom%2B2016-10-29%2B18-28-55.png)

[![](https://4.bp.blogspot.com/-sJkQ7GdcHko/WBSIXGi4KzI/AAAAAAAAfaE/JG3-vBF4AAM9AGsbEMbkVBIVnjXtUAcoACLcB/s1600/Screenshot%2Bfrom%2B2016-10-29%2B18-29-36.png)](https://4.bp.blogspot.com/-sJkQ7GdcHko/WBSIXGi4KzI/AAAAAAAAfaE/JG3-vBF4AAM9AGsbEMbkVBIVnjXtUAcoACLcB/s1600/Screenshot%2Bfrom%2B2016-10-29%2B18-29-36.png)

## Common errors

Errors I keep hitting, and how to deal with them.

**Error ./stack.sh line 488: generate-subunit command not found**

```bash
wget https://bootstrap.pypa.io/get-pip.py
sudo python get-pip.py
sudo pip install -U os-testr
```

**ImportError: No module named osc_lib**

```bash
sudo pip install osc-lib
```

**ImportError: No module from neutron_lib.db import model.base**

```bash
sudo pip install neutron-lib
```

**sudo permission install python-openstackclient**

```bash
sudo pip install python-openstackclient
```

## References

[1] https://wiki.openstack.org/wiki/Magnum  
[2] https://wiki.openstack.org/wiki/Murano  
[3] https://gist.github.com/duyet/1fe56d669bf5587f1cdc3bd8b7aabc07
