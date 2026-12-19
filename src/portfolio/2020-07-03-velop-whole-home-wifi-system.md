---
title: Velop whole-home WiFi system
layout: layouts/portfolio_detail.njk
date: "2020-07-03T12:00:00-08:00"
tags: portfolio
coverImage: 2022/12/SET_103.jpg
coverPosition: center 16%
description: "Linksys' first mesh Wi-Fi system. When adding nodes tripped people up at launch, an app release that explained placement stopped the complaints, and ratings recovered."
ogImage: /assets/images/og/v2/2020-07-03-velop-whole-home-wifi-system.png
role: "Software and firmware product owner, and Scrum product owner on several blended hardware and software teams at once; set the core experience attributes, developed the software roadmap, and co-developed the hardware roadmap"
team: "Two UX designers, two UI designers, two industrial designers, a mechanical engineer, and a lead and a second software product manager, partnering closely with a firmware and hardware product manager and a hardware product development manager"
result: "Linksys' first mesh Wi-Fi system, opening a new product sub-category. After a setup snag in beta and at launch, research and an app release stopped complaints about adding nodes; product ratings recovered and support calls went down"
recognition: "2018 and 2019 CES Innovation Awards and TWICE Picks Awards, Linksys and Belkin mesh routing portfolios"
---
The Velop Whole-Home Wi-Fi System is a set of identical routers that work together as a single virtual device, blanketing your home in fast, strong Wi-Fi without the speed loss of traditional range extenders. The nodes connect to each other wirelessly over dedicated channels, or by wire, putting Wi-Fi radios and Ethernet ports around your home where you need them.

## Setup as a conversation between the node and the app

One Velop node is a strong router on its own – we put a lot of work into solid wireless performance – and two or three cover a larger home with excellent range and speed. But the app couldn't know in advance whether someone was setting up one node or three, and every node looks the same. So we had the node and the app work through setup together.

The app uses the phone's Bluetooth radio to find a powered node that hasn't been set up yet. If several are plugged in, it picks one, makes it blink pink, and says "we're setting up the pink one." It offers that node securely and sets it up around whatever is already on the network, if anything. From there the app shows what the node's LED is doing and explains it. When the app asks for something physical, like plugging in a cable, the node reports that it happened and the app thanks you. The node speaks through its LED and through the app, and the two always match.

That's also why setup happens in an app. Finding and offering a node took the phone's Bluetooth radio, and a web page couldn't use it on an iPhone.

Each step gives people only the instructions and decisions it needs: which parts of the bundle to pick up, how much of the old network to take apart, and what the app has already worked out about their Internet connection. As each node joins, the app shows the network growing.

{% portraitGrid %}

![Velop app initial setup screen welcoming users](/assets/images/2022/12/SET_103-576x1024.jpg)
*Initial setup screen welcoming users to the Velop system and beginning the setup process.*

![Velop app account creation screen for cloud service setup](/assets/images/2022/12/SET_101-576x1024.png)
*Creating an account means we can use the cloud service to associate your new system with your prior settings, if any, connect more easily to certain ISPs, collect diagnostics for support, and use a variety of connections to perfect the setup of a mesh network.*

![Velop app asking user about their network configuration](/assets/images/2022/12/SET_121.png)
*Asking the user about their particular network makes it possible to give them just the right instructions.*

![Velop app focusing attention on parts needed from the bundle](/assets/images/2022/12/SET_105-576x1024.png)
*Depending on the bundle there might be a lot in the box, so let's focus user attention on just the parts they need for this step.*

![Velop app wiring instructions for dismantling old network](/assets/images/2022/12/SET_123-576x1024.png)
*Wiring the new network involves dismantling the old. But not too much!*

![Velop app detecting and configuring new node automatically](/assets/images/2022/12/SET_124-576x1024.png)
*Once the new node is powered we can detect it, offer it to the user, and configure it automatically.*

![Velop app detecting and configuring internet connection settings](/assets/images/2022/12/SET_127-576x1024.png)
*Automatically detecting and configuring internet connection settings from the existing router.*

![Velop app celebrating network growth success](/assets/images/2022/12/SET_133-576x1024.png)
*It's important to celebrate success as your network grows.*

![Velop app setting up additional nodes from bundle](/assets/images/2022/12/SET_110.png)
*The bundle may have more nodes; now is the time to set up the next one.*

![Velop app placement guidance for additional nodes](/assets/images/2022/12/SET_260-576x1024.png)
*Placement was the hardest part of setup for people in beta. The screen prepares you to place the next node with a picture instead of a number: a cutaway of a house, kitchen to entry, with a coverage bubble over each spot a node might go and the bubbles overlapping just enough. A new node goes about halfway to the dead spot, where it can see both the dead spot and a working node – the overlap in the drawing makes that concrete.*

{% endportraitGrid %}

## What beta and launch taught us

We were surprised by difficulties users had with placing their nodes, first in beta and again after launch, and we went after them right away. People made two opposite mistakes. Some plugged in every node at once, or set them up right next to each other, contrary to instructions. Others put a new node in the Wi-Fi dead spot they wanted to fix. The right place is about halfway there, where the node can see a working node and broadcast into the dead spot.

Amazon and BazaarVoice reviews and support forums carried scattered reports of trouble adding a second or third node, and product ratings dipped, partly because of it. We shipped an app release that explained placement better and told people to work with one node. We also made sure that the app and node worked together to signal which one we were working with in case multiple unconfigured nodes were powered at once.

After that release, the complaints about adding nodes stopped, product ratings recovered, and support calls went down.

## The hardware

The industrial design is a strong counterpoint to traditional "dead bug" networking products, with design that's attractive from all sides, thoughtful cable management, and a simple yet informative single LED indicator. People don't feel they need to hide it behind furniture or in a closet. The tall, narrow shape has a small footprint, yet lifts the internal antennas for the best possible wireless performance.

Each node has two Ethernet ports, by choice. Our research showed that most households used no more than one or two ports on their central router, and would much rather have a port somewhere they didn't have one. A second or third node puts one there.

## Lessons learned

Mixed product ownership is tricky, made less so when the co-owners have distinct areas of focus yet conspire to make a very nice product together. In volleyball one is often told to "improve the ball," to make the job of those around you at least slightly easier with each touch. If co-owners do this they can make a fine thing, indeed.
