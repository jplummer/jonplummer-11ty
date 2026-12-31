---
title: Plane Window
description: A picture of the sky from your own window that says what each plane is and, when it can, where it's from or where it's going. A web page for now, intended for an e-ink picture frame.
date: "2026-12-28"
layout: layouts/side_detail.njk
tags: sideproject
permalink: /sides/plane-window/
status: In development
coverImage: 2026/12/plane-window.png
coverPosition: center 35%
githubUrl: https://github.com/jplummer/plane-window
ogImage: /assets/images/og/v2/sides-plane-window.png
---
Our main windows look toward the Eugene airport, so we watch planes come and go, and now and then one flies right over the house. We often wonder where these people are going, or who just thundered over the house. We can look at [FlightAware](https://flightaware.com/) or whatever, but translating the map there to what we see here is not straightforward.

So Plane Window starts from the view out the window. It draws the sky as you'd see it from inside, with each plane about where you'd look for it, bigger for visibility, and says what it is and where it's from or where it's going.

I plan to put it on an e-ink display in a picture frame, but for now it's a web-based prototype. It's inspired by Paul Lagier's [e-paper ship tracker](https://www.youtube.com/watch?v=lsG5w9Y8AuI).

## Have a look

<p class="post-demo-popout"><a href="/assets/demos/plane-window/index.html" target="_blank" rel="noopener">open the window in a new tab</a></p>

<div class="post-demo-embed">
  <iframe
    class="post-demo-embed-frame is-landscape"
    src="/assets/demos/plane-window/index.html"
    title="Plane Window – a recorded hour of planes over Salt Lake City, seen from the Utah State Capitol"
    loading="lazy"
  ></iframe>
</div>

The data behind this demo is a recording of about an hour of actual traffic over Salt Lake City, from 5:05 to 6:04 pm on December 28, 2026, as you'd see it looking west from the Utah State Capitol. I'd rather not publish the view from my house, and Salt Lake City has a lot more going on. But this isn't a video – it's an interactive web page.

Everything inside the frame looks the way it would have on the wall at that time. "Today" counts from midnight, so by evening it's in the hundreds. Partway through the demo the sun has set enough that the page switches to dark mode. (On a phone it keeps its landscape shape, since the frame will be landscape, so it's small there. Opening it in a new tab and turning the phone sideways helps.)

## What you're looking at

The top half-ish is the view out the window. The bottom is a map of the same sky from above, turned so the way the window looks is up, with the viewer at the point of the wedge. Each plane appears in both. Tap a plane to read about it.

A solid plane is one you should be able to see. A greyed-out one is there, but it's behind the hills, above the clouds, or too far away. I keep those in so you can watch planes that are coming, or that have moved out of view. On the map, planes off to the side or behind you are grey too.

When the sky is crowded I take away the labels of the greyed-out small planes, but you can still touch them to see what they are up to. Over Salt Lake City that took the map from about 28 labels at a time, very crowded, to a more readable eight or so. In Eugene this is much less of a problem.

## Which way is that plane going?

At first I drew every plane in the window from the side. Then a NetJets flight came toward me on the map while it seemed to fly away in the window. It was headed almost straight for us, and a side view can only point left or right. In the recorded hour over Salt Lake City, about three quarters of the planes in the window weren't close to side-on, so most of the drawings were at least a little wrong.

I thought about making 24 drawings of each kind of aircraft, to cover every 45° of heading while climbing, level, and descending. Instead each kind is now a rough 3D shape, and the page works out its outline for the way the plane is flying. There are seven equipment types: four-engine, wide-body, regular, and small jets, turboprops, small planes, and helicopters.

![Outlines of a jet and a helicopter at eight headings, each climbing, level, and descending. From the side and on the diagonals you can see which way each one points. Straight on, coming and going match.](/assets/images/2026/12/plane-window-aircraft-headings.png)
*Two of the seven kinds, at every heading the window can show.*

