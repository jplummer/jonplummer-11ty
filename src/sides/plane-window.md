---
title: Plane Window
description: A picture of the sky from your own window that names each plane in it and says where it's going. A web page for now, intended for an e-ink picture frame.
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

So Plane Window starts from the view out the window. It draws the sky as you'd see it from inside, with each plane where you'd look for it, bigger for visibility, and says what it is and where it's from or where it's going.

I plan to put it on an e-ink display in a picture frame, but for now it's a web-based prototype. It's inspired by Paul Lagier's [e-paper ship tracker](https://www.youtube.com/watch?v=lsG5w9Y8AuI).

## Try it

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

Everything inside the frame looks the way it would have on the wall at that time. "Today" counts from midnight, so by evening it's in the hundreds. About 20 minutes into the demo the sun has set enough that the page switches to dark mode. (On a phone it keeps its landscape shape, since the frame will be landscape, so it's small there. Opening it in a new tab and turning the phone sideways helps.)

## Reading it

The top half-ish is the view out the window. The bottom is a map of the same sky from above, turned so the way the window looks is up, with the viewer at the point of the wedge. Each plane appears in both. Tap a plane to read about it.

A solid plane is one you should be able to see. A grey one is there, but it's behind the hills, above the clouds, too far away, or off to the side. I keep those in so you can watch planes that arent' yet visible, or who have moved out of view.

When the sky gets crowded, the small planes you can't see lose their labels, but are still touchable. Over Salt Lake City that took the map from about 28 labels at a time to eight. In Eugene this is much less of a problem.

## Which way a plane is pointing

At first I drew every plane in the window from the side. Then a NetJets flight came toward me on the map while it seemed to fly away in the window. It was headed almost straight for us, and a side view can only point left or right. In the recorded hour over Salt Lake City, about a three quarters of the planes in the window were flying close to dead ahead or away, so most of the drawings were at least a little wrong.

I thought about making 32 drawings of each kind of aircraft, to cover every rough heading while climbing, level, and descending. Instead each kind is now a rough 3D shape, and the page works out its outline for the way the plane is flying. There are seven: four-engine, wide-body, regular, and small jets, turboprops, small planes, and helicopters.

![Outlines of a jet and a helicopter at eight headings, each climbing, level, and descending. From the side and on the diagonals you can see which way each one points. Straight on, coming and going match.](/assets/images/2026/12/plane-window-aircraft-headings.png)
*Two of the seven kinds, at every heading the window can show.*

In silhouette, a plane coming straight at you looks the same as one going straight away, so the map has to settle which it is. I left off the small planes' landing gear, since they're in flight, and propellers show only from the side. When a plane is too small on the screen for a diagonal to read, the page draws it from the side or straight on. Over Salt Lake City that was most of them.

## Where a plane is going

Planes broadcast their position, height, and usually a flight number, but not where they came from or where they're headed. Free lists match flight numbers to routes, but they go out of date. On Christmas Eve I checked one of these lists against 37 airline flights at Eugene, and it had a usable route for four. Adding a second, better-kept list brought that to 32.

Even then a list can be wrong, so the page compares each route with what the plane is doing. If the list says a flight is landing here but the plane is climbing away, the caption drops the route and says less.

## Telling it where the window is

I wanted setup to need only a location and a direction. A photo of the view, taken with the phone's camera app, can supply the location. It records a direction too, but on my phone that was off by about 100 degrees, so the page ignores it. Instead you tap a street map three times: straight ahead, the left edge of what you can see, and the right edge. Nobody has to think in degrees.

From there it works out the airports in view, the hills, the nearest weather station, and where to look for planes.

## What I don't know yet

- Trees and roofs hide more of the sky than hills do, and I have no data on them. Maybe the camera for setup could help with that one day.
- The page guesses that you can spot a small plane from about six miles, but I need to test this somehow.
- E-ink is slow and may have only two, four, or sixteen tones. I've cut the design to four tones already, but I haven't tried it on an e-ink screen yet. often the more tones the slower the update, so there are tradeoffs to be made.
– E-ink displays degrade over time, so some way of slowing down updates when no one is likely to be looking might be important.

Next up is a week with a tablet by the window, to see whether anybody interacts with it.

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

The demo on this page plays a file from this site, but doesn't use the underlying services or contact anyone else. I took private planes' tail numbers out of it, since those can lead to an owner's name.

If you run Plane Window yourself, your window's location stays in a file on your computer. The plane feeds are asked about the area around the nearest airport, or a rounded-off point if there isn't one. The street map, landmarks, and hills come from public services such as Open Street Map, so those can tell roughly what area you're setting up. There's no account and no analytics. It doesn't run ads, sell data, or share data with third parties, and it isn't directed at children or intended for anyone under 13.

This is a personal project, offered as-is, without warranty of any kind, and with no guarantee of error-free or continuous operation. I maintain it when I have time to, and may update or discontinue it at any time. Source is on GitHub under the [MIT License](https://github.com/jplummer/plane-window/blob/main/LICENSE).
