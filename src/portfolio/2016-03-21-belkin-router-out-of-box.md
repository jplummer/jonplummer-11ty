---
title: "Belkin router out-of-box and setup"
layout: layouts/portfolio_detail.njk
date: "2016-03-21T12:00:00-08:00"
tags: portfolio
coverImage: 2022/12/Screenshot2017-06-0321.17.37.png
description: "Router support calls fell about 70% once setup held together across the box, the printed guide, and whichever software was current. The software kept changing. The other two had to hold."
ogImage: /assets/images/og/v2/2016-03-21-belkin-router-out-of-box.png
role: "Senior UX designer, then UX manager for the main work, later setting direction across G, N, power modem, and AC router lines"
team: "With one senior UX designer, industrial design, packaging, product management, the front-end software team, and Customer Care"
result: "Router support calls down roughly 70%; wiring-related calls nearly to zero"
recognition: "2011 Best of CES, Belkin router family"
---
I was assigned to fix router setup at Belkin, and it was assumed to be just a software problem. Then our in-home study asking people to replace their existing router with one of three Belkin routers showed us how much work we had to do. People surprised us at every turn – losing the instructions, getting turned around inside them, not knowing which device or cable was which, plugging things into the wrong places. One nice lady plugged the power supply into the headphone jack on her computer, because it sort of looked like it belonged there and she had missed the step where she was supposed to give the router power.

A person who got the wiring wrong was dead in the water with no hope of recovery. There was no error message for a cable in the wrong socket, no screen to go back to, and nothing anywhere in the process that could tell them what had happened or how to get out of it. They were simply stuck. And it happened far more often than we had expected going in.

This wasn't just a software problem, so we took on the entire experience to solve problems where they appeared. That meant taking some of the wiring work away from people entirely. Cables already connected, and an instruction attached to each part that was still theirs to plug in.

Fixes like that get made in the box and require coordination of people who didn't work together at first – packaging engineering, industrial design, marketing, software, and UX, weeks before anything is printed. That and changes to the manufacturing process, so your manufacturing process engineers are involved.

The study revealed that an experience is never worked on in just one place. Setup worked once we coordinated five things: the box, the printed quick install guide, the hardware, the firmware, and whichever piece of software was current. And the coordination work was significant, since the pieces ran on different schedules. A person doesn't experience three separate interactions – they have one evening that either ends with the internet working or a support call.

Getting that experience right paid off. Across the G and N generations, router support calls fell by roughly 70%, and an entire class of wiring-related calls went nearly to zero. The second is especially gratifying since we went after those calls directly.

## What I did

We worked on setup to some extent the entire time I was at Belkin. This is not a bug! Moments of truth in the product deserve the lion's share of team attention. Early on I did the work myself, with a senior designer: first lab studies, then diagnostic in-home studies, the setup flow drawn across the channels, the usability testing. I also cajoled Customer Care into analyzing and reporting call data in ways that could spur action in design and product management, which took longer than the design work did. In the later stretches I was setting direction rather than drawing.

## The original promise of setup

The first improvements to setup went back to 2008. We started a second round in 2011 by asking what we had actually promised. Four things, in the shorthand we used at the time.

* Fast, with an optional install. The install is the companion software, and optional meant optional: a person who never runs it still gets a working network. The software changed from a CD to a web interface served by the router itself.
* Easy, with help for wiring and help with MAC addresses. Wiring meant showing the person what goes where, and checking that it was done right, with gentle instructions to fix things that needed it. This also meant taking the MAC address problem off their plate entirely, because a MAC address is not something anyone should have to know about.
* No information needed from the person unless we *have* to ask for it.
* Works with whatever they have handy. A Mac, a PC, an iPhone, an Android phone, a tablet. We don't get to know which one they'll pick up, so all of them have to work. This is another reason the CD went away.
* Secure, right out-of-the-box.

![Whiteboard reading "What do we need to do to fulfill the original promise of setup?" with a list of qualities beside sketches of a modem, a laptop, and two houses](/assets/images/2016/03/router-setup-original-promise.jpg)
*March 2011. The question the second round started from. The sketches on the right are the two house scenarios – where the equipment sits, and what correct router behavior looks like in each.*

Then we listed the situations a person could actually be in, and ranked them.

![Whiteboard listing setup scenarios with priority numbers beside them](/assets/images/2016/03/router-setup-scenarios.jpg)
*Replace an existing router. Add a router to an existing modem-router. Replace an existing modem with a modem-router. Underneath, the things that broke people: the equipment from the ISP isn't recognizable as a modem to the person who owns it, wiring problems we weren't handling at all, and MAC address issues.*

We worked the ones marked 1 first. Those tracked to support calls and returns more strongly than the 2s did.