In silhouette, a plane coming straight at you looks the same as one going directly away, so the map has to explain which it is. I left off the small planes' landing gear. Spinning propellers all but vanish, so they show only as a thin line from the side. When a plane is too small on the screen to read well at 45° coming or going, the page draws it from the side or straight on, whichever is closer. Over Salt Lake City that was about 70% of the planes.

## Destination and origin

Commercial planes broadcast their position, height, and usually a flight number, but not where they came from or where they're headed. Free lists match flight numbers to routes, but they go out of date. On Christmas Eve I checked one of these lists against 37 airline flights at Eugene, and it had a usable route for four. Adding a second list brought that to 32.

Even then a list can be wrong, so the page compares each route with what the plane is doing. If the list says a flight is landing here but the plane is climbing away, the caption drops the route and says less.

## Aligning the view

I hoped for a setup that needed only a location and a heading. But the page needs to know how wide your view is as well. A photo of that view, taken with the phone's camera app, can supply the location. That photo records a heading too, but on my phone that was off by about 100 degrees, so the page ignores it. Instead you tap a street map three times: straight ahead, the left edge of what you can see, and the right edge; no need to guess at the angle. I plan to chew on this process further to make it as automatic as I can.

From there it works out the airports in view and nearby, the hills, the nearest weather station so we can say and show where the cloud ceiling is, and what planes to include and exclude.

## What I don't know yet

- I'm still experimenting with the cloud ceiling and what happens above it, and haven't yet touched the vertical angle of the view through the window.
- Salt Lake City is nice and all, but I should test the view with an even more crowded area like Chicago O'Hare. Atlanta handles more passengers, but Chicago handles more planes.
- Trees and roofs often hide more of the sky than hills do, and I have no data on them. Maybe the camera for setup could help with that one day.
- The page guesses that you can spot a small plane from about six miles, but I need to test this somehow.
- E-ink is slow and may have only two, four, or 16 shades of grey. I've cut the design to four shades already, but I haven't tried it on an e-ink screen yet. Often the more shades the slower the update, so there are tradeoffs to be made. Color is even trickier, but the design doesn't need it.
- E-ink displays degrade over time, so some way of slowing down or pausing updates when no one is likely to be looking might be important.

Next up is mounting an iPad by the window to trial this for a week. Then comes finding the price/size sweet spot for e-ink displays, choosing a just-capable enough single-board computer to drive the display, and designing an enclosure.

## Getting started

You'll need [Node](https://nodejs.org/) 18.11 or later. There's nothing else to install.

```bash
git clone https://github.com/jplummer/plane-window
cd plane-window
node plane-window.mjs --demo
```

That shows made-up planes over Salt Lake City. Leave off `--demo` to set it up for your own window. It knows US airports only.

## Where the data comes from

Live positions come from [adsb.fi](https://adsb.fi), with [adsb.lol](https://adsb.lol) standing in when it doesn't answer. The recording above is from adsb.lol, whose data is open under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) license. Routes come from the [Virtual Radar Server](https://github.com/vradarserver/standing-data) list and [adsbdb](https://www.adsbdb.com), airports from [OurAirports](https://ourairports.com/data/), and cloud heights from the [Aviation Weather Center](https://aviationweather.gov). I gather several of these depend on volunteers, so if you run this yourself, please go easy on them. The data from adsb.fi is for personal use only.

<h2 id="privacy-and-terms">Privacy and terms</h2>

The demo on this page plays a file from this site, but doesn't use the underlying services or contact anyone else. I took private planes' tail numbers out of it since those can lead to an owner's name.

If you run Plane Window yourself, your window's location stays in a file on your computer. The plane feeds are asked about the area around the nearest airport, or a rounded-off point if there isn't one. The street map, landmarks, and hills come from public services such as OpenStreetMap, so those can tell roughly what area you're setting up. There's no account and no analytics. It doesn't run ads, sell data, or share data with third parties, and it isn't directed at children or intended for anyone under 13.

This is a personal project, offered as-is, without warranty of any kind, and with no guarantee of error-free or continuous operation. I maintain it when I have time to, and may update or discontinue it at any time. Source is on GitHub under the [MIT License](https://github.com/jplummer/plane-window/blob/main/LICENSE).
