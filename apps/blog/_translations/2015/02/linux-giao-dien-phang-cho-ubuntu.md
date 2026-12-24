---
title: "Linux: a flat look for Ubuntu"
description: "Flat design is a very strong trend right now, and Ubuntu has planned to move to a flat look. Lately a lot of people have asked what theme I am using. This post shows you how to change the theme and get a clean flat interface on Ubuntu and on other Linux distros."
---

Flat design is a very strong trend right now, and Ubuntu has planned to move to a flat look. Lately a lot of people have asked what theme I am using. This post shows you how to change the theme and get a clean flat interface on Ubuntu and on other Linux distros.

![](https://4.bp.blogspot.com/-NPt92Fq9HCQ/VOMvXySpZSI/AAAAAAAACIA/12wdtDOP7ZA/s1600/Screenshot%2Bfrom%2B2015-02-17%2B19%3A07%3A47.png)

## Unity Tweak Tool

Unity Tweak Tool is a utility for tuning the Unity desktop. With Unity Tweak Tool we can adjust the Launcher, Dash, Panel, Switcher, Web Apps, and plenty more. If you already installed it, skip this step.
First open a terminal and run this to install it:

```bash
sudo add-apt-repository ppa:freyja-dev/unity-tweak-tool-daily
sudo apt-get update
sudo apt-get install unity-tweak-tool

```

## Install the Paper theme

![](https://1.bp.blogspot.com/-suZQyfA_AKA/VOMwgPQGoMI/AAAAAAAACIM/mY7jbmp4S04/s1600/paper-screenshot.png)
Paper is a theme that makes the interface flat and nicer. It is rebuilt after Google's new Material design, and Android 5.
Open a terminal and run each command:

```bash
sudo add-apt-repository ppa:snwh/pulp
sudo apt-get update && sudo apt-get install paper-gtk-theme paper-icon-theme
```

Open the dash (press the Windows key), find and run Unity Tweak Tool, find Theme and icons, and pick Paper. Done.

![](https://1.bp.blogspot.com/-tlyVQNwgTpw/VOMxTiVA81I/AAAAAAAACIU/VwQCPfqnDFQ/s1600/Screenshot%2Bfrom%2B2015-02-17%2B19%3A16%3A04.png)

![](https://3.bp.blogspot.com/-6-XeD68qQTQ/VOM1C7ejC7I/AAAAAAAACIs/KOynVRg1chM/s1600/Screenshot%2Bfrom%2B2015-02-17%2B19%3A31%3A55.png)

## Install Numix icons

I also like the Numix set a lot. You can combine the two (I am using the Paper theme with Numix icons :))

Run these commands:

```bash
sudo add-apt-repository ppa:numix/ppa
sudo apt-get update
sudo apt-get install numix-gtk-theme numix-icon-theme numix-icon-theme-circle

```

Numix's icons look great  
![](https://4.bp.blogspot.com/-NBT6wQnwsb8/VOM2EmxzVZI/AAAAAAAACI4/vbeh3iG3Ge4/s1600/Screenshot%2Bfrom%2B2015-02-17%2B19%3A36%3A27.png)

## Bonus

As you can see, with Linux and open source, everything is easy to customize. You can search for more themes on Google, download a few Material fonts (Lato, Seoge, ...), and tweak them in Tweak until the interface feels right.

Questions can go in the comments below. Good luck :]]