The one about recognizing the modem caused more trouble than we expected. People don't often know the difference between a modem, a router, and a gateway, and the industry gives them no help – ISPs use all three words and a few of their own, and plenty of people call the whole arrangement "the WiFi." Any setup process that opens with "connect the cable from your modem" is asking a question a lot of people can't answer. The work went two directions at once: get better at helping someone identify their "customer premises equipment," or identify it ourselves and stop asking.

The same session revealed three more things. Most folks in the US had one of two connection types, dynamic or PPPoE, and in Europe it was mainly PPPoA or dynamic, but they couldn't tell you which – that was a bit of networking arcana. Companion software, which had to be truly optional if it shipped at all – the CD-based installs were not, and that is one reason why people hated them. And router monitoring, which had to stay independent of setup software, so that declining one still left a person with the other.

This is roughly where the second round started from.

![Belkin router setup instructions with labels directly on components](/assets/images/2022/12/Screenshot2017-06-0321.17.37-1024x477.png)
*One of the earliest examples of the improved out-of-box experience: a G router, printed instruction with labels on the physical components, and a CD still in the box.*

![Marker sketch of packaging concepts, one labelled "clear sleeve w/ printed insert"](/assets/images/2016/03/router-setup-sleeve-sketch.jpg)
*Packaging concepts from early in the second round, for getting printed instruction in front of the person before they've unpacked anything.*

## What each channel could actually help with

The following summer we assessed the candidates. Not a delivery plan – an evaluation of which channels could do a good job on which parts of getting online.

![Whiteboard matrix with QIG, Android App, iOS App, CD/Etc, and FW UI down the left and Wiring, Connect to Router, Connect to ISP, Enjoy Wireless across the top](/assets/images/2016/03/router-setup-channel-coverage.jpg)
*August 2011. Five candidate channels down the side, the stages of getting online across the top, and a judgement in each cell about how much help that channel could be at that stage.*

Three of the five rows have a gap in them. The firmware interface has an X at "connect to router" for the obvious reason that you have to reach the router before the firmware can relay a message. The printed guide is at its strongest on wiring, where a picture of a plug aiming for the right place beats the same diagram on a screen. Whatever we shipped was going to be a combination, and the board is how we chose which combination.

In practice it settled into the same three every time. The box and the quick install guide, which were always there, plus one piece of software: the CD at first, then the router's own web interface.

## That became a roadmap

One board from April 2011, in two photos. We used it to set priorities and build a roadmap: red stars marked what we would do first, and the arrows marked experience guidelines that applied to everything.

![Whiteboard listing setup requirements in green marker](/assets/images/2016/03/router-setup-requirements-left.jpg)
*Get the user online. Allow basic customization. Foster router replacement, so a person doesn't have to go around visiting every other device in the house. Handle common installation problems, with corrective action when necessary. Adapt to the level of user knowledge – give novices all the help they need, let experienced people go fast, and be manually overridable. Correct posture depending on what the person needs, router or access point, and work with everything. Don't ask for manual SSID input. Use standard jargon. Install nothing.*

![Second half of the same whiteboard, listing qualities the setup experience had to have](/assets/images/2016/03/router-setup-requirements-right.jpg)
*Guide people to the appropriate setup based on what they already have. Handle MAC address issues gracefully. Then two that aren't about the person at all: guides tech support in helping, and guides product management and engineering in improving. Looks coherent with the out-of-box experience and the packaging. Below those, independent of other software, solid and fast, and not dependent on a CD.*

"Use standard jargon" reads like a failure to speak the customer's language. The reason it's there: a person setting up a router could end up on a forum or on the phone with their ISP, and if we've invented friendly words for WAN and DHCP we've made them fluent in a language nobody else speaks. Every word we invent is one more thing they have to translate the moment they go looking for help.

Two of those lines aren't about the customer at all, and they're the ones I'd defend hardest now. A setup experience a customer can't describe to a support rep costs money every day it ships. One that never tells the team where people fall out never improves. Designing for those two audiences alongside the customer is most of what keeps a design intact once an organization gets hold of it.

## Unboxing is where setup begins

Lots of people avoid reading the manual, but everybody looks in the box. So we designed the box as the first step rather than as the container the first step arrives in.

We bought the competition and laid the packouts out side by side, which is a cheap afternoon that settles a lot of opinions. What do you see first? How easily do the parts you need fall to hand? Does it seem thoughtful?

![Three opened router boxes side by side on a desk, one Netgear and one Belkin](/assets/images/2016/03/router-setup-competitive-packouts.jpg)
*Netgear in the middle, ours on the right. What matters in the comparison is what the person sees first when the lid comes off, and how many decisions they have to make before anything is plugged in.*

