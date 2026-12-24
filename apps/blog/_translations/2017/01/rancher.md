---
title: "Rancher: Manage Docker Containers from a UI"
description: "Rancher makes it easy to manage Docker from a web UI. Everything happens in the UI. Rancher also has a shell on Docker, an app catalog, and more."
---

Rancher makes it easy to manage Docker from a web UI. Everything happens in the UI. Rancher also has a shell on Docker, an app catalog, and more.

![](https://3.bp.blogspot.com/-QUh_PaavDSA/WIWWTCtiTXI/AAAAAAAAies/LvVHTtMjnAglcdCB8uZfGsgJVfz7dirXQCLcB/s1600/ezgif.com-optimize.gif)

## Rancher

Homepage: [http://rancher.com](http://rancher.com/)

I am using this. It is quite good and quite strong. Rancher can manage containers on a large cluster, Docker Swarm, Mesos, or Kubernetes. It connects hosts on EC2, Linode, Azure, and so on through their APIs. It also manages links between containers, ports, metric monitors, and more.

Install:

```
$ sudo docker run -d --restart=unless-stopped -p 8080:8080 rancher/server
```

Wait a bit, then open http://ip:8080 in the browser.

After you get in, add a host. Put the machine's IP here. Do not use localhost. Use `ifconfig` to see the IP.

[![](https://2.bp.blogspot.com/-ZNdccIt171E/WIWf49g7kCI/AAAAAAAAifM/34Bct08_snIQ6vyXaotfHRUwlUt8mmO2ACLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-16-05.png)](https://2.bp.blogspot.com/-ZNdccIt171E/WIWf49g7kCI/AAAAAAAAifM/34Bct08_snIQ6vyXaotfHRUwlUt8mmO2ACLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-16-05.png)

Pick custom (or EC2, Azure, and so on if you have an account on those services). Copy step 5 and paste it on a machine that already has Docker, to connect that machine to the Rancher server. I use the machine I am on:

```
sudo docker run -e CATTLE_AGENT_IP="192.168.43.190"  -d --privileged -v /var/run/docker.sock:/var/run/docker.sock -v /var/lib/rancher:/var/lib/rancher rancher/agent:v1.1.3 http://192.168.43.190:8080/v1/scripts/EF9E0EF70666B471341A:1485151200000:euIPqkfQVLtbJMRI5XVR2dPNxE
```

A few screenshots:

[![](https://1.bp.blogspot.com/-1hKUnRQ9LK4/WIWeT5rWQYI/AAAAAAAAifA/8pGwYa_kPbQKJ9cbp9jkXF5UNxGSY37ygCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-09-51.png)](https://1.bp.blogspot.com/-1hKUnRQ9LK4/WIWeT5rWQYI/AAAAAAAAifA/8pGwYa_kPbQKJ9cbp9jkXF5UNxGSY37ygCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-09-51.png)

[![](https://3.bp.blogspot.com/-2gWNWEjGE-U/WIWi5lBbGzI/AAAAAAAAifc/aAHTrwz8Mo4fTgHdwiZF0JK0e0nGLhbLQCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-13-20.png)](https://3.bp.blogspot.com/-2gWNWEjGE-U/WIWi5lBbGzI/AAAAAAAAifc/aAHTrwz8Mo4fTgHdwiZF0JK0e0nGLhbLQCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-13-20.png)

[![](https://3.bp.blogspot.com/-OTSv6FqIqSE/WIWi5jeom-I/AAAAAAAAifk/UiWOM7ksi9ksxk2aM5n0PCE2JAxA5OFzACLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-18-13.png)](https://3.bp.blogspot.com/-OTSv6FqIqSE/WIWi5jeom-I/AAAAAAAAifk/UiWOM7ksi9ksxk2aM5n0PCE2JAxA5OFzACLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-18-13.png)

[![](https://3.bp.blogspot.com/-qMgreqGJ2uo/WIWi5kLLYxI/AAAAAAAAifg/yePcp0yqL1suNEtGFXjYUcSCEtRUmudpQCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-24-41.png)](https://3.bp.blogspot.com/-qMgreqGJ2uo/WIWi5kLLYxI/AAAAAAAAifg/yePcp0yqL1suNEtGFXjYUcSCEtRUmudpQCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-24-41.png)

[![](https://4.bp.blogspot.com/-XQH4w7AXw0Q/WIWi6WORpjI/AAAAAAAAifo/QGpuiJaQdEocIEE_xVBMaRQm44o61yQawCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-25-25.png)](https://4.bp.blogspot.com/-XQH4w7AXw0Q/WIWi6WORpjI/AAAAAAAAifo/QGpuiJaQdEocIEE_xVBMaRQm44o61yQawCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-25-25.png)

[![](https://3.bp.blogspot.com/-nA_vLKRMUwM/WIWi6QXCAvI/AAAAAAAAifs/Unjdghoaz3IUk2L90s7xTvYOWeqH3WElgCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-25-43.png)](https://3.bp.blogspot.com/-nA_vLKRMUwM/WIWi6QXCAvI/AAAAAAAAifs/Unjdghoaz3IUk2L90s7xTvYOWeqH3WElgCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-25-43.png)

[![](https://2.bp.blogspot.com/-TiGhoLmImvY/WIWi6ofMU3I/AAAAAAAAifw/RwXLO-0483sNqW2UX8zOFXP1GubPO74YQCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-26-17.png)](https://2.bp.blogspot.com/-TiGhoLmImvY/WIWi6ofMU3I/AAAAAAAAifw/RwXLO-0483sNqW2UX8zOFXP1GubPO74YQCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-26-17.png)

[![](https://2.bp.blogspot.com/-iQd5Yzrmx70/WIWi9AwIHZI/AAAAAAAAif0/TIEDwMbdsOAQ7e5k2UqcI-LW8sYOdEnWQCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-26-51.png)](https://2.bp.blogspot.com/-iQd5Yzrmx70/WIWi9AwIHZI/AAAAAAAAif0/TIEDwMbdsOAQ7e5k2UqcI-LW8sYOdEnWQCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-26-51.png)

[![](https://4.bp.blogspot.com/-xDG1rOxh3Ow/WIWi9AlYinI/AAAAAAAAif8/Wx0a0GbxydowoVa3UZiigS61NmJtLb7pgCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-27-10.png)](https://4.bp.blogspot.com/-xDG1rOxh3Ow/WIWi9AlYinI/AAAAAAAAif8/Wx0a0GbxydowoVa3UZiigS61NmJtLb7pgCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-27-10.png)

[![](https://2.bp.blogspot.com/-9QXAsVmvzUY/WIWi9E_5mNI/AAAAAAAAif4/6HWzOhnndF4CZB4l9YQv03P34xjEG4f8wCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-27-31.png)](https://2.bp.blogspot.com/-9QXAsVmvzUY/WIWi9E_5mNI/AAAAAAAAif4/6HWzOhnndF4CZB4l9YQv03P34xjEG4f8wCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-27-31.png)

[![](https://4.bp.blogspot.com/-5pz5RUB17T8/WIWi-y9-iDI/AAAAAAAAigA/xvsSn26K_DY6Bl3F8DApv-rwWjZkEWOKQCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-27-43.png)](https://4.bp.blogspot.com/-5pz5RUB17T8/WIWi-y9-iDI/AAAAAAAAigA/xvsSn26K_DY6Bl3F8DApv-rwWjZkEWOKQCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-27-43.png)

[![](https://1.bp.blogspot.com/-VxORm2ey2oc/WIWi_B9klWI/AAAAAAAAigE/SJfU3mInHdUnAkgn9D_1sfYezS37R8sNgCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-28-27.png)](https://1.bp.blogspot.com/-VxORm2ey2oc/WIWi_B9klWI/AAAAAAAAigE/SJfU3mInHdUnAkgn9D_1sfYezS37R8sNgCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B13-28-27.png)

## References

- Rancher - [http://rancher.com/rancher/](http://rancher.com/rancher/)
- Installing Rancher Server - [http://docs.rancher.com/rancher/v1.3/en/installing-rancher/installing-server/](http://docs.rancher.com/rancher/v1.3/en/installing-rancher/installing-server/)