![Pencil sketch of a router box with numbered recesses and arrows, annotated "instrument case"](/assets/images/2016/03/router-setup-instrument-case.jpg)
*The idea that organized the rest: an instrument case. Every part in its own recess, in the order you need it, with an arrow showing where it goes. The router sits on the right, with step 1 just below it. The parts you touch second, third, and fourth run down the left. The flap across the top carries the wiring diagram.*

![Belkin N300 box open on a desk with a "Start here" card showing three numbered steps](/assets/images/2016/03/router-setup-start-here-card.jpg)
*"Start here," three steps, one per panel, each with a picture of the thing you're holding.*

And then the piece I'm still fondest of: the instruction is attached to the part it describes.

![Router box with a card tied to the ethernet cable showing where it plugs into the modem, and a card on the power supply showing a wall outlet](/assets/images/2016/03/router-setup-labels-on-parts.jpg)
*The card on the ethernet cable shows the modem and a green arrow at the socket it goes into. The router end is already plugged in. The card on the power supply shows a wall outlet and a green arrow. Neither one has any words on it. No translation problems; a worldwide solution.*

The guide offered the best sequence rather than enforcing it, and that distinction did more work than it looks like it should. People miss steps. They get called away, they skip the panel that looked like packaging copy, they do the thing they already know how to do first. A process that requires its own order turns every one of those into a dead end. So the guide laid out the best sequence, and everything downstream was built to find out what had actually been done and offer the guidance that closed the gap. Nobody has to start over.

We shipped the router pre-secured, with the network name and password printed on a card, changeable at any time or during setup, with blanks on the back to write down new settings. Later routers had a slot on the foot to keep the card in. That card probably cut the volume of "what's my network password" calls, and it showed people that the router was already secured.

The power modem got the same treatment.

![Whiteboard sketch of the packout showing the router with pre-connected cables, a fold-out guide, and a CD tucked behind](/assets/images/2016/03/router-setup-packout-whiteboard.jpg)
*Working the power modem packout out with industrial design and packaging. Cables pre-connected to the router so there's one fewer connection to get wrong, a tag on the RJ11 cable, the power supply coiled loose, the fold-out guide above, and the CD tucked in behind.*

## Half of setup came from a device that wasn't online yet

The hardest structural problem in this project has nothing to do with copy or layout. A router at the moment of setup is a computer with no internet connection. Anything you want to show a person – help text, a troubleshooting article, a firmware image, a translated string – either already lives on the router or has to come from a server the router can't reach yet.

![Marker sketch of three setup screens with regions outlined in dashed red and a legend reading "from router / from server"](/assets/images/2016/03/router-setup-router-vs-server.jpg)
*February 2012. Solid outlines are served by the router itself. Dashed outlines come from our servers. Drawing the boundary this way makes the failure modes visible: every dashed region needs a version that still works when there's nothing behind it.*

The other half of that problem is that the router has to guess how the person's ISP wants to be talked to, and guessing takes time.

![Large whiteboard decision tree in red and black covering ISP connection types, encapsulation, and detection order](/assets/images/2016/03/router-setup-isp-detection-tree.jpg)
*April 2012. Synchronization, then showtime, then establish the connection, then run through the list of likely configurations for the region. Encapsulation type, static or dynamic IP, PPPoE, PPPoA. The number in red at the top is what this costs in real life: roughly 30 to 90 seconds before we know anything.*

A lot of effort in setup went into this one step. It used to be a form that asked people which encapsulation their ISP used, whether their IP address was static or dynamic, whether they were on PPPoE or PPPoA – questions almost no one can answer. We wanted to take that problem away – don't ask if you don't have to, and when you do have to ask, ask something the person is in a position to answer.

Detecting the customer's ISP connection instead is reliable but takes time, and a wait leaves people wondering if the system is working or broken. Even 30 seconds is a long time to wait, and it can run to three times that in extreme cases. The person has done everything they were asked to do. Now they're watching a light and starting to wonder whether they got something wrong, or broke something.

So the note in the corner: no response, ask the user, while detection and repeated reboots carry on in the background. Keep working, keep talking, and don't leave the person in silence waiting for a result you already suspect isn't coming.

The order of the checks isn't universal, though. We shipped different firmware for Europe that ran the same list in a different sequence, because the most likely answer depends on where the router is being installed. Same checks, regional ordering, and a meaningful number of seconds off the wait for most people there.

When we did away with the CD, moving the detection routine into the firmware of the router made it faster and more reliable. That's a double cost-savings: no CD to press and fewer support calls from failed ISP setups.

## Belkin's first responsive router interface

This is the router's own web interface, running in a phone browser. It was the first responsive web UI Belkin shipped, and there is no app involved.

That mattered because of the arithmetic of the third channel. An app means picking platforms, shipping to stores, and hoping the customer owns a phone you built for. A web interface served by the router is available to anything with a browser, which is every device a person could plausibly be holding while they set up a router. Getting there meant one interface that rearranged itself for whatever asked for it, about 18 months after Ethan Marcotte coined the term "responsive design."

This interface worked great. I don't have screenshots of the finished version, so the images here and in the next section are older ones, and some still show placeholder text.

{% portraitGrid %}

![Setup welcome screen, headed "STEP 1: WELCOME" over "Router setup!"](/assets/images/2016/03/router-setup-welcome.png)
*Numbered step in the chrome, so "am I nearly done" has an answer at every moment. This is the router talking, on a phone, in 2012.*

![Screen offering to reuse the old network name and password so existing devices reconnect](/assets/images/2016/03/router-setup-reuse-old-network.png)
*"If you had an old network, try using the same network name and password so that those devices still connect." This is what the requirement to foster router replacement looks like once it reaches a screen. Without it, replacing a router means walking around the house re-joining a printer, two laptops, and a game console.*

![Screen reading "We're checking your firmware now"](/assets/images/2016/03/router-setup-firmware-check.png)
*Work happening in the open, with a reason given for it.*

![Screen reading "We noticed you're on an iPhone, here are some features to take advantage of," offering wireless printing](/assets/images/2016/03/router-setup-device-aware.png)
*Advertising capabilities was one of the jobs on the requirements board. Doing it at the end of setup, based on what we can already tell about the device in the person's hand, is the version that isn't an interruption.*

![Registration screen with an explainer headed "How will registration actually benefit you in the future?" and a "Register Later" link](/assets/images/2016/03/router-setup-register-why.png)
*Registration is where a setup flow usually turns into a form for someone else's benefit. So it gets a plain answer to why, and a way past it.*

![Step 3 screen, "Thanks for setting up your router!" followed by "Register your router"](/assets/images/2016/03/router-setup-finished-register.png)
*I know when I am done. Say it before you ask for anything else.*

![Dashboard headed "This is your dashboard" listing Change SSID, IPv6, DLNA, and more](/assets/images/2016/03/router-setup-dashboard.png)
*Setup ends at a place worth coming back to, rather than dumping the person back into the browser.*

{% endportraitGrid %}

## Say what to try next

The interesting screens in any setup are the ones where something is going wrong.

{% portraitGrid %}

![Error screen reading "Your router cannot be detected" followed by "Solution 1: Check your connection" and a "Next Tip" link](/assets/images/2016/03/router-setup-not-detected-tips.png)
*One suggestion at a time, numbered, with a way to ask for the next one. A person who is already stuck can act on one instruction. A list of eight makes them close the window.*

![Router dashboard showing network name "Pretty Fly for a Wifi," download and upload speeds, and connected devices](/assets/images/2016/03/router-setup-shipped-dashboard.png)
*The other side of it. Speeds, connected devices, and a re-test button, so the answer to "is it working" is on the screen instead of in a support call.*

{% endportraitGrid %}

## What the light says

The router isn't silent while all this is going on. The G routers had a bunch of LEDs. We took that down to two on the N routers, and one on Velop. However many there are, they're the only communication channel available when the browser can't load.

![Whiteboard matrix of LED states against three product types](/assets/images/2016/03/router-setup-led-state-matrix.jpg)
*Blue, blinking blue, amber, and blinking amber down the side. Router, power modem, and integrated modem-router across the top, so the same color means the same thing whichever one you bought.*

That middle column is worth explaining, because it is a piece of product thinking I still like. An integrated modem-router puts the DSL modem inside the router, which drags the whole product onto the modem's regulatory timeline – the router can only be revised as often as the modem's certification allows. A power modem moves the DSL modem into the power brick instead. One purchase, the same two functions, and two pieces that can be certified and updated on their own schedules.

One LED language is used across all of the parts; blinking amber meant the same thing whichever generation of the family a person had bought. Some of this is explained in the [hardware behavioral specifications](/portfolio/belkin-hardware-behavior-samples/) piece.

## A lot of this carried forward

We took these lessons into [Velop](/portfolio/velop-whole-home-wifi-system/), the Linksys mesh system, where a person had several devices to place around a house instead of just one to configure.

## Lessons learned

There's always room to remove an opportunity for a mistake, and removing one is worth more than explaining it better.

Attention is fragile and singular. It can only be in one place at a time, and you can direct it where you need it, but not many times, so spend those moves carefully.

The emotional part of setup isn't decoration. Done well it makes a person believe the product is working. Done poorly they won't believe it's working even when it is, and they'll call you to say so.

The software channel kept changing and the other two didn't. Whatever is most durable in a setup experience ends up carrying the most weight, and it's usually the part nobody in the building thinks of as design.

None of it was ever "finished" and set aside. The box, the guide, and the software each got better across a decade of products, and most of that improvement came from watching people wrestle with the previous version. Testing and shipping are where you do that.
